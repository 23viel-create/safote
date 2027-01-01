#!/usr/bin/env python3
"""Generate the static training audio. Build time only; the app never calls a TTS service.

    pip install -r scripts/requirements.txt
    npm run generate:audio                    # only what is new or changed; the rest stays as it is
    npm run generate:audio -- --only letters  # the same for one group
    npm run generate:audio -- --force         # record everything again
    npm run generate:audio -- --placeholder   # force placeholders (he-en only)
    npm run generate:audio -- --pack he-ar    # another language pair: any file in scripts/packs
    npm run generate:audio -- --dry-run       # list what would be recorded, and write nothing
    npm run generate:audio -- --concurrency 2 # requests at a time; the default depends on the pair

Every recording is saved in .cache/seed-audio as soon as it arrives, so a run that stops or fails
loses nothing: the next one asks only for what is still missing. A request gets 20 seconds and
three more tries with growing pauses, the later ones in a plainer form that needs ffmpeg. When something is still missing at the end, the run changes
no file of the app, lists what failed, and exits with an error.

Writes public/audio/he-en/ and the manifest that carries the phrase timestamps
(src/languages/he-en/seed/audioManifest.json). Commit both, and audioLock.json beside it,
which remembers the text and voice of every clip, so that an edited text is recorded again.

The other pairs keep one manifest each (src/languages/<pair>/seed/audioManifest.json) that says for every
clip which file it is, who speaks and in which dialect. To use a human recording, put it in
public/audio/<pair>/ and set the clip's `path`, `speakerId` and `"source": "human_recording"`; this script
never touches such a clip again. For a passage, also correct its `passageTimings`.

Everything about one language (voices, honesty of its clips, corrections) is in
scripts/packs/<pair>.py. This file knows no language, so a new pair never changes it.
See scripts/packs/README.md.

Placeholders are WAV files with soft cues instead of speech. They need no dependencies and
exist only so that the app runs end to end. They never replace existing neural audio unless
--placeholder is given.
"""

import argparse
import array
import asyncio
import base64
import hashlib
import importlib.util
import io
import json
import math
import os
import random
import re
import shutil
import subprocess
import sys
import wave
from pathlib import Path
from types import ModuleType

ROOT = Path(__file__).resolve().parent.parent
# `main` points these at the chosen pair.
AUDIO_DIR = ROOT / "public/audio/he-en"
MANIFEST = ROOT / "src/languages/he-en/seed/audioManifest.json"
LOCK = ROOT / "src/languages/he-en/seed/audioLock.json"
PACKS_DIR = ROOT / "scripts/packs"


def pack_ids() -> list[str]:
    """Every pair that has a file in scripts/packs."""
    return sorted(file.stem for file in PACKS_DIR.glob("he-*.py"))


def load_pack(pair: str) -> ModuleType:
    """The voices of a pair, and what else its file sets. Such a name cannot be imported plainly."""
    spec = importlib.util.spec_from_file_location(
        f"seed_audio_{pair.replace('-', '_')}", PACKS_DIR / f"{pair}.py"
    )
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


# `main` replaces it as well.
PACK = load_pack("he-en")


# Groups that `--only` can generate on their own.
CLIP_GROUPS = ["words", "hvpt", "patterns", "foundations", "letters", "probe"]
GROUPS = [*CLIP_GROUPS, "passages"]
# Slightly slower than native pace: passages land near 155 wpm at 1.0x.
RATE = "-10%"
# Requests at a time, where a pack does not say.
CONCURRENCY = 4
ATTEMPT_TIMEOUT_S = 20
# An answer that comes at all starts within a few seconds, so a silent request is dropped early.
FIRST_CHUNK_TIMEOUT_S = 7
MAX_RETRIES = 3
FIRST_PAUSE_S = 2
# After this many recordings in a row that failed for good, a voice is taken to be down, and the
# rest of its recordings are left for another run instead of waiting for each of them.
VOICE_DOWN_AFTER = 4
PROGRESS_EVERY = 25
# Longer readings are recorded in parts, so that a dropped request costs little.
MAX_PART_CHARS = 90
# A character of Chinese or Japanese is a whole syllable or more.
MAX_PART_HAN = 40
PAUSE_BETWEEN_PARTS_MS = 480
RESERVED_ON_WINDOWS = re.compile(r"con|prn|aux|nul|com[0-9]|lpt[0-9]", re.IGNORECASE)
FORBIDDEN_ON_WINDOWS = re.compile(r'[<>:"|?*\\\x00-\x1f]|[. ]$')
CACHE_DIR = ROOT / ".cache/seed-audio"
TICKS_PER_MS = 10_000
# edge-tts always returns MP3 at a constant 48 kbit/s, so clips can be joined end to end.
BYTES_PER_MS = 6
FRAME_MS = 24

Files = dict[str, bytes]
Timings = dict[str, list[tuple[int, int]]]


def letters(text: str) -> str:
    return "".join(c for c in text.lower() if c.isalnum())


def align_phrases(phrases: list[str], boundaries: list[dict]) -> list[tuple[int, int]]:
    """Map word boundaries to phrases by letter position, so punctuation cannot shift them."""
    spoken = "".join(letters(b["text"]) for b in boundaries)
    expected = "".join(letters(p) for p in phrases)
    if spoken != expected:
        raise ValueError(f"Word boundaries do not match the text:\n{spoken}\n{expected}")

    # The boundary each letter belongs to.
    owners = [b for b in boundaries for _ in letters(b["text"])]
    timings, position = [], 0
    for phrase in phrases:
        length = len(letters(phrase))
        first, last = owners[position], owners[position + length - 1]
        end = last["offset"] + last["duration"]
        timings.append((first["offset"] // TICKS_PER_MS, end // TICKS_PER_MS))
        position += length
    # Sentence times may run a little into the next sentence; phrases must not.
    starts = [start for start, _ in timings[1:]] + [timings[-1][1]]
    return [(start, min(end, limit)) for (start, end), limit in zip(timings, starts)]


def clip_file(clip: str) -> str:
    """The file of a clip, without its extension. Windows reserves some names whatever their
    extension, so `words/con` becomes `words/word-con`. The same as `src/languages/clipFile.ts`."""
    names = clip.split("/")
    for name in names:
        if FORBIDDEN_ON_WINDOWS.search(name):
            raise ValueError(f"Windows cannot hold a file named {name!r} (clip {clip})")
    return "/".join(
        f"word-{name}" if RESERVED_ON_WINDOWS.fullmatch(name.split(".")[0]) else name
        for name in names
    )


def is_unspaced(text: str) -> bool:
    """Chinese or Japanese: Chinese characters, or the two syllable scripts. Or the pack says so."""
    if getattr(PACK, "UNSPACED", False):
        return True
    return any("\u3040" <= c <= "\u30ff" or "\u4e00" <= c <= "\u9fff" for c in text)


def join(phrases: list[str]) -> str:
    """Puts phrases together as they are printed: Chinese and Japanese have no spaces."""
    return ("" if is_unspaced(phrases[0]) else " ").join(phrases)


def job_text(job: dict) -> str:
    return join(job["phrases"]) if "phrases" in job else job["text"]


def fingerprint(job: dict) -> str:
    """The clip's voice, and a short hash of what it says and how fast."""
    text = hashlib.sha256(f"{RATE}|{job_text(job)}".encode()).hexdigest()[:12]
    return f"{job['voice']} {text}"


def speech_end_ms(boundaries: list[dict]) -> int:
    last = boundaries[-1]
    return (last["offset"] + last["duration"]) // TICKS_PER_MS


class RecordingsMissing(Exception):
    """Some recordings failed. Those that succeeded are in the cache."""


def slowed(audio: bytes, tempo: float) -> tuple[bytes, array.array]:
    """The same voice at another tempo, as MP3 of the service's own format and as samples."""
    if not shutil.which("ffmpeg"):
        raise FileNotFoundError("ffmpeg is needed for voices that answer only at normal speed")
    command = ["ffmpeg", "-v", "error", "-i", "pipe:0", "-ar", "24000", "-ac", "1"]
    tempo_filter = ["-filter:a", f"atempo={tempo}"]
    mp3 = ["-b:a", "48k", "-write_xing", "0", "-id3v2_version", "0", "-f", "mp3", "pipe:1"]

    def run(options: list[str], data: bytes) -> bytes:
        return subprocess.run(
            [*command, *options], input=data, check=True, capture_output=True
        ).stdout

    result = run([*tempo_filter, *mp3], audio)
    return result, array.array("h", run(["-f", "s16le", "pipe:1"], result))


def pauses_in(samples: array.array, start_ms: float, end_ms: float) -> list[tuple[int, int]]:
    """The silences of at least 80 ms in a stretch of a recording, its two ends included."""
    step, per_step = 10, 240
    first, last = int(start_ms) // step, min(int(end_ms) // step, len(samples) // per_step)
    loudness = [
        sum(map(abs, samples[i * per_step : (i + 1) * per_step])) for i in range(first, last)
    ]
    quiet = sorted(loudness)[len(loudness) * 8 // 10] * 0.06 if loudness else 0
    pauses, since = [], None
    for i, value in enumerate([*loudness, quiet + 1]):
        if value <= quiet:
            since = i if since is None else since
        elif since is not None:
            if i - since >= 8:
                pauses.append(((first + since) * step, (first + i) * step))
            since = None
    return pauses


def match_pauses(
    pauses: list[tuple[int, int]], spoken_before: list[float], edges: list[tuple[float, bool]]
) -> dict[int, int]:
    """Says which pause belongs to which gap between words, keeping both in order.

    `spoken_before` is the speech before each pause, `edges` the speech expected before each gap
    and whether a punctuation mark stands there. Every number is in milliseconds.
    """
    missing_pause = 120
    best: list[list[tuple[float, dict[int, int]]]] = [[(0.0, {})] * (len(edges) + 1)]
    for e, (_, marked) in enumerate(edges):
        cost, chosen = best[0][e]
        best[0][e + 1] = (cost + missing_pause * marked, chosen)
    for p, (begin, end) in enumerate(pauses):
        row = [(best[p][0][0] + (end - begin), best[p][0][1])]
        for e, (expected, marked) in enumerate(edges):
            cost, chosen = best[p][e]
            # The longer a pause, the surer it is that it belongs to a punctuation mark.
            distance = abs(spoken_before[p] - expected)
            distance = distance * 300 / (300 + end - begin) if marked else distance + end - begin
            row.append(min(
                (cost + distance, {**chosen, e: p}),
                (best[p][e + 1][0] + (end - begin), best[p][e + 1][1]),
                (row[e][0] + missing_pause * marked, row[e][1]),
                key=lambda option: option[0],
            ))
        best.append(row)
    return best[-1][-1][1]


def words_of_sentences(sentences: list[dict], samples: array.array) -> list[dict]:
    """Estimates where each word is: the pauses that are heard are matched to the gaps between
    words, above all to punctuation, and the words between two pauses share the time by length."""
    words = []
    for sentence in sentences:
        start = sentence["offset"] / TICKS_PER_MS
        end = start + sentence["duration"] / TICKS_PER_MS
        parts = [part for part in sentence["text"].split() if letters(part)]
        # A word also takes a little time that does not depend on its length.
        sizes = [len(letters(part)) + 1 for part in parts]
        pauses = pauses_in(samples, start, end)
        # The time the service gives a sentence runs on into the silence after it.
        if pauses and pauses[0][0] <= start:
            start = pauses.pop(0)[1]
        if pauses and pauses[-1][1] >= end - 20:
            end = pauses.pop()[0]
        spoken_before, silence = [], 0
        for begin, stop in pauses:
            spoken_before.append(begin - start - silence)
            silence += stop - begin
        spoken = end - start - silence
        edges = [
            (spoken * sum(sizes[: i + 1]) / sum(sizes), not parts[i][-1].isalnum())
            for i in range(len(parts) - 1)
        ]
        matched = match_pauses(pauses, spoken_before, edges)

        first, since = 0, start
        for gap in [*sorted(matched), len(parts) - 1]:
            until, next_since = pauses[matched[gap]] if gap in matched else (end, end)
            group, position = sizes[first : gap + 1], 0
            for part, size in zip(parts[first : gap + 1], group):
                begin = since + (until - since) * position / sum(group)
                words.append({
                    "text": part,
                    "offset": round(begin * TICKS_PER_MS),
                    "duration": round((until - since) * size / sum(group) * TICKS_PER_MS),
                })
                position += size
            first, since = gap + 1, next_since
    return words


class Recorder:
    """Gets recordings from the service, a few at a time, and keeps each one on disk."""

    def __init__(self, concurrency: int) -> None:
        self.slots = asyncio.Semaphore(concurrency)
        self.recorded = self.reused = 0
        self.failures: list[tuple[str, str, str]] = []
        self.failed_in_a_row: dict[str, int] = {}

    async def request(self, text: str, voice: str) -> tuple[bytes, list[dict]]:
        name, _, setting = voice.partition("@")
        pitch, rate = setting.split(",") if setting else ("+0Hz", RATE)
        return await self.stream(text, name, rate=rate, pitch=pitch, boundary="WordBoundary")

    async def request_plain(self, text: str, voice: str) -> tuple[bytes, list[dict]]:
        """The Russian voices often stay silent when asked for word times or another speed, and
        answer a plain request at once. The tempo and the word times are then worked out here."""
        audio, sentences = await self.stream(text, voice, boundary="SentenceBoundary")
        tempo = 1 + int(RATE.rstrip("%")) / 100
        audio, samples = await asyncio.to_thread(slowed, audio, tempo)
        for sentence in sentences:
            for key in ("offset", "duration"):
                sentence[key] /= tempo
        return audio, words_of_sentences(sentences, samples)

    async def stream(self, text: str, voice: str, **options: str) -> tuple[bytes, list[dict]]:
        import edge_tts

        audio, boundaries = b"", []
        chunks = edge_tts.Communicate(text, voice, **options).stream()
        chunk = await asyncio.wait_for(anext(chunks), FIRST_CHUNK_TIMEOUT_S)
        while chunk:
            if chunk["type"] == "audio":
                audio += chunk["data"]
            else:
                boundaries.append(chunk)
            chunk = await anext(chunks, None)
        if not audio or not boundaries:
            raise ValueError("The service sent no speech")
        return audio, boundaries

    async def speak(self, text: str, voice: str) -> tuple[bytes, list[dict]]:
        key = hashlib.sha256(f"{voice}|{RATE}|{text}".encode()).hexdigest()
        file = CACHE_DIR / f"{key}.json"
        if file.exists():
            saved = json.loads(file.read_text())
            self.reused += 1
            return base64.b64decode(saved["audio"]), saved["boundaries"]

        async with self.slots:
            for attempt in range(MAX_RETRIES + 1):
                if self.failed_in_a_row.get(voice, 0) >= VOICE_DOWN_AFTER:
                    return self.fail(text, voice, "not tried again: this voice does not answer")
                try:
                    # A voice with a pitch of its own has no plain form, and without spaces the
                    # words could not be told apart.
                    has_plain = "@" not in voice and not is_unspaced(text)
                    ask = self.request_plain if attempt and has_plain else self.request
                    audio, boundaries = await asyncio.wait_for(ask(text, voice), ATTEMPT_TIMEOUT_S)
                    break
                except Exception as error:  # noqa: BLE001 - reported at the end
                    if attempt == MAX_RETRIES:
                        self.failed_in_a_row[voice] = self.failed_in_a_row.get(voice, 0) + 1
                        return self.fail(text, voice, f"{type(error).__name__}: {error}")
                    await asyncio.sleep(FIRST_PAUSE_S * 2**attempt * random.uniform(1, 1.25))

        self.failed_in_a_row[voice] = 0
        CACHE_DIR.mkdir(parents=True, exist_ok=True)
        # Written aside first, so that an interrupted run never leaves half a recording.
        unfinished = file.with_suffix(".part")
        unfinished.write_text(
            json.dumps({"audio": base64.b64encode(audio).decode(), "boundaries": boundaries})
        )
        unfinished.replace(file)
        self.recorded += 1
        if self.recorded % PROGRESS_EVERY == 0:
            print(f"  {self.recorded} recorded, {len(self.failures)} failed", flush=True)
        return audio, boundaries

    def fail(self, text: str, voice: str, reason: str) -> tuple[bytes, list[dict]]:
        self.failures.append((voice, text, reason))
        return b"", []

    def report(self) -> None:
        """Sums up the run, and stops it when something is missing."""
        print(
            f"Recorded {self.recorded}, reused {self.reused} from {CACHE_DIR.relative_to(ROOT)}, "
            f"failed {len(self.failures)}",
            flush=True,
        )
        if not self.failures:
            return
        by_voice: dict[str, list[str]] = {}
        for voice, text, reason in self.failures:
            by_voice.setdefault(voice, []).append(f"    {text[:70]}\n      {reason}")
        lines = [f"  {voice} ({len(items)})\n" + "\n".join(items) for voice, items in by_voice.items()]
        raise RecordingsMissing("Missing recordings, by voice:\n" + "\n".join(lines))


async def generate_neural(jobs: dict, concurrency: int) -> tuple[Files, Timings, dict[str, int]]:
    """Also returns when speech ends in each clip, because clips go on in silence."""
    from edge_tts import network

    # edge-tts trusts only its bundled CAs; also accept the machine's own (corporate proxies).
    if ca_file := os.environ.get("SSL_CERT_FILE"):
        network.SSL_CTX.load_verify_locations(ca_file)

    recorder = Recorder(concurrency)
    speak = recorder.speak

    clips = [
        (j["path"], j["text"], j["voice"]) for group in CLIP_GROUPS for j in jobs.get(group, [])
    ]
    dialogues = [p for p in jobs["passages"] if "speakerIds" in p]
    parts = [part for dialogue in dialogues for part in parts_of(dialogue)]
    passages = [p for p in jobs["passages"] if "speakerIds" not in p]
    # Everything is tried before a failure stops the run, so that the next one has less to do.
    spoken_clips, spoken_passages, *_ = await asyncio.gather(
        asyncio.gather(*(speak(t, v) for _, t, v in clips)),
        asyncio.gather(*(speak(job_text(p), p["voice"]) for p in passages)),
        *(speak(join(phrases), voice) for voice, phrases in parts),
    )
    recorder.report()
    files = {path: audio for (path, _, _), (audio, _) in zip(clips, spoken_clips)}
    ends = {path: speech_end_ms(b) for (path, _, _), (_, b) in zip(clips, spoken_clips)}

    timings: Timings = {}
    for dialogue in dialogues:
        files[dialogue["path"]], timings[dialogue["id"]] = await speak_turns(dialogue, speak)
        ends[dialogue["path"]] = timings[dialogue["id"]][-1][1]

    for passage, (audio, boundaries) in zip(passages, spoken_passages):
        files[passage["path"]] = audio
        timings[passage["id"]] = align_phrases(passage["phrases"], boundaries)
        ends[passage["path"]] = speech_end_ms(boundaries)
    return files, timings, ends


def parts_of(job: dict) -> list[tuple[str, list[str]]]:
    """Runs of phrases by one voice. A long run is divided after a sentence."""
    parts: list[tuple[str, list[str]]] = []
    # Thai has no sign at the end of a sentence, so its jobs say where one is.
    marks = job.get("endsSentence")
    for i, (speaker, phrase) in enumerate(zip(job["speakerIds"], job["phrases"])):
        voice = job["voices"][speaker]
        if parts and parts[-1][0] == voice:
            phrases = parts[-1][1]
            unspaced = is_unspaced(phrase)
            end = phrases[-1].rstrip("”」』" if unspaced else "»\"”’")[-1]
            ends = getattr(PACK, "SENTENCE_ENDS", "。？！…" if unspaced else ".?!።፧।॥")
            is_sentence_over = marks[i - 1] if marks else end in ends
            limit = getattr(PACK, "MAX_PART_CHARS", MAX_PART_HAN if unspaced else MAX_PART_CHARS)
            if not is_sentence_over or len(join([*phrases, phrase])) <= limit:
                phrases.append(phrase)
                continue
        parts.append((voice, [phrase]))
    return parts


async def speak_turns(job: dict, speak) -> tuple[bytes, list[tuple[int, int]]]:
    """Reads the parts of a passage one by one and joins them."""
    parts = parts_of(job)
    recordings = await asyncio.gather(*(speak(join(p), voice) for voice, p in parts))
    audio, timings = b"", []
    for i, ((voice, phrases), (part, boundaries)) in enumerate(zip(parts, recordings)):
        start = len(audio) // BYTES_PER_MS
        timings += [(start + a, start + b) for a, b in align_phrases(phrases, boundaries)]
        if i + 1 < len(parts) and parts[i + 1][0] == voice:
            # Between sentences of one speaker, without the long silence at the end of a recording.
            frames = (speech_end_ms(boundaries) + PAUSE_BETWEEN_PARTS_MS) // FRAME_MS
            part = part[: frames * FRAME_MS * BYTES_PER_MS]
        audio += part
    return audio, timings


TRY_AGAIN = "The existing audio was not touched. Run the same command again for what is missing."
SAMPLE_RATE = 8000


def render_wav(duration_ms: int, tones: list[tuple[int, int, float]]) -> bytes:
    """`tones` holds (start_ms, length_ms, frequency)."""
    samples = array.array("h", bytes(2 * (duration_ms * SAMPLE_RATE // 1000)))
    for start_ms, length_ms, frequency in tones:
        start, count = (ms * SAMPLE_RATE // 1000 for ms in (start_ms, length_ms))
        for i in range(min(count, len(samples) - start)):
            envelope = math.sin(math.pi * i / count)
            samples[start + i] = int(
                5000 * envelope * math.sin(2 * math.pi * frequency * i / SAMPLE_RATE)
            )
    if sys.byteorder == "big":
        samples.byteswap()
    buffer = io.BytesIO()
    with wave.open(buffer, "wb") as wav:
        wav.setnchannels(1)
        wav.setsampwidth(2)
        wav.setframerate(SAMPLE_RATE)
        wav.writeframes(samples.tobytes())
    return buffer.getvalue()


def generate_placeholders(jobs: dict) -> tuple[Files, Timings]:
    files = {j["path"]: render_wav(700, [(100, 400, 440)]) for j in jobs["words"]}
    speakers = list(PACK.VOICES)
    for job in jobs["hvpt"]:
        # The two words of a pair differ in contour, speakers in base pitch.
        base = 260 + 40 * speakers.index(job["speakerId"])
        second = base * (1.5 if job["wordIndex"] else 0.75)
        files[job["path"]] = render_wav(700, [(100, 200, base), (320, 250, second)])

    for job in [*jobs["patterns"], *jobs["foundations"], *jobs["letters"]]:
        words = len(job["text"].split())
        files[job["path"]] = render_wav(300 * words + 300, [(300 * i + 100, 150, 330) for i in range(words)])

    timings: Timings = {}
    for passage in jobs["passages"]:
        phrases, clock = [], 100
        for phrase in passage["phrases"]:
            duration = 380 * len(phrase.split())
            phrases.append((clock, clock + duration))
            clock += duration + (450 if phrase.rstrip('"')[-1] in ".?!:" else 120)
        timings[passage["id"]] = phrases
        files[passage["path"]] = render_wav(clock + 300, [(s, 120, 330) for s, _ in phrases])
    return files, timings


def read_json(path: Path) -> dict:
    return json.loads(path.read_text()) if path.exists() else {}


def require_lock(args: argparse.Namespace) -> None:
    """Without its lock every clip looks changed, and a run would replace recordings that are fine."""
    if not LOCK.exists() and not args.force and any(AUDIO_DIR.rglob("*.mp3")):
        sys.exit(
            f"{LOCK.relative_to(ROOT)} is missing, though {args.pack} has recordings. Restore it "
            "from git; --force would record everything again. Nothing was touched."
        )


def print_todo(todo: dict) -> None:
    paths = [job["path"] for items in todo.values() for job in items]
    print(f"{len(paths)} to record", *paths, sep="\n  ")


def select_missing(jobs: dict, extension: str, manifest: dict, lock: dict) -> dict:
    """Jobs without a file, or whose text or voice has changed since the file was made."""

    def is_current(group: str, job: dict) -> bool:
        if not (AUDIO_DIR / f"{clip_file(job['path'])}.{extension}").exists():
            return False
        if group == "passages" and len(
            manifest.get("passageTimings", {}).get(job["id"], [])
        ) != len(job["phrases"]):
            return False
        return lock.get(job["path"]) == fingerprint(job)

    return {group: [j for j in items if not is_current(group, j)] for group, items in jobs.items()}


def write_output(
    source: str, extension: str, files: Files, timings: Timings, wanted: dict, manifest: dict
) -> None:
    """`wanted` holds every job of the groups at hand, whether or not it was made just now."""
    for path, data in files.items():
        file = AUDIO_DIR / f"{clip_file(path)}.{extension}"
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_bytes(data)

    kept = {j["path"]: fingerprint(j) for items in wanted.values() for j in items}
    expected = {AUDIO_DIR / f"{clip_file(path)}.{extension}" for path in kept}
    for group in wanted:
        folder = AUDIO_DIR / group
        for stale in {*folder.rglob("*.mp3"), *folder.rglob("*.wav")} - expected:
            stale.unlink()

    lock = {p: h for p, h in read_json(LOCK).items() if p.split("/")[0] not in wanted}
    LOCK.write_text(json.dumps(dict(sorted({**lock, **kept}.items())), indent=0) + "\n")
    if "passages" in wanted:
        merged = {**manifest.get("passageTimings", {}), **timings}
        ordered = {j["id"]: merged[j["id"]] for j in wanted["passages"]}
        manifest = {"source": source, "extension": extension, "passageTimings": ordered}
        MANIFEST.write_text(json.dumps(manifest) + "\n")
    size_kb = sum(map(len, files.values())) // 1024
    print(
        f"Wrote {len(files)} {source} files ({size_kb} KB) to {AUDIO_DIR.relative_to(ROOT)}, "
        f"kept {len(kept) - len(files)}"
    )


def generate_with_manifest(args: argparse.Namespace) -> None:
    """Every job names its speaker and dialect, and every clip has an entry in the manifest."""
    global AUDIO_DIR, MANIFEST, LOCK
    pair = args.pack
    voices, source = PACK.VOICES, PACK.SOURCE
    AUDIO_DIR = ROOT / "public/audio" / pair
    MANIFEST = ROOT / f"src/languages/{pair}/seed/audioManifest.json"
    LOCK = ROOT / f"src/languages/{pair}/seed/audioLock.json"
    if args.placeholder:
        sys.exit(f"{pair} has no tone placeholders: its clips are synthetic speech.")

    exported = subprocess.run(
        ["node", "scripts/export-audio-jobs.mjs", pair], cwd=ROOT, check=True, capture_output=True
    )
    require_lock(args)
    manifest, lock = read_json(MANIFEST), read_json(LOCK)
    clips, all_timings = manifest.get("clips", {}), manifest.get("passageTimings", {})

    def is_recorded(job: dict) -> bool:
        return clips.get(job["path"], {}).get("source") == "human_recording"

    def with_voice(job: dict) -> dict:
        speakers = job.get("speakerIds") or [job["speakerId"]]
        # What a voice misreads may be spelled for it in another way; the app keeps the real text.
        if normalize := getattr(PACK, "normalize", None):
            if "phrases" in job:
                job = {**job, "phrases": [normalize(phrase) for phrase in job["phrases"]]}
            else:
                job = {**job, "text": normalize(job["text"])}
        return {**job, "voice": "+".join(voices[s] for s in speakers), "voices": voices}

    jobs = {
        group: [with_voice(job) for job in items]
        for group, items in json.loads(exported.stdout).items()
    }
    wanted = {group: items for group, items in jobs.items() if args.only in (None, group)}
    drafts = {g: [j for j in items if not is_recorded(j)] for g, items in wanted.items()}
    todo = drafts if args.force else select_missing(drafts, "mp3", manifest, lock)
    todo = {group: todo.get(group, []) for group in GROUPS}
    if args.dry_run:
        return print_todo(todo)
    try:
        files, timings, ends = asyncio.run(generate_neural(todo, args.concurrency))
    except RecordingsMissing as error:
        sys.exit(f"{error}\n{TRY_AGAIN}")

    for path, data in files.items():
        file = AUDIO_DIR / f"{clip_file(path)}.mp3"
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_bytes(data)
    all_timings.update(timings)

    entries, hashes = {}, {}
    for group, items in jobs.items():
        for job in items:
            path = job["path"]
            if is_recorded(job) or group not in wanted:
                if path in clips:
                    entries[path] = clips[path]
                if path in lock:
                    hashes[path] = lock[path]
                continue
            entries[path] = {
                "path": f"{clip_file(path)}.mp3",
                "source": source,
                "speakerId": "+".join(sorted(set(job.get("speakerIds") or [job["speakerId"]]))),
                "dialect": job["dialect"],
                "speechEndMs": ends.get(path, clips.get(path, {}).get("speechEndMs")),
            }
            hashes[path] = fingerprint(job)
    expected = {AUDIO_DIR / entry["path"] for entry in entries.values()}
    for stale in {*AUDIO_DIR.rglob("*.mp3")} - expected:
        stale.unlink()

    lines = ",\n".join(f"{json.dumps(k)}: {json.dumps(v)}" for k, v in sorted(entries.items()))
    ordered = {j["id"]: all_timings[j["id"]] for j in jobs["passages"] if j["id"] in all_timings}
    MANIFEST.write_text(
        f'{{"clips": {{\n{lines}\n}},\n"passageTimings": {json.dumps(ordered)}}}\n'
    )
    LOCK.write_text(json.dumps(dict(sorted(hashes.items())), indent=0) + "\n")
    size_kb = sum(f.stat().st_size for f in expected if f.exists()) // 1024
    print(f"Wrote {len(files)} clips; {pair} has {len(entries)} in all ({size_kb} KB)")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--pack", choices=pack_ids(), default="he-en")
    parser.add_argument("--placeholder", action="store_true", help="skip edge-tts")
    parser.add_argument("--only", choices=GROUPS, help="generate one group of clips")
    parser.add_argument("--force", action="store_true", help="record existing clips again")
    parser.add_argument(
        "--concurrency", type=int, choices=range(1, 9), metavar="1-8", help="requests at a time"
    )
    parser.add_argument(
        "--dry-run", action="store_true", help="only list what would be recorded; write nothing"
    )
    args = parser.parse_args()
    global PACK
    PACK = load_pack(args.pack)
    args.concurrency = args.concurrency or getattr(PACK, "CONCURRENCY", CONCURRENCY)
    if args.force and not args.dry_run:
        shutil.rmtree(CACHE_DIR, ignore_errors=True)
    if args.pack != "he-en":
        generate_with_manifest(args)
        return

    require_lock(args)
    lock = read_json(LOCK)
    exported = subprocess.run(
        ["node", "scripts/export-audio-jobs.mjs"], cwd=ROOT, check=True, capture_output=True
    )
    jobs = {
        group: [{**job, "voice": PACK.voice_of(group, job, lock)} for job in items]
        for group, items in json.loads(exported.stdout).items()
    }
    manifest = read_json(MANIFEST)
    source = manifest.get("source")
    wanted_source = "placeholder" if args.placeholder else "edge-tts"
    # All clips share the manifest's file type, so one group cannot switch between sources.
    if args.only and source != wanted_source:
        sys.exit(f"--only needs the same source as the existing audio ({source}).")

    wanted = {group: items for group, items in jobs.items() if args.only in (None, group)}
    is_partial = source == wanted_source and not args.force
    missing = (
        select_missing(wanted, manifest["extension"], manifest, lock)
        if is_partial
        else wanted
    )
    todo = {group: missing.get(group, []) for group in GROUPS}
    if args.dry_run:
        return print_todo(todo)

    if not args.placeholder:
        try:
            files, timings, _ = asyncio.run(generate_neural(todo, args.concurrency))
        except (RecordingsMissing, ImportError) as error:
            print(error, file=sys.stderr)
            if source == "edge-tts":
                sys.exit(TRY_AGAIN)
            todo = {group: wanted.get(group, []) for group in GROUPS}
        else:
            write_output("edge-tts", "mp3", files, timings, wanted, manifest)
            return

    write_output("placeholder", "wav", *generate_placeholders(todo), wanted, manifest)


if __name__ == "__main__":
    main()

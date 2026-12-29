#!/usr/bin/env python3
"""Generate the static training audio. Build time only; the app never calls a TTS service.

    pip install -r scripts/requirements.txt
    npm run generate:audio                    # only what is new or changed; the rest stays as it is
    npm run generate:audio -- --only letters  # the same for one group
    npm run generate:audio -- --force         # record everything again
    npm run generate:audio -- --placeholder   # force placeholders (he-en only)
    npm run generate:audio -- --pack he-ar    # another language pair, or he-ru

Writes public/audio/he-en/ and the manifest that carries the phrase timestamps
(src/languages/he-en/seed/audioManifest.json). Commit both, and scripts/seed-audio-lock.json,
which remembers the text and voice of every clip, so that an edited text is recorded again.

The other pairs keep one manifest beside their audio (public/audio/<pair>/manifest.json) that says for every
clip which file it is, who speaks and in which dialect. To use a human recording, put the file in
the folder and set the clip's `path`, `speakerId` and `"source": "human_recording"`; this script
never touches such a clip again. For a passage, also correct its `passageTimings`.

Placeholders are WAV files with soft cues instead of speech. They need no dependencies and
exist only so that the app runs end to end. They never replace existing neural audio unless
--placeholder is given.
"""

import argparse
import array
import asyncio
import base64
import hashlib
import io
import json
import math
import os
import shutil
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
# `main` points these at the chosen pair.
AUDIO_DIR = ROOT / "public/audio/he-en"
MANIFEST = ROOT / "src/languages/he-en/seed/audioManifest.json"
LOCK = ROOT / "scripts/seed-audio-lock.json"

HE_AR_VOICES = {
    "jo-f1": "ar-JO-SanaNeural",
    "jo-m1": "ar-JO-TaimNeural",
    "lb-f1": "ar-LB-LaylaNeural",
    "lb-m1": "ar-LB-RamiNeural",
    # Only for the hard g of Bedouin speech, which the others cannot say.
    "eg-f1": "ar-EG-SalmaNeural",
}
# Only two Russian voices exist. Sound pairs need more speakers than that, so each of them also
# speaks at another pitch and pace: `voice@pitch,rate`.
HE_RU_VOICES = {
    "ru-f1": "ru-RU-SvetlanaNeural",
    "ru-m1": "ru-RU-DmitryNeural",
    "ru-f1-low": "ru-RU-SvetlanaNeural@-25Hz,-15%",
    "ru-m1-high": "ru-RU-DmitryNeural@+20Hz,-5%",
}
# Pairs with a manifest beside the audio, and what their synthetic clips are: a stand-in until
# someone records them, or good enough to learn from.
MANIFEST_PAIRS = {
    "he-ar": {"voices": HE_AR_VOICES, "source": "synthetic_placeholder"},
    "he-ru": {"voices": HE_RU_VOICES, "source": "synthetic_voice"},
}
VOICES = {
    "us-m1": "en-US-GuyNeural",
    "us-f1": "en-US-JennyNeural",
    "gb-m1": "en-GB-OliverNeural",
    "gb-f1": "en-GB-HollieNeural",
    "au-m1": "en-AU-WilliamMultilingualNeural",
    "ca-f1": "en-CA-ClaraNeural",
}
WORD_VOICE = VOICES["us-f1"]
PASSAGE_VOICES = {
    "first-hour": VOICES["us-f1"],
    "wrong-bus": VOICES["us-m1"],
    "one-word": VOICES["us-m1"],
    "island-winter": VOICES["us-f1"],
    "bag-on-train": VOICES["us-m1"],
    "seven-shirts": VOICES["us-f1"],
}
# Groups that `--only` can generate on their own.
CLIP_GROUPS = ["words", "hvpt", "patterns", "foundations", "letters", "probe"]
GROUPS = [*CLIP_GROUPS, "passages"]
# Shared out, so that a learner hears patterns, foundations and letters from two speakers.
PATTERN_VOICES = [VOICES["us-f1"], VOICES["us-m1"]]
# Slightly slower than native pace: passages land near 155 wpm at 1.0x.
RATE = "-10%"
CONCURRENCY = 4
# The service drops some requests, and a voice can be out of order for minutes. A run gives up
# soon and says what is missing; the next one goes on from there.
RETRY_PAUSES_S = [2, 5, 10]
ATTEMPT_TIMEOUT_S = 20
# Longer readings are recorded in parts, so that a dropped request costs little.
MAX_PART_CHARS = 90
PAUSE_BETWEEN_PARTS_MS = 480
UNFINISHED_DIR = Path(tempfile.gettempdir()) / "safote-audio"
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
    return timings


def voice_of(group: str, job: dict, lock: dict) -> str:
    if group == "words":
        return WORD_VOICE
    if group == "hvpt":
        return VOICES[job["speakerId"]]
    if group == "passages":
        return PASSAGE_VOICES[job["id"]]
    # A clip keeps the voice it has. A new one is assigned by its name, not by its position,
    # so that adding content never changes what is already there.
    if job["path"] in lock:
        return lock[job["path"]].split()[0]
    return PATTERN_VOICES[sum(job["path"].encode()) % len(PATTERN_VOICES)]


def job_text(job: dict) -> str:
    return " ".join(job["phrases"]) if "phrases" in job else job["text"]


def fingerprint(job: dict) -> str:
    """The clip's voice, and a short hash of what it says and how fast."""
    text = hashlib.sha256(f"{RATE}|{job_text(job)}".encode()).hexdigest()[:12]
    return f"{job['voice']} {text}"


def speech_end_ms(boundaries: list[dict]) -> int:
    last = boundaries[-1]
    return (last["offset"] + last["duration"]) // TICKS_PER_MS


async def generate_neural(jobs: dict) -> tuple[Files, Timings, dict[str, int]]:
    """Also returns when speech ends in each clip, because clips go on in silence."""
    import edge_tts
    from edge_tts import network

    # edge-tts trusts only its bundled CAs; also accept the machine's own (corporate proxies).
    if ca_file := os.environ.get("SSL_CERT_FILE"):
        network.SSL_CTX.load_verify_locations(ca_file)

    slots = asyncio.Semaphore(CONCURRENCY)
    failures: list[str] = []

    async def speak_once(text: str, voice: str) -> tuple[bytes, list[dict]]:
        name, _, setting = voice.partition("@")
        pitch, rate = setting.split(",") if setting else ("+0Hz", RATE)
        audio, boundaries = b"", []
        stream = edge_tts.Communicate(
            text, name, rate=rate, pitch=pitch, boundary="WordBoundary"
        ).stream()
        async for chunk in stream:
            if chunk["type"] == "audio":
                audio += chunk["data"]
            else:
                boundaries.append(chunk)
        return audio, boundaries

    async def speak(text: str, voice: str) -> tuple[bytes, list[dict]]:
        # An interrupted run goes on from here instead of starting over.
        key = hashlib.sha256(f"{voice}|{RATE}|{text}".encode()).hexdigest()
        part = UNFINISHED_DIR / f"{key}.json"
        if part.exists():
            saved = json.loads(part.read_text())
            return base64.b64decode(saved["audio"]), saved["boundaries"]
        async with slots:
            for pause in [*RETRY_PAUSES_S, None]:
                try:
                    audio, boundaries = await asyncio.wait_for(
                        speak_once(text, voice), ATTEMPT_TIMEOUT_S
                    )
                    break
                except Exception as error:  # noqa: BLE001 - reported below
                    if pause is None:
                        failures.append(f"{voice} | {text} | {type(error).__name__}: {error}")
                        return b"", []
                    await asyncio.sleep(pause)
        UNFINISHED_DIR.mkdir(parents=True, exist_ok=True)
        saved = {"audio": base64.b64encode(audio).decode(), "boundaries": boundaries}
        part.write_text(json.dumps(saved))
        return audio, boundaries

    def stop_on_failures() -> None:
        if failures:
            listed = "\n".join(failures)
            raise RuntimeError(f"{len(failures)} recordings failed; run again for them:\n{listed}")

    await speak("ready", WORD_VOICE)  # fail fast when the service is unreachable
    stop_on_failures()

    clips = [
        (j["path"], j["text"], j["voice"]) for group in CLIP_GROUPS for j in jobs.get(group, [])
    ]
    dialogues = [p for p in jobs["passages"] if "speakerIds" in p]
    # Everything is tried before a failure stops the run, so that the next one has less to do.
    parts = [part for dialogue in dialogues for part in parts_of(dialogue)]
    spoken_clips, *_ = await asyncio.gather(
        asyncio.gather(*(speak(t, v) for _, t, v in clips)),
        *(speak(" ".join(phrases), voice) for voice, phrases in parts),
    )
    stop_on_failures()
    files = {path: audio for (path, _, _), (audio, _) in zip(clips, spoken_clips)}
    ends = {path: speech_end_ms(b) for (path, _, _), (_, b) in zip(clips, spoken_clips)}

    timings: Timings = {}
    for dialogue in dialogues:
        files[dialogue["path"]], timings[dialogue["id"]] = await speak_turns(dialogue, speak)
        ends[dialogue["path"]] = timings[dialogue["id"]][-1][1]

    passages = [p for p in jobs["passages"] if "speakerIds" not in p]
    spoken_passages = await asyncio.gather(
        *(speak(job_text(p), p["voice"]) for p in passages)
    )
    stop_on_failures()
    for passage, (audio, boundaries) in zip(passages, spoken_passages):
        files[passage["path"]] = audio
        timings[passage["id"]] = align_phrases(passage["phrases"], boundaries)
        ends[passage["path"]] = speech_end_ms(boundaries)
    return files, timings, ends


def parts_of(job: dict) -> list[tuple[str, list[str]]]:
    """Runs of phrases by one voice. A long run is divided after a sentence."""
    parts: list[tuple[str, list[str]]] = []
    for speaker, phrase in zip(job["speakerIds"], job["phrases"]):
        voice = job["voices"][speaker]
        if parts and parts[-1][0] == voice:
            phrases = parts[-1][1]
            is_sentence_over = phrases[-1].rstrip("»\"")[-1] in ".?!"
            if not is_sentence_over or len(" ".join([*phrases, phrase])) <= MAX_PART_CHARS:
                phrases.append(phrase)
                continue
        parts.append((voice, [phrase]))
    return parts


async def speak_turns(job: dict, speak) -> tuple[bytes, list[tuple[int, int]]]:
    """Reads the parts of a passage one by one and joins them."""
    parts = parts_of(job)
    recordings = await asyncio.gather(*(speak(" ".join(p), voice) for voice, p in parts))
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
    speakers = list(VOICES)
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


def select_missing(jobs: dict, extension: str, manifest: dict, lock: dict) -> dict:
    """Jobs without a file, or whose text or voice has changed since the file was made."""

    def is_current(group: str, job: dict) -> bool:
        if not (AUDIO_DIR / f"{job['path']}.{extension}").exists():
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
        file = AUDIO_DIR / f"{path}.{extension}"
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_bytes(data)

    kept = {j["path"]: fingerprint(j) for items in wanted.values() for j in items}
    expected = {AUDIO_DIR / f"{path}.{extension}" for path in kept}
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
    voices, source = MANIFEST_PAIRS[pair]["voices"], MANIFEST_PAIRS[pair]["source"]
    AUDIO_DIR = ROOT / "public/audio" / pair
    MANIFEST = AUDIO_DIR / "manifest.json"
    LOCK = ROOT / f"scripts/seed-audio-lock.{pair}.json"
    if args.placeholder:
        sys.exit(f"{pair} has no tone placeholders: its clips are synthetic speech.")

    exported = subprocess.run(
        ["node", "scripts/export-audio-jobs.mjs", pair], cwd=ROOT, check=True, capture_output=True
    )
    manifest, lock = read_json(MANIFEST), read_json(LOCK)
    clips, all_timings = manifest.get("clips", {}), manifest.get("passageTimings", {})

    def is_recorded(job: dict) -> bool:
        return clips.get(job["path"], {}).get("source") == "human_recording"

    def with_voice(job: dict) -> dict:
        speakers = job.get("speakerIds") or [job["speakerId"]]
        return {**job, "voice": "+".join(voices[s] for s in speakers), "voices": voices}

    jobs = {
        group: [with_voice(job) for job in items]
        for group, items in json.loads(exported.stdout).items()
    }
    wanted = {group: items for group, items in jobs.items() if args.only in (None, group)}
    drafts = {g: [j for j in items if not is_recorded(j)] for g, items in wanted.items()}
    if args.force:
        shutil.rmtree(UNFINISHED_DIR, ignore_errors=True)
    todo = drafts if args.force else select_missing(drafts, "mp3", manifest, lock)
    todo = {group: todo.get(group, []) for group in GROUPS}
    files, timings, ends = asyncio.run(generate_neural(todo))

    for path, data in files.items():
        file = AUDIO_DIR / f"{path}.mp3"
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_bytes(data)
    shutil.rmtree(UNFINISHED_DIR, ignore_errors=True)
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
                "path": f"{path}.mp3",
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
    parser.add_argument("--pack", choices=["he-en", *MANIFEST_PAIRS], default="he-en")
    parser.add_argument("--placeholder", action="store_true", help="skip edge-tts")
    parser.add_argument("--only", choices=GROUPS, help="generate one group of clips")
    parser.add_argument("--force", action="store_true", help="record existing clips again")
    args = parser.parse_args()
    if args.pack in MANIFEST_PAIRS:
        generate_with_manifest(args)
        return

    lock = read_json(LOCK)
    exported = subprocess.run(
        ["node", "scripts/export-audio-jobs.mjs"], cwd=ROOT, check=True, capture_output=True
    )
    jobs = {
        group: [{**job, "voice": voice_of(group, job, lock)} for job in items]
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

    if not args.placeholder:
        try:
            files, timings, _ = asyncio.run(generate_neural(todo))
        except ValueError:
            raise  # content does not match the audio: a real defect, not an outage
        except Exception as error:  # noqa: BLE001 - missing package, network or service failure
            print(f"edge-tts is unavailable: {error!r}", file=sys.stderr)
            if source == "edge-tts":
                sys.exit("Keeping the existing neural audio.")
            todo = {group: wanted.get(group, []) for group in GROUPS}
        else:
            write_output("edge-tts", "mp3", files, timings, wanted, manifest)
            shutil.rmtree(UNFINISHED_DIR, ignore_errors=True)
            return

    write_output("placeholder", "wav", *generate_placeholders(todo), wanted, manifest)


if __name__ == "__main__":
    main()

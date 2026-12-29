#!/usr/bin/env python3
"""Generate the static he-en training audio. Build time only; the app never calls a TTS service.

    pip install -r scripts/requirements.txt
    npm run generate:audio                    # neural voices, or placeholders if unreachable
    npm run generate:audio -- --placeholder   # force placeholders
    npm run generate:audio -- --only foundations   # one group; every other clip stays as it is

Writes public/audio/he-en/ and the manifest that carries the phrase timestamps
(src/languages/he-en/seed/audioManifest.json). Commit both.

Placeholders are WAV files with soft cues instead of speech. They need no dependencies and
exist only so that the app runs end to end. They never replace existing neural audio unless
--placeholder is given.
"""

import argparse
import array
import asyncio
import io
import json
import math
import os
import subprocess
import sys
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT / "public/audio/he-en"
MANIFEST = ROOT / "src/languages/he-en/seed/audioManifest.json"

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
}
# Groups of single clips that `--only` can generate on their own.
CLIP_GROUPS = ["words", "hvpt", "patterns", "foundations"]
# Taken in turn, so that a learner hears patterns and foundations from more than one speaker.
PATTERN_VOICES = [VOICES["us-f1"], VOICES["us-m1"]]
# Slightly slower than native pace: passages land near 155 wpm at 1.0x.
RATE = "-10%"
CONCURRENCY = 6
TICKS_PER_MS = 10_000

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


async def generate_neural(jobs: dict) -> tuple[Files, Timings]:
    import edge_tts
    from edge_tts import network

    # edge-tts trusts only its bundled CAs; also accept the machine's own (corporate proxies).
    if ca_file := os.environ.get("SSL_CERT_FILE"):
        network.SSL_CTX.load_verify_locations(ca_file)

    slots = asyncio.Semaphore(CONCURRENCY)

    async def speak(text: str, voice: str) -> tuple[bytes, list[dict]]:
        async with slots:
            audio, boundaries = b"", []
            stream = edge_tts.Communicate(text, voice, rate=RATE, boundary="WordBoundary").stream()
            async for chunk in stream:
                if chunk["type"] == "audio":
                    audio += chunk["data"]
                else:
                    boundaries.append(chunk)
            return audio, boundaries

    await speak("ready", WORD_VOICE)  # fail fast when the service is unreachable

    clips = [(j["path"], j["text"], WORD_VOICE) for j in jobs["words"]]
    clips += [(j["path"], j["text"], VOICES[j["speakerId"]]) for j in jobs["hvpt"]]
    clips += [
        (j["path"], j["text"], PATTERN_VOICES[i % len(PATTERN_VOICES)])
        for group in ("patterns", "foundations")
        for i, j in enumerate(jobs[group])
    ]
    spoken_clips = await asyncio.gather(*(speak(t, v) for _, t, v in clips))
    files = {path: audio for (path, _, _), (audio, _) in zip(clips, spoken_clips)}

    timings: Timings = {}
    passages = jobs["passages"]
    spoken_passages = await asyncio.gather(
        *(speak(" ".join(p["phrases"]), PASSAGE_VOICES[p["id"]]) for p in passages)
    )
    for passage, (audio, boundaries) in zip(passages, spoken_passages):
        files[passage["path"]] = audio
        timings[passage["id"]] = align_phrases(passage["phrases"], boundaries)
    return files, timings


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

    for job in [*jobs["patterns"], *jobs["foundations"]]:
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


def write_output(
    source: str, extension: str, files: Files, timings: Timings, only: str | None = None
) -> None:
    expected = {AUDIO_DIR / f"{path}.{extension}": data for path, data in files.items()}
    for file, data in expected.items():
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_bytes(data)
    folder = AUDIO_DIR / only if only else AUDIO_DIR
    for stale in {*folder.rglob("*.mp3"), *folder.rglob("*.wav")} - expected.keys():
        stale.unlink()
    if only is None:
        manifest = {"source": source, "extension": extension, "passageTimings": timings}
        MANIFEST.write_text(json.dumps(manifest) + "\n")
    size_kb = sum(map(len, files.values())) // 1024
    print(f"Wrote {len(files)} {source} files ({size_kb} KB) to {AUDIO_DIR.relative_to(ROOT)}")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--placeholder", action="store_true", help="skip edge-tts")
    parser.add_argument("--only", choices=CLIP_GROUPS, help="generate one group of clips")
    args = parser.parse_args()

    exported = subprocess.run(
        ["node", "scripts/export-audio-jobs.mjs"], cwd=ROOT, check=True, capture_output=True
    )
    jobs = json.loads(exported.stdout)
    # All clips share the manifest's file type, so one group cannot switch between sources.
    source = json.loads(MANIFEST.read_text())["source"] if MANIFEST.exists() else None
    if args.only:
        if source != ("placeholder" if args.placeholder else "edge-tts"):
            sys.exit(f"--only needs the same source as the existing audio ({source}).")
        jobs = {group: clips if group == args.only else [] for group, clips in jobs.items()}

    if not args.placeholder:
        try:
            files, timings = asyncio.run(generate_neural(jobs))
        except ValueError:
            raise  # content does not match the audio: a real defect, not an outage
        except Exception as error:  # noqa: BLE001 - missing package, network or service failure
            print(f"edge-tts is unavailable: {error!r}", file=sys.stderr)
            if source == "edge-tts":
                sys.exit("Keeping the existing neural audio.")
        else:
            write_output("edge-tts", "mp3", files, timings, args.only)
            return

    write_output("placeholder", "wav", *generate_placeholders(jobs), args.only)


if __name__ == "__main__":
    main()

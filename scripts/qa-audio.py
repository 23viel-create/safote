#!/usr/bin/env python3
"""Check the recordings of a language, in about a minute. Changes nothing.

    python3 scripts/qa-audio.py --pack he-xx --skip-asr          # every clip: whole, heard, in time
    python3 scripts/qa-audio.py --pack he-xx                     # and two stories by recognition
    python3 scripts/qa-audio.py --pack he-xx --stories a,b       # these stories instead
    python3 scripts/qa-audio.py --pack he-xx --pairs ship:sheep  # sound pairs, by their formants
    python3 scripts/qa-audio.py --pack he-xx --voices            # are the pack's voices different people?
    python3 scripts/qa-audio.py --pack he-xx --voices fil-PH     # and all others of a locale, or names

Needs ffmpeg and numpy. `--pairs` also needs praat-parselmouth, `--voices` edge-tts and the
network, and recognition faster-whisper; a check whose package is missing is reported as skipped.

`--pairs` takes words of the sound drill as they are recorded or named (`ship:sheep`), or whole clips
(`words/a:words/b`). It shows numbers and
does not judge: whether two vowels are the right ones is for someone who knows the language.
Recognition corrects small errors silently, so it can show that a story is read as it is written,
and nothing about single sounds. It is off for packs with `ASR_LANGUAGE = None`.
"""

import argparse
import asyncio
import difflib
import hashlib
import importlib.util
import json
import os
import re
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
SAMPLE_RATE = 16_000
# Peaks of the 16-bit scale: below this nobody hears anything.
MIN_PEAK = 1500
MAX_ONSET_MS = 700
MIN_LENGTH_MS = 250
# Two recordings of one text that match this closely are one voice under two names.
SAME_VOICE_CORRELATION = 0.9
MIN_STORY_MATCH = 0.85


def load_script(name: str, path: Path):
    spec = importlib.util.spec_from_file_location(name, path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


generator = load_script("generate_seed_audio", ROOT / "scripts/generate-seed-audio.py")


def decode(source: Path | bytes) -> np.ndarray:
    is_file = isinstance(source, Path)
    done = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(source) if is_file else "pipe:0",
         "-ar", str(SAMPLE_RATE), "-ac", "1", "-f", "s16le", "pipe:1"],
        input=None if is_file else source, capture_output=True,
    )
    if done.returncode or done.stderr:
        raise ValueError(done.stderr.decode(errors="replace").strip()[:120] or "does not decode")
    return np.frombuffer(done.stdout, dtype=np.int16).astype(np.float32)


def onset_ms(samples: np.ndarray) -> float:
    """When the clip rises above a twentieth of its peak."""
    return float(np.argmax(np.abs(samples) > np.abs(samples).max() / 20)) * 1000 / SAMPLE_RATE


class Report:
    def __init__(self) -> None:
        self.has_failed = False

    def result(self, title: str, problems: list[str], detail: str = "") -> None:
        self.has_failed |= bool(problems)
        print(f"  {'✗' if problems else '✓'} {title}{f' ({detail})' if detail else ''}", flush=True)
        for problem in problems[:20]:
            print(f"      {problem}")
        if len(problems) > 20:
            print(f"      … and {len(problems) - 20} more")

    @staticmethod
    def skipped(title: str, reason: str) -> None:
        print(f"  – {title}: skipped, {reason}")


def check_clips(pair: str, jobs: dict, report: Report) -> None:
    folder = ROOT / "public/audio" / pair
    clips = json.loads((ROOT / f"src/languages/{pair}/seed/audioManifest.json").read_text()).get("clips", {})
    asked = {
        job["path"]: clips.get(job["path"], {}).get("path", f"{generator.clip_file(job['path'])}.mp3")
        for items in jobs.values() for job in items
    }
    files = {file.relative_to(folder).as_posix() for file in folder.rglob("*") if file.is_file()}
    report.result(
        "one file for every clip",
        [f"missing: {path}" for path in sorted({*asked.values()} - files)]
        + [f"nobody asks for: {path}" for path in sorted(files - {*asked.values()})],
        f"{len(files)} files",
    )

    def measure(item: tuple[str, str]) -> tuple[str, dict]:
        clip, path = item
        file = folder / path
        if not file.exists():
            return clip, {}
        found = {"hash": hashlib.sha256(file.read_bytes()).hexdigest()}
        try:
            samples = decode(file)
        except ValueError as error:
            return clip, {**found, "error": str(error)}
        found |= {"ms": len(samples) * 1000 / SAMPLE_RATE, "peak": float(np.abs(samples).max(initial=0))}
        return clip, {**found, "onset": onset_ms(samples) if found["peak"] else 0.0}

    with ThreadPoolExecutor(max_workers=os.cpu_count()) as pool:
        measured = {clip: found for clip, found in pool.map(measure, asked.items()) if found}
    heard = {clip: found for clip, found in measured.items() if "error" not in found}
    report.result(
        "every clip decodes",
        [f"{clip}: {found['error']}" for clip, found in measured.items() if "error" in found],
        f"{len(heard)} of {len(asked)}",
    )
    report.result(
        "every clip is heard",
        [f"{clip}: peak {f['peak']:.0f}, {f['ms']:.0f} ms" for clip, f in heard.items()
         if f["peak"] < MIN_PEAK or f["ms"] < MIN_LENGTH_MS],
        f"quietest peak {min((f['peak'] for f in heard.values()), default=0) / 32768:.0%}",
    )
    onsets = [f["onset"] for f in heard.values()] or [0]
    report.result(
        f"speech starts within {MAX_ONSET_MS} ms",
        [f"{clip}: {f['onset']:.0f} ms" for clip, f in heard.items() if f["onset"] > MAX_ONSET_MS],
        f"median {np.median(onsets):.0f} ms, latest {max(onsets):.0f} ms",
    )
    late = [
        f"{clip}: ends at {entry['speechEndMs']} ms, the file at {heard[clip]['ms']:.0f} ms"
        for clip, entry in clips.items()
        if clip in heard and (entry.get("speechEndMs") or 0) > heard[clip]["ms"] + 60
    ]
    report.result("no clip is cut before its last word ends", late)

    # One recording for two texts or two speakers is a mistake.
    by_hash: dict[str, list[str]] = {}
    said = {job["path"]: (generator.job_text(job), str(job.get("speakerIds") or job.get("speakerId"))) for items in jobs.values() for job in items}
    for clip, found in measured.items():
        by_hash.setdefault(found["hash"], []).append(clip)
    report.result(
        "no recording stands for two texts or two speakers",
        [" = ".join(same) for same in by_hash.values() if len({said[clip] for clip in same}) > 1],
    )


def check_voice_list(voices: dict[str, str], report: Report) -> None:
    speakers: dict[str, list[str]] = {}
    for speaker, voice in voices.items():
        speakers.setdefault(voice, []).append(speaker)
    shared = [f"{' = '.join(names)} ({voice})" for voice, names in speakers.items() if len(names) > 1]
    people = len({voice.split('@')[0] for voice in voices.values()})
    report.result("speakers and voices", [], f"{len(voices)} speakers, {people} voices{'; same voice: ' + ', '.join(shared) if shared else ''}")


def similarity(a: np.ndarray, b: np.ndarray) -> float:
    """The best match of two recordings, whatever their offset: 1 for the same waveform."""
    size = 1 << int(np.ceil(np.log2(len(a) + len(b))))
    match = np.fft.irfft(np.fft.rfft(a, size) * np.conj(np.fft.rfft(b, size)), size)
    return float(np.abs(match).max() / (np.linalg.norm(a) * np.linalg.norm(b) or 1))


def check_voices(candidates: str, voices: dict[str, str], text: str, report: Report) -> None:
    title = "the voices are different people"
    try:
        import edge_tts
        from edge_tts import network
    except ImportError:
        return report.skipped(title, "edge-tts is not installed")
    if ca_file := os.environ.get("SSL_CERT_FILE"):
        network.SSL_CTX.load_verify_locations(ca_file)

    async def record(voice: str, slots: asyncio.Semaphore) -> bytes | None:
        async with slots:
            for _ in range(3):
                try:
                    chunks = edge_tts.Communicate(text, voice).stream()
                    audio = await asyncio.wait_for(_collect(chunks), 20)
                    if audio:
                        return audio
                except Exception:  # noqa: BLE001 - a voice that never answers is reported
                    await asyncio.sleep(1)
        return None

    async def _collect(chunks) -> bytes:
        return b"".join([chunk["data"] async for chunk in chunks if chunk["type"] == "audio"])

    async def run() -> dict[str, bytes | None]:
        names = sorted({voice.split("@")[0] for voice in voices.values()})
        if "Neural" in candidates:
            names += candidates.split(",")
        elif candidates:
            offered = await edge_tts.list_voices()
            names += [v["ShortName"] for v in offered if v["Locale"].lower().startswith(candidates.lower())]
        names = sorted({*names})
        slots = asyncio.Semaphore(4)
        return dict(zip(names, await asyncio.gather(*(record(name, slots) for name in names))))

    recorded = {name: audio and decode(audio) for name, audio in asyncio.run(run()).items()}
    names = [name for name, samples in recorded.items() if samples is not None]
    same = [
        f"{a} = {b}" for i, a in enumerate(names) for b in names[i + 1 :]
        if similarity(recorded[a], recorded[b]) > SAME_VOICE_CORRELATION
    ]
    silent = [f"{name} does not answer" for name in recorded if name not in names]
    report.result(title, same + silent, f"{', '.join(names)}; said: {text}")


def formants(file: Path, is_low_voice: bool) -> tuple[float, list[str]]:
    import parselmouth

    with tempfile.NamedTemporaryFile(suffix=".wav") as wav:
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(file), "-ar", "16000", "-ac", "1", wav.name], check=True)
        sound = parselmouth.Sound(wav.name)
    loudness = sound.to_intensity(75, 0.005)
    times = loudness.xs()[loudness.values[0] > loudness.values[0].max() - 30]
    track = sound.to_formant_burg(0.005, 5, 5000 if is_low_voice else 5500, 0.025)
    voicing = sound.to_harmonicity_cc(0.005)
    points = []
    for time in np.linspace(times[0], times[-1], 12):
        first, second = track.get_value_at_time(1, time), track.get_value_at_time(2, time)
        is_vowel = (voicing.get_value(time) or 0) > 3 and first == first
        points.append(f"{first:.0f}/{second:.0f}" if is_vowel else "–")
    return times[-1] - times[0], points


def show_pairs(pair: str, pairs: list[str], jobs: dict, report: Report) -> None:
    title = "sound pairs by formants"
    if importlib.util.find_spec("parselmouth") is None:
        return report.skipped(title, "praat-parselmouth is not installed")
    every = {job["path"]: job for items in jobs.values() for job in items}
    folder = ROOT / "public/audio" / pair
    unknown = []
    for name in pairs:
        ids = name.split(":")
        if all(clip in every for clip in ids):
            chosen = ids
        else:
            # A clip of the sound drill is named by its word and speaker: `hvpt/ship_us-m1`.
            chosen = list(dict.fromkeys(
                job["path"] for part in ids for job in jobs["hvpt"]
                if part in (job["text"], job["path"].removeprefix("hvpt/").rsplit("_", 1)[0])
            ))
        if not chosen:
            unknown.append(f"no clip for {name}")
            continue
        print(f"      {name}: length, then F1/F2 in Hz through the word")
        for clip in chosen:
            speaker = every[clip].get("speakerId", "")
            is_low = bool(re.search(r"(^|-)h?m\d*(-|$)", speaker))
            length, points = formants(folder / f"{generator.clip_file(clip)}.mp3", is_low)
            print(f"        {clip:34} {length:.2f}s  {' '.join(points)}")
    report.result(title, unknown, "to be judged by someone who knows the sounds")


def check_stories(pair: str, stories: list[str], jobs: dict, language: str, model_name: str, report: Report) -> None:
    title = "stories by speech recognition"
    try:
        from faster_whisper import WhisperModel
    except ImportError:
        return report.skipped(title, "faster-whisper is not installed")
    passages = {job["id"]: job for job in jobs["passages"]}
    unknown = [f"no story {name}; there are {', '.join(passages)}" for name in stories if name not in passages]
    # The shortest ones say as much as the rest.
    chosen = [passages[name] for name in stories if name in passages] or sorted(
        passages.values(), key=lambda job: len(generator.job_text(job))
    )[:2]
    model = WhisperModel(model_name, compute_type="int8", cpu_threads=os.cpu_count() or 4)
    problems = [*unknown]
    for job in chosen:
        file = ROOT / "public/audio" / pair / f"{generator.clip_file(job['path'])}.mp3"
        segments, _ = model.transcribe(decode(file) / 32768, language=language, beam_size=1)
        heard = generator.letters(" ".join(segment.text for segment in segments))
        # Marks for stress or vowels are for the voice, and recognition does not write them.
        written = generator.letters(re.sub(r"[\u0300-\u036f\u0591-\u05c7\u064b-\u0652]", "", generator.job_text(job)))
        match = difflib.SequenceMatcher(None, written, heard, autojunk=False).ratio()
        print(f"      {job['id']}: {match:.0%} of the letters")
        if match < MIN_STORY_MATCH:
            problems.append(f"{job['id']}: heard as {heard[:160]}")
    report.result(title, problems, model_name)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--pack", choices=generator.pack_ids(), required=True)
    parser.add_argument("--skip-asr", action="store_true", help="no speech recognition")
    parser.add_argument("--stories", default="", help="passage ids for recognition; otherwise the two shortest")
    parser.add_argument("--pairs", default="", help="sound pairs or clips to measure, such as ship:sheep")
    parser.add_argument("--voices", nargs="?", const="", metavar="LOCALE|NAMES", help="only compare voices, before recording")
    parser.add_argument("--model", default="small", help="faster-whisper model")
    args = parser.parse_args()
    pack = generator.load_pack(args.pack)
    exported = subprocess.run(
        ["node", "scripts/export-audio-jobs.mjs", args.pack], cwd=ROOT, check=True, capture_output=True
    )
    jobs = json.loads(exported.stdout)
    report = Report()
    print(f"\n{args.pack}")
    check_voice_list(pack.VOICES, report)
    if args.voices is not None:
        text = generator.join(jobs["passages"][0]["phrases"][:2])
        check_voices(args.voices, pack.VOICES, text, report)
    else:
        check_clips(args.pack, jobs, report)
        if args.pairs:
            show_pairs(args.pack, args.pairs.split(","), jobs, report)
        language = getattr(pack, "ASR_LANGUAGE", args.pack.removeprefix("he-"))
        if args.skip_asr or language is None:
            report.skipped("stories by speech recognition", "as asked" if args.skip_asr else "it proves nothing for this language")
        else:
            stories = [name for name in args.stories.split(",") if name]
            check_stories(args.pack, stories, jobs, language, args.model, report)
    print(f"\n{'Something is wrong' if report.has_failed else 'All good'}")
    sys.exit(report.has_failed)


if __name__ == "__main__":
    main()

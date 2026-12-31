"""English (`he-en`): who speaks in its clips. See `scripts/packs/README.md`."""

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
    "monday-meeting": VOICES["us-m1"],
    "music-at-ten": VOICES["us-m1"],
    "too-much-salt": VOICES["us-f1"],
    "second-price": VOICES["us-m1"],
    "last-shop": VOICES["us-m1"],
    "four-pages": VOICES["us-f1"],
}
# Shared out, so that a learner hears patterns, foundations and letters from two speakers.
PATTERN_VOICES = [VOICES["us-f1"], VOICES["us-m1"]]
CONCURRENCY = 4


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

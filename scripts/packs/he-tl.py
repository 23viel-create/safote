"""Tagalog (`he-tl`): who speaks in its clips. See `scripts/packs/README.md`."""

# There are two Filipino voices, one man and one woman. For the word pairs each is also raised and
# hurried a little, so that a learner hears a word in four ways and not in two.
VOICES = {
    "fil-m": "fil-PH-AngeloNeural",
    "fil-f": "fil-PH-BlessicaNeural",
    "fil-m2": "fil-PH-AngeloNeural@+18Hz,+6%",
    "fil-f2": "fil-PH-BlessicaNeural@-22Hz,-6%",
}
SOURCE = "synthetic_voice"
CONCURRENCY = 4

"""Hebrew (`he-he`): who speaks in its clips. See `scripts/packs/README.md`."""

# Only two Hebrew voices exist, so each also speaks at another pitch and pace. They read what the
# vowel points say, errors included, so the text they get is pointed wherever plain spelling would
# let them guess; the points come from the sources in src/languages/he-he/seed.
VOICES = {
    "he-f1": "he-IL-HilaNeural",
    "he-m1": "he-IL-AvriNeural",
    "he-f1-low": "he-IL-HilaNeural@-25Hz,-15%",
    "he-m1-high": "he-IL-AvriNeural@+20Hz,-5%",
}
SOURCE = "synthetic_voice"
CONCURRENCY = 3

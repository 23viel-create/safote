"""Thai (`he-th`): who speaks in its clips. See `scripts/packs/README.md`."""

# The service has two Thai voices, a woman and a man. `th-TH-AcharaNeural` appears in lists of Azure,
# but this service does not offer it and refuses it (close code 1007). The multilingual voices read
# Thai without its tones. So the two real people are varied in pitch and pace for listening
# exercises, and only there: stories and sentences are in their own voices.
VOICES = {
    "th-f": "th-TH-PremwadeeNeural",
    "th-m": "th-TH-NiwatNeural",
    "th-f-low": "th-TH-PremwadeeNeural@-25Hz,-12%",
    "th-m-high": "th-TH-NiwatNeural@+20Hz,-5%",
}
SOURCE = "synthetic_voice"
# Premwadee's connection drops often, and more often when more is asked at once.
CONCURRENCY = 3
UNSPACED = True
# In signs, and only after a sentence: the jobs say where one ends.
MAX_PART_CHARS = 220

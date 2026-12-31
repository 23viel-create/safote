"""Amharic (`he-am`): who speaks in its clips. See `scripts/packs/README.md`."""

# The only two Amharic voices, each also at another pitch and pace. They read every spelling in one
# way and ignore the sign for a long consonant, so their clips are drafts: see `RESPELLED` in
# src/languages/he-am/seed/audioJobs.ts for the pairs in which that length is the point.
VOICES = {
    "am-f1": "am-ET-MekdesNeural",
    "am-m1": "am-ET-AmehaNeural",
    "am-f1-low": "am-ET-MekdesNeural@-25Hz,-15%",
    "am-m1-high": "am-ET-AmehaNeural@+20Hz,-5%",
}
SOURCE = "synthetic_placeholder"
CONCURRENCY = 4
# Speech recognition is not reliable enough here to say anything about a clip.
ASR_LANGUAGE = None

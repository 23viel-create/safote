"""Greek (`he-el`): who speaks in its clips. See `scripts/packs/README.md`."""

# The service has two voices for Greek, and they are two different people. So the four speakers of
# the sound pairs are these two, each also varied in pitch and pace.
VOICES = {
    "el-f1": "el-GR-AthinaNeural",
    "el-m1": "el-GR-NestorasNeural",
    "el-f2": "el-GR-AthinaNeural@-25Hz,-10%",
    "el-m2": "el-GR-NestorasNeural@+20Hz,-5%",
}
SOURCE = "synthetic_voice"
# More at once, and the service stops answering.
CONCURRENCY = 3
# `;` is the Greek question mark.
SENTENCE_ENDS = ".;!"

"""Romanian (`he-ro`): who speaks in its clips. See `scripts/packs/README.md`."""

# The service has two voices for Romanian, and they are two different people. Each is also varied
# in pitch and pace, so that a sound pair is heard four ways.
VOICES = {
    "ro-f1": "ro-RO-AlinaNeural",
    "ro-m1": "ro-RO-EmilNeural",
    "ro-f2": "ro-RO-AlinaNeural@-25Hz,-10%",
    "ro-m2": "ro-RO-EmilNeural@+20Hz,-5%",
}
SOURCE = "synthetic_voice"
CONCURRENCY = 5

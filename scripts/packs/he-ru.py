"""Russian (`he-ru`): who speaks in its clips. See `scripts/packs/README.md`."""

# Only two Russian voices exist. Sound pairs need more speakers than that, so each of them also
# speaks at another pitch and pace: `voice@pitch,rate`.
VOICES = {
    "ru-f1": "ru-RU-SvetlanaNeural",
    "ru-m1": "ru-RU-DmitryNeural",
    "ru-f1-low": "ru-RU-SvetlanaNeural@-25Hz,-15%",
    "ru-m1-high": "ru-RU-DmitryNeural@+20Hz,-5%",
}
SOURCE = "synthetic_voice"
# The Russian voices answer slowly and refuse more than a few requests at a time.
CONCURRENCY = 2

"""Ukrainian (`he-uk`): who speaks in its clips. See `scripts/packs/README.md`."""

# Only two Ukrainian voices exist. Sound pairs need more speakers than that, so each of them also
# speaks at another pitch and pace: `voice@pitch,rate`.
VOICES = {
    "uk-f1": "uk-UA-PolinaNeural",
    "uk-m1": "uk-UA-OstapNeural",
    "uk-f1-low": "uk-UA-PolinaNeural@-25Hz,-15%",
    "uk-m1-high": "uk-UA-OstapNeural@+20Hz,-5%",
}
SOURCE = "synthetic_voice"
CONCURRENCY = 3

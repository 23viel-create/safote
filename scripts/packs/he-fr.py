"""French (`he-fr`): who speaks in its clips. See `scripts/packs/README.md`."""

# The service knows seven names for France, but they return the same two voices, sample for
# sample. So these two are varied as well, instead of counting one person twice.
VOICES = {
    "fr-f1": "fr-FR-DeniseNeural",
    "fr-m1": "fr-FR-HenriNeural",
    "fr-f1-low": "fr-FR-DeniseNeural@-25Hz,-15%",
    "fr-m1-high": "fr-FR-HenriNeural@+20Hz,-5%",
}
SOURCE = "synthetic_voice"
CONCURRENCY = 4

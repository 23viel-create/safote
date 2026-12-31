"""Spanish (`he-es`): who speaks in its clips. See `scripts/packs/README.md`."""

# Eight people from four countries. Their recordings of one text differ in length and pitch and
# share no waveform, so nobody has to be varied. Learners copy Colombia and Mexico; the voices of
# Argentina and Spain are for listening.
VOICES = {
    "es-co-m": "es-CO-GonzaloNeural",
    "es-co-f": "es-CO-SalomeNeural",
    "es-mx-m": "es-MX-JorgeNeural",
    "es-mx-f": "es-MX-DaliaNeural",
    "es-ar-m": "es-AR-TomasNeural",
    "es-ar-f": "es-AR-ElenaNeural",
    "es-es-m": "es-ES-AlvaroNeural",
    "es-es-f": "es-ES-ElviraNeural",
}
SOURCE = "synthetic_voice"
CONCURRENCY = 4

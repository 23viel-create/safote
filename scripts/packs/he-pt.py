"""Portuguese (`he-pt`): who speaks in its clips. See `scripts/packs/README.md`."""

# The service has two real voices for Brazil. `ThalitaNeural` returns Francisca, sample for sample,
# and the other names in its lists are not served. So these two are varied as well, instead of
# counting one person twice. Portugal has two real voices too, and they are used as they are.
VOICES = {
    "pt-br-f": "pt-BR-FranciscaNeural",
    "pt-br-m": "pt-BR-AntonioNeural",
    "pt-br-f-low": "pt-BR-FranciscaNeural@-25Hz,-15%",
    "pt-br-m-high": "pt-BR-AntonioNeural@+20Hz,-5%",
    "pt-pt-f": "pt-PT-RaquelNeural",
    "pt-pt-m": "pt-PT-DuarteNeural",
}
SOURCE = "synthetic_voice"
CONCURRENCY = 4

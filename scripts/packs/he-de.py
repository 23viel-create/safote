"""German (`he-de`): who speaks in its clips. See `scripts/packs/README.md`."""

# The service has two real voices for Germany. `AmalaNeural` and `SeraphinaMultilingualNeural`
# return Katja, and `KillianNeural` and `FlorianMultilingualNeural` return Conrad, nearly sample for
# sample. So these two are varied as well, instead of counting one person three times. Austria and
# Switzerland have two real voices each, and they are used as they are.
VOICES = {
    "de-f": "de-DE-KatjaNeural",
    "de-m": "de-DE-ConradNeural",
    "de-f-low": "de-DE-KatjaNeural@-25Hz,-12%",
    "de-m-high": "de-DE-ConradNeural@+20Hz,-5%",
    "at-f": "de-AT-IngridNeural",
    "at-m": "de-AT-JonasNeural",
    "ch-f": "de-CH-LeniNeural",
    "ch-m": "de-CH-JanNeural",
}
SOURCE = "synthetic_voice"
CONCURRENCY = 4

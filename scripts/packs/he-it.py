"""Italian (`he-it`): who speaks in its clips. See `scripts/packs/README.md`."""

# The service has two real voices for Italian. `ElsaNeural` returns Isabella, sample for sample, and
# `GiuseppeNeural` and `GiuseppeMultilingualNeural` return Diego; the other names are not served.
# The multilingual voices of other languages do speak Italian, but say `palla` almost as short as
# `pala`, which is the one thing a learner has to hear. So these two are varied instead.
VOICES = {
    "it-f1": "it-IT-IsabellaNeural",
    "it-m1": "it-IT-DiegoNeural",
    "it-f2": "it-IT-IsabellaNeural@-25Hz,-10%",
    "it-m2": "it-IT-DiegoNeural@+20Hz,-5%",
}
SOURCE = "synthetic_voice"
CONCURRENCY = 5

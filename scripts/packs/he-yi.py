"""Yiddish (`he-yi`): who speaks in its clips. See `scripts/packs/README.md`."""

# No service speaks Yiddish, and a Hebrew voice would teach the stress and vowels that learners
# are to unlearn. Austrian voices read a German respelling, made by src/languages/he-yi/tts.ts:
# vowels and stress come out right, the melody stays German. The Hasidic speakers are the same
# two voices with other vowels, so that a listener has only the vowels to go by. All of it is a
# draft until people record both varieties.
VOICES = {
    "yi-f1": "de-AT-IngridNeural",
    "yi-m1": "de-AT-JonasNeural",
    "yi-f1-low": "de-AT-IngridNeural@-25Hz,-15%",
    "yi-m1-high": "de-AT-JonasNeural@+20Hz,-5%",
}
VOICES |= {name.replace("yi-", "yi-h"): voice for name, voice in VOICES.items()}
SOURCE = "synthetic_placeholder"
CONCURRENCY = 4
# Speech recognition is not reliable enough here to say anything about a clip.
ASR_LANGUAGE = None

"""Japanese (`he-ja`): who speaks in its clips. See `scripts/packs/README.md`."""

# Only two Japanese voices answer; the other names are refused. Each also speaks at another pitch
# and pace, far enough apart that the length of a vowel can only be judged within its word.
VOICES = {
    "ja-f1": "ja-JP-NanamiNeural",
    "ja-m1": "ja-JP-KeitaNeural",
    "ja-f1-slow": "ja-JP-NanamiNeural@-20Hz,-25%",
    "ja-m1-fast": "ja-JP-KeitaNeural@+20Hz,+5%",
}
SOURCE = "synthetic_voice"
CONCURRENCY = 6

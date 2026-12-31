"""Korean (`he-ko`): who speaks in its clips. See `scripts/packs/README.md`."""

# Three Korean voices answer, and they are three people. The fourth speaker is the woman again,
# lower and slower, so that the pitch of a consonant can only be judged within a voice.
VOICES = {
    "ko-f1": "ko-KR-SunHiNeural",
    "ko-m1": "ko-KR-InJoonNeural",
    "ko-m2": "ko-KR-HyunsuMultilingualNeural",
    "ko-f1-slow": "ko-KR-SunHiNeural@-20Hz,-20%",
}
SOURCE = "synthetic_voice"
CONCURRENCY = 6

"""Mandarin (`he-zh`): who speaks in its clips. See `scripts/packs/README.md`."""

# Six Mandarin voices exist, all different people, so nobody has to be varied. Yunyang reads only
# sentences: alone, a word of his is so short that its tone is lost.
VOICES = {
    "zh-f1": "zh-CN-XiaoxiaoNeural",
    "zh-f2": "zh-CN-XiaoyiNeural",
    "zh-m1": "zh-CN-YunxiNeural",
    "zh-m2": "zh-CN-YunyangNeural",
    "zh-m3": "zh-CN-YunxiaNeural",
}
SOURCE = "synthetic_voice"
CONCURRENCY = 6

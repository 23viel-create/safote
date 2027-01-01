# Voices of each language

`he-xx.py` holds all that `scripts/generate-seed-audio.py`, `scripts/qa-audio.py` and nobody else
needs to know about the recordings of one language. The file is found by its name; nothing has to
be registered.

| Name | Needed | Meaning |
| --- | --- | --- |
| `VOICES` | yes | Speaker id → edge-tts voice, or `voice@pitch,rate` (`ru-RU-DmitryNeural@+20Hz,-5%`) for a voice that is varied |
| `SOURCE` | yes | `synthetic_voice` when it models the sounds reliably, `synthetic_placeholder` when it is a draft |
| `CONCURRENCY` | no (4) | Requests at a time |
| `normalize(text)` | no | Respelling for the voices only. The text on screen stays as it is |
| `UNSPACED` | no | `True` for a script without spaces between words, such as Thai |
| `SENTENCE_ENDS` | no (`.?!።፧।॥`, without spaces `。？！…`) | Marks after which a long reading may be divided: `.;!` in Greek. Thai needs none, because its passage jobs carry `endsSentence` |
| `MAX_PART_CHARS` | no | Longest part of a reading that is recorded in one request |
| `ASR_LANGUAGE` | no | Language for the spot check by speech recognition, if it is not the code of the pair. `None` where recognition proves nothing |
| `voice_of(group, job, lock)` | `he-en` only | Its jobs name no speaker |

Say in a comment which voices exist and why these were taken: `python3 scripts/qa-audio.py --pack
he-xx --voices` tells whether two names are one person. A changed `VOICES` or `normalize` makes the
clips it touches count as changed, and they are recorded again.

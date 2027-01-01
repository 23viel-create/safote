# he-ro: rules and open questions

Move what matters from here to the docs when the wave has merged.

## Rules

- `ș` and `ț` have a comma below (U+0219, U+021B). The letters with a cedilla never appear in the pack (`seed.test.ts` reads every file); the tokenizer still understands them when they come from outside.
- The Hebrew sound is written by `sounds.ts`, never by hand: `ְה` for `ă`, `אִי*` for `â`/`î`, `'` for the whispered `-i`, and a glide in `eu`, `el`, `ea`, `este`. Words joined by a hyphen are one word for the ear (`n-am` is `נַם`).
- Stress marks appear only in the folded layer and where stress is the subject (`cópii`/`copíi`). `stress.ts` has the rule and `stressTable.ts` the exceptions; a new long word should be compared with a dictionary. The list was compared with an independent phonemizer (espeak-ng) and the differences were decided one by one.
- `omul=omu'` and `pe=pă` in a source mean written the first way and said the second. The screen shows the full form, and the folded layer what is heard.
- Neuter nouns are taught as `un … / două …`. After a bare preposition there is no article (`în parc`), `pe` is never put before a thing, and the adjective with `dumneavoastră` is singular.
- Words are divided at the hyphen (`văzut-o`), and the explanation joins both parts.
- Quotation marks are straight, as in the other packs, not `„ ”`.
- There are 14 foundation cards: the list of topics in the plan had 14, although it said 13.

## Voices

- The service has two voices for Romanian, `ro-RO-AlinaNeural` and `ro-RO-EmilNeural`, and they are two different people. The four speakers of the sound pairs are these two, each also varied in pitch and pace.
- New texts sometimes take the service more than 20 seconds, above all for Emil. Running the same command again completes what is missing.

## What the recordings really do (measured, not by speech recognition)

| Pair | Heard in the recordings |
| --- | --- |
| `casă` / `casa` | Clear in all four. First formant of the last vowel for Emil: 460 against 718 Hz, and 546 against 844 Hz in his second voicing |
| `rău` / `râu` | Clear in all four. First formant about 460–580 against 190–370 Hz |
| `în` / `in` | Clear in all four, at the start of the vowel: the balance between 1.9–3.2 and 1.0–1.9 kHz is 6 to 22 dB higher in `in`. Later the `n` covers it |
| `lup` / `lupi` | Only the whisper differs. Its centre is at 590–1520 Hz against 4260–6680 Hz |
| `lupi` / `lupii` | Clear: a whisper of about 150–210 ms against a full voiced vowel |
| `corb` / `corbi` | Centre of the release at 430–770 against 1740–5100 Hz. Weaker for Alina than for Emil |
| `sar` / `sari` | Clear for Emil (about 400 against 5300 Hz), weaker for Alina (2580 against 3400–4140 Hz) |
| `fac` / `faci`, `merg` / `mergi` | Clear, the consonant itself changes |
| `pomi` / `pomii`, `domni` / `domnii`, `arcași` / `arcașii` | The second word has a full vowel and is 20 to 120 ms longer, except `arcașii`, which is equally long but ends in a voiced vowel instead of noise |

- **`arcaș` / `arcași` are the same recording to the ear**, for both voices (so are `moș`/`moși` and `laș`/`lași`). They are not a pair; the card says that Romanians use the sentence too, and the drill has `arcași`/`arcașii`.
- **`pom` / `pomi` is heard from Emil and hardly from Alina, and `domn` / `domni` from Alina and hardly from Emil.** A learner would be marked wrong for what was not said, so the drill has `pomi`/`pomii` and `domni`/`domnii` instead. `bun`/`buni`, `an`/`ani` and `ban`/`bani` are weak in the same way.
- **`plopi` is read wrongly**, with a full vowel like `lupii`, by both voices. `corb`/`corbi` took its place. All other single clips that end in a whisper were scanned for the same fault, and none has it.
- **The voices do not tell `copii` (copies) from `copii` (children), and they ignore a stress mark.** The two clips are made from respellings (`coopii`, `copiii`), which never reach the screen. They change the length of the vowels: first and second vowel 115 and 70 ms against 70 and 110 ms for Alina, and 210 and 165 ms against 90 and 230 ms for Emil. That is a cue of length, not a natural stress.
- No carrier sentences were used: a sentence would give the answer away, and the pairs that needed one were replaced.
- Two stories by speech recognition (`two-good-chairs`, `last-pages`): 96% of the letters each.

## Open questions

- A listener from Romania should confirm the clips of `cópii`/`copíi`, and the stress marks in `stressTable.ts`.
- Real recordings of `pom`/`pomi`, `domn`/`domni` and `arcaș`/`arcași` could bring these pairs back.

# Ukrainian (`he-uk`): rules and open questions

To be moved to the shared docs when Wave 2 has merged.

## Rules

- Spelling follows the orthography of 2019 (`І́горю`, both words of `па́не Іва́не` in the vocative). Every word of two or more syllables has one stress mark in practice texts; probes have none.
- The apostrophe is always `ʼ` (U+02BC), which counts as a letter, so words stay whole. `normalizeUkrainian` accepts the other kinds.
- The Hebrew sound is written by `sounds.ts`, never by hand: `и` is a bare hiriq and `і` a hiriq with a yod, `г` is ה, `ґ` is ג, `в` without a vowel after it is ו, unstressed `о` stays `o`, and final consonants keep their voice.
- Every form in a story or probe needs an entry in `seed/wordForms.ts`. Notes about changing roots are in `seed/rootNotes.ts` and appear as `partsL1`.
- `у` / `в`, `і` / `й` and `з` / `із` / `зі` follow the sounds around them in all texts, also in examples: `живе́ в Ки́єві`, but `брат у Ки́єві` and `живе́ у Льво́ві`.
- No mix with Russian (Surzhyk) is ever shown, not even as a wrong answer.
- The voices get their text only through `seed/voiceText.ts`.
- The letters screen has 47 entries: the 36 of the plan, and the 11 letters without surprises, so that the alphabet has no holes.

## The voices (measured on the finished clips, not by speech recognition)

- Microsoft has two Ukrainian voices, Polina and Ostap. `uk-f1-low` and `uk-m1-high` are the same two people at another pitch and pace.
- With a stress mark before a soft sign they read the name of the sign aloud, so they get no marks.
- `дорога́` is read exactly like `доро́га`, with or without the mark. In five pairs (`доро́га`, `пла́чу`, `бра́ти`, `му́ка` and their partners) the stressed vowel is therefore written twice. In `доро́га` the middle vowel lasts about 190 to 215 ms, against 95 to 115 ms in `дорога́`, whose last vowel grows from about 80 to 130 ms. So the pair is told apart by length more than by loudness. `замо́к`, `орга́н` and `атла́с` work with the mark alone.
- At the start of a word `ґ` is read like `г`, and `гніт` / `ґніт` were one recording. With an apostrophe after it (`ґ'ніт`) both voices close it: 60 to 80 ms with about 30 dB less above 900 Hz, then a burst. `г` has no closure.
- `і` / `и`: the first formant is about 340 against 430 Hz, and the second is higher in `і`. In `кіт` / `кит` of Polina the difference is the smallest.
- `пора́` / `пара́`: 400 to 480 against 650 to 800 Hz in the first vowel. Unstressed `о` is a real `o` in both voices.
- `гриб` keeps its voice at the end, and `грип` does not. `ріг` ends in a breath that loses part of its voice, against a stop in `рік`, so its note speaks of breath and stop.

## Open questions

- No native speaker has reviewed the texts, the stress marks or the tone of the exchanges.
- Whether the voices stress every word of a story as it is marked cannot be shown by speech recognition, which hears the word either way. Words whose stress changes the meaning are avoided in sentences.
- `русло́` and the locative `у ву́сі` have another accepted form in some dictionaries. The pack keeps one.
- Recordings by people would be worth the most for the stress pairs.

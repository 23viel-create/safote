# he-th: Thai

Rules and open questions of this pack. What matters moves to `docs/` when the wave has merged.

## Rules

- **No Latin letters** in any text, drill, hint or note. `slugOf` makes ASCII names for files and ids only.
- Sources have a space between words and `/` where the page has a space. `ครับ=คับ` is written the first way and said the
  second. `print()` makes the page, `voiced()` what the voices get, `heardIn()` the folded layer.
- Every word needs a row in `seed/wordTable.ts` or the lexicon, with its syllables as a Thai dictionary writes them
  (`สะ-หวัด-ดี`). `sounds.ts` works out tone, length, class and the Hebrew sound. Never type those by hand. `็` marks a
  vowel that is short although it is written long (`ต็้อง`).
- In the Hebrew sound a ה after ק, ט, פּ, צ׳ is breath, a letter after the point is length, `°` loose lips and `^` an open
  mouth. The card `vowel-length` explains them.
- A line of a story is a clause, and the page has a space after it. An empty line closes a sentence (`endsSentence`);
  nothing in print does.
- A man says `ครับ` and `ผม`, a woman `ค่ะ`, `คะ` and `ฉัน`: `audioJobs.ts` chooses the voice by these words. After `นะ`
  only `คะ`.
- A new word in the table can change how other texts come apart. The test of the sources shows it.
- Words of Isan are tagged `isan`. The clips say them with the melody of Bangkok, and the texts say so.
- A rival letter never has both the sound and the class of the right one (`พ` and `ภ`).

## Speed is counted in signs

`countSigns` counts letters, vowels above and below, and tone marks, as the studies behind the gates do (250-350 a minute
while words are still being found, 450-600 when they are seen at once, 700 and more for adults). `countCharacters` in the
engine leaves out marks that stand on a letter, 18-27% of each story. It still counts passages that AI writes or
that the learner pastes, so a speed on those comes out lower. Worth making a hook of the pack after the wave.

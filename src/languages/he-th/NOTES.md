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

## What the recordings show

785 clips, 12.8 MB, measured on the final files (F0 with Praat, in Hz; P = Premwadee, N = Niwat).

- **Voices.** The service has two Thai voices, Premwadee and Niwat. It refuses `th-TH-AcharaNeural`, and its multilingual
  voices do not make the tones. So the four listening voices are two people, each also with another pitch and speed.
- **Recording.** Premwadee often needed more than the 7 s that the script waits for a first sound. Her short clips were
  recorded at normal speed and slowed by 10% with the script's own `request_plain`, and the end of speech was measured from
  the sound. Recording her again may need the same patience.
- **Tones alone**, start, middle, end: falling `ค่า` P 227-204-121, N 184-177-160; low `ข่า` P 200-161-129, N 162-107-87;
  high `ค้า` P 196-153-191, N 169-125-183; rising `หมา` P 184-135-224, N 139-109-148. The high tone dips and then rises,
  so alone it is close to the rising one, and the level one falls (`มา` P 195-134, N 138-87), so it is close to the low one.
  Premwadee's `ม้า` alone ends at 148 and hardly rises.
- **Tones before `นี้`** part well, which is why three pairs are asked that way. At the end of the word: `คา` P 155 N 128,
  `ข่า` P 138 N 100, `ค้า` P 181 N 154, `ขา` P 141 N 113; `มา` P 161 N 119, `ม้า` P 182 N 150.
- **Near and far**: `ใกล้` stays high and drops (P 204-191-122, N 164-153-99), `ไกล` slides down (P 197-167-138, N 155-105-93).
- **`ค่ะ` and `คะ`**: P 216-194-122 against 187-155-177; only the woman says them.
- **Length**, voiced ms: `ดับ`/`ดาบ` P 300/545, N 150/215; `พัก`/`ภาค` P 320/515, N 150/260; `เขา`/`ขาว` P 570/605,
  N 265/340; `ปัน`/`ปาน` P 545/610, N 265/340. In the last two pairs Premwadee's difference is small (6-12%).
  `พัก` ends high (P 170, N 159). `ภาค` falls clearly in P (232-123) and little in N (170-153).
- **Breath** (burst to voice, ms): `ไก่`/`ไข่` N 28/70, `ป้า`/`ผ้า` P 16/90, N 6/51, `ตำ`/`ทำ` P 5/73, N 14/45.
  Premwadee's `ไข่` has 109; no clear burst was found in her `ไก่`. In `บ้า` and `ดำ` the voice starts 50-130 ms before the
  burst in all four voices, as in Hebrew.
- **Word table**: compared with the TLTK reader, 29 of about 450 words differ, all on purpose (length or spoken form).
- **Two stories by speech recognition.** The default model (`small`) fails both (75% and 79% of the letters), because it
  falls into other languages on Thai. With `--model large-v3-turbo` `my-day` has 91%. `street-food` has 80%, still a
  failure: the model skips from `ใกล้ตลาด` to `ขอน้ำเย็น`. Given that stretch alone, it writes all of it, so nothing is
  missing from the recording. The other eight stories were not checked this way.

## Open questions

- No Thai speaker has read the texts or heard the clips. That matters most for the stories, the Isan words and the replies.
- Only two people speak. A third voice, above all a second woman for `ค่ะ` and `คะ`, would need a recording.
- `เขา`/`ขาว` and `ปัน`/`ปาน` are hard in Premwadee's voice. Are they fair?
- The Isan words need a speaker of Isan; the voices say them in the melody of Bangkok.
- 14 cards, because the list of 13 has 14 topics.

## To change when the wave merges

`he-ja/seed.test.ts` ("leaves spaces between the words of the packs that have them") lists the packs without word spaces
by name, so it fails once Thai exists: the list becomes `['he-ja', 'he-th', 'he-zh']`. A language branch may not edit it.

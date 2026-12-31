# he-ko: Korean

Rules and open questions of this pack. What matters moves to `docs/` when the wave has merged.

## Rules

- **Order 19.** The reserved order in `docs/status.md` and `CLAUDE.md`; 21 belongs to `he-ti`.
- **No Latin letters** in any text, drill, hint or note. `slugOf` makes ASCII names for files and ids only.
- Sources are ordinary Korean with marks that `print()` removes: `‿` one breath, `'` a consonant that is tensed though no
  rule says so, `+` an added ㄴ, `|` a border inside a compound. Common words get theirs from `MARKED` in `sounds.ts`.
- `sounds.ts` works out what is heard, in Hangul and in Hebrew, and the names of the rules. Never type those by hand.
- In the Hebrew sound `°` after a vowel means loose lips (ㅓ, ㅡ). A dagesh in ק, ט, פ, צ, ס marks a tense consonant, and
  a ה after the letter an aspirated one.
- ㅐ and ㅔ have merged. They are taught as spelling and are never a listening pair.
- A number always comes with its counter, and `들` never follows one. `당신` appears only as a wrong answer or in the
  card that warns of it; `수고하세요` only as a warning.
- `words.ts` takes particles off nouns and checks that each fits the syllable before it. Forms of verbs are listed in
  `seed/wordForms.ts`; a new story needs its new forms there (`npm run check-pack -- he-ko` names them).
- The melody mark (`markBeats`) is where the phrase rises in Seoul: the first syllable after an aspirated or tense
  consonant, ㅅ or ㅎ, otherwise the second.

## What the recordings show

Measured on the drill clips of all four speakers: time from the release to the voice (VOT), and pitch at the vowel's start.

- Tense consonants are clear everywhere: ㄸ and ㅃ 11-25 ms, against 38-80 ms for ㄷ and ㅂ and 72-103 ms for ㅌ and ㅍ.
- Pitch tells ㅌ from ㄷ and ㅋ from ㄱ in the woman's voice (about +50 Hz). In 불/풀 her pitch starts alike and only the
  breath is longer (91 against 61 ms). `ko-m1` has 달/탈 at one pitch, and there too the breath decides; `ko-m2` has 기/키 so.
- 살/쌀 is the weakest pair. In the woman's voice ㅆ stays sharp up to the vowel; in the men's ㅆ is mainly longer.
- Sound changes were compared with respellings in the same voice (합니다 with 함니다 and 하브니다, and so on): 29 of 29 clips
  of 합니다, 학교, 같이, 읽고, 읽다, 한국어, 좋아요 and 논리 are nearest to the right one. `RESPELLED` is empty.
- `sounds.ts` was compared with the tool `g2pkk` on 536 texts: 32 differ, all of them ㅖ as ㅔ, 의 as 이 or 에, or a tensing
  after `-ㄹ` that the tool leaves out.

## Open questions

- No Korean speaker has read the texts or listened to the clips. Worth asking about first: the stories, the Hebrew notes on
  register, and 살/쌀 in the men's voices.
- 커피/오빠 and 음식/우유 differ in more than the vowel. They are easy anchors, not minimal pairs.

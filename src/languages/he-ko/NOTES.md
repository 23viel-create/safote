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

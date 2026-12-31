# Tagalog (`he-tl`): rules and open questions

To be moved to the shared docs when Wave 1 has merged.

## Rules

- Sources are written as Filipinos print them, without marks. `seed/wordTable.ts` has every form with its `tuldík`; the text on screen, the listening layer, the Hebrew sound, the beats and the root split all come from it. Mark a word in a source only when it is the second reading of the same letters.
- Never type a Hebrew sound or a split such as `k[in][a]kain` by hand (`sounds.ts`, `morphology.ts`).
- A grave accent (`batà`) means a stop at the end. The stress stays before the last syllable.
- The marks appear only in the folded layer "מה נשמע בפועל", in word pairs and in the cards and letters about them.
- `ay` sentences are not used anywhere, only mentioned in one card. The thing in focus (`-in-`) is taught before the one who acts (`-um-`).
- English verbs in Tagalog patterns (`nag-order`) appear in stories from stage 10.
- The voices get their text only through `voice.ts`.

## The voices (measured)

- Microsoft has two Filipino voices, `fil-PH-AngeloNeural` and `fil-PH-BlessicaNeural`. `fil-m2` and `fil-f2` are the same two, varied in pitch and pace. So learners hear four voicings of two people.
- A vowel with a mark is dropped (`píto` is read "pto"), so voices never get marks.
- For `ka`, `ko`, `jeep` and `oo` the service returns a broken end time in the voice of Blessica. The first three are said by Angelo, and `oo` is sent as `o o`.
- One spelling has one reading. Words that differ only in stress are respelled: `pihto` for `píto`, `pi-toh` for `pitó`, and `buukas` / `bukaas`. Measured in all drill clips: the ratio of the two vowels' lengths moves with it in both voices.
- `úpo` / `upô` is no drill either: `u-poh` is too weak in the voice of Angelo, and `upoo` is read "upu".
- No spelling was found that keeps apart `báta` / `batà`, `tubó` / `tubò`, `búhay` / `buháy` and `táyo` / `tayô`. They are no drill, because there would be nothing to hear.
- The stop at the end of a word could not be shown in the recordings. A card says so to the learner.

## Open questions

- No native speaker has reviewed the texts, the marks or the tone of the polite refusals.
- Recordings by people would be worth the most for the final stop and for the four pairs above.
- `scriptGlyph` holds one character, so the requested `Ng` does not fit. It is `Â`. Allowing two letters is a change of `checkPack.ts` and the language window.
- Some words have two accepted stresses in dictionaries (`kailan`, `sarado`, `basta`). The table keeps one.

# he-de: rules and open questions

Move what matters from here to the docs when the wave has merged.

## Rules

- Learners speak the clear spoken German of Germany. Austria and Switzerland are for the ear: everything of theirs carries `dialect: 'de_at'` or `'de_ch'` (`@at`, `@ch` in the lexicon) and is read by a voice from there.
- Every noun comes with `der`, `die` or `das`, never alone.
- The Hebrew sound is written by `sounds.ts`, never by hand. Words that the rules cannot know have a row in `MARKED` in `spelling.ts`: `|` is a border that is not shown, `'` the stress, `=` the word spelled as it sounds.
- Compounds that help when they come apart stand in `COMPOUNDS` with a middle dot (`Haupt·bahnhof`). The dot is shown only in the folded layer, in the card and in the letters about it. Words whose parts mislead (`Löwenzahn`, `Ausflug`, `Feierabend`) are only marked with `|`, so they sound right and stay whole.
- In sources `habe=hab` means: written the first way, said the second, and `_` holds two words together: `Hast_du=Haste`. The screen shows the first, the voice gets the second, the folded layer shows both.
- Swiss texts write `ss` and never `ß`. `wordForm` finds `weiss` under `weiß`.
- An unknown word is never guessed: every form in a story or probe needs a row in `seed/wordForms.ts`.
- Texts use straight quotation marks, because `splitSentences` does not know `“` as a closing mark. Apostrophes are `’`.
- Word order is taught in the order in which it is learned: subject first, the verb bracket, the verb second, the verb last (`teachingOrder`).

## Voices

- The service has five voices for Germany, and they are two people. Amala and Seraphina return the recordings of Katja, Killian and Florian those of Conrad (similarity 0.998 to 1). So there are not four people from Germany. Word pairs use the two of them, once as they are and once with changed pitch and speed.
- Austria (Ingrid, Jonas) and Switzerland (Leni, Jan) have two people each. That makes six real people. Pairs of countries use only the unvaried voices.

## What the recordings really do (measured, not by speech recognition)

- `schon`/`schön`, `Mutter`/`Mütter`, `schwul`/`schwül`: the second formant of the vowel rises with every voice (Katja about 960 against 1700 Hz, 1000 against 1890 Hz, 870 against 2000 Hz).
- `Staat`/`Stadt`: the vowel lasts 140 to 220 ms against 95 to 130 ms. `Miete`/`Mitte`: 150 to 190 against 120 to 135 ms. `Hüte`/`Hütte`: 90 to 120 against 65 to 70 ms. The last two differ little, above all with Conrad, and so are hard pairs.
- `Kuchen`/`Küchen`: besides the vowel, the centre of the `ch` noise lies at 900 to 1300 Hz against 3700 to 4900 Hz. `Bach`/`ich`: 1400 to 1700 against 4100 to 6500 Hz.
- `zwanzig`: the Austrian voices read `-ig` with the soft hiss of Germany. They get `-ick` (`audioJobs.ts`), and then there is a closure before the release, as people in Vienna say it. Without this the pair had no difference in what it asks about. The text on screen stays `zwanzig`.
- `Chuzpe`: the voices begin it with `sch` (noise at 4500 to 5500 Hz). They get `Huzpe`, so the clip has a weak h where a person says the Hebrew ח. No spelling gave the real sound.
- The Swiss voices speak the standard with a Swiss accent, not the dialect, and that is what the card says.

## Open questions

- Nobody from Vienna or Zurich has listened to the clips. The lexical differences are certain; how local the voices sound is not.
- `der Gummi` is the material. `das Gummi` is mentioned only for the hair band.

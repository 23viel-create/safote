# he-pt: rules and open questions

Move what matters from here to the docs when the wave has merged.

## Rules

- Learners speak Brazilian Portuguese. Portugal is for the ear: everything of it carries `dialect: 'pt_pt'` (`@pt` in the lexicon), is read by a voice from there, and comes from tier 3 on, apart from sounds, cards and one story at stage 8.
- The Hebrew sound is written by `sounds.ts`, for both countries. Never type it by hand. `~` follows a vowel that goes through the nose; `(אְ)` stands where Portugal leaves a vowel out. The four sounds of `x`, a heard `u` after `q` and `g`, and the open or closed vowel of words without a mark are lists there.
- In sources `Você=Cê` means: written the first way, said the second (`seed/spokenText.ts`). The screen shows the first, the voice gets the second, the folded layer shows both. Words that are joined in one breath are found by rule, so `‿` is never typed.
- `m` and `n` at the end of a syllable are never written as a consonant in Hebrew.
- Letters with a mark have a digit in file names (`avo1`, `avo4`), so that `avó` and `avô` do not collide.
- The voices are two real people from Brazil and two from Portugal. `ThalitaNeural` returns the recordings of Francisca. The two Brazilians are varied in pitch for the word pairs; pairs of regions use only the unvaried voices.
- `sede` has one spelling and two sounds. The voices get `séde` and `sêde` (`RESPELLED` in `audioJobs.ts`).

## What the recordings really do (measured, not by speech recognition)

- `avó`/`avô`, `pode`/`pôde` and `sede`/`sede` differ in the first formant of the stressed vowel with every Brazilian voice (for example about 865 against 480 Hz, and 794 against 513 Hz, for Francisca). `novo`/`nova` too.
- `sessenta` hisses in the middle for 130 to 155 ms, and `setenta` has a full closure there.
- `dia` has a hiss after `d` in Brazil (50 to 70 ms) and none in Portugal. The last `s` of `dois papéis` lies lower in Portugal, as `sh` does.
- In `pequeno telefone` Duarte leaves weak vowels out, and Raquel only weakens them. So the text says "almost", and the pair should not promise more.
- `pt-PT-RaquelNeural` often does not answer. Run the same command again: finished clips are kept.

## Open questions

- In the word drill the bank offers single letters only, so `lh` and `ch` are asked one letter at a time.
- Rio's `s` like `sh`, and the `r` of the south, are only mentioned. A third variety would need voices that the service does not have.

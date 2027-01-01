# he-el: rules and open questions

Move what matters from here to the docs when the wave has merged.

## Rules

- Monotonic Greek only, in NFC. Every word of two syllables and more has its accent, also in the text for the voices. The question mark is an ordinary `;`, never U+037E, and quotation marks are `«…»`. `seed.test.ts` checks all of this.
- `sentenceRules` is `{ terminators: ';', closers: '»' }`.
- Every noun comes with its article. In the letter lab the brackets never hold an accented letter, except where the accent is the subject: it would give the answer away.
- The Hebrew sound is written by `sounds.ts`, never by hand. It knows `αυ`/`ευ` before voiced and voiceless sounds, soft `γ` and `χ`, `μπ`/`ντ`/`γκ`, `σ` as z, and the glide (`παιδιά`). Words in which `ι` stays a syllable of its own are listed in `SPLIT_I` in `syllables.ts`.
- A word form that is used in a text needs a row in `seed/wordTable.ts`. The lemmatizer does not guess: `check-pack` names what is missing.
- Two words that are voiced together are typed with `+` in the sources (`τον+πατέρα`), and only where this is taught or heard on purpose. The screen shows `τον πατέρα`, the folded layer the joined form, with a note that careful speech keeps the words apart. It is never asked for in speech.
- Swallowed vowels (`μου 'πε`, `να 'ρθω`, `θα 'ναι`, `το 'χω`) are written with a straight apostrophe, and the folded layer shows the full form.
- `ρε` is for close friends. It always comes with a warning, and no timed exchange asks for it.
- The letters have five groups: the 36 entries that were asked for, and twelve plain letters, so that the alphabet has no holes.
- File names write Greek letters in plain ones, with `1` for an accent, so that `πότε` (`po1te`) and `ποτέ` (`pote1`) do not collide.

## Voices

- The service has two Greek voices, `el-GR-AthinaNeural` and `el-GR-NestorasNeural`, and they are two different people. The four speakers of the sound pairs are these two, each also varied in pitch and pace. So a pair is heard from two people, not four.
- Athina often does not answer: at times every request failed, and at others about one in three worked. Run the generator again; what was recorded is kept.

## What the recordings really do (measured, not by speech recognition)

On the drill clips, by energy in bands (voice: 80-350 Hz) and pitch.

- Stress is clear in both people and all four settings: `πότε`/`ποτέ`, `νόμος`/`νομός`, `γέρος`/`γερός`. In `πότε` the second vowel is 6 to 11 dB weaker than the first and its pitch falls by 75 to 125 Hz; in `ποτέ` it is as strong as the first (within 1 dB).
- `θέλω`/`τέλος`: 120 to 145 ms of voiceless noise before the vowel, against a stop with a burst of about 25 ms.
- `γάτα`/`ράτσα`: about 90 ms of voiced friction, against one short tap of the tongue.
- `αύριο`/`αυτός`: the voice goes on through the consonant (-10 to -16 dB) against none (-31 to -38 dB). `ευρώ`/`ευχαριστώ` are the same.
- `δ`/`ντ` and `β`/`μπ`: all voiced from the start. The stops have no noise at all above 4 kHz.
- Joining two words is not regular. Written apart, Athina keeps `τον πατέρα` voiceless and Nestoras voices it; both voice `την ταβέρνα`; neither voices `τον καφέ` or `την τσάντα`. So the voices get one word where it is taught (`τομπατέρα`), and there the stop is voiced in both (-5 to -8 dB).
- `Τι κάν'ς;` is misread by both voices. They get `κανς`. Both clips of it are by Nestoras, and there it has one vowel, as it should.

## Open questions

- No Greek speaker has read the texts or listened to the clips. Worth asking about first: the stories, the use of `ρε`, `κανς`, and the joined words.
- Younger speakers in Athens often say `μπ`, `ντ`, `γκ` inside a word without the nasal (`πέντε` as `pede`). The pack writes the nasal, as the voices say it, and a card says that the nasal may be heard (`אפשר לשמוע`).
- `γέρος`/`γερός` and `νόμος`/`νομός` are taught for the accent. `νομός` (a district) is not an everyday word.

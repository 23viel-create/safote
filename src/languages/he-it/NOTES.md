# he-it: rules and open questions

Move what matters from here to the docs when the wave has merged.

## Rules

- The Hebrew sound is written by `sounds.ts`, never by hand. A double consonant closes one syllable and opens the next (`פַּל-לָה` against `פָּא-לָה`), and so do the sounds that are always long between vowels: `gn`, `gli`, `sc(e/i)`, `z`.
- Stress marks inside a word (`telèfono`, `cappuccìno`, `ancóra`) appear only in the folded layer and where stress is the subject. `stress.ts` lists the words: those with stress elsewhere, those with two vowels that are two syllables, and those that need a choice between `é` and `è`. A new long word needs a row there; `seed.test.ts` fails without it. The list was compared with an independent phonemizer (espeak-ng).
- A double consonant between words (raddoppiamento fonosintattico) is typed with `+` in the sources (`a+casa`) and only there. The screen shows `a casa`, the folded layer `a ccasa` with a note that the North hardly does it, and the voices get `accasa`. It is for listening and is never asked for in speech.
- Letters with a mark have a digit in file names (`a1`, `e1`, `e2`, `o2` …), so that `àncora` and `ancóra` do not collide.
- A learner speaks of themselves in the gender of the voice: `sono arrivata` is read by a woman, `sono andato` by a man.

## Voices

- The service has two real people for Italian. `it-IT-ElsaNeural` returns the recordings of Isabella (correlation 0.999), and `it-IT-GiuseppeNeural` and `it-IT-GiuseppeMultilingualNeural` those of Diego (0.998 and up). Fourteen other Italian names are not served.
- Multilingual voices of other languages speak Italian but hardly lengthen double consonants (`pala`/`palla` ×1.1, `nono`/`nonno` ×1.0 to 1.1), so they were not used.
- So the four speakers of the sound pairs are two people, each also varied in pitch and pace.

## What the recordings really do (measured, not by speech recognition)

Length of the consonant in the recordings of the sound pairs, as the dip of energy between the two vowels at half its depth. Median of the speakers; the range is over the speakers.

| Pair | Single | Double | Ratio | Range | Vowel before |
| --- | --- | --- | --- | --- | --- |
| `pala` / `palla` | 156 ms | 218 ms | 1.47 | 1.33–1.50 | 164 → 139 ms |
| `fato` / `fatto` | 145 ms | 228 ms | 1.58 | 1.33–1.71 | 121 → 116 ms |
| `caro` / `carro` | 105 ms | 180 ms | 1.66 | 0.57–1.78 | 152 → 164 ms |
| `nono` / `nonno` | 139 ms | 185 ms | 1.39 | 1.25–1.55 | 154 → 152 ms |
| `note` / `notte` | 141 ms | 229 ms | 1.61 | 1.50–1.66 | 138 → 115 ms |
| `casa` / `cassa` | 172 ms | 259 ms | 1.50 | 1.42–1.56 | 150 → 128 ms |
| `sete` / `sette` | 150 ms | 244 ms | 1.59 | 1.53–1.81 | 115 → 91 ms |
| `polo` / `pollo` | 120 ms | 188 ms | 1.59 | 1.39–1.75 (3 of 4) | 185 → 180 ms |
| `sono` / `sonno` | 109 ms | 176 ms | 1.62 | 1.43–1.94 | 146 → 134 ms |
| `cane` / `canne` | 142 ms | 189 ms | 1.29 | 1.21–1.38 | 156 → 148 ms |

- The median ratio is 1.59. That is clear, but at the low end of what studies of natural speech report (about 1.5 to 2.2), and `cane`/`canne` is the weakest pair. The dip includes the edges of the vowels, so a single consonant looks longer here than in hand-marked measurements, and the true ratios are somewhat higher. A stricter measurement of trial recordings of Diego gave 1.3 to 2.1.
- The 0.57 in `caro`/`carro` is one of four speakers: the method catches one beat of a trill instead of all of it. The other three are far above 1.
- The vowel before a double consonant is shorter in most pairs, by 15 to 30 ms at best, and not at all in `caro`/`carro` and `nono`/`nonno`. So the cards say that the consonant is what to listen for, and the short vowel only helps.
- Both voices follow a mark inside a word: `àncora`/`ancóra`, `sùbito`/`subìto`, `lèggere`/`leggère` and `càpitano`/`capitàno` are different recordings for every speaker, with the long vowel in the marked place. Without a mark `capitano` is read as `càpitano`, so the captain must always get his mark.
- Neither voice doubles a consonant between words by itself: `a casa` is read like `la casa`. Written as one word (`accasa`) the consonant is 1.3 to 2 times longer.
- `s` between vowels is voiced (`casa`, `rosa`), as in the North and in most recorded Italian. `stasera` is not.
- Two stories by speech recognition: 98% and 100% of the letters.

## Open questions

- A listener from Italy should confirm the sound pairs, above all `cane`/`canne` and the joined `+` recordings, which are made from a respelling.
- In the word drill the bank offers single letters only, so `ch`, `gl` and `sc` are asked one letter at a time.

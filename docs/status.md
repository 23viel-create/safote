# Safote — Status

Update this file at the end of every completed task (see `CLAUDE.md`).

**Current:** Wave 2 (`he-uk`, `he-it`, `he-de`) is merged and checked. **16 of 21 planned languages** reach stage 12 of 12 offline, with 11,760 clips and 219.2 MB in all. The app starts with 220.18 KB of compressed script, and 4,964 tests pass. **Next:** Wave 3 (`he-ro`, `he-el`, `he-th`), then `he-hi` and `he-ti`. Milestone 6.0 (Capacitor Android packaging) follows them. Capacitor is not installed yet.

## Milestones

- [x] **Milestone 0** — Bootstrap, multi-language architecture, PWA shell, adapters & schemas
- [x] **Milestone 1** — Pure `src/engine/` (metrics, FSRS + FIRe, lexical verifier, micro planner, capability milestones), `he-en` lemmatizer + unit tests
- [x] **Milestone 2** — Static `he-en` seed pack + Errorless Intro + Warmup & Phrase-Cued Reading Studio (including Receptive-Only mode)
- [x] **Milestone 3** — Micro-Shadowing + Mini-4/3/2 (mic recording + local >0.25s pause VAD + optional delayed AI feedback capped at 2 errors)
- [x] **Milestone 4** — Onboarding diagnostic, Weekly Unseen Transfer Probe, North Star dashboard, adaptive HVPT, Generate → Verify → Repair pipeline
- [x] **UX/UI Craft & Tactile Feel Pass** — light and dark themes, synthesized feedback, letter tiles, swipe, A/B replay, live level, fluency timeline, dashboard cards
- [x] **Milestone 4.8** — Conductor with explained daily focus, 0-5 level scale and pace per language, Sentence Pattern Builder, Advanced Mode, isolated language workspaces, interruption guard in probe reading
- [x] **Milestone 4.9** — 12 stages over five whole-level tracks, track screens, 12 foundation cards (letters to tenses) with audio and micro-drills, card links from drills
- [x] **Milestone 4.10** — Letters and script lab for any script, diagnostic that can be repeated and only promotes, stage jump test on blocking tracks only, `he-en` content for stages 8-9
- [x] **Milestone 5.0** — Second pack `he-ar` (urban spoken Arabic): right-to-left target text with its own font, transliteration that fades out, call-and-response drill, 31 script symbols by shape, swap-ready audio manifest; audio saved per language
- [x] **Recording and AI connection fix** — recording without encoding and decoding, failure codes in Advanced Mode, key check in Settings
- [x] **Milestone 5.1** — Third pack `he-ru` (Russian): stress marks that fade over three readings, word notes on tap, Cyrillic with true italics and an italic drill, 33 letters in five groups
- [ ] **Real-phone test of the web MVP**
- [ ] **Later** — Guided Dialogue Scenarios (types only so far)
- [x] **Milestone 5.2** — Offline packs in three tiers with a verified ready badge, JSON backup and restore, resilient audio script, `he-en` expanded to stage 12
- [x] **Milestone 5.3** — `he-ru` and `he-ar` expanded to stage 12, word goal on the Dashboard that follows the next stage
- [x] **Milestone 5.4** — Lazy language packs, "download all languages", silent letters that fade, "מה נשמע בפועל", and the full `he-fr` pack to stage 12
- [x] **Milestone 5.5** — Full `he-es` pack to stage 12: words that run together, numbers, prices, times and dates from day one, regional labels and region listening pairs
- [x] **Milestone 5.5b** — Numbers, prices, times and dates added to the first four languages, and the digits `٠–٩` in `he-ar`
- [x] **Milestone 5.5c** — Practice-first Home, bottom bar with four tabs, one progress screen, centered and scrollable language window
- [x] **Milestone 5.6** — Full `he-zh` pack to stage 12, and shared support for unspaced scripts: fading word spaces, fading pinyin, characters a minute
- [x] **Milestone 5.7** — Full `he-ja` pack to stage 12: furigana over kanji only, beats, held breaths and the voice's drop in the listening layer
- [x] **Milestone 5.7b** — Reliable app updates: automatic checks, an update banner, a check button and the build version in Settings
- [x] **Milestone 5.8** — Full `he-am` pack to stage 12: rows of seven in the script lab, dots over long consonants that fade, twin letters accepted
- [x] **Milestone 5.9** — Full `he-yi` pack to stage 12, the ninth language: 32 rewiring rules, fading glosses over words from Hebrew only, two pronunciations in the listening layer
- [x] **Milestone 5.9b** — Product-grade interface: icons, SVG flags, an accent and a letter for each language, renamed tabs, and an end screen with bars from before to after
- [x] **Milestone 5.10** — Full `he-he` pack to stage 12, for native speakers: response time after right answers, three tiers from error to myth, labels without "translation"
- [x] **Milestone 5.10b** — Language factory: languages, voices and tests found by folder, all 21 flags, and three tools (`check-pack`, `qa-audio.py`, `smoke-browser.mjs`)
- [x] **Milestone 5.10c** — Living monkey and clear verdicts, speaking check from 50% likeness with a local fallback, guided stories with three checks
- [x] **Milestone 5.10d** — `he-he` rebuilt for educated native speakers: high words only, whole-word questions, a level check of precision and norms, quick decisions by charge
- [x] **Milestone 5.11** — Full `he-tl` pack (Tagalog) to stage 12: root splits, stress marks in the listening layer, the thing in focus first
- [x] **Wave 1 integration** — three merged packs, a fairer end of an exercise, Korean line breaks, two-letter tab marks
- [x] **Milestone 5.12** — Full `he-uk` pack (Ukrainian) to stage 12: spelling of 2019, calling people by name, words that change with the sounds around them, stress marks that fade
- [x] **Milestone 5.13** — Full `he-pt` pack (Brazilian Portuguese) to stage 12: nasal vowels, open and closed vowels, Portugal for the ear
- [x] **Milestone 5.14** — Full `he-it` pack (Italian) to stage 12: double consonants, stress in the listening layer, consonants doubled between words for the ear
- [x] **Milestone 5.15** — Full `he-de` pack (German) to stage 12: nouns with their article, compounds that come apart, the verb bracket, Austria and Switzerland for the ear
- [x] **Wave 2 integration** — three merged packs, and a browser check that is ready for Thai
- [ ] **Milestone 5.16** — `he-ro` (רומנית), `order: 16`, flag `ro`
- [ ] **Milestone 5.17** — `he-el` (יוונית), `order: 17`, flag `gr`
- [ ] **Milestone 5.18** — `he-th` (תאית), `order: 18`, flag `th`
- [x] **Milestone 5.19** — Full `he-ko` pack (Korean) to stage 12: Hangul lab, sound changes in the listening layer, particles and counters
- [ ] **Milestone 5.20** — `he-hi` (הינדית), `order: 20`, flag `in`
- [ ] **Milestone 5.21** — `he-ti` (טיגרינית), `order: 21`, flag `er`
- [ ] **Milestone 6.0** — Capacitor Android packaging & native plugins, after all 21 languages

## Milestone 0 notes

- `SpeechToTextService` was an unavailable stub. Milestone 5.10c added browser recognition in `speechRecognition.ts`.
- `ts-fsrs` stays on 5.4.2 because 6.x requires Node ≥ 24.

## Milestone 1 notes

- `LexicalUnit` changed shape: FSRS fields are nested under `fsrs`, and `recentOutcomes` and `firstAutomatedIso` are new. The Dexie schema stays at version 1 because its indexes are unchanged and no learner data exists yet.
- All ratios are `0..1`. The 0.98 boundary belongs to `fluency`.

## Milestone 2 notes

- Seed: 29 units (21 known, 8 awaiting Errorless Intro), 6 HVPT pairs × 6 voices, 3 passages. All audio is real `edge-tts` speech, not placeholders.
- `live` is synthesized from the respelling "liv", because voices read the bare word as the adjective /laɪv/.

## Milestone 3 notes

- Stress marks were moved from whole words to syllables (`de*ci*ded`); the audio did not change.
- The silent-reading pacer runs at 120-220 words per minute (default 170) and remembers the choice.
- Speech metrics are acoustic estimates. A pause is classified by length alone, so a long hesitation (over 1.2 s) counts as a boundary.
- Fluency numbers from practice disappear with the recordings when the speaking block closes; only probes store speech metrics.

## Milestone 4 notes

- `WeeklyTransferProbe` changed shape: metrics can be `null`, and `passageId` and `isPassageUnseen` are new. No probes existed before, so there is no migration.
- The diagnostic's semantic words are the probe pool, not the seed lexicon, so that week 0 is comparable with later weeks. Only its 8 spelling items set starting statuses.

## UX pass notes

- Checked in headless Chromium only. Still to be judged on real phones: loudness and character of the sounds, vibration, the keyboard staying open between spelling words on iOS, and the live level on iOS.
- Semantic response times are now taken on press instead of release, so they are slightly shorter than any recorded before this pass.

## Milestone 4.8 notes

- Database schema is at version 2 (`patterns` table). Existing data is kept.
- `DailySessionLog.levelBefore` is optional; sessions saved earlier lack it and are ignored by the pace estimate.
- The mute preference is stored as `isSoundOn`, the inverse of the `sfxMuted` named in the spec.
- The 18 pattern clips are real `edge-tts` speech. Existing clips were left as they were.
- Isolation was checked in a browser with a temporary mock second pack, which is not in the repository.

## Milestone 4.9 notes

- Database schema is at version 3 (`foundations` table). Existing data is kept, and stages are computed from it.
- The 0-5 scale is gone. The pace estimate starts afresh, because positions on the old scale cannot be compared.
- The 101 foundation clips are real `edge-tts` speech. `npm run generate:audio -- --only <group>` generates one group and leaves all other clips untouched.
- Listening items use whole words. Voices do not pronounce isolated letters reliably.
- A 1-2 minute session on a speaking day is now Micro-Shadowing instead of words. Before, it had no speaking in it.
- A new learner's first session opens with the first letters card. "כבר מכיר" passes a card in one tap.

## Milestone 4.10 notes

- Database schema is at version 4 (`letters`, `trackFloors`). Existing data is kept.
- Content: 34 letters and combinations, 75 units (41 known, 34 awaiting Errorless Intro), 12 patterns, 6 practice passages, 6 probe passages. All earlier ids are unchanged.
- 206 new clips (139 letters, 46 words, 18 patterns, 3 passages), all real `edge-tts` speech; 429 in total. The 223 earlier clips were not touched.
- A focused session for one track now also logs `track:<id>`, which is how the stage jump knows that a remaining track was practiced.
- A pattern now adds more to its track than before, so stages can be reached with 12 patterns.
- Stage jump levels are floors, so the test can take a learner beyond stage 9.
- Checked in headless Chromium at 390 px light and 320 px dark, including a temporary mock second pack.

## Milestone 5.0 notes

- The database schema stays at version 4. New fields (`nativeScriptRecalls`, `latencyTargetMs`, `bestLatencyMs`) are optional. No `he-en` id, clip or record changed.
- `he-ar` content: 60 units (15 false friends), 12 exchanges and 10 sentence patterns, 28 letters and 3 more signs (`ة ى ء`), 6 sound pairs in 4 voices plus `قلب` in 4 dialects, 12 foundation cards, 10 dialogues, 4 texts, 3 probe passages, 30 probe words.
- 380 draft clips, 6.5 MB, all marked `synthetic_placeholder`. Voices are Jordanian and Lebanese. The Bedouin hard g comes from an Egyptian voice, because the others cannot say it.
- `ة` and `ى` show two forms, not four, because they only end words.
- Transliteration closes per word after three recalls from the script, and altogether at stage 8.
- Audio is no longer precached with the app. The active language is saved in the background, so the very first visit needs a minute or so online before everything works offline.
- Checked in headless Chromium at 390 px light and 320 px dark, in both languages. The browser scripts are not in the repository. Their reading flow now takes its answers from the story on screen.

## Recording and AI connection notes

- The failure on a Windows desktop came from decoding the compressed recording. The same error was reproduced with a recording that has a header but no sound frames. Which microphone or driver caused it there is not known, and the fix still has to be confirmed on that computer.
- The microphone is now opened once for each recording. Before, the first recording opened it twice.
- Checked in Chromium at 16, 44.1 and 48 kHz (48 kHz in unit tests only) and through both capture paths: the speech measurements were identical.
- The live Gemini server was checked with an invalid key only: address, browser access and error format. A successful answer still needs a real key.

## Milestone 5.1 notes

- The database schema stays at version 4. No `he-en` or `he-ar` id, clip or record changed.
- `he-ru` content: 70 units (25 known from Hebrew, 9 false friends, 36 everyday words), 9 sound pairs, 33 letters, 12 pattern topics, 12 foundation cards, 5 stories of 120 to 170 words, 4 probe passages, 30 probe words.
- The 12 pattern topics are 16 records: 11 sentence patterns, and the twelfth topic, social exchanges, as 5 separate call-and-response items.
- 452 clips, 7.5 MB, all `synthetic_voice`. There is no third Russian voice, so the sound pairs use two people in two voicings each.
- The voices cannot read stress marks, so they get plain text; `замо́к` and `реки́` are respelled for them. Every clip was checked by speech recognition, and the stress pairs by their vowels in Praat.
- Checked in headless Chromium at 390 px light and 320 px dark, with the real audio, including the diagnostic, the stage jump, three-way switching and offline playback.
- In printed italics (Literata) `д` looks like `∂`, not like `g`; the `g` shape belongs to handwriting. The letter's note and card say both.
- All stress marks were compared with an automatic stress tool, and all word forms with a Russian dictionary. The remaining differences are words with two valid stresses.
- The letters drill moved its buttons by 4 px between drill types at 320 px. Fixed for all languages.

## Milestone 5.2 notes

- **`he-en` now holds** 210 units, 24 patterns, 12 stories and 10 probe texts. Every earlier id keeps its place, text and clip; 177 clips were added. The pack is 606 clips, 13.2 MB (he-ar 380 and 6.7 MB, he-ru 452 and 7.9 MB, both unchanged).
- **Stage 12 of 12 is reachable offline in `he-en`**, without AI or a stage jump. No threshold was lowered. `levels.test.ts` walks stage by stage and uses only the content that is open there. It still takes the skill itself: at the most a learner can get from stories and sessions, stage 12 needs about 170 wpm in the weekly check, and speaking needs runs of 11 syllables.
- The requested present perfect continuous and `used to` were already in the first twelve patterns. The new twelve are: verb + ing or to, first and second conditional, separable phrasal verbs, relative clauses, passive, polite requests, `How long have you been...?`, reported speech, `although`/`however`, hedging, and indirect questions.
- Stories 7 to 12 open from stage 5 on (`fromStage`), so new learners do not meet them early.
- **Backup** covers all nine tables in all languages. The Gemini key is never exported, never imported, and stays on the device when a backup is restored. Recordings are not in the file.
- After "clear audio", nothing is downloaded ahead for that language until the learner asks. Clips that are played are still saved.
- The audio script keeps every finished recording in `.cache/seed-audio` (not in git). One run made all 177 clips with no failures; failure handling was tested against a simulated service.
- Checked in Chromium at 390 light and 320 dark with the web server really switched off: all 606 clips load and decode, and the badge goes away when one clip is deleted.

## Milestone 5.3 notes

- **Stage 12 of 12 is reachable offline in `he-en`, `he-ru` and `he-ar`**, without AI, a stage jump or a lower threshold. `levels.test.ts` walks every pack stage by stage with only the content that is open there. It still takes the skill: the last reading levels need 160 wpm in Russian and 125 in Arabic at the most, or fewer with more stories and sessions.
- **`he-ru`:** 190 units, 26 patterns (19 frames and 7 exchanges), 10 stories, 8 probe texts. New trap tags: `aspect` and `motion_prefix`.
- **`he-ar`:** 180 units, 26 patterns (14 frames and 12 exchanges), 14 dialogues, 8 texts, 6 probe texts.
- **Five more `he-ar` foundation cards** (17 now). 26 Arabic patterns are worth 0.75 of a level each, so with the first seven cards they ended at level 26 of 30. The new cards close that gap with what was asked for anyway: other accents, root moulds, time and condition, tact in business, and signs.
- Every earlier id keeps its place, text and clip. 169 Arabic drafts and 153 Russian clips were added, none failed, and no earlier file changed. Offline sizes as Settings shows them: `he-en` 606 clips and 13.2 MB, `he-ar` 549 and 10.5 MB, `he-ru` 605 and 12.1 MB.
- **Russian voices:** the service was overloaded for these two voices. It left most requests unanswered, above all those for word times or a slower speed. After a first failed try the script now makes a plain request, slows it to the same tempo with `ffmpeg`, and works out the word times itself from the sentence times and the pauses it hears. Most of the five new stories got their times this way. Against speech recognition, half of their phrase starts are within about 0.1 s. In earlier stories with known times, nine of ten phrases that begin inside a sentence were within 0.25 s, the worst 0.9 s off.
- **Word goal:** the Dashboard (Advanced Mode) shows automated words against the number that the next stage takes, and the stage 12 number at the top. It replaces the fixed 25 and 20 of the packs. The bar can step back when a new stage sets a larger goal; the count itself never does, and no level depends on it.
- **Checked by speech recognition:** all new Russian clips (story texts match to 99%; only `идти` and `дойти` were never recognized, so listen to those two first) and all new Arabic drafts (many single words were misheard, as is usual for a word without a sentence). It cannot check stress, dialect or naturalness.
- **Checked in Chromium** at 390 light and 320 dark, with the web server really switched off: every clip of both languages loads and decodes; new Tier 3 patterns, a new story with its questions, the five Arabic cards and the word goal work; clearing one language's audio leaves the other two and their records untouched.

## Milestone 5.4 notes

- **Start bundle:** 606 kB (190 kB gzipped) instead of 1,355 kB (402 kB). Each language is a chunk of 205–290 kB, loaded when it is opened. All chunks are precached, so the first visit still fetches 1.9 MB in all, and every language opens without a connection.
- **`he-fr`:** 200 units (86 / 63 / 51 by tier) with all 11 false friends, 36 letters and patterns in 4 groups, 12 sound pairs, 28 patterns (20 frames and 8 exchanges), 12 foundation cards, 10 stories, 8 probe texts, 30 probe words.
- **Stage 12 of 12 is reachable offline in `he-fr`** without AI, a stage jump or a lower threshold (`levels.test.ts`). The last reading levels take up to 235 wpm, or less with more stories and sessions.
- **Audio:** 659 clips, 12.5 MB, none failed. All four languages together: 48.4 MB.
- **Only two French voices exist.** Of the seven the service lists, five are copies of Denise or Henri. The sound pairs use both at two pitches and speeds, as in Russian.
- **Liaison:** no `z` slips into `les héros`, in any of the four voicings: the noise at that point is 15–26 dB weaker than in `les zéros`. `ils ont` has a voiced `z`, `ils sont` a voiceless `s`. No pause had to be added.
- **Speech recognition** understood sentences and stories to 97%. It cannot tell single syllables apart (a third of forced choices between the two words of a sound pair were wrong), so those pairs were measured by their vowels instead: each differs in the expected direction in all four voicings. Five clips were corrected: `c't-à-dire`, `quat' places`, and three that now say `que j'y aille` and `que t'allais`.
- **Fixed on the way:** titles of letter groups showed raw braces (`{th}`), in English too, and stage summaries did not support them.
- `he-en`, `he-ar` and `he-ru`: no id, text, clip or stored record changed. Only a helper that two of them had twice moved to `languages/shared/`.

## Milestone 5.5 notes

- **`he-es`:** 222 units (103 / 68 / 51 by tier), 28 letters and stress rules in 4 groups, 16 sound pairs (12 word pairs, 4 region pairs), 34 patterns (25 frames and 9 exchanges), 13 foundation cards, 10 stories (171–192 words), 8 probe texts, 30 probe words.
- **Stage 12 of 12 is reachable offline in `he-es`** without AI, a stage jump or a lower threshold (`levels.test.ts`). The last reading levels take up to 225 wpm.
- **Audio:** 714 clips, 13.9 MB, none failed; 676 neutral Latin American, 21 Argentine, 17 from Spain. All five languages together: 62.3 MB.
- **Eight different voices.** Length and pitch differ in all of them, and no two recordings are copies.
- **Measured in the sound:** stress moves to the end in `habló`, `compró` and `papá` in all four Latin American voices; `rr` holds longer than `r` in all 12 comparisons; `sesenta` has its `s` where `setenta` has the silence of a `t`; `pollo` has a `sh` in both Argentine voices and none in the Mexican ones; the Argentine `s` of `estos perros` is breathed; `cinco cervezas` from Spain has the weaker `th`.
- **Speech recognition** understood the stories to 99.8%. `ir`, `hay`, `oso`, `oveja` and `hablar` alone were misheard, probably because the voice starts the vowel hard; nothing is cut off. Listen to those first.
- **Chosen differently from the plan:** `baca`/`vaca` sound the same, so they are explained in a card and not asked as a pair. The Argentine voices say `estos` alone carefully, so the pair is `estos perros`. Regional speech is about 5% of the clips, not 20%: it is concentrated in four sound pairs, two stories, two patterns and the cards.
- **Fixed on the way:** foundation cards in `he-fr` never showed the Hebrew sound of their examples.
- `he-en`, `he-ar`, `he-ru` and `he-fr`: no id, text, clip or stored record changed.
- **Checked in Chromium** at 390 light and 320 dark, with the web server switched off.

## Milestone 5.5b notes

- **Added to each pack:** words in tiers 1 and 2 (trap `number`), two sentence patterns and one card. Listening pairs: 7 in `he-en` (thirteen / thirty and so on), 3 in `he-ru`, 6 in `he-fr`; none were asked for in `he-ar`. `he-ar` also has the ten digits as a letters group.

| Pack | New words | New clips | Added | Pack now |
| --- | --- | --- | --- | --- |
| `he-en` | 11 | 45 | 0.59 MB | 221 words, 651 clips, 13.8 MB |
| `he-ar` | 35 | 44 | 0.65 MB | 215 words, 593 clips, 11.2 MB |
| `he-ru` | 26 | 43 | 0.59 MB | 216 words, 648 clips, 12.7 MB |
| `he-fr` | 15 | 42 | 0.55 MB | 215 words, 701 clips, 13.1 MB |

- **Audio:** 174 new clips, 2.4 MB. All five languages together: 3,307 clips, 64.7 MB. A checksum of every earlier clip matches.
- **Nothing earned changes:** levels count what was done, not a share of the pack. `numbers.test.ts` computes the levels with and without the new content for a learner who has done 30%, 60% or all of the older content.
- Number words that were already written in the older stories of `he-ar`, `he-ru` and `he-fr` now get reading credit there. An Arabic dual (`يومين`) counts only where the dual itself appears, not for `يوم`.
- The digits are not basic symbols: a word can be tested in its script before they are known, and the letter check leaves them out. The letters screen of an existing `he-ar` learner now counts out of 41 instead of 31.
- **Speech recognition:** every listening pair and nearly every other English, Russian and French clip was heard as written. A few came back as odd digits (`oh five, double three` as 05, 03; `douze euros` as 12h) and were heard correctly once the recognizer was given similar wording, which is weaker evidence. In `he-ar` the recognizer (trained mostly on standard Arabic) is unsure of a few spoken teens, mainly تِسَعْتَعْش (19) and خَمِسْتَعْش (15), and it hears `شيكل` as شكل. All new Arabic clips are `synthetic_placeholder`; the teens should come first when a native speaker records.

## Milestone 5.5c notes

- **Home:** a compact top bar (language, stage badge, settings), today's session with its start button, and a shelf of single exercises. The stage card, track bars and stage jump moved to the progress tab; the sound and theme buttons are now only in the settings (sound also stays in every drill).
- **Progress tab:** five tracks with the stage jump, words goal, stage map, weekly check with the repeated diagnostic, trends, Advanced Mode.
- **Language window:** placed by the visible height of the screen (`dvh`). In Chromium the old sheet sat at the bottom edge but was not cut off, so the reported clipping was not reproduced; it needs a look on the phone where it was seen.
- Each language shows its own stage. A language that was never used shows "חדשה" and its pack is not loaded.
- Checked in Chromium at 320 dark, 390 light and 1280: all five languages, 20 rows in the window, all four tabs, every exercise on the shelf. The start button is above the bar without scrolling, also at 320 × 640 and at stage 10.
- No content, recording, database schema or level rule changed.

## Milestone 5.6 notes

- `he-zh`: 40 symbols in four groups, 21 sound pairs by four people, 241 words, 36 patterns (11 of them exchanges), 13 cards, 10 stories of 140–210 characters, 8 probes, 757 clips (11.5 MB). Tests prove stage 12 with the pack's own content only.
- The setting asked for as `speedUnit` is the existing `readingSpeedUnit`: saved probes already store it under that name.
- Voices: six Mandarin voices exist and all are different people. Yunyang cuts single words so short that his level tone falls, so he reads only stories and sentences, and Yunxia took over the single words. Pitch was then measured on 16 words of the sound pairs.
- Speech recognition heard the right sounds, without tones, in 653 of 757 clips. All ten stories match by 98% or more. The misses are nearly all one- or two-syllable clips, 18 of them in the sound pairs (`汤`/`糖`, `二`/`两`, `他忙`), and need a human ear. The recognizer guesses tones from context, so it does not confirm them.
- A pack's words outside the 241 have no learner record, so their pinyin stays through the second pass of every story. In the third pass nothing has pinyin.
- Fixed on the way for every pack: words marked with braces in a symbol's name, a gloss on a card, a drill's cue and an imitation question were printed with the braces.
- Existing packs, clips and records are unchanged. No database change.

## Milestone 5.7 notes

- `he-ja`: 44 symbols in four groups, 18 sound pairs in four voicings by two people, 242 words, 33 patterns (13 of them exchanges), 13 cards, 10 stories of 160–240 characters, 8 probes, 735 clips (12.1 MB). Tests prove stage 12 with the pack's own content only, and that no Latin letter appears in the pack's texts or explanations.
- `speedUnit` is again the existing `readingSpeedUnit`. The speed gates run from 50 to 350 characters a minute.
- Sound pairs can carry a meaning under each choice (`meaningsL1`): 箸 and 橋 have the same furigana, so nothing else tells a beginner which is which.
- Voices: only Nanami and Keita answer. The other Japanese names are refused.
- Measured: `おばあさん` is 1.16–1.24 times as long as `おばさん`; the closure of `きって` is 150–250 ms and of `きて` 30–80 ms. `よっか` and `ようか` have the same number of beats, so what differs is the closure (100–280 ms against 40–120 ms), not the length. The drop comes after `は` in 箸, after `し` in 橋 and not at all in 端, in all four voicings.
- The voices misread some words, so `audioJobs.ts` respells them. Alone, eleven kanji got their Chinese reading (音 as `おん`), 一日 was said `いちにち`, and Nanami says 飴 like 雨, so Keita says it. The pair is `雨は好き` / `飴は好き`, which both say correctly.
- Speech recognition heard the right sounds in 646 of 735 clips, and all ten stories by 99% or more. The misses are nearly all clips of one short word. It writes 雨 for both words of that pair, so melody was checked by pitch only.
- Accents of single words were compared with the Open JTalk dictionary. Where two are in use (`難しい`, `自転車`), the pack shows one.
- Fixed for every pack: `」` and `』` close a sentence. Existing packs, clips and records are unchanged. No database change.

## Windows checkout fix

- Windows reserves the name `con` whatever its extension, so `git pull` failed on `he-es/words/con.mp3`. The file is now `word-con.mp3`, with the same bytes and the same clip and unit ids. It was the only such path in the repository. A device that saved Spanish for offline use fetches this one clip again.
- `clipFile.test.ts` scans every path for names, signs and lengths that Windows refuses, and for paths that differ only in case.
- The six audio manifests moved from `public/audio/<pair>/manifest.json` to `src/languages/<pair>/seed/audioManifest.json`, because Vite warns when code imports from `public/`.

## Milestone 5.7b notes

- Cause of stuck versions: the worker waited for `SKIP_WAITING`, and nothing ever sent it.
- Checked in Chromium from the real `73790da` build through two newer ones: takeover from the old build, banner on return and on reconnecting, one reload, practice in a second tab untouched, applying offline, and every answer of the check button. IndexedDB and 651 saved clips were identical after each change, and no clip was requested again.
- Not checked on a real phone, above all an iPhone with the app on the Home Screen.

## Milestone 5.8 notes

- `he-am`: 36 families and rules in four groups, 16 sound pairs in four voicings by two people, 260 words, 37 patterns (11 of them exchanges), 13 cards, 10 stories of 151–158 words, 8 probes, 723 clips (12.9 MB). Tests prove stage 12 with the pack's own content only. The speed gates run from 25 to 120 words a minute.
- Shared additions: `scriptLayout`, `orthographyAid: 'gemination_fade'`, `ScriptSystem.equivalentLetters`. The other packs do not use them.
- Long consonants are shown by two dots drawn in CSS, not by `U+135F`, which depends on the device's font. The text stays plain Fidel.
- Every clip is `synthetic_placeholder`, so the app shows the draft notice.
- **The voices cannot tell homographs apart.** They read `አለ`, `ገና`, `ለጋ`, `ሰፊ`, `ዋና`, `ሽፍታ` and `ይሰማል` in one way only and ignore `U+135F`. In the sound pairs the long word is recorded from a respelling with the consonant doubled. That made it 1.13–1.41 times as long as the short one in all four voicings, but nobody has confirmed that it sounds natural. In a sentence the voice picks a reading by itself.
- Ejectives, measured on the two basic voicings: `ሰ`/`ጸ` differ clearly (hiss of about 120 ms against 45–70 ms). `ተ`/`ጠ`, `ከ`/`ቀ` and `ቸ`/`ጨ` show no difference that both voices share. The `ፐ`/`ጰ` pair uses two unrelated words, so it says nothing about the sound itself.
- All 723 clips decode, none is silent. Speech recognition was not used, because it fails on Amharic.
- Peeking at a word now shows the sound also in packs without `tokens`.
- Existing packs, clips and records are unchanged. No database change.

## Milestone 5.9 notes

- `he-yi`: 32 rules in four groups, 19 sound pairs (6 of them Hasidic against YIVO), 241 words, 36 patterns (9 of them exchanges), 14 cards, 10 stories of 150–176 words, 8 probes, 729 clips (13.2 MB). Tests prove stage 12 with the pack's own content only. Stage 1 has no word of Hebrew origin.
- Shared additions: `SpokenForm.variants`, `LanguagePack.variantsFromStage` and `uiCopy.regionQuestionL1`. The other packs do not use them.
- Peeking at a word no longer repeats a pronunciation that already stands beside it.
- No Yiddish voice exists. Two Austrian voices read a respelling (`he-yi/tts.ts`). Hebrew voices are never used. Every clip is `synthetic_placeholder`, so the app shows the draft notice.
- **YIVO against Hasidic, measured by formants** in all four voicings: `גוט` F2 860–1500 against 2120–2765 Hz; `וואָס` F1 500–895 against 350–518; `מײַן` ends at F2 2023–2333 against 1418–1884; `שיין` starts at F1 446–540 against 720–1099; `הויז` F2 rises against falls. The ranges are apart in every pair.
- **What the draft voices get wrong:** the melody is German, and final voiced consonants become voiceless. The notice in the app says so.
- All 729 clips decode, none is silent, and all play with the network blocked. The 5,522 clips of the other eight languages were compared by checksum and are unchanged. All nine together take 114.5 MB.
- Spellings follow YIVO where the request differed: `פֿערצן` (14), `דרײַסיק` (30), `האַלב פֿיר` (3:30).
- No database change.

## Milestone 5.9b notes

- **A new language** gets its look from `meta.ts` in its folder (`flagId`, `scriptGlyph`, `scriptTabLabel`, `accentColor`). Since Milestone 5.10b all 21 flags are drawn.
- English uses the flag of the United Kingdom. Arabic and Yiddish have emblems, because no single country stands for them.
- **Top bar:** flag, stage and settings, the same on all four tabs. Settings open over any tab, and a switch of language keeps the tab.
- **End screen:** bars for the stage, the five tracks and automated words, only for what rose. Numbers are rounded down, and the gain is the difference of the numbers shown. When nothing rose, it says so in words.
- A foundation card inside a daily session does not celebrate by itself; the session does, once.
- There is no "slow" button, although an icon for pace exists: training audio plays at 1.0x and 1.12x only.
- Checked in Chromium at 320 dark, 390 light and 1280: tabs and headers, the letter on the tab in all nine languages, and complete exercises in eight languages (sentences, letters, foundations), also with the network blocked and with reduced motion. Not checked on a phone, and nobody has listened to the new closing sound.
- No content, recording, database schema or level rule changed.

## Milestone 5.10 notes

- `he-he`: 36 rules in four groups, 18 sound pairs, 230 units, 39 patterns (10 of them exchanges), 13 cards, 10 passages of 150-165 words, 8 probes. 743 clips, 16.2 MB, all `synthetic_voice`.
- Stage 12 is reachable offline with the same rules as in the other languages (`packContract.test.ts`): no AI, no stage jump, no lowered threshold.
- **Response time** appears only after a right answer, in words that encourage. Limit: 1.5 s. It is not stored.
- **Voices:** clips were checked by Whisper and the sound pairs also by formants. Whisper wrote `אני אעשה` for the clip that says `אני יעשה`, so it cannot judge errors. What was wrong and is now corrected: `תּוֹ` and `דּוֹ` were read with a V (`תודה`, `תוכנית`), `מֵכִיר` was read like `מחיר`, and `וְתִיק` was the same recording as `וָתִיק`.
- The exchange about dates and the story about moving use 3 June and 3 November. `שבעה באוקטובר` stays as a unit, in one pattern and in the card about numbers, without a story around it.
- Checked in Chromium at 320 dark, 390 light and 1280: tabs, language window, sentences, letters, foundations and reading, and with the network blocked; one exercise in each of the other nine languages. Not checked on a phone.
- No seed ID, clip or stored record of the other nine languages changed.

## Milestone 5.10b notes

- **Protocol for a wave:** a language branch adds only `src/languages/he-xx/`, `scripts/packs/he-xx.py` and `public/audio/he-xx/`, and does not edit this file. This file is updated once the wave has merged, from the `NOTES.md` of each pack.
- **Proved with a dummy:** a copy of `he-es` as an eleventh language, in those three places only, passed all tests, the build and the three tools, and was then removed. A real language may still need something new, such as an aid for its script; that is merged before the wave.
- **The tools were tried on faults** planted in the dummy (stage out of reach, unknown words, double ids, braces, a missing tile, `what?` as a file name, a broken, a silent, a doubled and a missing clip, a pale accent) and reported each of them.
- **Lock files** moved from `scripts/` to `seed/audioLock.json` in each pack. Their content is the same.
- **A mishap during the work:** the old audio script ran while its lock files were being moved, and rewrote 811 clips of `he-en` and `he-ar` in the working folder. They were restored from git before anything was committed. The script now stops when recordings exist and the lock does not, and has `--dry-run`.
- All 6,994 clips and all manifests have the checksums they had before, also after a run of the new script for every pack (0 recordings). No seed text, id, level rule or database schema changed. `SeedPack` has one new field, `knownLemmas`, which only passes on the list each pack already had.
- **Accepted exceptions, found by the new checks:** some probe words of `he-en` and `he-ar` are also heard in practice, because these packs are older than the rule, and the French pair `e-closed-open` has no foundation card. Their content was not to be changed here.
- The tests of the way to stage 12 moved from `levels.test.ts` to `packContract.test.ts`, one test for each language instead of twelve, so there are fewer tests than before (4,513 instead of 4,552).
- **New fonts:** Greek (18 KB) and `ă ș ț` (3 KB). Styles for Thai, Devanagari and Hangul use the fonts of the device and have not been tried with real text yet.
- Checked in Chromium with the new script: `he-he` with `he-es`, `he-ar` and `he-ja`. Not checked on a phone.

## Milestone 5.10c notes

- **For a new language:** write `seed/storyChecks.ts` (one `locate_sentence` and one `meaning_choice` for each story), and set `speechRecognitionLang` where browsers recognize the language well. `check-pack` and `packContract.test.ts` report what is missing. The rest comes by itself.
- **Recording stays raw samples.** The request named `MediaRecorder`; it was not used, because it had failed on real microphones and was replaced earlier for that reason.
- **The local check compares rhythm and length, not words.** In a trial, 59% of other sentences passed it, so the learner still confirms by ear.
- **The sad monkey also ended a perfect exercise in which nothing rose.** Changed in the Wave 1 pass.
- **Found on the way:** `c'est` in French stories was linked to `c'est-à-dire`. Fixed in the link only.
- No clip was recorded or changed: all 6,994 have the checksums they had before. Level rules, ids and the database schema are unchanged.
- The files loaded on start grew by 11 KB (217 KB compressed).
- Checked in Chromium with a simulated microphone and recognizer, in the ten languages. Not checked on a phone, above all whether the microphone and the recognizer work at the same time there.

## Milestone 5.10d notes

- **Why:** the level check of `he-he` asked what `ציפור` means, hid one letter of `שלושה`, and asked whether a thing is larger than a person. That is for beginners in a foreign language.
- **Words:** 252 units instead of 230. Of these, 125 are high words and idioms (`אמתלה`, `גושפנקה`, `משוא פנים`, `לאשש`, `נלוז`). 127 ask only for a form: number, gender, word relation, pronunciation, spelling, or what the Academy allows. No everyday word is asked for its meaning.
- **No blanks inside words.** Every unit and every rule of the script lab is answered with whole words. Choices always have two or three full forms in a sentence.
- **Level check:** a formal text with two questions about fine points, 20 quick decisions, then 12 questions: 4 high words, 3 norms, 2 verdicts, 2 spellings and 1 comma. The stage jump takes 4 spellings and 2 commas. Nothing typed.
- **Quick decisions:** `מטען חיובי` or `מטען שלילי`, 15 high words each, none of them in practice. The other 12 packs keep their own axes.
- **Patterns:** still 39. Five were replaced (high verbs, nouns, idioms, adjectives, and verbs with their prepositions), and riddles such as "ההפך מעצב" became sentences from documents.
- **Stories and probes:** all ten stories and eight probe passages are new. A story hunts only for high words, and its other two checks ask about a nuance, a norm or a word with two readings.
- **Ids:** stories and most form units keep their ids. New texts have new ids. Records of units and patterns that were removed stay in the database and count towards levels, but are not practiced.
- **Shared code:** `engine/precision.ts`, `WholeWordTask`, `PrecisionChecks`, `NuanceQuestions` and a few optional fields. `packContract.test.ts` holds that only packs with `isNativeUpgrade` use them.
- **Audio:** 194 clips of `he-he` were recorded, 157 went with their items; it has 768 now (16.2 MB). The 8,560 clips of the other 12 packs have the checksums they had before. Speech recognition read 91–96% of the letters in all ten stories, which says nothing about single vowels.
- **Checked in Chromium** with a new window of `smoke-browser.mjs`, `precision`: first meeting, whole-word drill and the whole level check, with the record of a removed word in the database. Also `he-he` in all other windows, including without a network, and `he-en` in the story and the drills. Not checked on a phone.

## Wave 1 notes (`he-tl`, `he-pt`, `he-ko`)

| Pack | Words | Patterns | Sound pairs | Cards | Stories | Clips | MB |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `he-tl` | 241 | 36 | 17 | 13 | 10 | 743 | 13.6 |
| `he-pt` | 257 | 40 | 20 | 13 | 10 | 845 | 15.1 |
| `he-ko` | 229 | 36 | 18 | 13 | 10 | 721 | 12.7 |

- All clips are `synthetic_voice`. Each pack also has 8 probe passages. The details of each language are in its `NOTES.md`.
- **Tagalog voices:** only two exist. Stress was measured in all nine stress pairs and moves in every voicing, after respelling. `báta`/`batà`, `búhay`/`buháy`, `tubó`/`tubò` and `úpo`/`upô` are not drilled, because the voices say both words alike or too much alike. The stop at the end of a word could not be shown in the recordings, and a card says so.
- **Portuguese voices:** two Brazilians and two from Portugal (51 of the clips). `avó`/`avô`, `pode`/`pôde` and the two words `sede` differ in the first formant with every Brazilian voice. In `pequeno telefone` one of the two Portuguese voices only weakens the vowels.
- **Korean voices:** three people. Tense consonants are clear everywhere (11–25 ms from release to voice, against 38–103 ms). 살/쌀 is the weakest pair.
- **End of an exercise:** the monkey is sad only when nothing rose and under 70% was right. A passed review that moved no level is happy, without fireworks, and says that memory grew stronger. So is an exercise that asked nothing, which says that the practice was saved.
- **Korean line breaks:** words no longer split at the end of a line. The browser check now looks for split words in every language but Chinese and Japanese; with the rule taken out it found them, and with it none.
- **Tab mark:** `scriptGlyph` may have two letters. Tagalog has `Ng`, and the browser check confirms at 320 px that it stays inside its mark.
- `he-pt` was still on its own branch when this pass began, and was merged in it. No language branch had touched a shared file.
- The 6,994 clips of the first ten languages have the checksums they had before. No id, level rule or database schema changed.
- Checked in Chromium: `he-ko` and `he-pt` in full, `he-tl` in full before the merge and at 320 px after it. Not checked on a phone.

## Wave 2 notes (`he-uk`, `he-it`, `he-de`)

| Pack | Words | Patterns | Sound pairs | Cards | Stories | Clips | MB |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `he-uk` | 229 | 40 | 21 | 13 | 10 | 787 | 15.3 |
| `he-it` | 228 | 44 | 18 | 13 | 10 | 802 | 16.0 |
| `he-de` | 236 | 47 | 21 | 13 | 10 | 843 | 15.9 |

- All clips are `synthetic_voice`. Each pack also has 8 probe passages. The measurements are in the `NOTES.md` of each language.
- **Ukrainian voices:** two people. `доро́га`/`дорога́` came out the same, so the stressed vowel is written twice for the voices; the pair differs in length more than in loudness. `ґ` at the start of a word needed a respelling and now has a clear closure.
- **Italian voices:** two people under five names. A double consonant is 1.59 times as long as a single one (median), which is clear but at the low end of natural speech. `cane`/`canne` is the weakest pair (1.29).
- **German voices:** two people from Germany under six names, two from Austria and two from Switzerland. `Miete`/`Mitte` and `Hüte`/`Hütte` differ little in length. The Swiss voices speak the standard with an accent, not the dialect.
- **Browser check:** the search for words on two lines now skips every pack without word spaces, by `isUnspaced` and `spacingAid`, and `he-zh`, `he-ja` and `he-th` by name. `he-zh` passes without the search, and `he-ko` and `he-de` with it. One test in `he-zh` listed the packs that may have such support; it now names `he-th` too, or the Thai branch would have had to edit it.
- No `NOTES.md` left a change to the shared styles or signs. No language branch had touched a shared file.
- The clips of the earlier languages except `he-he` have the checksums they had before. No id, level rule or database schema changed.
- Checked in Chromium: `he-de` in full with `he-uk` beside it, and the language window with 16 drawn flags. Not checked on a phone.

## Sentence ends, before Waves 3 and 4

- A pack can now say what ends its sentences (`sentenceRules`): `;` and `»` in Greek, marks on the phrases in Thai. Hindi `।` `॥` and U+037E are known to all; `።` and `፧` already were. The conventions are in `docs/architecture.md`.
- `»` after a full stop does not end a sentence in the earlier packs. 113 phrases in `he-fr`, `he-uk` and `he-ru` end that way, so changing it for everyone would have moved their sentences.
- Compared before and after: all sentences, their times, and the indices of shadowing and `locate_sentence` are the same in all 174 passages of the 16 packs. No clip changed.
- Thai and Greek were tested with short made-up texts only. The first real stories come with Wave 3.

## Open items

- **`he-uk`, `he-it` and `he-de` need speakers' reviews.** Nobody has checked the wording, the Hebrew sounds or the clips by ear. Listen first to the stress pairs in `he-uk`, to `cane`/`canne` and the consonants doubled between words in `he-it`, and to `Miete`/`Mitte`, `zwanzig` from Austria and the Swiss clips in `he-de`.
- **`he-tl`, `he-pt` and `he-ko` need speakers' reviews.** Nobody has checked the wording, the Hebrew sounds or the clips by ear. Listen first to the stress pairs and polite refusals in `he-tl`, to `pequeno telefone` and the region pairs in `he-pt`, and to 살/쌀 in the men's voices and the notes on register in `he-ko`.
- **Human recordings for `he-tl`** would help most for the final stop and the pairs that are not drilled.

- **The written story checks need review** by speakers of each language, together with the stories.
- **Speaking on real phones:** try a silent, a wrong and a right attempt, on Android and iOS, online and offline.

- **`he-he` needs a Hebrew language editor's review,** now also for the 125 high words, their definitions and wrong answers, which of 30 words count as positive, and the ten new stories. Nobody has checked the rulings (above all what is marked red and what is marked as a myth), the vowel points or the clips by ear. Listen first to the pairs `אני יעשה`, `אני מֵכִיר` and `ותיק`.

- **`he-yi` needs Yiddish speakers before learners rely on it,** one of YIVO and one of Hasidic Yiddish. Nobody has checked the wording, the generated sounds or the clips by ear. Listen first to the six region pairs, then to words of Hebrew origin and the story with two voices.
- **Human recordings for `he-yi`,** in this order: the region pairs, the words of Hebrew origin, then the stories. Replace a clip as described for `he-ar` below.

- **`he-am` needs an Amharic speaker before learners rely on it.** Nobody has checked the wording, the sounds, the marked long consonants or the clips by ear.
- **Human recordings for `he-am`,** in this order: the seven homograph pairs (`gem-*`), the pairs `ተ`/`ጠ`, `ከ`/`ቀ`, `ቸ`/`ጨ` and `ፐ`/`ጰ`, then sentences that contain a homograph. Replace a clip as described for `he-ar` below.
- **Fidel on real phones:** checked with the fonts of this Linux machine only, not with those of Android, iOS or Windows.

- **`he-ja` needs a Japanese speaker's review.** Nobody has checked the wording, the accents or the clips by ear. Listen first to the melody pairs, then to single kanji and dates.

- **`he-zh` needs a Chinese speaker's review.** Nobody has checked the wording, the Hebrew sounds or the clips by ear. Listen first to the sound pairs, then to the tone changes (`不是`, `一个`, `水果`).

- **`he-es` needs a Spanish speaker's review.** Nobody has checked the wording, the generated Hebrew sounds or the clips by ear. Listen first to the region pairs and the two regional stories.

- **`he-fr` needs a French speaker's review.** Nobody has checked the wording, the Hebrew sounds or the clips by ear. Listen first to the sound pairs, then to the contracted forms (`chuis`, `chais pas`, `J'voudrais`).

- **`he-ru` needs a Russian speaker's review.** Nobody has checked the wording, the Hebrew explanations or the clips by ear, including the 120 units, 10 patterns and 5 stories of Milestone 5.3. Listen first to the sound pairs, above all the soft endings (`мат`/`мать`) and the two shifted voicings.

- **`he-ar` needs an Arabic speaker before learners rely on it.** Nobody has checked the Arabic wording, the transliterations or the clips by ear, including the 120 units, 4 patterns, 5 cards and 8 texts and dialogues of Milestone 5.3. The voices lean towards standard Arabic, and emphatics (`ص ض ط ظ`) and gutturals (`ح ع`) are the least reliable, which is exactly what the sound pairs train.
- **Human recordings for `he-ar`:** put the file in `public/audio/he-ar/` and change the clip's entry in `src/languages/he-ar/seed/audioManifest.json` (`path`, `source: human_recording`, `speakerId`, `dialect`, `speechEndMs`). For a passage, update `passageTimings` too. The script never overwrites a human recording. The notice in Settings and the badge disappear by themselves.
- Reply latency is measured from the microphone's level. Loud speakers or background noise can make a reply look early, so the learner's own "I said it" is always needed too.

- The track requirements, level sources and stage jump gates are reasoned estimates. Review them once there is data from real learners.
- On very small screens (320 x 640) the Start button on Home needs a short scroll.
- **Probe passages:** ten in `he-en`, eight in `he-ru`, `he-fr`, `he-es`, `he-zh`, `he-ja`, `he-am`, `he-yi`, `he-he`, `he-tl`, `he-pt`, `he-ko`, `he-uk`, `he-it` and `he-de`, six in `he-ar`, shared by weekly probes, diagnostics and stage jumps. A text counts as unseen again after 21 days, but fresh texts would be better evidence. When all were seen lately, the jump waits.
- The 30 probe words repeat every week, so part of an RT gain may come from familiarity with the task.
- **Needs a human ear:** the audio was checked only by speech recognition. Listen to the HVPT clips, above all `live`/`leave` and `west`/`vest`, the pattern sentences, and the foundation and letter clips.
- **Needs a real phone:** audio, keyboard, flash timing, Back and recording were verified in desktop Chromium only, not on iOS or Android. The pause thresholds have only met synthetic speech, not a learner in a noisy room.
- **Needs a real key:** the Gemini request follows the published docs, but a successful answer was tested only against a simulated server. Use the check button in Settings, then one round of speaking.
- **Content review:** Hebrew glosses, tips and coach wording, foundation cards, letter roles, and English passages and patterns, above all the 135 units, 12 patterns and 6 stories of Milestone 5.2, should be proofread by a bilingual editor.
- Hyphenated words (`well-known`) count as one lemma, so vocabulary lists must include them whole.
- **Tooling:** `npm audit` reports 4 moderate advisories in `vite-plugin-pwa`'s build-time dependencies. Accepted: they do not ship to users.

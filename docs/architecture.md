# Safote — Architecture

## 1. The four layers

```
features (React UI) ──► engine (pure domain logic)
        │                  ▲
        ├──► languages ────┘  (implements engine's LanguagePack contract)
        └──► platform         (device/browser adapters; imports engine types only)
```

- **`src/platform/`** — the only code allowed to touch browser, device or network APIs. `types.ts` defines the interfaces, `web.ts` / `webDb.ts` implement them for the browser, and `index.ts` selects the implementation.
- **`src/engine/`** — pure, language-agnostic TypeScript. It takes data in and returns data out: no React, no DOM, no clock or storage access, no language-specific strings.
- **`src/languages/<pairId>/`** — research-driven data and hooks for one language pair.
- **`src/features/`** — React screens and hooks. Shared presentational pieces such as `<TargetText>` live in `src/components/` under the same rules.

## 2. Multi-language extensibility

A pair is described entirely by a `LanguagePack` (`src/engine/types.ts`): codes, directions, speed unit, `scriptSystem`, trap taxonomy, thresholds, the five `tracks`, the 12 `stages`, `coachCopy` (every sentence the coach can say, in L1), `tokenize`, `lemmatize` and `isIgnorableToken`. The engine receives the pack as an argument and never branches on a language code.

Every domain table in IndexedDB is keyed by a compound primary key that starts with `pairId`:

| Table | Primary key | Index |
| --- | --- | --- |
| `lexicalUnits` | `[pairId+id]` | `pairId` |
| `passages` | `[pairId+id]` | `pairId` |
| `patterns` (schema version 2) | `[pairId+id]` | `pairId` |
| `foundations` (schema version 3) | `[pairId+id]` | `pairId` |
| `letters` (schema version 4) | `[pairId+id]` | `pairId` |
| `trackFloors` (schema version 4, one row per pair) | `pairId` | — |
| `probes` | `[pairId+weekNumber]` | `pairId` |
| `sessionLogs` | `[pairId+id]` | `pairId` |
| `settings` | `key` | — |

`storageService.hvptAccuracy` is one small record per pair, kept in `settings` under `<pairId>:hvptAccuracy`.

The same `id` can therefore exist in two pairs without collision, and all reads require a `pairId`. `settings` holds device-level preferences under plain keys (`theme`, `isSoundOn`, `advancedMetricsMode`, `activePairId`); anything about one language has a prefixed key, e.g. `he-en:pacerSpeed`.

**Identity.** `meta.ts` of each language is small and always loaded (collected by `languages/manifest.ts`), so a language can be shown before its pack is: name, flag, letter for its tab and accent. `useLanguageInfo` reads the one of the active language. `WorkspaceProvider` sets both accent colors on one element, and `.language-accent` in `index.css` picks the one of the theme (`--lang`, `--lang-tint`). `LanguageFlag` draws a flag or an emblem as inline SVG, with letters as outlines, because some systems show emoji flags as two plain letters.

**Workspaces.** `activePairId` selects the whole personal workspace. `WorkspaceProvider` mounts `LearnerProvider` with `key={pairId}`, so switching discards all React state of the previous language and loads the other one from its own rows. `computeProgressionSnapshot` and `buildDailyPlan` also drop records of any other `pairId`. An unknown stored pair falls back to the default.

`weekNumber` is the probe's position in the learner's series: 0 is the baseline and each saved probe adds one. It is not a calendar week, so probes never overwrite each other; `dateIso` holds the actual time.

**Direction and font.** `targetDir` and the optional `targetFontClass` belong to the pack, and `<TargetText>` applies both. Rows of tiles and slots take only the direction, and every word in them is isolated on its own. In a script that connects its letters (`scriptSystem.nonJoiningLetters` is set), `joining.ts` keeps each letter in the shape it has in the word even when it stands in a box of its own.

**Stress marks.** `stressPolicy: 'progressive_fade'` is for scripts that print stress for learners only, as Russian does with a combining acute (U+0301). Texts are written with every mark. `engine/stress.ts` strips them by reading pass: all shown in pass 1, only target words and `stressHomographs` in pass 2, none in pass 3. The marks have no width, so nothing moves between passes. A unit's `text` is always the bare word, and `stressedForm` in the catalog is what teaching screens show; quick decisions and probes show the bare word. Without the policy (`he-en`, `he-ar`) texts pass through untouched.

**Italic forms.** A form in `scriptSystem` can be `isItalic`, and `isTrap` where italics change its shape. The form-matching drill then asks for upright against italic. Forms that are not traps are shown on the letter's sheet but never asked.

**Silent letters.** `orthographyAid: 'silent_letter_fade'` (`he-fr`) is for spelling that writes more than is said. Texts and words carry `silentIndices`; the text itself never changes. `engine/orthography.ts` decides how light those letters are, `<SilentLetters>` draws them:

| | Light | Partial | Normal ink |
| --- | --- | --- | --- |
| Reading pass | 1 | 2 | 3 |
| Exposures to a word | 1–2 | 3–4 | 5 and later |

Both lighter inks keep a contrast of 4.5:1. A tap on a word still marks its silent letters after the fade and says what keeps them there (`grand` → `grande`). Probe passages carry no marks.

**What is heard.** A phrase, pattern or word can have a `SpokenForm`: the everyday reduction and its sound in Hebrew letters (`~` for a nasal vowel, `אִוּ` for /y/, `אֶוּ` for /ø, œ/). `<HeardToggle>` keeps it folded under "מה נשמע בפועל", and it is not rendered while the learner answers. The recording says the spoken form, so the note is true of the clip.

`he-es` uses the same layer for words that run together. Its sources join them with `‿` (`los‿amigos`), and `he-es/sounds.ts` turns that into pointed Hebrew by rules, so the note never has to be typed: the same vowel twice is said once, a final consonant opens the next word, and `rioplatense` and `castilian` have their own `ll`, `s` and `c`. The arc is seen only in the folded layer and in the card that explains it. The displayed text and the voices get plain spaces.

**Numbers.** Each pack keeps its number words, patterns, pairs and card in one source (`numberSources.ts`; `he-es` has them in its ordinary sources). A text needed in several places has one clip, found through `numberClips`. `HvptPair.speakerIds` gives a pair fewer voices than the pack has. A script group with `isNumerals` holds digits: they are written left to right even in a right-to-left script, are never basic, and are left out of the letter check.

**Regions.** Every clip has a `dialect`. A pack that lists names in `uiCopy.dialectNamesL1` gets a small label (`<DialectNote>`) wherever such a clip is played; the variety that the learner speaks has no name there, so it has no label. In `he-es` that is neutral Latin American, and `rioplatense` and `castilian` are for listening. A sound pair with `regions` asks where the speaker is from: both sides may show the same word, each with its own voices. There the region is the answer, so no label appears before it.

**Scripts without spaces.** `engine/cjkReading.ts` holds the rules, and knows nothing about a specific language; `he-zh` and `he-ja` share them.

| | Pass 1 | Pass 2 | Pass 3 and probes |
| --- | --- | --- | --- |
| `spacingAid: 'fading_word_spaces'` | 0.38em between words | 0.18em | none, as printed |
| `rubyAid: 'fading_ruby'`, a new word (exposures 1–2) | pinyin above | pinyin above | none |
| a word met before | pinyin above | none | none |
| a word recalled three times, or automated | none | none | none |

- The spaces are margins, never characters, so a text is always stored and copied as printed. Each phrase brings its words as `tokens` (`surface`, `ruby`, `unitId`, and `spoken` where a tone changes). The pack makes them at build time from its own word list (`segmenter.ts`, `seed/wordTable.ts`); there is no dictionary at runtime. Sources mark words with spaces, and a test compares both.
- `<AnnotatedText>` draws a text with its pinyin and `ScaffoldProvider` decides which words get it. A tap on a word always shows pinyin, what is really said, the Hebrew sound and the parts of the word.
- `readingSpeedUnit: 'cpm'` counts characters without punctuation. `speedUnitText.ts` has the label.
- Japanese has no gaps at all (`isUnspaced` with `spacingAid: 'none'`), because kanji among kana show where words begin. Its reading stands above the kanji only: `TextToken.rubyParts` divides `食べる` into `食` with `た`, and `べる`.
- `he-ja/sounds.ts` gets everything from one reading in kana with `'` where the voice drops (`たべ'る`): furigana, the Hebrew sound, the number of beats and the melody (`SpokenForm.noteL1`). Particles are said with the word before them, and a word has one drop at most.
- `he-ja/segmenter.ts` finds words like the Chinese one, and `lemmaOf` leads from a form (`食べました`) to its core word.
- `he-zh/sounds.ts` works out tone changes (3+3, `不`, `一`) and the Hebrew sound from numbered pinyin, so neither is typed. `SpokenForm.standard` is the dictionary's form, shown before the arrow when the two differ.
- A symbol of the lab can have `rivals`, look-alikes that come first among the wrong answers, and `ScriptSystem.copyL1` renames "letters" where a script has none.
- Fonts are those of the device (`.target-cjk`), with `lang="zh-CN"` so that the Chinese shapes are used. No font file is bundled.

**Fidel (`he-am`).** Each sign is a consonant with one of seven vowels, so the lab teaches rows, not signs.

- `scriptLayout: 'abugida_matrix'` makes the letters screen draw `<SymbolMatrix>`: one row of seven per symbol, grouped by `ScriptSymbol.rowFamilyId` under the families in `ScriptSystem.rowFamilies` (how many legs a letter has), with `rowHeadsL1` above the columns. Other packs keep the cards.
- `orthographyAid: 'gemination_fade'` uses `PhraseChunk.geminateIndices` and fades like silent letters: full, partial, nothing. `<AidedLetters>` picks between the two aids. The dots are a CSS pseudo-element, so copied text and the text in the database stay plain.
- `ScriptSystem.equivalentLetters` holds groups that sound the same (`ሀ ሐ ኀ`, `ሰ ሠ`, `አ ዐ`, `ጸ ፀ`, by vowel). `matchLetter` in `engine/orthography.ts` answers "same", "sounds the same" or "wrong"; the second is right and shows a spelling note.
- Sources mark what Fidel does not write: `+` for a long consonant, `~` or `_` for a short vowel that is said or not, and `#` for the second reading of a homograph. `seed/wordForms.ts` has every word form with its marks and meaning, and `sounds.ts` turns that into pointed Hebrew (`ט!`, `ל-ל`). A homograph has two readings there, and both appear when it is tapped.

**Yiddish (`he-yi`).** The learner knows the letters, so the lab teaches 32 rules: what a known sign does here.

- There are two ways to read. Phonetic words get no help. Words of Hebrew origin (`isLoshnKoydesh`) are recognized whole, and only they have `ruby`, under the same `fading_ruby` rules as pinyin. None of them is needed in stage 1.
- `seed/wordTable.ts` holds every form with its meaning. Its marks are `~` (Hasidic leaves this vowel alone), `^` after `וי` (the `הויז` class), `'` (stress) and `[…]` (the sound of a word of Hebrew origin). `sounds.ts` works out both pronunciations from them.
- `SpokenForm.variants` holds the two, and `<SpokenSound>` shows them from stage `variantsFromStage` (3) on. Before that only the pronunciation of the recording is shown.
- A letter with its sign is one character (`composeLetters`). Sources may be typed either way; builders compose whatever is shown or compared.

**Hebrew for native speakers (`he-he`).** `isNativeUpgrade` marks a pack whose target language is the learner's own. There is nothing to translate, only habits to change.

- `packLabels(pack)` (`components/packLabels.ts`) gives every shared screen its wording: `הסבר ושימוש` instead of a translation, `רפלקס חדש` instead of a new pattern. Screens never test `isNativeUpgrade` themselves.
- `enforcementTier` on a unit, pattern, card or passage chunk says how much a form matters: `red_flag`, `register_upgrade` or `myth_ok` (the Academy allows it, leave it alone). Only `<TierBadge>` draws it, never before the answer.
- **Whole words instead of letters.** A unit with `wholeWord` in its catalog is drilled by `WholeWordDrill`: a definition and a sentence with three high words, a pair of forms, or a verdict on a form (`תקינה` or `טעות`). It records the same review as the spelling drill (`useSpellingReview`). `ScriptSystem.answersWithWholeWords` does the same in the script lab.
- **Checks.** `SeedPack.precisionChecks` replaces the spelling step of the diagnostic (4 high words, 3 norms, 2 verdicts, 2 spellings, 1 comma) and of the stage jump (4 spellings, 2 commas). `engine/precision.ts` draws and mixes them and knows nothing of Hebrew. A probe passage with `nuanceChecks` asks these instead of typed answers; the gate stays 80%, so with two questions both must be right.
- **Quick decisions.** The axis comes from the data: each probe item and unit names its two `categories`. Here they are `מטען חיובי` and `מטען שלילי`; the other packs keep theirs.
- **Stories** hunt only for units in `SeedPack.huntedInStories`.
- **Retired units.** A record whose id is no longer in the catalog stays in the database and counts towards levels, but is never practiced (`retired` in `LearnerContext`).
- `showResponseLatency` adds `<ResponseLatency>` under a right answer. `retrievalPace` in `engine/drills.ts` compares with `AUTOMATIC_RETRIEVAL_MS` (1,500). The time is not stored and moves no level. After a wrong answer nothing is shown.
- Sources are written once, in full spelling with vowel points. `plain()` removes the points for the screen; `pointed()` keeps them for the voices and for the layer `הגייה ומשלב` (`SpokenForm`, with `avoid` for the common error). Passages are pointed only where a reader could go wrong.
- The verifier knows ordinary Hebrew from `seed/familiarWords.ts`, and the lemmatizer strips `והבלכמש` only when a known word remains. `tiles.ts` spreads the right answer over the positions.
- `speakingRoundSeconds` sets the three speaking rounds (120, 90 and 60 here; 90, 60 and 45 by default).

**Tagalog, Portuguese, Korean (Wave 1).** All three use only what existed: the folded layer "מה נשמע בפועל", `explainWord` and the ordinary letters lab. Each works out its sounds in its own `sounds.ts` from marked sources, and its rules are in its `NOTES.md`. Tagalog also splits a form into root and affixes (`morphology.ts`), Korean takes particles off nouns (`words.ts`), and Portuguese has a layer for two countries. Korean lines break between words only, by a rule for `[lang='ko']` in `index.css`; `smoke-browser.mjs` reports any word that stands on two lines, except in packs without word spaces (`isUnspaced`, `spacingAid`, or `he-zh`, `he-ja`, `he-th`).

**Ukrainian, Italian, German (Wave 2).** These too use only what existed. Ukrainian takes the fading stress marks and word notes of `he-ru`, and shows root changes as `partsL1`. Italian marks stress only in the folded layer, where `a ccasa` also shows a consonant doubled between words (`+` in the sources). German shows compounds apart (`Haupt·bahnhof`) in the folded layer, and has Austria and Switzerland as `dialect`. The rules are in the `NOTES.md` of each.

**Lazy packs.** Vite finds the languages by their folders (`import.meta.glob`): `he-*/meta.ts` is loaded on start, sorted by `order`, and `he-*/index.ts` becomes one chunk each. The metas are all the app knows on start: per language its name, direction, content per tier and audio size. `loadPack(pairId)` imports rules and content as one chunk when the workspace opens, and keeps the promise. The service worker precaches every chunk with the app shell, so switching languages works offline from the first visit. `allPacks.ts` loads all of them at once and is for tests and scripts only; `manifest.test.ts` fails if the app imports it, or if a number in a `meta.ts` is wrong.

**Adding a pair:** create `src/languages/<pairId>/` with a pack (script system, tracks, stages with their assessment gates) and a seed (including patterns and foundation cards). A Hebrew-speaking pair can reuse `src/languages/l1/hebrewCoachCopy.ts`. `index.ts` exports `language`, and `meta.ts` holds the name, look and `order`. The voices go to `scripts/packs/<pairId>.py`. Nothing is registered anywhere: no list, test, flag, script, migration or engine changes.

The order of work, with the tool for each step:

1. Write the pack and the seed. `audioJobs.ts` must not import the timings.
2. `npm run check-pack -- he-xx`: the way through all 12 stages with the pack's own content, coverage of passages and probes with the words that are missing, ids, braces, drills, names of clips on Windows, contrast of the accent. It needs no recordings (made-up times stand in for them) and prints `tierCounts` for `meta.ts`.
3. `python3 scripts/qa-audio.py --pack he-xx --voices <locale>` finds names that are one and the same voice. Then `npm run generate:audio -- --pack he-xx --dry-run`, and the same without `--dry-run`.
4. `python3 scripts/qa-audio.py --pack he-xx`: every clip decodes, is heard, starts in time and is not cut or doubled; two stories by speech recognition, and with `--pairs` the formants of chosen sound pairs. `ASR_LANGUAGE = None` turns recognition off where it proves nothing.
5. `npm run build`, then `node scripts/smoke-browser.mjs --pack he-xx --also he-es`: five windows at once (tabs, a full story with its checks, sentences, speaking with and without a network), with screenshots in `.cache/smoke`.

`src/languages/checkPack.ts` holds the rules of step 2, and `packContract.test.ts` applies the same ones to every language, so the two cannot disagree. `ACCEPTED` in it names what the first packs did before a rule existed; nothing is added there for a new pack.

**Parallel waves.** Two or three languages are built at the same time, each on its own branch that adds only `src/languages/he-xx/`, `scripts/packs/he-xx.py` and `public/audio/he-xx/`. The branches share no file, so they merge in any order. `docs/status.md` and the other documents are written once the wave has merged, from the `NOTES.md` of each pack. A new ability of the engine or the screens is merged before the wave that needs it.

**The remaining languages,** with their `order`: `he-ro` (רומנית, 16), `he-el` (יוונית, 17), `he-th` (תאית, 18), `he-hi` (הינדית, 20), `he-ti` (טיגרינית, 21).

**Fonts for them.** Literata covers Latin and Cyrillic, and now also Greek and the Romanian `ă ș ț` (small files with a `unicode-range`, fetched when such text appears). Set `targetFontClass` to `target-thai`, `target-hangul`, `target-devanagari` or, for Tigrinya, `target-ethiopic`; those use the fonts of the device. The Latin and Cyrillic languages and Greek need no class.

**Where a sentence ends.** `splitSentences(phrases, pack.sentenceRules)` serves `locate_sentence`, the highlight of the spoken sentence and shadowing. `engine/sentenceEnds.ts` holds the signs of every language: `. ! ? …`, Chinese, Japanese and Arabic ones, `።` `፧` (Amharic, Tigrinya), `।` `॥` (Hindi) and U+037E. A phrase with such a sign at its end closes the sentence, so a sentence must end where a phrase does. The rest is set in `pack.ts`:

- **Greek:** `sentenceRules: { terminators: ';', closers: '»' }`. Type the ordinary `;`, because Unicode normalization turns U+037E into it. `closers` lets `«Πού πας;»` end a sentence. In every other pack `;` stays inside a sentence, and `»` after a full stop does not end one: French, Russian and Ukrainian stories are counted that way.
- **Thai:** `sentenceRules: { boundaries: 'marked' }`. Punctuation is then ignored, and only `endsSentence: true` on a phrase ends a sentence. In the sources one line is one phrase, and an empty line closes the sentence; `passageText.ts` of the pack turns that into `endsSentence`. Phrases are joined without a space, so the space that Thai prints between clauses and sentences belongs to the end of the phrase before it, and is a token of its own (`{ surface: ' ' }`). The passage jobs in `audioJobs.ts` carry `endsSentence`, one value for each phrase, so that a long reading is divided only between sentences. `scripts/packs/he-th.py` sets `UNSPACED = True` and its own `MAX_PART_CHARS`, since the 40 by default are meant for Chinese.
- **Hindi and Tigrinya** need nothing, unless they close quotations with `»` (`closers: '»'`).

`npm run check-pack` reports a passage that is one single sentence, a missing mark or space, jobs that disagree with the passages, and marks in a pack that would ignore them. A text from the optional AI is asked for one sentence on a line in a `marked` language, and `chunkMarkedSentences` reads it that way.

## 3. Capacitor migration path

`src/platform/index.ts` checks `Capacitor.isNativePlatform()` on the global object that the native shell injects, so `@capacitor/core` is not a dependency today. Until native adapters exist, both runtimes use the web adapters, which also work inside a Capacitor WebView.

In Milestone 6.0, which follows the full set of 21 languages (16 exist; 5 more are planned):

1. Add `src/platform/native.ts` implementing the same interfaces (SQLite storage, native audio, mic, STT).
2. Select it in `src/platform/index.ts` when the runtime is native.

`engine`, `languages` and `features` stay untouched. This is why the storage and media interfaces are async even where the web API is synchronous.

## 4. Offline-first data strategy

- **Build time:** static seed packs (passages, phrase timestamps, pre-recorded audio) are authored, verified and shipped as assets.
- **Runtime:** the service worker precaches the app shell and fonts; audio is saved per language (see below); IndexedDB (`safote-db`) holds all learner state.
- **Optional:** AI and STT are enhancements. The AI service is `null` by default and every feature must work without it.

### Recording

`AudioRecorderService` reads the microphone's samples straight from the Web Audio engine (`pcmCapture.ts`), so there is no compressed file that would have to be decoded again. An `AudioWorklet` collects them, and a `ScriptProcessorNode` takes over where the worklet cannot load or stays silent. `start` resolves when the first samples arrive, so a microphone that delivers nothing is noticed at the start, not after the learner has spoken. `stop` collects the last samples before anything is closed.

The recording is a 16-bit WAV at the device's own rate, for playback. Analysis and the optional upload use the same samples at 16 kHz (`resample`), so results do not depend on the microphone. Failures are `RecorderError`s with a `code` that names the stage; they are logged with `console.warn`, and Advanced Mode shows the code under the message. The microphone is open only while recording. Recordings are object URLs that `dispose()` revokes when the exercise closes; nothing is written to storage.

### Optional AI feedback (user's own key)

`createAIService(key)` returns `null` without a key. The key is stored unencrypted in IndexedDB on the device and is sent only to Google. `getMini432Feedback` sends the round 1 recording as WAV to the Gemini Interactions API with `store: false`, and enforces the limit of two corrections again on the response. `generatePassageDraft` sends only the topic, or the draft being repaired. Any error or a 45-second timeout falls back to the offline reminders, which are on screen from the start, with a short note below them that says why.

Every failure is an `AIServiceError` with a `reason` (`invalid_key`, `quota`, `blocked`, `network`, …), logged without the key. `checkConnection` sends one tiny request to the same address and model as real ones; the button in Settings uses it. Requests carry only the `Content-Type` and `x-goog-api-key` headers, because the server refuses any request from a browser that adds the `Api-Revision` header shown in its docs.

### Navigation

`navigationService` wraps the History API. Home is the first entry and every other screen is an entry above it, so Back leads down to Home. Each entry records its depth, which lets a reload return to Home from any level.

**Tabs.** `TabScreen` (`components/BottomNav.tsx`) puts the fixed bar under the four top-level screens: Home (`מסך ראשי`), letters, foundations and the personal screen (`מסך אישי`). All four share `TabHeader`: flag, stage and settings. Settings are an entry above the tab they were opened from (`over`). A switch of language remounts the screens, and `initialRoute` in `App.tsx` finds the same tab again. Home is the first history entry; the other three replace each other one step above it, so Back from any tab leads Home. Everything else, drills first of all, renders outside `TabScreen` and so has no bar. The letters opened from a track are a detail screen (`isDetail`): with a back button and without the bar. What sticks to the bottom inside a tab uses `--bottom-nav-space`.

**Language window.** `LanguageDialog` lists `languages` from the manifest; only its list scrolls, so a new language needs no layout work. `readStage` reads the stage of a language that is not open, without writing, and `wasStarted` keeps packs of unused languages unloaded.

### Seed pack and audio

`src/languages/<pairId>/seed/` implements `SeedPack` (`src/languages/types.ts`): starter units, learning catalog, HVPT pairs, passages and sentence patterns. On start, `seedLearner` adds units and pattern records that are missing from IndexedDB and never rewrites existing ones, so progress survives reloads and lexicon updates.

Voices, honesty of the clips and corrections of one language are in `scripts/packs/<pairId>.py`; `generate-seed-audio.py` knows no language. It refuses to run when a pack has recordings and no lock file, because every clip would then look changed.

`scripts/generate-seed-audio.py` reads its job list from the seed itself, generates the missing clips with `edge-tts`, and writes `audioManifest.json` with phrase timestamps taken from the voice's word boundaries. If the service is unreachable it writes WAV placeholders instead, but never over existing neural audio. A passage whose phrases no longer match the manifest fails loudly.

A run is built to be stopped. Each recording is written to `.cache/seed-audio` as soon as it arrives, and the next run asks only for the rest. A request gets 20 seconds and up to three retries, with pauses that double from 2 seconds. After four recordings in a row have failed for good, a voice is taken to be down and its remaining clips are skipped. `--concurrency` sets the requests at a time: 4 by default, 2 for `he-ru`, whose voices refuse more. If anything is missing at the end, the run lists it by voice, changes no file of the app, and exits with an error.

The script is incremental: `audioLock.json` beside each seed records the voice and a hash of the text behind every clip, so a run makes only what is new or changed, and adding content never changes the voice of an existing clip. `-- --only letters` (or `words`, `hvpt`, `patterns`, `foundations`, `passages`) limits a run to one group; `--force` makes its clips again.

`-- --pack he-ar` does the same for Arabic, with its own lock file. There the script writes `src/languages/he-ar/seed/audioManifest.json`, which maps every clip id to `path`, `source` (`synthetic_placeholder` or `human_recording`), `speakerId`, `dialect` and `speechEndMs`, and holds the phrase times of the passages. The app reads all of this from the manifest, so replacing a clip needs no code. The script never touches a clip marked `human_recording`.

`-- --pack he-ru` works the same way, with `source: synthetic_voice`: speech that is good enough to learn from, so the app shows no draft notice. Only two Russian voices exist, Svetlana and Dmitry. For the sound pairs each also speaks at another pitch and pace (`ru-f1-low`, `ru-m1-high`), so the ear meets four voicings by two people. The voices get the text without stress marks: at a mark they break the word and read the rest of it letter by letter. They stress ordinary words correctly on their own, but always say `за́мок` and `ре́ки`, so `audioJobs.ts` respells `замо́к` and `реки́`. A new pair of words that differ only in stress has to be checked by ear, or by its vowels in Praat. The Russian voices are sometimes out of order for minutes, or drop every request that takes over 21 s. So the script records passages in parts of one or two sentences, gives each request 20 s and three retries, and then lists what is missing. They may also ignore any request that asks for word times or another speed, and still answer a plain one within a second. So from the second try on the script sends a plain request, brings it to the usual tempo with `ffmpeg` (`atempo`, same MP3 format), and works out where each word is: the pauses it hears are matched to the punctuation, and the words between two pauses share the time by length. The service's sentence times include the silence after the sentence, so that is trimmed first.

`-- --pack he-fr` works like Russian. The service lists seven `fr-FR` voices but answers with only two different ones: the recordings of the other names are identical to Denise or Henri. So there are again four voicings by two people (`fr-f1`, `fr-m1`, `fr-f1-low`, `fr-m1-high`). Text with a spoken form is recorded in that form. `RESPELLED` in `audioJobs.ts` corrects what the voices misread, in the voice text only; a pause before an aspirated `h` would go there, but none was needed.

`-- --pack he-es` has eight different people: two each from Colombia, Mexico, Argentina and Spain (`es-co-m` … `es-es-f`). Texts are shared out among the first four by name; whatever is marked `rioplatense` or `castilian` goes to a voice from there. `estos` alone is said carefully even by the Argentine voices, so that sound pair uses `estos perros`.

`-- --pack he-zh` has five people. `zh-f1`, `zh-m1`, `zh-f2` and `zh-m3` say single words; `zh-m2` reads sentences and stories only, because alone he cuts a word so short that its tone is lost. Texts go to the voices without spaces, and a story is divided at sentence ends or after 40 characters. A new voice or pair should be checked by its pitch, not by speech recognition, which guesses tones from context.

`-- --pack he-ja` has two people in four voicings (`ja-f1`, `ja-m1`, `ja-f1-slow`, `ja-m1-fast`), so a vowel's length can only be judged within its word. Kana hides the melody and a lone kanji may get the wrong reading, so `RESPELLED` in `audioJobs.ts` gives the voices the spelling that they say correctly, and `SAID_ONLY_BY` names the one who does. A new lone kanji should be compared with its kana, and a new melody pair checked by its pitch.

`-- --pack he-am` has two people in four voicings (`am-f1`, `am-m1`, `am-f1-low`, `am-m1-high`), all `synthetic_placeholder`. The voices read a homograph one way and ignore `U+135F`, so `RESPELLED` doubles the long consonant in the sound pairs. A new pair must be measured (length of the word, burst of an ejective); speech recognition does not work for Amharic.

`-- --pack he-yi` has no voice of its own language. `he-yi/tts.ts` respells each text for two Austrian voices, all `synthetic_placeholder`. Both people speak both varieties (`dialect: yivo` or `hasidic`; one story is `mixed`), so the voice never gives the answer away in a region pair. A changed respelling must be measured by its formants. Hebrew voices are not allowed.

`-- --pack he-he` has two people in four voicings (`he-f1`, `he-m1`, `he-f1-low`, `he-m1-high`). They get the text with vowel points, which decide `סֵפֶר` against `סַפָּר`. Full spelling with points confuses them, though: `תּוֹדָה` comes out with a V. `easierToRead` in `audioJobs.ts` therefore gives them the shorter spelling, and `RESPELLED` corrects single words. Speech recognition silently corrects errors (`אני יעשה` is written down as `אעשה`), so a pair of error and norm must be measured by its formants.

`-- --pack he-tl` has two people, Angelo and Blessica, in four voicings. A vowel with a stress mark is dropped (`píto` is read "pto"), and one spelling has one reading, so `voice.ts` respells words that differ only in stress (`buukas` / `bukaas`). A new pair must be measured by the length of its vowels. For single short syllables the service may return a broken end time, which `qa-audio.py` reports.

`-- --pack he-ko` has one woman and two men. Tense, plain and aspirated consonants are judged by the time from release to voice and by pitch, never by speech recognition.

`-- --pack he-pt` has two people from Brazil and two from Portugal. `ThalitaNeural` returns the recordings of Francisca. Pairs of regions use only the unvaried voices, and open against closed vowels are judged by their first formant. `pt-PT-RaquelNeural` often does not answer: run the same command again.

`-- --pack he-uk` has two people, Polina and Ostap, in four voicings. They get no stress marks, because before a soft sign they read its name aloud. `voiceText.ts` writes the stressed vowel twice where they would say two words alike (`дорога́а`), and `ґ'` for a `ґ` at the start of a word, which they otherwise say like `г`.

`-- --pack he-it` has two people in four voicings: `ElsaNeural` is Isabella, and both Giuseppe voices are Diego. They follow a stress mark inside a word. Double consonants are judged by their length, and a consonant doubled between words is recorded as one word (`accasa`).

`-- --pack he-de` has six people, two for each country. Amala and Seraphina are Katja, and Killian and Florian are Conrad. `audioJobs.ts` respells `zwanzig` for Austria (`-ick`) and `Chuzpe` for all. Pairs of countries use only the unvaried voices.

A clip whose name Windows reserves (`con`, `aux`, `nul` and the like) gets the prefix `word-` in its file name only.

The playback adapter fetches each clip whole and plays it from a blob, because iOS requests media in byte ranges, which a cache cannot answer.

### New versions of the app

`appUpdateService` (`src/platform/appUpdate.ts`) registers the service worker and looks for a new version on start, on return to the app and on reconnecting. A new version is downloaded in full and then waits. `UpdateBanner` offers it on the tabs, never during practice, and `apply()` sends `SKIP_WAITING` and reloads once when it has taken over. Another open tab is not reloaded; it gets the offer too.

`public/update-worker.js` runs inside the generated worker. Before a takeover it copies the old code to the cache `shell-previous`, so that a page still running the old version can load a language on demand. Builds up to `73790da` waited for a message that no page sent, so the first version after them takes over by itself, without a reload, and shows on the next opening. The mark in the cache `shell-updates` ends that exception.

`buildVersion()` stamps each build with its commit (`+` means uncommitted changes) and time, shown at the end of Settings. The host must serve `sw.js` and `update-worker.js` from the root, and must not answer for them with the app's HTML.

### Audio offline, one language at a time

**Tiers.** Content is grouped by the stages it serves: tier 1 for stages 1-4, 2 for 5-8, 3 for 9-12. Units and patterns carry a `tier`, passages a `fromStage`; anything without one counts as tier 1. `languages/contentTiers.ts` derives the tier of every clip from its owner, so no id or file name depends on it. Tiers order downloads and progress; they lock nothing.

**Index.** The build writes `audio-packs/<pairId>.json`: for every clip its path, a content hash, its size in bytes and its tier.

**Saving.** When a workspace opens, `offlineAudioService.prepare` checks the cache `audio-<pairId>` and quietly downloads what is new or changed, four clips at a time and early tiers first. It downloads nothing ahead when the system asks to save data or after the learner cleared the clips. `download` is the button in Settings: it ignores both and asks the browser to keep the storage. The service worker answers audio requests from the same cache first, so a clip that is played is saved too. A language that was never opened costs nothing.

**Ready means verified.** The badge appears only after every clip in the index was found in Cache Storage with the current hash and its full size. The check runs at each start, also without a connection, because the last index is kept in the cache `offline-packs`. A download that arrives incomplete is never stored.

**All languages.** `downloadAll` saves one language after another, each into its own cache and verified on its own, and goes on when Settings is closed or another language is opened. It ends at the first failure and says why. `look` fills the badges without downloading anything.

**Clearing** deletes `audio-<pairId>` alone. IndexedDB and the other languages are not touched.

### Backup and restore

`backupService` writes one JSON file: `{ format, formatVersion, schemaVersion, exportedAtIso, tables }`, with every table of every language. `storageService.snapshot()` reads them at one moment, without the secret settings (the AI key).

Importing has two steps. `inspect` reads and validates the whole file (`backupFormat.ts`: versions, every field of every record, duplicate keys) and returns what is in it next to what is on the device. Nothing is written until `restore()`, which replaces all tables in one transaction and rolls back on any failure. The app then reloads.

A new table or field in the database needs a check in `backupFormat.ts`; a test fails when a table is missing there. When the database version rises, `parseBackup` must also bring older files up to it.

## 5. Engine modules

All ratios are `0..1`. Time enters only as an injected `now: Date`.

- **`metrics.ts`** — RT/CVRT statistics, stage evaluation, reading speed, speech fluency. A global CVRT (weekly probe) needs 20 valid trials; one unit's CVRT needs 5.
- **`fsrs.ts`** — the only importer of `ts-fsrs`. It uses fractional elapsed days rather than calendar days, so results do not depend on time zone or midnight.
- **`verifier.ts`** — lexical coverage. Bands do not overlap: fluency `[0.98, 1]`, i+1 `[0.95, 0.98)`, too hard below (values from the pack). Text with nothing to count never passes.
- **`levels.ts`** — `computeProgressionSnapshot`: stage, track levels, lookahead caps and pace (see section 6).
- **`progressDelta.ts`** — what rose between two marks of a learner's progress: stage, tracks and automated words, with the two places on a bar. It reads the results of `levels.ts` and changes none.
- **`foundations.ts`** — progress of foundation cards, the next open card, and the card related to an exercise.
- **`letters.ts`** — progress of script symbols, the letter practice queue and the letter check.
- **`assessments.ts`** — what a diagnostic proves, monotonic promotion, and the stage jump: plan, retry rule and verdicts.
- **`patterns.ts`** — sentence pattern progress and the chunk-slot evaluator.
- **`conductor.ts`** — `buildDailyPlan`: today's focus, the reason for it, and a plan for each duration.
- **`passageOrder.ts`** — which practice passage comes next.
- **`planner.ts`** — unit selection for `micro` sessions: due reviews, then slow trap-tagged declarative units, then a few units flagged `needsIntro`, then introduced units that were never tested.
- **`milestones.ts`** — capability milestones. Targets come from `LanguagePack.milestoneTargets`, and the word goal from `automatedWordsGoal` in `levels.ts`: the automated words that the next stage's vocabulary level takes, or those of stage 12 once it is reached. Only the word bar can step back, when a new stage sets a larger goal.
- **`cjkReading.ts`** — word spaces and pronunciation that fade, and counting characters (see section 2).
- **`reading.ts`** — active phrase lookup, silent-reading pacer (the recording's rhythm scaled to a target speed), comprehension scoring by concept.
- **`storyChecks.ts`** — which word a story asks for, where words and sentences stand in it, and grading of its three checks.
- **`speechMatch.ts`** — likeness between a sentence and what was recognized, or between the rhythm of two recordings.
- **`mascotReactions.ts`** — how an exercise ends, and a choice of reactions that never repeats the last one.
- **`prosody.ts`** — stress markup parser and sentence boundaries for Micro-Shadowing.
- **`vad.ts`** — pauses and syllable nuclei from raw samples (see below).
- **`traps.ts`** — picks the transfer traps worth self-checking in speech.
- **`hvpt.ts`** — accuracy per sound pair, and weighted selection: weaker pairs come up more often, no pair drops out, and none repeats before all have appeared.
- **`probe.ts`** — turns the raw measurements of a probe into a `WeeklyTransferProbe`.
- **`probeSchedule.ts`** — when a probe is due, which passage it uses, and North Star trends.
- **`diagnostic.ts`** — week 0 baseline and starting status of the checked units.
- **`passagePipeline.ts`** — Generate → Verify → Repair.
- **`transliteration.ts`** — the three phases of a transliteration (see section 6).
- **`joining.ts`** — keeps connected letters in shape when a word is taken apart.
- **`drills.ts`** — turns a drill response into an FSRS rating; the learner never self-grades.

**Errorless Intro.** No `target_i_plus_1` unit may enter active testing before `markUnitIntroduced` has set `introducedAtIso` and moved it to `declarative`. The intro records no review, outcome or RT, and `applyActiveReview` throws for a unit that skipped it.

**RT evidence.** Only correct responses add RT samples, and only Semantic Flash supplies them: the pack's RT threshold describes semantic access, so typing time (orthographic drill) affects the FSRS rating but not `recentRtMs`.

**Stages.** Errorless Intro moves a unit to `declarative`. It becomes `automated` when accuracy, mean RT and CVRT all meet the pack's thresholds, and only an `again` rating demotes it.

**FIRe.** Implicit credit is `factor × (Good stability − stability)` with `factor ≤ 0.84`, measured from the last active review (`activeStability`). Rereading a passage several times therefore cannot add up to more than one capped step. `lastReviewIso` does not move, because moving it would postpone the next review by more than the credit itself.

**Speech analysis.** `analyzeSpeech` measures loudness in 10 ms frames, adapts its threshold to the recording's own background, and trims silence at both ends. Silences over 0.25 s are pauses: up to 1.2 s they count as mid-clause, above that as a boundary between clauses or turns. Only mid-clause pauses enter `midClausePausesPerMin`, but both kinds end a run, otherwise long silences would inflate the mean length of run. Length is the only criterion, since the analyzer knows nothing about grammar, so the UI labels every number an acoustic estimate. On the three seed recordings the syllable count was 4-7% below a spelling-based count.

**Milestones.** Lexical progress counts units that ever reached `automated` (`firstAutomatedIso`); probe-based progress uses the best probe so far, relative to the learner's first. An idle gap or a lapse therefore never lowers progress. The time estimate is `null` when there is too little or no recent practice.

## 6. Learning loop

### Tracks, levels and the 12 stages

Progress has two layers, both defined by the pack:

- **Five tracks** (`letters_sounds`, `vocabulary`, `patterns`, `reading`, `speaking`), each with whole levels up to its `maxLevel` (10 for letters, 30 for the rest in `he-en`). A level is the sum of the track's `levelSources`, rounded down: foundation cards, mastered letters, reliable sound pairs, automatic units and patterns (practice earns up to half before that), stories read, a limited number of sessions, and best probe results. Every source only grows, so a level never drops. A check may lift a track further (see *Checks that only promote*).
- **Twelve stages**, the official title. A stage is reached when every track meets `requiredTrackLevels`; a threshold of 0 means the track is not part of the picture yet, which suits a language whose script comes later.

`computeProgressionSnapshot` returns each track in two views. The **stage window** (progress tab) shows only the part between this stage's requirement and the next one's, the surplus beyond it, and whether the track holds the stage back. The **full track** (its own screen) shows the level out of `maxLevel` and the lookahead cap.

**Lookahead.** An `unbounded` track can run to its end at any time. A `plus_two_stages` track counts up to what the stage after next asks for. Levels earned beyond that are kept (`bankedLevels`) and count once the stage rises. At the cap, focused sessions pause and the screen names the tracks that open the way; foundation cards stay open.

The pace line appears after three sessions. It uses the last 28 days up to the latest session, and the position stored with each session (`stageBefore`); without measurable progress there is no estimate. `levelBefore` in older logs belongs to the former 0-5 scale and is never read.

### Foundation cards

Static cards in the seed (`seed.foundations`), 12 in `he-en`: five on letters and sounds, seven from sentence structure to tenses. Each has short rules with examples, a note on where the L1 misleads, and 5-6 drill items (`sound_pick`, `slot_build`, `transform`). Learner state is one `FoundationLessonProgress` per opened card: `studied` on opening, `mastered` from 80% in one drill, `skipped_known` by choice, `tested_out` when a diagnostic shows the script is known. A card is reached from its track, from the "יסודות ומבנה" list, as a step of a session, or from a drill: after two misses on the same subject in one session, the reason pill turns into a link to the card (`findRelatedFoundationId`, matched by `relatedTags`). It opens as a sheet with its own history entry, so Back closes the sheet and the session underneath keeps its state.

### Letters and script lab

`LanguagePack.scriptSystem` describes any script: groups of symbols, and for each symbol its glyph, an optional second glyph (upper and lower case) or position forms, and its `roles`. A role is one sound, when it applies, and anchor words with their own clips. The marked word `[c]at` says which part is meant. Nothing in the engine knows about case, vowels or direction; the group supplies the wording of its form drill (`formPromptL1`).

A round has at most 12 steps on up to four symbols, weakest and new first, and starts new symbols with an errorless introduction. Three drills follow: which symbol is missing from the heard word, which form matches, and which role the marked part plays. Options that would also be right by ear (`bite`/`byte`) are listed in `alsoFitIds` and never offered as wrong answers. A mastered symbol never goes back. Each one adds a small fixed share to the letters track, alongside foundation cards and sound pairs.

### Stress marks that fade out

Repeated reading in `he-ru` drops its stress marks in step with the three passes (see "Stress marks" in section 2). In any pass a tap on a word opens a note with the stressed form, its meaning, and how it sounds where that differs from the spelling (`SeedPack.explainWord`). The notes come from rules in `he-ru/explain.ts`: unstressed `о`, `е` and `я`, voiced letters that lose their voice, `ь`, and a short list of exceptions. Every form of the stories has its own entry in `seed/wordForms.ts`, by stressed spelling, so `за́мок` and `замо́к` keep their own meanings. Probe passages have neither marks nor taps.

### Transliteration that fades out

`scriptPolicy: 'audio_first_transliteration_fade'` is for a script the learner cannot read yet. `native_only` packs never see any of it.

| Phase of a word | Begins | What is shown |
| --- | --- | --- |
| Transliteration | from the intro | audio and transliteration, no script |
| Script | first correct answer by ear | script with minimal marks and the root in color; the transliteration opens on request |
| Cutoff | third correct recall from the script | script only, with a short note; permanent |

The count is `nativeScriptRecalls` on the unit. It only grows, and only recalls made from the script count. A word is tested from the script once it is known by ear and all its letters were introduced; until then it is tested by ear, and its response time runs from the end of the word.

During recall the transliteration is hidden and returns with the answer. The exception is sentence tiles and sound pairs while the learner has not met all the letters in them: there it is the only thing they can read. `ScaffoldProvider` decides this for all screens, and closes everything at `transliterationUntilStage`.

`scriptChecksFromStage` keeps the diagnostic's weekly probe and other reading checks out of the plan until reading is expected at all. Before that, dialogues (`kind: 'dialogue'`) take the place of reading: two listening passes with the lines in view, no silent pass and no questions. They count as listening, not as stories read.

### Checks that only promote

Levels that come from a check rather than from practice are floors in `trackFloors`. A floor stores the level and what practice had already earned at that moment. Practice after the check therefore adds on top of it, and nothing already counted is counted twice. `computeMonotonicPromotion` only ever raises a floor.

**Diagnostic, first or repeated.** Reading and retrieval place their tracks through the probe it saves, and a level proven beyond that becomes a floor. From 85% in spelling, basic letters and the cards in `basicCardIds` are `tested_out`, so an intermediate learner's first session does not start from A to Z. It can be repeated from Settings or the dashboard and cannot lower a level or a word's status.

**Stage jump.** `buildStageJumpPlan` lists only the tracks that hold back the next stage, with the pack's `assessmentGate` for it:

| Track | Test | Passing |
| --- | --- | --- |
| Letters | 8 letters by ear, 6 words with missing letters | 85% together |
| Vocabulary | 24 semantic decisions | accuracy, mean RT and CVRT |
| Patterns | 8 chunk-slot sentences without feedback | 85% |
| Reading | an unseen probe passage, two questions | 80% comprehension and the stage's speed; leaving the app stops the reading |
| Speaking | up to 60 seconds of free speech | at least 15 seconds of speech, mean run and mid-clause pauses |

Results are judged and saved together at the end. Each passed track is raised to the level the next stage asks for, and if all pass, the stage rises. Otherwise the stage stays, the result names what remains, and the conductor puts that first. The test opens again after one finished session on any remaining track, or after 24 hours. Without a microphone, speaking counts as not measured and simply remains. The jump records no reviews, no probe and no session.

### The conductor

`buildDailyPlan` picks one focus, in this order: five or more due reviews; a due probe (the baseline is only suggested, and becomes the focus after three sessions); otherwise the blocking track with the longest way to go, with a penalty for what was just practiced. A sound pair that keeps being confused counts as a gap as well. Within the patterns track, cards and patterns take turns. The plan has a headline, a rationale that names what blocks the next stage, and a session for each of the three durations. `buildTrackSession` plans a short session for a track the learner picks. Every planned item carries `reasonL1`, a few words shown above the exercise. The engine only chooses; all wording comes from `coachCopy`.

### Sentence patterns

A pattern is a reusable frame (`It depends on X`). Twelve ship with `he-en`, each with five chunk-slot drills and two imitation sentences.

1. **Errorless intro:** model audio, the frame with its slot marked, one tip, one guided build. Only then can it be tested; `applyPatternReview` throws otherwise.
2. **Chunk-slot:** an L1 cue and a frame with gaps, filled by tapping chunks or typing. The first answer is the review. A miss shows the right sentence in place.
3. **Timed elicited imitation:** listen, answer one meaning question from memory, then say the sentence aloud, with the speaking check below. It records no review and moves no level, with or without a microphone.

A pattern is mastered after ten recent answers with at least 90% correct and an FSRS stability of 7 days or more.

**Call and response.** Some patterns are an `exchange`: a social formula and its fixed reply. After the intro, the call is played and the learner answers aloud. The time allowed starts at 2500 ms and shrinks by a fifth with every correct reply in time, down to 800 ms; it never grows again. Latency runs from the end of speech in the clip to the first sound of the reply (`findSpeechOnsetMs`), or to a tap when there is no microphone. Then both recordings are played and the reply is compared with the model. The learner can overrule a refusal, because another reply may be right too; silence counts as no reply. Without a microphone the learner says whether they said it. Three exchanges take the time of one pattern and alternate, so that a reply is never simply repeated. An exchange becomes automatic only at the 800 ms target.

### Advanced Mode

Off by default. The interface then speaks only of stages, levels, reading ease, retrieval smoothness and speaking flow. On, the same screens add RT, CVRT, speed, MLR, pauses, FSRS stability, the exact stage thresholds, what each track's score is made of, and whether a card was mastered or marked as known.

### Daily session: three energy-matched modes

| Mode | Length | Content |
| --- | --- | --- |
| `micro` | 1–2 min | Quick vocab retrieval, HVPT or flash items |
| `receptive_only` | 5–7 min | Low-friction fluency reading with audio, then repeat listening |
| `full` | 12–15 min | The complete loop below |

The `full` loop (15 min):

| Block | Time |
| --- | --- |
| Warmup | 3 min |
| Repeated Reading Studio (phrase-cued, with audio) | 7 min |
| Micro-shadowing | 2 min |
| Sentence patterns | 2-3 min |
| Mini-4/3/2 speaking | 3 min |

The shorter modes are legitimate sessions, not failed `full` ones, and the UI must never frame them as a loss. Passive reading may grant capped FIRe credit but can never promote a unit to `automated`.

**Micro-shadowing** plays each sentence as a slice of the passage audio, and checks what the learner said (see below). The recordings are not stored.

**Mini-4/3/2** retells the same story in 90, 60 and 45 seconds from keyword cues. A calibration pause after round 1 offers playback and at most two reminders. The summary compares the rounds without grading them, and hides rates when there were under 5 seconds of speech. Both exercises work without a microphone.

### Onboarding diagnostic (week 0)

First-time users see it before Home and can skip it at any step; Home then keeps offering it. It has three steps: an unseen passage with questions, 20 semantic decisions, and 8 vowel-slot words. The first two form the baseline probe. The spelling checks place units: fast and correct becomes `declarative`, missed or slow becomes `target_i_plus_1` and goes through Errorless Intro. No review is recorded, and units with a review history are left alone. The same answers can raise tracks and test out basic letters (see *Checks that only promote*). It ends with a starting profile (stage and tracks, strongest track, first bottleneck) that leads into the first session.

### Weekly Unseen Transfer Probe

Due 7 days after the last probe, and available at any time. It is saved only when all three steps are over.

1. **Unseen passage**, silent, without pacer or audio. Speed counts only when comprehension reaches the pack's `comprehensionGateMin` and the passage is unseen: never shown, or last shown at least 21 days ago. Exposure is recorded when the text appears, even if the probe is abandoned. Leaving the app while reading stops the measurement (`visibilityService`); the learner starts over with another text if one is unseen, and is told when the speed will not count.
2. **Semantic decisions:** 24 trials, extended up to 30 until 20 correct, valid RTs exist. Otherwise mean RT and CVRT are `null`. The baseline and weekly probes draw on the same 30 words, so their RTs are comparable.
3. **Spoken summary** of up to 60 seconds. It needs 15 seconds of actual speech, pauses excluded; shorter takes can be continued and are analyzed as one turn. Without a microphone the spoken metrics are `null`.

Deltas are measured from the first probe that counted for that metric. For speech this is the first weekly probe, since the diagnostic has no speaking step.

### Guided Dialogue Scenarios (future, build-time)

Dialogues are static `DialogueNode` graphs. The learner sees a goal cue in L1 and optional progressive hints, and answers freely. `requiredConcepts` drives soft matching: each inner array lists interchangeable keywords for one concept. `hiddenAcceptedVariants` are never shown before an attempt; `postAttemptExamples` appear only afterwards. Matching is never a pronunciation score.

### Generated passages (optional, own key)

`generateVerifiedPassage` asks for a draft, runs the lexical coverage verifier, and requests at most two repairs, naming only the problem (the unknown words, or the length). It returns either verified text or a failure reason without the text. The known vocabulary is the seed baseline plus the learner's introduced units.

Verified passages are stored under `<pairId>:customPassages` in `settings`. They have no audio, glosses or questions, so they are read silently with the pacer, and give neither a reading speed nor FIRe credit.

### Speaking check

`useSpeakingCheck` and `<SpeakingCheck>` serve shadowing, imitation and spoken replies.

1. The recording is raw samples, as everywhere (not `MediaRecorder`, which failed on real microphones). Without enough speech in it, the attempt is refused at once.
2. The model clip plays, then 400 ms of silence, then the learner's recording, with a line that says which one is heard.
3. The verdict appears, with a button to hear each one again.

| | With recognition | Without |
| --- | --- | --- |
| When | online, supported by the browser, on in Settings, and `speechRecognitionLang` in `meta.ts` | everything else, and always `he-ar`, `he-am`, `he-yi` |
| What is compared | words: tokens and edit distance, without case, punctuation, vowel points or stress marks; characters in unspaced scripts | length of speech and the curve of loudness, against the decoded clip |
| Passes | from 0.5 | from 0.5, then the learner confirms the words by ear |
| Shown | words heard and words missed | the badge `בדיקה מקומית (אופליין)` |

- The rhythm check cannot tell words apart: in a trial with the app's own clips, 59% of other sentences passed too. The screen therefore says that only rhythm and length were compared.
- `הזיהוי שגה — אמרתי נכון` appears only after both recordings were played. `אין לי מיקרופון כרגע` moves on without a check, and such an item is not counted as right.
- A browser may send the audio to its maker for recognition (Chrome sends it to Google). The speaking screen says so, and a switch in Settings turns recognition off.
- In the free retelling (Mini-4/3/2) there is no sentence to compare with, so only the presence of speech is checked.

### Stories

`StoryIntro` explains the exercise (it can be skipped from then on). Passes 1 and 2 light up the sentence that is heard, from the phrase times of the recording. `סיימתי מעבר` opens after part of the recording or of a realistic reading time; an automated browser is not held back (`platform/automation.ts`).

Three checks follow, all on the device:

1. **`find_word_by_meaning`**, made by the engine for every language: the least known word of the story, preferring stages 2 and 3. Every place where the word stands is right. It records no review.
2. **`locate_sentence`**: tap the sentence that proves a fact.
3. **`meaning_choice`**: one of three meanings, with the text hidden, and a short explanation.

The last two are written in `seed/storyChecks.ts` of each pack. `checkPack.ts` and `packContract.test.ts` require both for every story, with valid positions. Reading speed and implicit credit need at least 80%, which here means all three. Dialogues for listening have no checks.

## 7. Look and feel

**Themes.** `src/index.css` defines the color tokens for Warm Paper (light) and Calm Charcoal (dark), selected by `data-theme` on `<html>`. The preference (`system`, `light` or `dark`) is stored in `settings`. IndexedDB cannot be read before the first paint, so `platform/theme.ts` keeps a copy in `localStorage` for a small inline script in `index.html`; a unit test keeps the colors and key of the two in step.

**Type.** The interface uses the system's Hebrew font. English passages use Literata (60 KB) and Arabic uses Noto Naskh Arabic (90 KB, license in `public/fonts/`). Russian uses Literata's own Cyrillic, upright and true italic (28 KB each). They are separate files with a `unicode-range`, so a browser loads them only for Cyrillic text. All are bundled and precached.

**Feedback.** `platform/feedback.ts` synthesizes quiet sounds with Web Audio (tap, right, miss, and a soft chord at the end of an exercise) and adds a 10 ms vibration where supported. The mute setting affects sounds only, never lesson audio. `useRecorder` pauses all feedback while the microphone is open. A single click handler at the root gives every button its tap.

**End of an exercise.** Sessions, letter practice and foundation drills keep a `StartingPoint` from before the first item. `SessionComplete` compares it with the state now: each bar starts at the old value and grows after 250 ms, with the new part in the language's accent. `Fireworks` draws on one canvas for 1.5 seconds and is never mounted with reduced motion. Nothing is celebrated when everything was skipped.

The heading counts right answers. `endingOf` decides the rest: when anything rose, the monkey is happy, and with at least 70% right, or a verified story or speaking exercise, there are fireworks. When nothing rose, the answers decide: under 70% right it is sad and offers to repeat what was missed; otherwise, or when nothing was asked, it is happy, without fireworks, and its line is about memory (`REVIEW_LINES`). The card below still says that no level rose.

**The monkey.** `<MascotMonkey>` is one inline SVG with CSS keyframes (breath, blink, ear), five moods and five small poses. Its scarf has the accent of the language, and with reduced motion nothing moves. `<ItemVerdict>` shows a small one beside `נכון` or `לא מדויק`, with both answers after a miss.

**Answering.** `ChoiceButton` fires on press, not release. In the semantic drill the word card can also be swiped: the answer counts when the drag commits (56 px, or a 24 px flick), and the 120 ms exit runs afterwards. Probes accept buttons only, so that week-to-week times come from one input method. After a right answer the semantic drill moves on by itself after 1.1 s; a miss waits.

**Spelling.** The letter tiles are the display of one real, transparent input lying over them, which keeps all keyboard-helper attributes in one place.

**Live level.** `AudioRecorderService.start({ onLevel })` reports loudness about 20 times a second from an `AnalyserNode`. It is for display only; analysis always uses the finished recording.

**Fluency timeline.** `segmentSpeech` in `vad.ts` returns the speech and pause segments behind `analyzeSpeech`, using the same detection. Rounds share one time scale, so equal pauses look equal.

# Safote — Engineering & Cognitive Rules

Mobile-first, offline-first PWA for language acquisition. Pairs: Hebrew → English (`he-en`), Hebrew → spoken Arabic (`he-ar`), Hebrew → Russian (`he-ru`), Hebrew → French (`he-fr`), Hebrew → Spanish (`he-es`), Hebrew → Mandarin (`he-zh`), Hebrew → Japanese (`he-ja`), Hebrew → Amharic (`he-am`), Hebrew → Yiddish (`he-yi`), Hebrew → Tagalog (`he-tl`), Hebrew → Brazilian Portuguese (`he-pt`), Hebrew → Korean (`he-ko`), Hebrew → Ukrainian (`he-uk`), Hebrew → Italian (`he-it`), Hebrew → German (`he-de`), and Hebrew for native speakers (`he-he`, precision and fluency). The roadmap is 21 languages, of which these 16 are complete. The other 5, with their milestones: `he-ro` (רומנית, 5.16), `he-el` (יוונית, 5.17), `he-th` (תאית, 5.18), `he-hi` (הינדית, 5.20), `he-ti` (טיגרינית, 5.21). Milestone 6.0 (Capacitor Android packaging) comes after them.
Details: `docs/architecture.md`. Current progress: `docs/status.md`.

**Workflow rule: ALWAYS update `docs/status.md` at the end of every completed task.** The one exception is a language branch of a parallel wave (see below).

Commands: `npm run typecheck` · `npm run test` · `npm run build` (all three must pass before a task is done).
Seed audio: `npm run generate:audio -- --pack he-xx` (needs `pip install -r scripts/requirements.txt`, and `ffmpeg` for `he-ru`; without `--pack` it is `he-en`). Run it after changing any seed text, and commit the audio with `audioManifest.json` and `audioLock.json` beside the seed. It makes only new or changed clips; `--dry-run` lists them first, and `--only letters` limits it to a group. Clips marked `human_recording` are never overwritten. Finished recordings stay in `.cache/seed-audio`, so after a failure run the same command again. Never use `--force` on a pack that has recordings.
Checking a pack: `npm run check-pack -- he-xx` before recording (1 second), `python3 scripts/qa-audio.py --pack he-xx` after it, and `node scripts/smoke-browser.mjs --pack he-xx --also he-es` on a build. Use these instead of writing throwaway scripts, and extend them where something general is missing.

## Adding a language, alone or in a parallel wave

Languages are found by their folders. A language branch adds ONLY:

- `src/languages/he-xx/`: `meta.ts` (with `speechRecognitionLang` where browsers recognize the language well), `index.ts` (exports `language`), the pack, `seed/` with `storyChecks.ts` (two checks for every story), `audioJobs.ts`, `audioManifest.json` and `audioLock.json`, a lean `seed.test.ts`, and `NOTES.md` for the rules and open questions of that language
- `scripts/packs/he-xx.py`: its voices (`scripts/packs/README.md`)
- `public/audio/he-xx/`

It edits NO shared file: not `docs/status.md`, `CLAUDE.md`, `docs/architecture.md`, a registry, a shared test, `LanguageFlag.tsx` or `index.css`. When the wave has merged, one commit moves what matters from each `NOTES.md` to the docs. If a language needs something new in the engine, the screens or the scripts, that is a separate change, merged before the wave.

- `order` in `meta.ts` is the second part of the milestone number: 16 for `he-ro` to 21 for `he-ti`, as listed above. All 21 flags are drawn, and fonts are ready for each script (`docs/architecture.md`).
- `packContract.test.ts` and `webDb.test.ts` hold every language to the shared rules by themselves. The test file of a pack covers only what is special about its language; do not repeat the shared rules in it.

## 4-layer architecture boundaries

| Layer | May contain | Must never contain |
| --- | --- | --- |
| `src/platform/` | The ONLY code that touches browser/device/network APIs: IndexedDB/SQLite, audio playback, mic/VAD, optional STT, optional AI provider, Capacitor runtime check | Domain rules, React |
| `src/engine/` | 100% pure, language-agnostic TypeScript: FSRS + FIRe, RT/CVRT/reading-speed/MLR metrics, deterministic lexical coverage verifier, session pacing | React, DOM/browser APIs, hardcoded English/Hebrew strings or rules |
| `src/languages/<pairId>/` | Research-driven `LanguagePack`: directionality, speed unit (`wpm`/`cpm`), tokenizer/lemmatizer hook, transfer-trap taxonomy, cognitive thresholds, static seed content | Engine logic, platform calls |
| `src/features/` | React screens & hooks, consuming `src/platform`, `src/engine` and the active `LanguagePack` only | Direct `localStorage`/`IndexedDB`/Capacitor calls |

- `src/components/` holds shared presentational React and follows the `features` rules.
- Storage/media interfaces MUST be async wherever the native equivalent is async.
- Every domain record is scoped by `pairId`. Adding a language pair must not require a DB migration or an engine change.

## Non-negotiable cognitive-research & UX rules (NEVER violate)

1. **No gamification.** NO XP, streaks, leaderboards, badges, or generic multiple-choice drills (the one exception is the last check of a story, `meaning_choice`). The end of an exercise (`SessionComplete`) shows how many items were right and only measured gains. The monkey and the fireworks follow `endingOf` in `engine/mascotReactions.ts`, never a screen's own rule; it is sad only when nothing rose and under 70% was right. Progress is measured strictly via 3 North Star metrics:
   - Unseen reading speed delta (gated by ≥80% comprehension)
   - Semantic RT & CVRT delta
   - Spoken MLR / mid-clause pauses (>0.25s)
2. **Balance effort.** Support three energy-matched modes: `'micro'` (1–2m quick vocab/HVPT/flash), `'receptive_only'` (5–7m low-friction, audio-assisted fluency reading) and `'full'` (12–15m complete loop). Never force peak cognitive effort on a tired day.
3. **Offline-first, zero required AI keys.** The core app MUST run 100% locally with static seed packs and `aiService = null`. Runtime AI is strictly optional (future BYOK or proxy).
4. **NO Web Speech API** (`window.speechSynthesis`) for HVPT or synced fluency reading. Training audio MUST be pre-recorded/cached assets with phrase timestamps and `preservesPitch = true` (1.0x and 1.12x playback).
5. **STT is a soft check, not a judge of pronunciation.** Browser recognition may only tell whether the words of a known sentence were heard (`engine/speechMatch.ts`, pass from 0.5). It never yields a pronunciation score, an RT, a level or a stored value, the learner can always overrule it after hearing both recordings, and the app must work fully without it.
6. **NEVER use RSVP** (single-word center flashing). Reading always uses full-text phrase-cued display with a gentle directional pacer. The one exception is a probe passage: plain full text without a pacer, because it measures unassisted reading.
7. **Strict bidi isolation.** App UI follows L1 (`dir="rtl"` for Hebrew). ALL target-language text, reading passages, orthographic slots and inputs MUST be wrapped in `<TargetText>`, which enforces the active pack's `lang`, `dir` and `unicode-bidi: isolate`.
8. **Orthographic/spelling inputs** MUST set `autoComplete="off"`, `autoCorrect="off"`, `autoCapitalize="off"`, `spellCheck={false}`.
9. **Local timing only.** All RT, IKI and CVRT measurements MUST use `performance.now()` locally, never network latency. (Timestamps are captured in `features`/`platform` and passed into the pure engine.)
10. **FIRe cap.** Implicit reading credit MUST stay below 85% of an explicit "Good" FSRS step, cumulatively between active reviews (rereading never compounds). The `automated` stage can ONLY be updated from active tasks, never passive reading.
11. **Verified passages only.** Generated passages MUST pass the deterministic lexical coverage verifier before display, using thresholds from the active `LanguagePack` (`he-en`: `[0.98, 1]` for fluency, `[0.95, 0.98)` for i+1).

12. **Errorless Intro gate.** NO `target_i_plus_1` unit may enter active testing or drills before passing Errorless Intro (`introducedAtIso !== null`). The engine enforces it: `applyActiveReview` throws otherwise. An intro never records a review, outcome or RT. The same gate holds for sentence patterns (`applyPatternReview`), and imitation practice records no review and moves no level. The onboarding diagnostic may check such units, but only to place them, and the word hunt of a story may ask for one: neither records a review.
13. **RT purity.** Only correct responses contribute RT samples, and only semantic decisions feed `recentRtMs`; typing time may inform the FSRS rating but is never compared to `automatedRtMaxMs`.

## Conventions

- Colors come only from the tokens in `src/index.css` (`bg-canvas`, `text-muted`, …), never from literals, so both themes stay complete. Text needs 4.5:1 contrast in both.
- Controls must not move between trials: reserve space for feedback, swap states in place, and animate only opacity or the element itself. Transitions take 120–200 ms; only the bars of `SessionComplete` are slower. Surfaces are raised with `card`, not nested borders.
- Interface sounds and vibration go through `feedbackService`. Buttons get the tap automatically; answer buttons (`ChoiceButton`) respond with the result, and in checks only with a neutral tap. Nothing sounds while the microphone is open.
- Response times are taken when an answer is pressed or a swipe commits, before any sound, state change or animation.
- Training clips come from the active `SeedPack` (`src/languages/<pairId>/seed/`), never from runtime TTS.
- `prosodyMarkup` puts asterisks around each stressed SYLLABLE (`de*ci*ded`) and renders only through `<StressedText>`.
- Probe passages and probe words (`seedProbes.ts`) are for measuring only and must never appear in practice. Reading speed counts only on an unseen passage with comprehension passed (`countsForReading`); a metric that was not measured is `null`, never 0.
- Generated text reaches the UI only through `generateVerifiedPassage`; never render `generatePassageDraft` output directly.
- Recordings are captured as raw samples, never through `MediaRecorder` or `decodeAudioData`. A new failure in `src/platform/` gets a code and a `console.warn` (`errors.ts`); codes reach the screen only through `<FailureCode>`.
- Recordings live in memory only. They are never stored, and leave the device only for AI feedback the user enabled with their own key, or through the browser's own speech recognition, which may use its maker's servers: say so on screen, and keep the switch in Settings.
- The bottom bar belongs to the four tabs only (`TabScreen`): `מסך ראשי`, `אותיות`, `יסודות`, `מסך אישי`. Drills and detail screens render outside it. Home stays practice-first: progress, stages and charts go to `מסך אישי`.
- The look of a language comes only from `meta.ts` in its folder: `flagId`, `scriptGlyph` (one or two letters), optional `scriptTabLabel` (equal to the pack's `tabL1`) and `accentColor` for both themes (`languageIdentity.test.tsx` checks contrast). Use the accent (`text-lang`, `bg-lang`, `bg-lang-tint`) for active marks, badges and progress; main buttons stay `accent`.
- Flags are inline SVG (`<LanguageFlag>`), never emoji and never text. Top bars and drill headers show the flag alone; the language's name appears in the language window and in the heading of `מסך אישי`.
- Icons come only from `components/icons.tsx` (stroke 1.75). A button with only an icon needs a Hebrew `aria-label` and `title`; close with `<CloseButton>`, never with the word. ✕ leaves an exercise, Back leaves a detail screen.
- Every exercise takes its starting point before the first item and ends with `<SessionComplete>`. What rose comes only from `engine/progressDelta.ts`; when nothing rose, say so. Decimals of a level appear only there.
- Screens above Home are history entries (`navigationService`); anything to save on leaving must be saved on unmount, because the system's Back action skips exit buttons.
- Coach wording (headlines, rationales, `reasonL1`, stage and track titles) lives in the pack (`coachCopy`, `stages`, `tracks`), never in the engine.
- Track levels are whole numbers built only from evidence that never shrinks (firsts, bests, counts). A lapse, a weak drill or a break must not lower one.
- Checks (diagnostic, stage jump) only promote: they raise floors through `computeMonotonicPromotion` and never lower a level, a letter or a word. They record no reviews and give no feedback before the end.
- A script is described only by `LanguagePack.scriptSystem`; the engine and the letters screens know nothing about case, vowels or a specific alphabet.
- Direction and font of target text come from `pack.targetDir` and `pack.targetFontClass` through `<TargetText>`; never assume `ltr`. A word split into letters goes through `joinParts`.
- Target text that a learner may not be able to read yet renders through `<ScaffoldedText>`, `UnitText` or `PhraseLine`, never as bare `<TargetText>`. The transliteration is hidden while the learner answers from script they can read, and `nativeScriptRecalls` never goes down.
- Russian texts carry a stress mark (U+0301) on every word of two or more syllables, except on `ё`; `LexicalUnit.text`, quick decisions and probes never do. Marks are removed only through `engine/stress.ts`, by `stressPolicy`.
- Packs load lazily. App code gets a pack only through `loadPack` or the active workspace; `src/languages/allPacks.ts` is for tests and scripts. Update the pack's `meta.ts` whenever content or audio changes (`manifest.test.ts` checks it). `meta.ts` is loaded on start, so it imports only its type.
- Silent letters are positions (`silentIndices`), never changes to the text, and are drawn only by `<SilentLetters>`: light in pass 1 and exposures 1–2, partial in pass 2 and exposures 3–4, normal afterwards. Probes never have them.
- What is heard in fast speech (`SpokenForm`) is shown only through `<HeardToggle>`, folded, and never while the learner answers. The recording says that form.
- Spanish joins words with `‿` in the sources only (`los‿amigos`); `he-es/sounds.ts` writes the Hebrew sound from it. Never type that sound by hand, and never show the arc outside the folded layer and the card about it.
- Word spaces in a script without spaces are margins (`wordGapEm`), never characters in the text; pinyin is drawn only by `<AnnotatedText>` or `<RubyWord>`. Both follow the pass and the word's record through `engine/cjkReading.ts`, and neither appears in a probe.
- Chinese sources mark words with spaces; `print()` removes them. Every word needs a row in `he-zh/seed/wordTable.ts` or the lexicon. Pinyin is stored numbered and as in the dictionary; `he-zh/sounds.ts` works out tone changes and the Hebrew sound. Never type those by hand.
- Japanese sources mark words with spaces too. A reading is kana with `'` where the voice drops, and `he-ja/sounds.ts` works out furigana, Hebrew sound, beats and melody from it. No Latin letters anywhere in the pack. Corrections for the voices go to `RESPELLED` in `audioJobs.ts`, never into the text.
- Text in Chinese or Japanese characters or in Fidel uses the device's fonts with an exact `lang` (`zh-CN`, `ja`, `am`). Never bundle a CJK or Ethiopic font.
- Long consonants are positions (`geminateIndices`), never `U+135F` or other changes to the text, and are drawn only by `<AidedLetters>`: full in pass 1 and exposures 1–2, partial in pass 2 and exposures 3–4, nothing afterwards or in probes.
- Amharic sources mark the sound with `+` (long), `~` / `_` (short vowel said or not) and `#` (second reading of a homograph); the app gets plain Fidel. Every word form needs an entry in `he-am/seed/wordForms.ts`, and `he-am/sounds.ts` writes the Hebrew sound from it. Never type that sound by hand.
- Letters that are written differently and sound the same are listed in `ScriptSystem.equivalentLetters`: a learner who picks the other one is right and gets a gentle note. Never list letters that change the meaning there.
- An acoustic claim about `he-am` clips comes from measuring them. Never cite speech recognition for Amharic.
- Yiddish sources mark the sound in `he-yi/seed/wordTable.ts` with `~` (Hasidic leaves the vowel), `^` (the `הויז` class), `'` (stress) and `[…]` (a word of Hebrew origin), and `he-yi/sounds.ts` writes both pronunciations. Never type those by hand. Displayed text goes through `composeLetters`.
- In `he-yi` only words of Hebrew origin have ruby, and none is needed in stage 1. The two pronunciations (`SpokenForm.variants`) are drawn only by `<SpokenSound>`, from `variantsFromStage` on.
- `he-yi` clips are made from the German respelling in `he-yi/tts.ts`, which never reaches the screen. Never use a Hebrew voice for Yiddish.
- `he-he` is for native speakers: never teach the alphabet, never say "translation". Wording that differs there comes from `packLabels(pack)`; screens never test `isNativeUpgrade` themselves.
- `enforcementTier` (`red_flag`, `register_upgrade`, `myth_ok`) is drawn only by `<TierBadge>`, never before the answer. A form the Academy allows is `myth_ok` and must never be marked as an error or offered as a wrong answer.
- `he-he` sources are written with vowel points in full spelling (2017 rules); `plain()` makes the text on screen. Never type the plain form by hand, and never show points outside the layer `הגייה ומשלב`, sound pairs, and words that are ambiguous without them. Corrections for the voices go to `audioJobs.ts` only.
- In `he-he` the meaning of a word is asked only for high words (`wordsElevated.ts`, trap `elevated`). An everyday word may be a unit only for its form (number, gender, verb pattern, word relation, pronunciation, spelling), and only its form is asked. No blank hides part of a word: questions are `wholeWord` in the catalog and `SeedPack.precisionChecks` in checks. Stories hunt only for `huntedInStories`, and probes ask `nuanceChecks`. New text on an existing unit means a new id.
- A pair of error and norm in `he-he` is checked by its formants, never by speech recognition, which corrects the error silently.
- `he-tl` sources are plain Filipino. `seed/wordTable.ts` holds every form with its stress marks, and the Hebrew sound, beats and root split (`k[in][a]kain`) come from it. Marks appear only in the folded layer and where they are the subject. No `ay` sentences. The voices drop vowels with marks, so they get their text through `voice.ts` only.
- `he-ko` has no Latin letters anywhere. Its sources mark sound with `‿`, `'`, `+` and `|`, which `print()` removes, and `sounds.ts` writes what is heard. ㅐ and ㅔ are never a listening pair, and a number always has its counter. Korean wraps between words only (`[lang='ko']` in `index.css`).
- In `he-pt` learners speak Brazilian; Portugal is for the ear and carries `dialect: 'pt_pt'`. `sounds.ts` writes the Hebrew sound for both, and `Você=Cê` in a source means written the first way and said the second. Joined words are found by rule: never type `‿` there.
- `he-uk` follows the orthography of 2019, writes the apostrophe as `ʼ` (U+02BC), and never shows a mix with Russian, not even as a wrong answer. `sounds.ts` writes the Hebrew sound, and the voices get their text through `voiceText.ts` only. `у`/`в`, `і`/`й` and `з`/`із`/`зі` follow the sounds around them in every text.
- In `he-it` a stress mark inside a word appears only in the folded layer and where stress is the subject; a new long word needs a row in `stress.ts`. `a+casa` in a source is a consonant doubled between words: for the ear, never asked for in speech.
- In `he-de` every noun comes with its article. Austria and Switzerland are for the ear (`de_at`, `de_ch`). Words that the rules cannot know have a row in `MARKED` in `spelling.ts`, `habe=hab` in a source means written the first way and said the second, and quotation marks are straight.
- Sentences are found only with `splitSentences(phrases, pack.sentenceRules)`. `;` ends a sentence only in a pack that says so (`he-el`: `{ terminators: ';', closers: '»' }`); never add it, or `»`, for everyone. A language without closing signs (`he-th`) sets `{ boundaries: 'marked' }` and puts `endsSentence: true` on the last phrase of every sentence, in the passages and in `audioJobs.ts` (`docs/architecture.md`).
- Reading speed is shown with `speedUnitText`; never write "words per minute" in a shared screen.
- A clip in a dialect the learner does not speak gets a label through `<DialectNote>`, except where the region is the question. Production tasks stay in the pack's own variety.
- French punctuation takes a no-break space for display (`keepSigns`); voices get plain spaces.
- Digits of another script are a group with `isNumerals`, never basic symbols. In Hebrew text write number ranges and phone numbers so that they do not flip (`2 עד 4`, `06-12-34`).
- Italic letters come only from a real italic font file, never from slanting an upright one. Only forms marked `isTrap` are drilled.
- Replies in `call_and_response` are timed and compared with the model, but the learner can overrule a refusal, because another reply may be right too. Silence never counts as a right reply.
- Speaking goes through `<SpeakingCheck>`: silence is refused, then the model and the learner's recording play one after the other, then comes the verdict. An attempt that nothing checked is `unchecked` and never counts as right.
- Every answer in practice gets `<ItemVerdict>` in a reserved place; checks that only promote stay silent. The monkey is drawn only by `<MascotMonkey>`, and its lines come only from `features/shared/reactions.ts`, through `useReaction`.
- A story ends with three checks: a word to find (chosen by `engine/storyChecks.ts`), a sentence to tap and a meaning to choose. A word that means something else in some stories goes to `SeedPack.unclearInStories`. Repeating missed items earns nothing.
- Every clip of a pack with a manifest needs an honest `source` and `dialect` (`synthetic_placeholder` is a draft and shows a notice; `synthetic_voice` is not). Another dialect's clip gets its own transliteration (`exampleSoundL1`, `soundL1`).
- Every path must be valid on Windows (`clipFile.test.ts` checks the whole repository). A clip keeps its id; `clipFile` in the app and `clip_file` in the audio script name its file (`words/con` is `words/word-con.mp3`), and must stay the same. Nothing under `public/` is imported from code.
- Audio is cached per language (`audio-<pairId>`), never in the service worker's precache. Say "ready offline" only when `offlineAudioService` reports `ready`, which means every clip was verified on the device.
- A new version of the app is applied only through `appUpdateService.apply()`, which reloads once. It is offered on the tabs and in Settings, never during practice. `public/update-worker.js` decides when a worker takes over, and may touch only the app's own files, never `audio-*`, `offline-packs` or IndexedDB.
- A new database table or record field needs a check in `src/platform/backupFormat.ts`. Secrets are listed in `SECRET_SETTINGS` and never enter a backup.
- Foundation cards are always optional and always open. `skipped_known` counts like `mastered` towards a level but stays distinguishable, and opening a card earns nothing.
- Raw metrics (RT, CVRT, WPM, MLR, FSRS values, exact gates) appear only when `advancedMetricsMode` is on; otherwise use plain Hebrew. The one exception is `<ResponseLatency>` in packs with `showResponseLatency`: the time of one right answer, never stored or counted.
- Only device preferences are global. Anything about a language belongs to its workspace: rows by `pairId`, settings with a `<pairId>:` key, React state under `WorkspaceProvider`.
- L1 strings that contain target-language words mark them with braces (`{affect}`) and render through `<MixedText>`.
- Never return a browser call's value from `useEffect` (use braces): some now return promises, which React would call as a cleanup.
- ALL engine, pack and stored ratios (coverage, accuracy, comprehension, progress) are `0..1`. Convert to `%` only in UI display.
- The engine never reads the clock: pass `now: Date` in.
- Only `src/engine/fsrs.ts` may import `ts-fsrs`.
- `*Ms` fields are milliseconds; `*Iso` fields are ISO 8601 strings.

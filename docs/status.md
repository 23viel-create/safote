# Safote — Status

Update this file at the end of every completed task (see `CLAUDE.md`).

**Current:** UX/UI Craft & Tactile Feel Pass complete. **Next:** test the web MVP on real phones, then Milestone 5.

## Milestones

- [x] **Milestone 0** — Bootstrap, multi-language architecture, PWA shell, adapters & schemas
- [x] **Milestone 1** — Pure `src/engine/` (metrics, FSRS + FIRe, lexical verifier, micro planner, capability milestones), `he-en` lemmatizer + unit tests
- [x] **Milestone 2** — Static `he-en` seed pack + Errorless Intro + Warmup & Phrase-Cued Reading Studio (including Receptive-Only mode)
- [x] **Milestone 3** — Micro-Shadowing + Mini-4/3/2 (mic recording + local >0.25s pause VAD + optional delayed AI feedback capped at 2 errors)
- [x] **Milestone 4** — Onboarding diagnostic, Weekly Unseen Transfer Probe, North Star dashboard, adaptive HVPT, Generate → Verify → Repair pipeline
- [x] **UX/UI Craft & Tactile Feel Pass** — light and dark themes, synthesized feedback, letter tiles, swipe, A/B replay, live level, fluency timeline, dashboard cards
- [ ] **Real-phone test of the web MVP**
- [ ] **Later** — Guided Dialogue Scenarios (types only so far)
- [ ] **Milestone 5** — Capacitor wrap & native plugins

## Milestone 0 notes

- `SpeechToTextService` is an unavailable stub.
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

## Open items


- **More probe passages needed.** With three passages, the fourth weekly probe reuses a text first seen 21 days earlier. It counts as unseen by our rule, but fresh texts would be better evidence.
- The 30 probe words repeat every week, so part of an RT gain may come from familiarity with the task.
- Interruptions during probe reading (such as a phone call) are not detected and lower the measured speed.

- **Needs a human ear:** the audio was checked only by speech recognition. Listen to the HVPT clips, above all `live`/`leave` and `west`/`vest`.
- **Needs a real phone:** audio, keyboard, flash timing, Back and recording were verified in desktop Chromium only, not on iOS or Android. The pause thresholds have only met synthetic speech, not a learner in a noisy room.
- **Needs a real key:** the Gemini request follows the published docs but was tested only against a simulated server.
- **Content review:** Hebrew glosses and tips, and English passages, should be proofread by a bilingual editor.
- `milestoneTargets.automatedUnits` (25) matches the seed lexicon. Raising it lowers progress already shown, so grow it only together with the lexicon.
- Hyphenated words (`well-known`) count as one lemma, so vocabulary lists must include them whole.
- **Tooling:** `npm audit` reports 4 moderate advisories in `vite-plugin-pwa`'s build-time dependencies. Accepted: they do not ship to users.

# Safote — Status

Update this file at the end of every completed task (see `CLAUDE.md`).

**Current:** Milestone 3 complete. **Next:** Milestone 4.

## Milestones

- [x] **Milestone 0** — Bootstrap, multi-language architecture, PWA shell, adapters & schemas
- [x] **Milestone 1** — Pure `src/engine/` (metrics, FSRS + FIRe, lexical verifier, micro planner, capability milestones), `he-en` lemmatizer + unit tests
- [x] **Milestone 2** — Static `he-en` seed pack + Errorless Intro + Warmup & Phrase-Cued Reading Studio (including Receptive-Only mode)
- [x] **Milestone 3** — Micro-Shadowing + Mini-4/3/2 (mic recording + local >0.25s pause VAD + optional delayed AI feedback capped at 2 errors)
- [ ] **Milestone 4** — Weekly Unseen Transfer Probe dashboard + optional Guided Dialogue Scenarios & Hybrid Generate → Verify → Repair pipeline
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
- Probe-based milestones show "בהמשך" until the weekly probe exists (Milestone 4).

## Milestone 3 notes

- Stress marks were moved from whole words to syllables (`de*ci*ded`); the audio did not change.
- The silent-reading pacer runs at 120-220 words per minute (default 170) and remembers the choice.
- Speech metrics are acoustic estimates. A pause is classified by length alone, so a long hesitation (over 1.2 s) counts as a boundary.
- Fluency numbers and recordings disappear when the speaking block closes.

## Open items

- **Needs a human ear:** the audio was checked only by speech recognition. Listen to the HVPT clips, above all `live`/`leave` and `west`/`vest`.
- **Needs a real phone:** audio, keyboard, flash timing, Back and recording were verified in desktop Chromium only, not on iOS or Android. The pause thresholds have only met synthetic speech, not a learner in a noisy room.
- **Needs a real key:** the Gemini request follows the published docs but was tested only against a simulated server.
- **For the weekly probe:** speech metrics are shown but not stored. The probe must record its own sample, and should require a minimum of speech before saving one.
- HVPT accuracy is stored but does not yet influence which pairs are practiced.
- **Content review:** Hebrew glosses and tips, and English passages, should be proofread by a bilingual editor.
- `milestoneTargets.automatedUnits` (25) matches the seed lexicon. Raising it lowers progress already shown, so grow it only together with the lexicon.
- Hyphenated words (`well-known`) count as one lemma, so vocabulary lists must include them whole.
- **Tooling:** `npm audit` reports 4 moderate advisories in `vite-plugin-pwa`'s build-time dependencies. Accepted: they do not ship to users.

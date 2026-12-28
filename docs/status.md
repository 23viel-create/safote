# Safote — Status

Update this file at the end of every completed task (see `CLAUDE.md`).

**Current:** Milestone 1 complete. **Next:** Milestone 2.

## Milestones

- [x] **Milestone 0** — Bootstrap, multi-language architecture, PWA shell, adapters & schemas
- [x] **Milestone 1** — Pure `src/engine/` (metrics, FSRS + FIRe, lexical verifier, micro planner, capability milestones), `he-en` lemmatizer + unit tests
- [ ] **Milestone 2** — Static `he-en` seed pack + Warmup & Phrase-Cued Reading Studio (including Receptive-Only mode)
- [ ] **Milestone 3** — Micro-Shadowing + Mini-4/3/2 (mic recording + local >0.25s pause VAD + optional delayed AI feedback capped at 2 errors)
- [ ] **Milestone 4** — Weekly Unseen Transfer Probe dashboard + optional Guided Dialogue Scenarios & Hybrid Generate → Verify → Repair pipeline
- [ ] **Milestone 5** — Capacitor wrap & native plugins

## Milestone 0 notes

- The shell is a visual preview: the mode toggle is not persisted and no exercises exist.
- `AudioRecorderService` and `SpeechToTextService` are unavailable stubs; `aiService` is `null`.
- `ts-fsrs` stays on 5.4.2 because 6.x requires Node ≥ 24.

## Milestone 1 notes

- The engine is implemented and tested but not yet connected to the UI. The shell remains a preview, now with the `micro` mode.
- `LexicalUnit` changed shape: FSRS fields are nested under `fsrs`, and `recentOutcomes` and `firstAutomatedIso` are new. The Dexie schema stays at version 1 because its indexes are unchanged and no learner data exists yet.
- All ratios are `0..1`. The 0.98 boundary belongs to `fluency`.

## Open items

- **M2 (decide):** incorrect answers also add their RT to a unit's window, as specified. RT research usually keeps correct trials only.
- **M2:** milestone targets (500 automated units, 30% gains) are provisional and should be set against the real seed pack.
- **M2:** hyphenated words (`well-known`) count as one lemma, so the seed vocabulary must list them whole.
- **M2:** audio caching needs a service-worker route with range-request support (see `docs/architecture.md` §4).
- **M2:** check audio playback on a real iOS device; so far it is verified in desktop Chromium only.
- **M3:** `computeSpeechFluency` takes one list of pauses and treats them all as mid-clause. The VAD must separate them from clause-boundary pauses.
- **Tooling:** `npm audit` reports 4 moderate advisories in `vite-plugin-pwa`'s build-time dependencies. Accepted: they do not ship to users.

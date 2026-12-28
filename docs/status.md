# Safote — Status

Update this file at the end of every completed task (see `CLAUDE.md`).

**Current:** Milestone 0 complete. **Next:** Milestone 1.

## Milestones

- [x] **Milestone 0** — Bootstrap, multi-language architecture, PWA shell, adapters & schemas
- [ ] **Milestone 1** — Pure `src/engine/` (metrics, FSRS + FIRe, lexical verifier) + unit tests
- [ ] **Milestone 2** — Static `he-en` seed pack + Warmup & Phrase-Cued Reading Studio (including Receptive-Only mode)
- [ ] **Milestone 3** — Micro-Shadowing + Mini-4/3/2 (mic recording + local >0.25s pause VAD + optional delayed AI feedback capped at 2 errors)
- [ ] **Milestone 4** — Weekly Unseen Transfer Probe dashboard + optional Guided Dialogue Scenarios & Hybrid Generate → Verify → Repair pipeline
- [ ] **Milestone 5** — Capacitor wrap & native plugins

## Milestone 0 notes

- The shell is a visual preview: the mode toggle is not persisted and no exercises exist.
- `AudioRecorderService` and `SpeechToTextService` are unavailable stubs; `aiService` is `null`.
- `ts-fsrs` is installed but unused until Milestone 1. It is on 5.x because 6.x requires Node ≥ 24.

## Open items

- **M1:** the `he-en` tokenizer returns lowercased surface forms. The lexical verifier needs lemmatization (`houses` → `house`).
- **M1:** coverage of exactly 98% falls in both the fluency and i+1 bands; the verifier must define which wins.
- **M2:** audio caching needs a service-worker route with range-request support (see `docs/architecture.md` §4).
- **M2:** check audio playback on a real iOS device; so far it is verified in desktop Chromium only.
- **Tooling:** `npm audit` reports 4 moderate advisories in `vite-plugin-pwa`'s build-time dependencies (`glob`, `minimatch`). They do not ship to users; the only offered fix is a major downgrade.

# Safote — Status

Update this file at the end of every completed task (see `CLAUDE.md`).

**Current:** Milestone 2 complete. **Next:** Milestone 3.

## Milestones

- [x] **Milestone 0** — Bootstrap, multi-language architecture, PWA shell, adapters & schemas
- [x] **Milestone 1** — Pure `src/engine/` (metrics, FSRS + FIRe, lexical verifier, micro planner, capability milestones), `he-en` lemmatizer + unit tests
- [x] **Milestone 2** — Static `he-en` seed pack + Errorless Intro + Warmup & Phrase-Cued Reading Studio (including Receptive-Only mode)
- [ ] **Milestone 3** — Micro-Shadowing + Mini-4/3/2 (mic recording + local >0.25s pause VAD + optional delayed AI feedback capped at 2 errors)
  - Reminder: `computeSpeechFluency` expects mid-clause pauses only. The VAD must separate them from pauses between clauses before calling it.
- [ ] **Milestone 4** — Weekly Unseen Transfer Probe dashboard + optional Guided Dialogue Scenarios & Hybrid Generate → Verify → Repair pipeline
- [ ] **Milestone 5** — Capacitor wrap & native plugins

## Milestone 0 notes

- `AudioRecorderService` and `SpeechToTextService` are unavailable stubs; `aiService` is `null`.
- `ts-fsrs` stays on 5.4.2 because 6.x requires Node ≥ 24.

## Milestone 1 notes

- `LexicalUnit` changed shape: FSRS fields are nested under `fsrs`, and `recentOutcomes` and `firstAutomatedIso` are new. The Dexie schema stays at version 1 because its indexes are unchanged and no learner data exists yet.
- All ratios are `0..1`. The 0.98 boundary belongs to `fluency`.

## Milestone 2 notes

- Seed: 29 units (21 known, 8 awaiting Errorless Intro), 6 HVPT pairs × 6 voices, 3 passages. All audio is real `edge-tts` speech, not placeholders.
- `live` is synthesized from the respelling "liv", because voices read the bare word as the adjective /laɪv/.
- HVPT answers give feedback only; they are not stored, since they belong to sounds rather than lexical units.
- Probe-based milestones show "בהמשך" until the weekly probe exists (Milestone 4).
- Pass 3 pacing, the comprehension screen and session logging follow the documented rules; the Milestone 2 brief was cut off at that point.

## Open items

- **Needs a human ear:** the audio was checked only by speech recognition. Listen to the HVPT clips, above all `live`/`leave` and `west`/`vest`.
- **Needs a real phone:** audio, keyboard and flash timing were verified in desktop Chromium only, not on iOS or Android.
- **Content review:** Hebrew glosses and tips, and English passages, should be proofread by a bilingual editor.
- The device's back button leaves the app instead of the current session.
- `milestoneTargets.automatedUnits` (25) matches the seed lexicon. Raising it lowers progress already shown, so grow it only together with the lexicon.
- Hyphenated words (`well-known`) count as one lemma, so vocabulary lists must include them whole.
- **Tooling:** `npm audit` reports 4 moderate advisories in `vite-plugin-pwa`'s build-time dependencies. Accepted: they do not ship to users.

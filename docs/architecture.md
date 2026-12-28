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

A pair is described entirely by a `LanguagePack` (`src/engine/types.ts`): codes, directions, speed unit, trap taxonomy, thresholds and `tokenize`. The engine receives the pack as an argument and never branches on a language code.

Every domain table in IndexedDB is keyed by a compound primary key that starts with `pairId`:

| Table | Primary key | Index |
| --- | --- | --- |
| `lexicalUnits` | `[pairId+id]` | `pairId` |
| `passages` | `[pairId+id]` | `pairId` |
| `probes` | `[pairId+weekNumber]` | `pairId` |
| `sessionLogs` | `[pairId+id]` | `pairId` |
| `settings` | `key` | — |

The same `id` can therefore exist in two pairs without collision, and all reads require a `pairId`. `settings` is app-global (for example, the active pair); a per-pair setting should prefix its key, e.g. `he-en:readingRate`.

`weekNumber` counts weeks since the learner started the pair. It is not a calendar week, so it never repeats across years.

**Adding a pair:** create `src/languages/<pairId>/pack.ts`, then register it in `src/languages/index.ts`. No DB migration or engine change is needed.

## 3. Capacitor migration path

`src/platform/index.ts` checks `Capacitor.isNativePlatform()` on the global object that the native shell injects, so `@capacitor/core` is not a dependency today. Until native adapters exist, both runtimes use the web adapters, which also work inside a Capacitor WebView.

In Milestone 5:

1. Add `src/platform/native.ts` implementing the same interfaces (SQLite storage, native audio, mic, STT).
2. Select it in `src/platform/index.ts` when the runtime is native.

`engine`, `languages` and `features` stay untouched. This is why the storage and media interfaces are async even where the web API is synchronous.

## 4. Offline-first data strategy

- **Build time:** static seed packs (passages, phrase timestamps, pre-recorded audio) are authored, verified and shipped as assets.
- **Runtime:** the service worker precaches the app shell; IndexedDB (`safote-db`) holds all learner state.
- **Optional:** AI and STT are enhancements. `aiService` is `null` by default and every feature must work without it.

Note for Milestone 2: the precache currently covers the app shell only. Audio needs its own cache route with HTTP range-request support, because iOS Safari requests media in ranges.

## 5. Learning loop

### Daily session (15-minute MVP)

| Block | `full` | `receptive_only` |
| --- | --- | --- |
| Warmup: active retrieval | 3 min | — |
| Phrase-cued reading with audio | 5 min | ✓ |
| Micro-shadowing | 3 min | — |
| Mini-4/3/2 speaking | 4 min | — |
| Repeat listening to the same passage | — | ✓ |

The minute split is a provisional default that adds up to 15. `receptive_only` is a legitimate session, not a failed `full` one, and the UI must never frame it as a loss. It may grant capped FIRe credit but can never promote a unit to `automated`.

### Weekly Unseen Transfer Probe

A short check on unseen material that records the three North Star metrics as a `WeeklyTransferProbe`. Reading speed counts only when comprehension reaches the pack's `comprehensionGateMin`.

### Guided Dialogue Scenarios (future, build-time)

Dialogues are static `DialogueNode` graphs. The learner sees a goal cue in L1 and optional progressive hints, and answers freely. `requiredConcepts` drives soft matching: each inner array lists interchangeable keywords for one concept. `hiddenAcceptedVariants` are never shown before an attempt; `postAttemptExamples` appear only afterwards. Matching is never a pronunciation score.

### Generated passages (future, optional)

Generate → Verify → Repair: optional AI output must pass the deterministic lexical coverage verifier before display. Failures are repaired or discarded in favour of seed content.

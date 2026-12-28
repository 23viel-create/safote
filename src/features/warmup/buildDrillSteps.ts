import { type HvptAccuracy, selectContrasts } from '../../engine/hvpt'
import { selectMicroSessionUnits } from '../../engine/planner'
import type { LexicalUnit } from '../../engine/types'
import type { HvptPack } from '../../languages'

export interface HvptTrial {
  /** Id of the sound pair, under which accuracy is stored. */
  contrastId: string
  words: readonly [string, string]
  answer: 0 | 1
  speakerId: string
}

export type DrillStep =
  | { kind: 'intro' | 'orthographic' | 'semantic'; unitId: string }
  | { kind: 'hvpt'; trial: HvptTrial }

export type DrillKind = DrillStep['kind']

export interface DrillPlan {
  maxUnits: number
  maxIntros: number
  hvptTrials: number
}

/** 1–2 minutes, at most 12 steps: 8 units, 2 repeats of new units, 2 HVPT trials. */
export const MICRO_PLAN: DrillPlan = { maxUnits: 8, maxIntros: 2, hvptTrials: 2 }
/** About 3 minutes. */
export const WARMUP_PLAN: DrillPlan = { maxUnits: 14, maxIntros: 3, hvptTrials: 4 }

const pick = <T>(items: readonly T[], random: () => number): T =>
  items[Math.floor(random() * items.length)]!

/** Weaker sound pairs come up more often, and the voice changes on every trial. */
export function buildHvptTrials(
  hvpt: HvptPack,
  accuracy: HvptAccuracy,
  count: number,
  random: () => number,
): HvptTrial[] {
  const trials: HvptTrial[] = []
  for (const pair of selectContrasts(hvpt.pairs, accuracy, count, random)) {
    const previous = trials.at(-1)?.speakerId
    trials.push({
      contrastId: pair.id,
      words: pair.words,
      answer: random() < 0.5 ? 0 : 1,
      speakerId: pick(hvpt.speakerIds.filter((id) => id !== previous), random),
    })
  }
  return trials
}

/**
 * Errorless Intro always comes first. New units are drilled only at the very end, so that
 * recalling them takes a little effort but follows a successful introduction.
 */
export function buildDrillSteps(
  units: readonly LexicalUnit[],
  hvpt: HvptPack,
  accuracy: HvptAccuracy,
  plan: DrillPlan,
  now: Date,
  random: () => number = Math.random,
): DrillStep[] {
  const items = selectMicroSessionUnits(units, now, plan.maxUnits, plan.maxIntros)
  const newUnits = items.filter((item) => item.needsIntro).map(({ unit }) => unit)
  const readyUnits = items.filter((item) => !item.needsIntro).map(({ unit }) => unit)
  // Alternates the two drills within a session, and for each unit from review to review.
  const drill = (unit: LexicalUnit, index: number): DrillStep => ({
    kind: (unit.fsrs.reps + index) % 2 === 0 ? 'semantic' : 'orthographic',
    unitId: unit.id,
  })

  return [
    ...newUnits.map((unit): DrillStep => ({ kind: 'intro', unitId: unit.id })),
    ...readyUnits.map(drill),
    ...buildHvptTrials(hvpt, accuracy, plan.hvptTrials, random).map(
      (trial): DrillStep => ({ kind: 'hvpt', trial }),
    ),
    ...newUnits.map(drill),
  ]
}

/** A single exercise type, for focused practice. */
export function buildFocusedSteps(
  kind: DrillKind,
  units: readonly LexicalUnit[],
  hvpt: HvptPack,
  accuracy: HvptAccuracy,
  now: Date,
): DrillStep[] {
  const count = 10
  if (kind === 'hvpt') {
    return buildHvptTrials(hvpt, accuracy, count, Math.random).map((trial) => ({ kind, trial }))
  }
  const maxIntros = kind === 'intro' ? count : 0
  return selectMicroSessionUnits(units, now, units.length, maxIntros)
    .filter((item) => item.needsIntro === (kind === 'intro'))
    .slice(0, count)
    .map(({ unit }) => ({ kind, unitId: unit.id }))
}

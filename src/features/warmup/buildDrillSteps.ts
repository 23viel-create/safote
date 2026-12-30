import { type SessionPlan, planUnits, soundReason } from '../../engine/conductor'
import { type HvptAccuracy, selectContrasts } from '../../engine/hvpt'
import { recallModeOf } from '../../engine/transliteration'
import type { LanguagePack, LetterProgress, LexicalUnit } from '../../engine/types'
import type { HvptPack, SpelledWord } from '../../languages'

export interface HvptTrial {
  /** Id of the sound pair, under which accuracy is stored. */
  contrastId: string
  words: readonly [string, string]
  answer: 0 | 1
  meaningsL1?: readonly [string, string]
  spelled?: readonly [SpelledWord, SpelledWord]
  noteL1?: string
  speakerId: string
  /** When the question is where the speaker is from: one voice and one label for each side. */
  regions?: readonly [TrialRegion, TrialRegion]
}

interface TrialRegion {
  labelL1: string
  speakerId: string
}

export type DrillStep = (
  | { kind: 'intro' | 'orthographic' | 'semantic'; unitId: string }
  | { kind: 'hvpt'; trial: HvptTrial }
) & {
  /** Why the item was chosen, in L1. */
  reasonL1: string
}

export type DrillKind = DrillStep['kind']

/** The learner data that the steps are built from. */
export interface DrillSource {
  pack: LanguagePack
  units: readonly LexicalUnit[]
  hvpt: HvptPack
  accuracy: HvptAccuracy
  /** Letters met so far; they decide whether a word can be spelled. */
  letters: readonly LetterProgress[]
}

/** Spelling asks for the script, so the unit has to be familiar in it. */
export const isReadyToSpell = (
  { pack, letters }: Pick<DrillSource, 'pack' | 'letters'>,
  unit: LexicalUnit,
): boolean =>
  recallModeOf(pack.scriptPolicy, unit, pack.scriptSystem, letters) === 'script'

const pick = <T>(items: readonly T[], random: () => number): T =>
  items[Math.floor(random() * items.length)]!

/**
 * Weaker sound pairs come up more often, and the voice changes on every trial.
 *
 * @param leadId Pair that the trials keep returning to, if the session concentrates on one.
 */
export function buildHvptTrials(
  hvpt: HvptPack,
  accuracy: HvptAccuracy,
  count: number,
  random: () => number,
  leadId: string | null = null,
): HvptTrial[] {
  const lead = hvpt.pairs.find(({ id }) => id === leadId)
  // The lead pair takes every other trial, with different pairs between.
  const pairs = lead
    ? selectContrasts(
        hvpt.pairs.filter((pair) => pair !== lead),
        accuracy,
        Math.floor(count / 2),
        random,
      ).flatMap((pair) => [lead, pair])
    : selectContrasts(hvpt.pairs, accuracy, count, random)
  const trials: HvptTrial[] = []
  for (const pair of pairs) {
    const previous = trials.at(-1)?.speakerId
    const answer = random() < 0.5 ? 0 : 1
    const { id: contrastId, words, meaningsL1, spelled, noteL1 } = pair
    const trial = {
      contrastId,
      words,
      answer,
      ...(meaningsL1 && { meaningsL1 }),
      ...(spelled && { spelled }),
      ...(noteL1 && { noteL1 }),
    } as const
    if (pair.regions) {
      const [first, second] = pair.regions.map(({ labelL1, speakerIds }) => ({
        labelL1,
        speakerId: pick(speakerIds, random),
      })) as [TrialRegion, TrialRegion]
      const regions = [first, second] as const
      trials.push({ ...trial, speakerId: regions[answer].speakerId, regions })
      continue
    }
    trials.push({
      ...trial,
      speakerId: pick(
        (pair.speakerIds ?? hvpt.speakerIds).filter((id) => id !== previous),
        random,
      ),
    })
  }
  return trials
}

const hvptSteps = ({ pack, accuracy }: DrillSource, trials: readonly HvptTrial[]) =>
  trials.map(
    (trial): DrillStep => ({
      kind: 'hvpt',
      trial,
      reasonL1: soundReason(pack, accuracy, trial.contrastId),
    }),
  )

/**
 * Errorless Intro always comes first. New units are drilled only at the very end, so that
 * recalling them takes a little effort but follows a successful introduction.
 */
export function buildDrillSteps(
  plan: Pick<SessionPlan, 'units' | 'isSpeedFocus' | 'hvptTrials' | 'leadContrastId'>,
  source: DrillSource,
  random: () => number = Math.random,
): DrillStep[] {
  const { units, hvpt, accuracy } = source
  const reps = new Map(units.map((unit) => [unit.id, unit.fsrs.reps]))
  const spellable = new Set(
    units.filter((unit) => isReadyToSpell(source, unit)).map(({ id }) => id),
  )
  const newUnits = plan.units.filter(({ needsIntro }) => needsIntro)
  const readyUnits = plan.units.filter(({ needsIntro }) => !needsIntro)
  // Alternates the two drills within a session, and for each unit from review to review.
  const drill = ({ unitId, reasonL1 }: SessionPlan['units'][number], index: number): DrillStep => ({
    kind:
      plan.isSpeedFocus ||
      ((reps.get(unitId) ?? 0) + index) % 2 === 0 ||
      !spellable.has(unitId)
        ? 'semantic'
        : 'orthographic',
    unitId,
    reasonL1,
  })

  return [
    ...newUnits.map(({ unitId, reasonL1 }): DrillStep => ({ kind: 'intro', unitId, reasonL1 })),
    ...readyUnits.map(drill),
    ...hvptSteps(
      source,
      buildHvptTrials(hvpt, accuracy, plan.hvptTrials, random, plan.leadContrastId),
    ),
    ...newUnits.map(drill),
  ]
}

/** A single exercise type, for focused practice. */
export function buildFocusedSteps(kind: DrillKind, source: DrillSource, now: Date): DrillStep[] {
  const { pack, units, hvpt, accuracy } = source
  const count = 10
  if (kind === 'hvpt') {
    return hvptSteps(source, buildHvptTrials(hvpt, accuracy, count, Math.random))
  }
  const maxIntros = kind === 'intro' ? count : 0
  const candidates =
    kind === 'orthographic' ? units.filter((unit) => isReadyToSpell(source, unit)) : units
  return planUnits({ pack, units: candidates, now }, units.length, maxIntros)
    .filter(({ needsIntro }) => needsIntro === (kind === 'intro'))
    .slice(0, count)
    .map(({ unitId, reasonL1 }) => ({ kind, unitId, reasonL1 }))
}

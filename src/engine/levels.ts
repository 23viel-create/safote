import { MIN_SAMPLES_UNIT } from './metrics'
import { MASTERY_STABILITY_DAYS, PATTERN_MASTERY_WINDOW } from './patterns'
import { countsForReading } from './probe'
import type {
  DailySessionLog,
  LanguagePack,
  Level,
  LevelDefinition,
  LexicalUnit,
  RequirementId,
  SentencePatternProgress,
  WeeklyTransferProbe,
} from './types'

/**
 * Position on a language pack's 0-5 scale. It rests on first-time achievements and best
 * measurements, so neither time away nor a weak day can lower a level.
 */
export interface LevelRequirement {
  id: RequirementId
  labelL1: string
  /** Plain L1 without technical numbers. */
  currentDisplay: string
  targetDisplay: string
  /** Share of the way from the current level's gate to the next one's. */
  ratio01: number
  met: boolean
  /** `false` until there is a measurement or practice to judge by. */
  isMeasured: boolean
  /** Exact values and thresholds, in language-neutral abbreviations. */
  advancedDetail: string
}

export interface LevelSnapshot {
  pairId: string
  currentLevel: Level
  /** `null` at the top of the scale. */
  nextLevel: Level | null
  /** 0–1 towards `nextLevel`; 1 at the top. */
  progressInLevel: number
  /** What the next level takes, or at the top, what the last one took. */
  requirements: LevelRequirement[]
  /** The measured ability that reaches furthest up the scale. */
  strongestArea: RequirementId | null
  /** At the recent pace; `null` with fewer than three sessions or without any gain. */
  estimatedSessionsToNext: number | null
  estimatedWeeksToNext: number | null
}

export interface LevelInput {
  pack: LanguagePack
  units: readonly LexicalUnit[]
  patterns: readonly SentencePatternProgress[]
  probes: readonly WeeklyTransferProbe[]
  sessions: readonly DailySessionLog[]
  now: Date
}

export const MIN_FORECAST_SESSIONS = 3
const MS_PER_DAY = 86_400_000
const FORECAST_WINDOW_MS = 28 * MS_PER_DAY
/** Practice counts for up to half of an item until it is automatic. */
const PRACTICE_SHARE = 0.5

const REQUIREMENT_IDS: readonly RequirementId[] = [
  'words',
  'patterns',
  'reading',
  'retrieval',
  'speaking',
]

const clamp01 = (value: number) => Math.min(1, Math.max(0, value))

/** Share of the climb from `base` to `target`. */
const climbed = (base: number, value: number, target: number) =>
  value >= target ? 1 : clamp01((value - base) / (target - base))

/** Same, where lower is better. Without a base the share is the ratio to the target. */
const descended = (base: number | null, value: number, target: number) =>
  value <= target
    ? 1
    : base === null || base <= target
      ? clamp01(target / value)
      : clamp01((base - value) / (base - target))

interface Evidence {
  automatedUnits: number
  /** Practice credit of units that were never automatic, 0–`PRACTICE_SHARE`, best first. */
  unitCredits: number[]
  masteredPatterns: number
  patternCredits: number[]
  probes: WeeklyTransferProbe[]
}

function collectMastery(
  items: readonly Pick<LexicalUnit, 'firstAutomatedIso' | 'recentOutcomes'>[],
  answersNeeded: number,
): { achieved: number; credits: number[] } {
  const open = items.filter((item) => item.firstAutomatedIso === null)
  const credits = open
    .map(({ recentOutcomes }) =>
      Math.min(1, recentOutcomes.filter(Boolean).length / answersNeeded) * PRACTICE_SHARE,
    )
    .sort((a, b) => b - a)
  return { achieved: items.length - open.length, credits }
}

/** Only records of the pack's own pair count, whatever the caller passes in. */
function collectEvidence({ pack: { pairId }, units, patterns, probes }: LevelInput): Evidence {
  const isOwn = (record: { pairId: string }) => record.pairId === pairId
  const words = collectMastery(units.filter(isOwn), MIN_SAMPLES_UNIT)
  const sentences = collectMastery(patterns.filter(isOwn), PATTERN_MASTERY_WINDOW)
  return {
    automatedUnits: words.achieved,
    unitCredits: words.credits,
    masteredPatterns: sentences.achieved,
    patternCredits: sentences.credits,
    probes: probes.filter(isOwn),
  }
}

/** Best result by `score`, the first one winning ties. */
const best = <T>(items: readonly T[], score: (item: T) => number): T | undefined =>
  items.reduce<T | undefined>(
    (top, item) => (top === undefined || score(item) > score(top) ? item : top),
    undefined,
  )

/** One gate of `to`, with progress counted from `from`; `null` if `to` does not require it. */
function evaluateRequirement(
  id: RequirementId,
  from: LevelDefinition,
  to: LevelDefinition,
  evidence: Evidence,
  pack: LanguagePack,
): LevelRequirement | null {
  const { coachCopy: copy, thresholds } = pack
  const labelL1 = copy.requirementLabels[id]

  if (id === 'words' || id === 'patterns') {
    const isWords = id === 'words'
    const target = isWords ? to.automatedUnitsTarget : to.masteredPatternsTarget
    if (target <= 0) return null
    const base = isWords ? from.automatedUnitsTarget : from.masteredPatternsTarget
    const achieved = isWords ? evidence.automatedUnits : evidence.masteredPatterns
    const credits = isWords ? evidence.unitCredits : evidence.patternCredits
    // Practice credit only fills places that are still open, so it can never pass the gate.
    const credit = credits
      .slice(0, Math.max(0, target - achieved))
      .reduce((sum, value) => sum + value, 0)
    return {
      id,
      labelL1,
      currentDisplay: copy.countOf(Math.min(achieved, target), target),
      targetDisplay: String(target),
      ratio01: climbed(base, achieved + credit, target),
      met: achieved >= target,
      isMeasured: achieved + credit > 0,
      advancedDetail: isWords
        ? `${achieved}/${target} · RT ≤ ${thresholds.automatedRtMaxMs} ms · CVRT ≤ ${thresholds.automatedCvrtMax}`
        : `${achieved}/${target} · FSRS S ≥ ${MASTERY_STABILITY_DAYS} d`,
    }
  }

  const measured = (ratio: number | null, advancedDetail: string): LevelRequirement => ({
    id,
    labelL1,
    currentDisplay: copy.closeness(ratio),
    targetDisplay: copy.requirementTargets[id],
    ratio01: ratio ?? 0,
    met: ratio === 1,
    isMeasured: ratio !== null,
    advancedDetail,
  })

  if (id === 'reading') {
    const { minReadingSpeed: target } = to
    if (target === null) return null
    const minComprehension = Math.max(
      to.minComprehensionRatio ?? 0,
      thresholds.comprehensionGateMin,
    )
    const speed = best(
      evidence.probes.flatMap((probe) =>
        countsForReading(probe, { comprehensionGateMin: minComprehension })
          ? probe.unseenReadingSpeed
          : [],
      ),
      (value) => value,
    )
    return measured(
      speed === undefined ? null : climbed(from.minReadingSpeed ?? 0, speed, target),
      `${speed === undefined ? '–' : Math.round(speed)} / ≥ ${target} ${pack.readingSpeedUnit.toUpperCase()} · C ≥ ${minComprehension}`,
    )
  }

  if (id === 'retrieval') {
    const { maxMeanRtMs, maxCvrt } = to
    if (maxMeanRtMs === null) return null
    // Speed and stability have to come together, so each probe is scored on both.
    const results = evidence.probes.flatMap(({ semanticMeanRtMs: rtMs, semanticCvrt: cvrt }) => {
      if (rtMs === null || (maxCvrt !== null && cvrt === null)) return []
      const speedShare = descended(from.maxMeanRtMs, rtMs, maxMeanRtMs)
      const ratio =
        maxCvrt === null || cvrt === null
          ? speedShare
          : (speedShare + descended(from.maxCvrt, cvrt, maxCvrt)) / 2
      return { ratio, rtMs, cvrt }
    })
    const top = best(results, ({ ratio }) => ratio)
    const cvrtText =
      maxCvrt === null ? '' : ` · CVRT ${top?.cvrt?.toFixed(2) ?? '–'} / ≤ ${maxCvrt}`
    return measured(
      top?.ratio ?? null,
      `RT ${top ? Math.round(top.rtMs) : '–'} / ≤ ${maxMeanRtMs} ms${cvrtText}`,
    )
  }

  const { minMlr } = to
  if (minMlr === null) return null
  const run = best(
    evidence.probes.flatMap((probe) => probe.meanLengthOfRun ?? []),
    (value) => value,
  )
  return measured(
    run === undefined ? null : climbed(from.minMlr ?? 0, run, minMlr),
    `MLR ${run === undefined ? '–' : run.toFixed(1)} / ≥ ${minMlr}`,
  )
}

const evaluateLevel = (level: number, evidence: Evidence, pack: LanguagePack) =>
  REQUIREMENT_IDS.flatMap(
    (id) =>
      evaluateRequirement(
        id,
        pack.levelScale[level - 1]!,
        pack.levelScale[level]!,
        evidence,
        pack,
      ) ?? [],
  )

/** How far up the scale one ability reaches on its own. */
function reachOf(id: RequirementId, evidence: Evidence, pack: LanguagePack): number {
  let reach = 0
  for (let level = 1; level < pack.levelScale.length; level++) {
    const requirement = evaluateLevel(level, evidence, pack).find((r) => r.id === id)
    if (!requirement) continue
    if (!requirement.isMeasured) return 0
    if (!requirement.met) return Math.max(reach, level - 1 + requirement.ratio01)
    reach = level
  }
  return reach
}

/** Place on the scale as one number: 2.4 is 40% of the way from level 2 to level 3. */
export const levelPosition = ({ currentLevel, nextLevel, progressInLevel }: LevelSnapshot) =>
  currentLevel + (nextLevel === null ? 0 : progressInLevel)

/**
 * Projects the pace of the last 28 days of practice. The window ends at the latest session
 * rather than today, so a break neither erases the estimate nor makes it worse.
 */
function forecast(
  { pack, sessions, now }: LevelInput,
  position: number,
): Pick<LevelSnapshot, 'estimatedSessionsToNext' | 'estimatedWeeksToNext'> {
  const none = { estimatedSessionsToNext: null, estimatedWeeksToNext: null }
  const history = sessions
    .filter((log) => log.pairId === pack.pairId && Date.parse(log.dateIso) <= now.getTime())
    .map(({ dateIso, levelBefore }) => ({ timeMs: Date.parse(dateIso), levelBefore }))
    .sort((a, b) => a.timeMs - b.timeMs)
  const latestMs = history.at(-1)?.timeMs ?? 0
  const recent = history.filter(({ timeMs }) => timeMs > latestMs - FORECAST_WINDOW_MS)
  const startIndex = recent.findIndex(({ levelBefore }) => levelBefore !== undefined)
  if (startIndex < 0) return none

  const counted = recent.slice(startIndex)
  const start = counted[0]!
  const gain = position - start.levelBefore!
  if (counted.length < MIN_FORECAST_SESSIONS || gain <= 0) return none

  const remaining = Math.floor(position) + 1 - position
  const sessionsToNext = Math.max(1, Math.ceil((remaining / gain) * counted.length))
  // A few sessions on one day are not a weekly habit, so the span is at least a week.
  const weeks = Math.max(1, (latestMs - start.timeMs) / (7 * MS_PER_DAY))
  return {
    estimatedSessionsToNext: sessionsToNext,
    estimatedWeeksToNext: Math.max(1, Math.ceil(sessionsToNext / (counted.length / weeks))),
  }
}

export function computeLevelSnapshot(input: LevelInput): LevelSnapshot {
  const { pack } = input
  const evidence = collectEvidence(input)
  const topLevel = pack.levelScale.length - 1

  let currentLevel = 0
  while (
    currentLevel < topLevel &&
    evaluateLevel(currentLevel + 1, evidence, pack).every(({ met }) => met)
  ) {
    currentLevel++
  }

  const isTop = currentLevel === topLevel
  const requirements = evaluateLevel(isTop ? topLevel : currentLevel + 1, evidence, pack)
  const progressInLevel = isTop
    ? 1
    : requirements.reduce((sum, { ratio01 }) => sum + ratio01, 0) / requirements.length
  const strongestArea = best(
    REQUIREMENT_IDS.map((id) => ({ id, reach: reachOf(id, evidence, pack) })).filter(
      ({ reach }) => reach > 0,
    ),
    ({ reach }) => reach,
  )

  return {
    pairId: pack.pairId,
    currentLevel: currentLevel as Level,
    nextLevel: isTop ? null : ((currentLevel + 1) as Level),
    progressInLevel,
    requirements,
    strongestArea: strongestArea?.id ?? null,
    ...(isTop
      ? { estimatedSessionsToNext: null, estimatedWeeksToNext: null }
      : forecast(input, currentLevel + progressInLevel)),
  }
}

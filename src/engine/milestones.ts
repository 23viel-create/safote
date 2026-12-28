import type { DailySessionLog, LanguagePack, LexicalUnit, WeeklyTransferProbe } from './types'

/**
 * Capability milestones work like an odometer: progress only moves forward. There are no
 * deadlines or streaks, and time away changes nothing except that no estimate is offered.
 */
export type MilestoneId =
  | 'core_lexical_automatization'
  | 'fluent_unseen_reading'
  | 'stable_rapid_processing'
  | 'connected_spoken_fluency'

export interface CapabilityMilestone {
  id: MilestoneId
  /** 0–1, never decreasing. */
  progress: number
  /** At the pace of the last 28 days; `null` if reached or there is too little to go on. */
  estimatedWeeks: number | null
}

export interface MilestoneReport {
  milestones: CapabilityMilestone[]
  /** Estimate for whichever open milestone is closest; `null` if none can be estimated. */
  estimatedWeeksToNextMilestone: number | null
}

export interface MilestoneTargets {
  /** Units that have reached `automated` at least once. */
  automatedUnits: number
  /** Relative gains over the learner's first probe (0.3 = 30%). */
  readingSpeedGain: number
  meanLengthOfRunGain: number
  midClausePauseReduction: number
}

/** Provisional product defaults, not research thresholds. */
export const DEFAULT_MILESTONE_TARGETS: MilestoneTargets = {
  automatedUnits: 500,
  readingSpeedGain: 0.3,
  meanLengthOfRunGain: 0.3,
  midClausePauseReduction: 0.3,
}

export interface MilestoneInput {
  units: readonly LexicalUnit[]
  probes: readonly WeeklyTransferProbe[]
  sessionLogs: readonly DailySessionLog[]
  thresholds: LanguagePack['thresholds']
  now: Date
  targets?: MilestoneTargets
}

const MS_PER_WEEK = 7 * 86_400_000
const VELOCITY_WINDOW_MS = 4 * MS_PER_WEEK
/** Shorter histories are too noisy to project from. */
const MIN_HISTORY_MS = 2 * MS_PER_WEEK

const clamp01 = (value: number) => Math.min(1, Math.max(0, value))

/** Share of the way from `start` to `target`, in whichever direction the target lies. */
const shareOfWay = (start: number, value: number, target: number) =>
  start === target ? 1 : clamp01((value - start) / (target - start))

/** Same, for measures where lower is better and the start may already be good enough. */
const shareOfDrop = (start: number, value: number, target: number) =>
  value <= target ? 1 : start <= target ? 0 : shareOfWay(start, value, target)

/** Best score over all probes, so a weak week never lowers progress. */
function bestProbeScore(
  probes: readonly WeeklyTransferProbe[],
  score: (probe: WeeklyTransferProbe, baseline: WeeklyTransferProbe) => number,
): number {
  const baseline = probes[0]
  return baseline ? Math.max(...probes.map((probe) => score(probe, baseline))) : 0
}

function progressAt(
  timeMs: number,
  units: readonly LexicalUnit[],
  probesInOrder: readonly WeeklyTransferProbe[],
  thresholds: LanguagePack['thresholds'],
  targets: MilestoneTargets,
): Record<MilestoneId, number> {
  const automatedCount = units.filter(
    (unit) => unit.firstAutomatedIso !== null && Date.parse(unit.firstAutomatedIso) <= timeMs,
  ).length
  const probes = probesInOrder.filter((probe) => Date.parse(probe.dateIso) <= timeMs)
  const understoodProbes = probes.filter(
    (probe) =>
      probe.comprehensionRatio >= thresholds.comprehensionGateMin && probe.unseenReadingSpeed > 0,
  )
  // Gains are relative to the first probe, so one without speech cannot be the baseline.
  const spokenProbes = probes.filter((probe) => probe.meanLengthOfRun > 0)

  return {
    core_lexical_automatization: clamp01(automatedCount / targets.automatedUnits),
    fluent_unseen_reading: bestProbeScore(understoodProbes, (probe, baseline) =>
      shareOfWay(
        baseline.unseenReadingSpeed,
        probe.unseenReadingSpeed,
        baseline.unseenReadingSpeed * (1 + targets.readingSpeedGain),
      ),
    ),
    // Speed and stability must improve together, so both are scored on the same probe.
    stable_rapid_processing: bestProbeScore(
      probes,
      (probe, baseline) =>
        (shareOfDrop(
          baseline.semanticMeanRtMs,
          probe.semanticMeanRtMs,
          thresholds.automatedRtMaxMs,
        ) +
          shareOfDrop(baseline.semanticCvrt, probe.semanticCvrt, thresholds.automatedCvrtMax)) /
        2,
    ),
    connected_spoken_fluency: bestProbeScore(
      spokenProbes,
      (probe, baseline) =>
        (shareOfWay(
          baseline.meanLengthOfRun,
          probe.meanLengthOfRun,
          baseline.meanLengthOfRun * (1 + targets.meanLengthOfRunGain),
        ) +
          shareOfWay(
            baseline.midClausePausesPerMin,
            probe.midClausePausesPerMin,
            baseline.midClausePausesPerMin * (1 - targets.midClausePauseReduction),
          )) /
        2,
    ),
  }
}

/** Expects data of a single language pair. */
export function computeMilestones(input: MilestoneInput): MilestoneReport {
  const { units, probes, sessionLogs, thresholds, targets = DEFAULT_MILESTONE_TARGETS } = input
  const nowMs = input.now.getTime()
  const probesInOrder = [...probes].sort((a, b) => a.weekNumber - b.weekNumber)

  const sessionTimes = sessionLogs
    .map((log) => Date.parse(log.dateIso))
    .filter((time) => time <= nowMs)
  const windowStart = Math.max(nowMs - VELOCITY_WINDOW_MS, Math.min(...sessionTimes))
  const canEstimate =
    sessionTimes.some((time) => time >= nowMs - VELOCITY_WINDOW_MS) &&
    nowMs - windowStart >= MIN_HISTORY_MS

  const current = progressAt(nowMs, units, probesInOrder, thresholds, targets)
  const earlier = progressAt(windowStart, units, probesInOrder, thresholds, targets)
  const windowWeeks = (nowMs - windowStart) / MS_PER_WEEK

  const milestones = (Object.keys(current) as MilestoneId[]).map((id): CapabilityMilestone => {
    const progress = current[id]
    const weeklyGain = canEstimate ? (progress - earlier[id]) / windowWeeks : 0
    const estimatedWeeks =
      progress < 1 && weeklyGain > 0 ? Math.ceil((1 - progress) / weeklyGain) : null
    return { id, progress, estimatedWeeks }
  })

  const estimates = milestones.flatMap(({ estimatedWeeks }) => estimatedWeeks ?? [])
  return {
    milestones,
    estimatedWeeksToNextMilestone: estimates.length > 0 ? Math.min(...estimates) : null,
  }
}

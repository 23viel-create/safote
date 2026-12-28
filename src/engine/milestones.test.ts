import { describe, expect, it } from 'vitest'
import { applyActiveReview } from './fsrs'
import { type MilestoneId, type MilestoneInput, computeMilestones } from './milestones'
import { THRESHOLDS, daysAfterStart, makeUnit } from './testFixtures'
import type { DailySessionLog, WeeklyTransferProbe } from './types'

const TARGETS = {
  automatedUnits: 10,
  readingSpeedGain: 0.3,
  meanLengthOfRunGain: 0.3,
  midClausePauseReduction: 0.3,
}

const probe = (
  weekNumber: number,
  overrides: Partial<WeeklyTransferProbe> = {},
): WeeklyTransferProbe => ({
  pairId: 'xx-yy',
  weekNumber,
  passageId: 'p',
  isPassageUnseen: true,
  dateIso: daysAfterStart(weekNumber * 7).toISOString(),
  unseenReadingSpeed: 100,
  readingSpeedUnit: 'wpm',
  comprehensionRatio: 0.9,
  semanticMeanRtMs: 1180,
  semanticCvrt: 0.45,
  prunedSpeechRateSpm: 120,
  meanLengthOfRun: 4,
  midClausePausesPerMin: 10,
  ...overrides,
})

const session = (day: number): DailySessionLog => ({
  id: `s${day}`,
  pairId: 'xx-yy',
  dateIso: daysAfterStart(day).toISOString(),
  mode: 'full',
  completedBlocks: [],
  durationSec: 900,
})

const automatedOnDays = (...days: number[]) =>
  days.map((day, i) =>
    makeUnit({
      id: `u${i}`, stage: 'automated', firstAutomatedIso: daysAfterStart(day).toISOString(),
    }),
  )

const compute = (input: Partial<MilestoneInput>) =>
  computeMilestones({
    units: [],
    probes: [],
    sessionLogs: [],
    thresholds: THRESHOLDS,
    now: daysAfterStart(28),
    targets: TARGETS,
    ...input,
  })

const milestone = (input: Partial<MilestoneInput>, id: MilestoneId) =>
  compute(input).milestones.find((m) => m.id === id)!

describe('milestone progress', () => {
  it('starts at zero with no data and no estimate', () => {
    const report = compute({})
    expect(report.milestones).toHaveLength(4)
    for (const m of report.milestones) expect(m).toMatchObject({ progress: 0, estimatedWeeks: null })
    expect(report.estimatedWeeksToNextMilestone).toBeNull()
  })

  it('reaches 1 when every target is met', () => {
    const probes = [
      probe(1),
      probe(3, {
        unseenReadingSpeed: 140, semanticMeanRtMs: 700, semanticCvrt: 0.2,
        meanLengthOfRun: 6, midClausePausesPerMin: 5,
      }),
    ]
    const report = compute({ units: automatedOnDays(...Array(12).fill(5)), probes })
    expect(report.milestones.map((m) => m.progress)).toEqual([1, 1, 1, 1])
    expect(report.estimatedWeeksToNextMilestone).toBeNull()
  })

  it('scores partial gains against the first probe', () => {
    const probes = [probe(1), probe(2, { unseenReadingSpeed: 115, semanticMeanRtMs: 980 })]
    expect(milestone({ probes }, 'fluent_unseen_reading').progress).toBeCloseTo(0.5, 10)
    // Halfway on RT, no change in CVRT.
    expect(milestone({ probes }, 'stable_rapid_processing').progress).toBeCloseTo(0.25, 10)
  })

  it('ignores reading speed below the comprehension gate', () => {
    const probes = [probe(1), probe(2, { unseenReadingSpeed: 200, comprehensionRatio: 0.79 })]
    expect(milestone({ probes }, 'fluent_unseen_reading').progress).toBe(0)
  })

  it('does not accept an empty first measurement as a baseline', () => {
    const probes = [probe(1, { unseenReadingSpeed: null, meanLengthOfRun: null }), probe(2)]
    expect(milestone({ probes }, 'fluent_unseen_reading').progress).toBe(0)
    expect(milestone({ probes }, 'connected_spoken_fluency').progress).toBe(0)
  })
})

describe('odometer behaviour', () => {
  const history = {
    units: automatedOnDays(7, 14, 21, 28),
    probes: [probe(1), probe(4, { unseenReadingSpeed: 115, meanLengthOfRun: 5 })],
    sessionLogs: [session(0), session(14), session(27)],
  }
  const progressOf = (input: Partial<MilestoneInput>) =>
    compute(input).milestones.map((m) => m.progress)

  it('keeps all progress after a long idle gap and simply offers no estimate', () => {
    const active = compute({ ...history, now: daysAfterStart(28) })
    const idle = compute({ ...history, now: daysAfterStart(400) })
    expect(active.milestones.some((m) => m.progress > 0)).toBe(true)
    expect(idle.milestones.map((m) => m.progress)).toEqual(
      active.milestones.map((m) => m.progress),
    )
    expect(active.estimatedWeeksToNextMilestone).not.toBeNull()
    expect(idle.estimatedWeeksToNextMilestone).toBeNull()
  })

  it('does not go back after a weaker probe', () => {
    const weaker = probe(5, { unseenReadingSpeed: 90, meanLengthOfRun: 3, semanticCvrt: 0.6 })
    const now = daysAfterStart(36)
    expect(progressOf({ ...history, probes: [...history.probes, weaker], now })).toEqual(
      progressOf({ ...history, now }),
    )
  })

  it('does not go back after a unit lapses', () => {
    const lapsed = history.units.map((unit) =>
      applyActiveReview(unit, 'again', {
        now: daysAfterStart(28), isCorrect: false, thresholds: THRESHOLDS,
      }),
    )
    expect(lapsed.every((unit) => unit.stage === 'declarative')).toBe(true)
    expect(progressOf({ ...history, units: lapsed })).toEqual(progressOf(history))
  })
})

describe('time estimate', () => {
  const id = 'core_lexical_automatization'

  it('projects the pace of the last 28 days', () => {
    // 4 of 10 units in 4 weeks: 6 left at 1 per week.
    const input = {
      units: automatedOnDays(7, 14, 21, 28),
      sessionLogs: [session(0), session(27)],
    }
    expect(milestone(input, id)).toEqual({ id, progress: 0.4, estimatedWeeks: 6 })
    expect(compute(input).estimatedWeeksToNextMilestone).toBe(6)
  })

  it('is null with less than two weeks of history', () => {
    const input = {
      units: automatedOnDays(3, 6),
      sessionLogs: [session(0), session(9)],
      now: daysAfterStart(10),
    }
    expect(milestone(input, id)).toEqual({ id, progress: 0.2, estimatedWeeks: null })
  })

  it('is null when practice continues without measurable gain', () => {
    const input = {
      units: automatedOnDays(1, 2),
      sessionLogs: [session(0), session(50)],
      now: daysAfterStart(56),
    }
    expect(milestone(input, id).estimatedWeeks).toBeNull()
  })
})

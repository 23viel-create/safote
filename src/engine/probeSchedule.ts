import { countsForReading } from './probe'
import type { CognitiveThresholds, WeeklyTransferProbe } from './types'

const MS_PER_DAY = 86_400_000
export const PROBE_INTERVAL_DAYS = 7
/** After this long a text read once is treated as unseen again. */
export const REEXPOSURE_DAYS = 21

const daysBetween = (fromIso: string, to: Date) =>
  (to.getTime() - Date.parse(fromIso)) / MS_PER_DAY

export interface ProbeStatus {
  /** `baseline` until the first probe (week 0) has been taken. */
  kind: 'baseline' | 'weekly'
  isDue: boolean
  /** Number the next probe will get. */
  nextWeekNumber: number
}

export function getProbeStatus(probes: readonly WeeklyTransferProbe[], now: Date): ProbeStatus {
  if (probes.length === 0) return { kind: 'baseline', isDue: true, nextWeekNumber: 0 }
  const latest = probes.reduce((a, b) => (b.weekNumber > a.weekNumber ? b : a))
  return {
    kind: 'weekly',
    isDue: daysBetween(latest.dateIso, now) >= PROBE_INTERVAL_DAYS,
    nextWeekNumber: latest.weekNumber + 1,
  }
}

/** When each probe passage was last shown, by id. */
export type PassageExposures = Readonly<Record<string, string>>

/** A passage never shown before, or else the one shown longest ago. */
export function selectProbePassage<T extends { id: string }>(
  passages: readonly T[],
  exposures: PassageExposures,
  now: Date,
): { passage: T; isUnseen: boolean } | null {
  const lastShown = ({ id }: T) => Date.parse(exposures[id] ?? '') || 0
  const [passage] = [...passages].sort((a, b) => lastShown(a) - lastShown(b))
  if (!passage) return null
  const shownIso = exposures[passage.id]
  return {
    passage,
    isUnseen: shownIso === undefined || daysBetween(shownIso, now) >= REEXPOSURE_DAYS,
  }
}

export type NorthStarId =
  | 'unseenReadingSpeed'
  | 'semanticMeanRtMs'
  | 'semanticCvrt'
  | 'meanLengthOfRun'
  | 'midClausePausesPerMin'

export interface NorthStarPoint {
  weekNumber: number
  dateIso: string
  /** `null` if this was not measured. */
  value: number | null
  /** Only counted points belong to the trend. */
  isCounted: boolean
}

export interface NorthStarTrend {
  id: NorthStarId
  points: NorthStarPoint[]
  /**
   * First counted value. This is week 0 unless that probe did not measure the skill
   * reliably: speech, for one, is first recorded in week 1.
   */
  baseline: number | null
  latest: number | null
  /** Latest minus baseline; `null` until two probes count. */
  delta: number | null
}

const NORTH_STARS: readonly NorthStarId[] = [
  'unseenReadingSpeed',
  'semanticMeanRtMs',
  'semanticCvrt',
  'meanLengthOfRun',
  'midClausePausesPerMin',
]

export function computeNorthStars(
  probes: readonly WeeklyTransferProbe[],
  thresholds: Pick<CognitiveThresholds, 'comprehensionGateMin'>,
): Record<NorthStarId, NorthStarTrend> {
  const ordered = [...probes].sort((a, b) => a.weekNumber - b.weekNumber)
  const trend = (id: NorthStarId): NorthStarTrend => {
    const points = ordered.map((probe): NorthStarPoint => {
      const value = probe[id]
      return {
        weekNumber: probe.weekNumber,
        dateIso: probe.dateIso,
        value,
        isCounted:
          value !== null && (id !== 'unseenReadingSpeed' || countsForReading(probe, thresholds)),
      }
    })
    const counted = points.flatMap(({ value, isCounted }) =>
      isCounted && value !== null ? value : [],
    )
    const baseline = counted[0] ?? null
    const latest = counted.at(-1) ?? null
    return {
      id,
      points,
      baseline,
      latest,
      delta: counted.length >= 2 ? latest! - baseline! : null,
    }
  }
  return Object.fromEntries(NORTH_STARS.map((id) => [id, trend(id)])) as Record<
    NorthStarId,
    NorthStarTrend
  >
}

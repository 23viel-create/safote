import { speedUnitText } from '../shared/speedUnitText'
import type { NorthStarId } from '../../engine/probeSchedule'
import type { CognitiveThresholds, ReadingSpeedUnit } from '../../engine/types'

export interface MetricView {
  label: string
  unit: string
  format: (value: number) => string
  /** Threshold worth reaching, if the pack defines one. */
  target?: number
}

const whole = (value: number) => String(Math.round(value))
const oneDecimal = (value: number) => value.toFixed(1)
const twoDecimals = (value: number) => value.toFixed(2)

export const metricViews = (
  thresholds: CognitiveThresholds,
  readingSpeedUnit: ReadingSpeedUnit,
): Record<NorthStarId, MetricView> => ({
  unseenReadingSpeed: {
    label: 'קצב קריאה של טקסט חדש',
    unit: speedUnitText(readingSpeedUnit),
    format: whole,
  },
  semanticMeanRtMs: {
    label: 'זמן עד להבנת מילה',
    unit: 'אלפיות שנייה',
    format: whole,
    target: thresholds.automatedRtMaxMs,
  },
  semanticCvrt: {
    label: 'תנודתיות בזמן התגובה',
    unit: 'נמוך יותר = יציב יותר',
    format: twoDecimals,
    target: thresholds.automatedCvrtMax,
  },
  meanLengthOfRun: {
    label: 'רצף דיבור',
    unit: 'הברות בין הפסקות',
    format: oneDecimal,
  },
  midClausePausesPerMin: {
    label: 'היסוסים',
    unit: 'לדקת דיבור',
    format: oneDecimal,
  },
})

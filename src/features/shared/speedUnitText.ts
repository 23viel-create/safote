import type { ReadingSpeedUnit } from '../../engine/types'

/** The unit of reading speed, as it stands after a number. */
export const speedUnitText = (unit: ReadingSpeedUnit) =>
  unit === 'wpm' ? 'מילים לדקה' : 'תווים/דקה'

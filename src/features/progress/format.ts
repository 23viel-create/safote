import type { ProgressionSnapshot } from '../../engine/levels'

/** Rounded down, so that 100% always means reached. */
export const wholePercent = (ratio01: number) => `${Math.floor(ratio01 * 100)}%`

/** Two percentages with just enough digits to tell a small change apart. */
export function percentPair(before01: number, after01: number): [string, string] {
  const [before, after] = [wholePercent(before01), wholePercent(after01)]
  if (before !== after || before01 === after01) return [before, after]
  const fine = (ratio01: number) => `${(Math.floor(ratio01 * 1000) / 10).toFixed(1)}%`
  return [fine(before01), fine(after01)]
}

/** The pace as an estimate, never as a deadline. */
export function paceLine(
  { nextStage, estimatedSessionsToNext: sessions, estimatedWeeksToNext: weeks }: ProgressionSnapshot,
  sessionCount: number,
): string {
  if (nextStage === null) return 'זה השלב האחרון. מכאן שומרים ונהנים.'
  if (sessions !== null && weeks !== null) {
    const amount = sessions === 1 ? 'עוד סשן אחד בערך' : `עוד ~${sessions} סשנים`
    // Beyond a season the number of weeks says little.
    const time = weeks === 1 ? ', כשבוע' : weeks <= 16 ? `, כ-${weeks} שבועות` : ''
    return `בקצב שלכם: ${amount} לשלב ${nextStage}${time}`
  }
  return sessionCount < 3
    ? 'הערכת קצב תופיע אחרי שלושה סשנים'
    : 'הערכת הקצב תתעדכן עם ההתקדמות הבאה'
}

/** The part of a stage title before its details, for places with room for a few words. */
export const shortStageTitle = (titleL1: string): string => titleL1.split(/: | \(/)[0]!

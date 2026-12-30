import type { ProgressionSnapshot } from '../../engine/levels'
import type { LanguageInfo } from '../../languages'

/** Names of languages never carry an article, so the preposition is simply joined to them. */
export const progressHeading = ({ displayNameL1 }: Pick<LanguageInfo, 'displayNameL1'>): string =>
  `ההתקדמות שלך ב${displayNameL1}`

/** Rounded down, so that 100% always means reached. */
export const wholePercent = (ratio01: number) => `${Math.floor(ratio01 * 100)}%`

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

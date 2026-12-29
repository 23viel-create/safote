import type { StageJumpPlan } from '../../engine/assessments'
import type { LanguagePack, TrackId } from '../../engine/types'

const join = (parts: readonly string[], conjunction: string) =>
  parts.length < 2
    ? parts.join('')
    : `${parts.slice(0, -1).join(', ')} ${conjunction}${parts.at(-1)}`

/** Names of what is tested in the given tracks: `בניית משפטים ודיבור`. */
export const testedList = (
  { coachCopy }: LanguagePack,
  trackIds: readonly TrackId[],
  conjunction = 'ו',
) =>
  join(
    trackIds.map((id) => coachCopy.assessment.testedTracks[id]),
    conjunction,
  )

/** `היום ב-14:30`, `מחר ב-14:30`, or a date when it is further away. */
export function whenText(iso: string, now: Date, locale: string): string {
  const at = new Date(iso)
  const dayOf = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const days = Math.round((dayOf(at).getTime() - dayOf(now).getTime()) / 86_400_000)
  if (days > 1) {
    return `ב-${at.toLocaleDateString(locale, { day: 'numeric', month: 'long' })}`
  }
  const time = at.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })
  return `${days <= 0 ? 'היום' : 'מחר'} ב-${time}`
}

/** One line under the button: what will be tested, or when the test opens again. */
export function jumpHint(plan: StageJumpPlan, pack: LanguagePack, now: Date): string {
  const { availability, tracks } = plan
  if (availability.isAvailable) {
    return `יבדוק רק: ${testedList(
      pack,
      tracks.map(({ trackId }) => trackId),
    )}`
  }
  const when = availability.untilIso && whenText(availability.untilIso, now, pack.l1Code)
  if (availability.reason === 'cooldown') {
    // One session on any of them is enough.
    const practice = testedList(pack, availability.practiceTracks, 'או ')
    return `ייפתח אחרי תרגול קצר של ${practice}, או ${when}`
  }
  return when ? `ייפתח ${when}, כשיהיה סיפור רענן לקריאה` : 'אין כרגע סיפור רענן לקריאה'
}

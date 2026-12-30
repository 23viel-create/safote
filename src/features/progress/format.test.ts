import { expect, it } from 'vitest'
import type { ProgressionSnapshot } from '../../engine/levels'
import { languages } from '../../languages'
import { paceLine, progressHeading } from './format'

it('names the language in natural Hebrew', () => {
  expect(languages.map(progressHeading)).toEqual([
    'ההתקדמות שלך באנגלית',
    'ההתקדמות שלך בערבית מדוברת',
    'ההתקדמות שלך ברוסית',
    'ההתקדמות שלך בצרפתית',
    'ההתקדמות שלך בספרדית',
    'ההתקדמות שלך בסינית מנדרינית',
    'ההתקדמות שלך ביפנית',
    'ההתקדמות שלך באמהרית',
    'ההתקדמות שלך ביידיש',
    'ההתקדמות שלך בעברית תקינה',
  ])
  expect(progressHeading({ displayNameL1: 'עברית' })).toBe('ההתקדמות שלך בעברית')
  // An article would have to merge with the preposition.
  expect(languages.filter(({ displayNameL1 }) => /^ה/.test(displayNameL1))).toEqual([])
})

it('states the pace only when there is one', () => {
  const snapshot = (sessions: number | null, weeks: number | null, nextStage = 3) =>
    ({
      nextStage,
      estimatedSessionsToNext: sessions,
      estimatedWeeksToNext: weeks,
    }) as ProgressionSnapshot
  expect(paceLine(snapshot(6, 2), 5)).toBe('בקצב שלכם: עוד ~6 סשנים לשלב 3, כ-2 שבועות')
  expect(paceLine(snapshot(80, 30), 5)).toBe('בקצב שלכם: עוד ~80 סשנים לשלב 3')
  expect(paceLine(snapshot(null, null), 2)).toContain('אחרי שלושה סשנים')
  expect(paceLine(snapshot(null, null), 9)).toContain('תתעדכן')
})

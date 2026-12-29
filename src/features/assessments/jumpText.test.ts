import { describe, expect, it } from 'vitest'
import type { StageJumpPlan } from '../../engine/assessments'
import { getLanguagePack } from '../../languages/allPacks'
import { jumpHint, testedList, whenText } from './jumpText'

const pack = getLanguagePack('he-en')
const now = new Date(2026, 0, 5, 20, 0)
const plan = (overrides: Partial<StageJumpPlan>): StageJumpPlan => ({
  nextStage: 3,
  tracks: [
    { trackId: 'patterns', fromLevel: 2, requiredLevel: 5 },
    { trackId: 'speaking', fromLevel: 1, requiredLevel: 3 },
  ],
  gate: pack.stages[2]!.assessmentGate,
  availability: { isAvailable: true },
  ...overrides,
})

describe('jumpText', () => {
  it('lists only what is tested', () => {
    expect(testedList(pack, ['reading'])).toBe('קריאה')
    expect(testedList(pack, ['vocabulary', 'patterns', 'speaking'])).toBe(
      'שליפת מילים, בניית משפטים ודיבור',
    )
    expect(jumpHint(plan({}), pack, now)).toBe('יבדוק רק: בניית משפטים ודיבור')
  })

  it('names today, tomorrow or a date', () => {
    expect(whenText(new Date(2026, 0, 5, 23, 5).toISOString(), now, 'he')).toBe('היום ב-23:05')
    expect(whenText(new Date(2026, 0, 6, 14, 30).toISOString(), now, 'he')).toBe('מחר ב-14:30')
    expect(whenText(new Date(2026, 0, 20, 14, 30).toISOString(), now, 'he')).toBe('ב-20 בינואר')
  })

  it('says calmly what opens the test again', () => {
    const untilIso = new Date(2026, 0, 6, 14, 30).toISOString()
    const cooldown = { isAvailable: false, reason: 'cooldown', untilIso, practiceTracks: ['speaking'] } as const
    expect(jumpHint(plan({ availability: { ...cooldown, practiceTracks: ['speaking'] } }), pack, now)).toBe(
      'ייפתח אחרי תרגול קצר של דיבור, או מחר ב-14:30',
    )
    expect(
      jumpHint(
        plan({ availability: { ...cooldown, practiceTracks: ['reading', 'speaking'] } }),
        pack,
        now,
      ),
    ).toMatch(/של קריאה או דיבור,/)
    const passage = { isAvailable: false, reason: 'no_fresh_passage', untilIso: null } as const
    expect(jumpHint(plan({ availability: passage }), pack, now)).toMatch(/סיפור רענן/)
  })
})

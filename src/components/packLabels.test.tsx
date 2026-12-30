import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { getLanguagePack, listLanguagePacks } from '../languages/allPacks'
import { ResponseLatency } from '../features/shared/ResponseLatency'
import { ActivePackContext } from './ActivePackContext'
import { TierBadge } from './TierBadge'
import { packLabels } from './packLabels'

describe('wording for native speakers', () => {
  it('speaks of standard usage only in the pack for native speakers', () => {
    const native = listLanguagePacks().filter((pack) => packLabels(pack).contrast === 'תקן מול שיבוש / משלב')
    expect(native.map(({ pairId }) => pairId)).toEqual(['he-he'])
  })

  it('never offers them a translation or a new word', () => {
    const text = Object.values(packLabels({ isNativeUpgrade: true })).join(' ')
    expect(text).not.toMatch(/תרגום|פירוש|מילה חדשה|ברכה/)
  })
})

it('says in words what the color of a badge means', () => {
  expect(renderToStaticMarkup(<TierBadge tier="red_flag" />)).toContain('חובה לתקן')
  expect(renderToStaticMarkup(<TierBadge tier="register_upgrade" />)).toContain('שדרוג משלב')
  expect(renderToStaticMarkup(<TierBadge tier="myth_ok" />)).toContain('תקין')
  expect(renderToStaticMarkup(<TierBadge tier={undefined} />)).toBe('')
})

describe('the time of an answer', () => {
  const show = (pairId: string, rtMs: number | null) =>
    renderToStaticMarkup(
      <ActivePackContext value={getLanguagePack(pairId)}>
        <ResponseLatency rtMs={rtMs} />
      </ActivePackContext>,
    )

  it('is shown in plain words, and only where a pack asks for it', () => {
    expect(show('he-he', 1100)).toContain('1.1 שנ׳ · שליפה אוטומטית')
    expect(show('he-he', 2400)).toContain('2.4 שנ׳ · שווה לחזק אוטומציה')
    expect(show('he-he', null)).toBe('')
    expect(show('he-en', 1100)).toBe('')
  })
})

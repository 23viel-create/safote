import { describe, expect, it } from 'vitest'
import { getLanguagePack, listLanguagePacks } from './allPacks'
import { DEFAULT_PAIR_ID } from './index'

describe('language registry', () => {
  it('resolves the default he-en pack with its research thresholds', () => {
    const pack = getLanguagePack(DEFAULT_PAIR_ID)
    expect(pack).toMatchObject({
      pairId: 'he-en',
      l1Dir: 'rtl',
      targetDir: 'ltr',
      readingSpeedUnit: 'wpm',
      thresholds: {
        fluencyCoverageMin: 0.98,
        fluencyCoverageMax: 1,
        iPlusOneCoverageMin: 0.95,
        iPlusOneCoverageMax: 0.98,
        automatedRtMaxMs: 780,
        automatedCvrtMax: 0.25,
        automatedAccuracyMin: 0.92,
        comprehensionGateMin: 0.8,
      },
    })
    expect(listLanguagePacks()).toContain(pack)
  })

  it('keeps titles of tracks free of markup, because they are shown as they are', () => {
    for (const { pairId, tracks } of listLanguagePacks()) {
      for (const { titleL1 } of tracks) expect(titleL1, pairId).not.toMatch(/[{}]/)
    }
  })

  it('throws on an unknown pair', () => {
    expect(() => getLanguagePack('xx-yy')).toThrow('xx-yy')
  })
})

describe('he-en tokenizer', () => {
  const { tokenize } = getLanguagePack('he-en')

  it('drops punctuation and preserves case', () => {
    expect(tokenize('Hello, world! It works.')).toEqual(['Hello', 'world', 'It', 'works'])
  })

  it('keeps contractions, hyphenated words and numbers whole', () => {
    expect(tokenize("Don’t panic: it's a well-known 1,000.5 km 'trip'.")).toEqual([
      "Don't", 'panic', "it's", 'a', 'well-known', '1,000.5', 'km', 'trip',
    ])
  })

  it('returns no tokens for blank or punctuation-only text', () => {
    expect(tokenize('')).toEqual([])
    expect(tokenize(' … — !')).toEqual([])
  })

  it('ignores numbers but not words', () => {
    const { isIgnorableToken } = getLanguagePack('he-en')
    for (const token of ['42', '1,000.5', '3rd', '1990s', '—']) {
      expect(isIgnorableToken?.(token), token).toBe(true)
    }
    for (const token of ['a', 'well-known', 'mp3']) {
      expect(isIgnorableToken?.(token), token).toBe(false)
    }
  })
})

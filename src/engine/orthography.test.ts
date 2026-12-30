import { describe, expect, it } from 'vitest'
import {
  aidedIndices,
  exposureOf,
  fadeForExposure,
  fadeForPass,
  foldLetters,
  matchLetter,
  parseSilentMarkup,
  silentWithin,
  splitSilent,
} from './orthography'
import { splitWords } from './stress'
import { makeUnit } from './testFixtures'

describe('fading', () => {
  it('goes from light to partial to ordinary ink by the fifth meeting', () => {
    expect([1, 2, 3, 4, 5, 6, 40].map((step) => fadeForExposure('silent_letter_fade', step))).toEqual([
      'light', 'light', 'partial', 'partial', 'none', 'none', 'none',
    ])
  })

  it('goes the same way over the three passes of a text', () => {
    expect(([1, 2, 3] as const).map((pass) => fadeForPass('silent_letter_fade', pass))).toEqual([
      'light', 'partial', 'none',
    ])
  })

  it('is the same for long letters as for silent ones', () => {
    expect([1, 2, 3, 4, 5].map((step) => fadeForExposure('gemination_fade', step))).toEqual([
      'light', 'light', 'partial', 'partial', 'none',
    ])
    expect(([1, 2, 3] as const).map((pass) => fadeForPass('gemination_fade', pass))).toEqual([
      'light', 'partial', 'none',
    ])
  })

  it('never happens in a language without the aid', () => {
    for (const aid of ['none', undefined] as const) {
      expect(fadeForExposure(aid, 1)).toBe('none')
      expect(fadeForPass(aid, 1)).toBe('none')
    }
  })

  it('counts the introduction first, and then every review', () => {
    const unit = makeUnit()
    const introducedAtIso = '2026-01-01T08:00:00.000Z'
    const after = (reps: number) =>
      exposureOf({ introducedAtIso, fsrs: { ...unit.fsrs, reps } })
    expect(exposureOf({ ...unit, introducedAtIso: null })).toBe(1)
    expect([0, 1, 2, 3].map(after)).toEqual([2, 3, 4, 5])
  })
})

describe('markup', () => {
  it.each([
    ['gran(d)', 'grand', [4]],
    ['il(s) parl(ent)', 'ils parlent', [2, 8, 9, 10]],
    ['doi(gt)', 'doigt', [3, 4]],
    ['été', 'été', []],
  ])('%s', (marked, text, silentIndices) => {
    expect(parseSilentMarkup(marked)).toEqual({ text, silentIndices })
  })

  it.each(['gran(d', 'gran)d', 'g((r))'])('refuses %s', (marked) => {
    expect(() => parseSilentMarkup(marked)).toThrow(marked)
  })
})

describe('splitting', () => {
  it('keeps the exact text, whatever is silent', () => {
    const { text, silentIndices } = parseSilentMarkup('(h)ier, le(s) enfan(ts) parl(aient) !')
    const parts = splitSilent(text, silentIndices)
    expect(parts.map((part) => part.text).join('')).toBe(text)
    expect(parts.filter(({ isSilent }) => isSilent).map((part) => part.text)).toEqual([
      'h', 's', 'ts', 'aient',
    ])
    expect(splitSilent(text)).toEqual([{ text, isSilent: false }])
    expect(splitSilent('')).toEqual([])
  })

  it('finds the silent letters of one word, as an explanation needs them', () => {
    const { text, silentIndices } = parseSilentMarkup('un gran(d) peti(t)')
    const words = splitWords(text)
    const petit = words.indexOf('petit')
    const start = words.slice(0, petit).join('').length
    expect(silentWithin(silentIndices, start, 'petit'.length)).toEqual([4])
    expect(silentWithin(undefined, start, 5)).toEqual([])
  })
})

describe('letters that sound alike', () => {
  const alike = ['aàá', 'zs']

  it('takes one for the other, and only within a set', () => {
    expect(matchLetter('a', 'a', alike)).toBe('same')
    expect(matchLetter('à', 'a', alike)).toBe('variant')
    expect(matchLetter('à', 'á', alike)).toBe('variant')
    expect(matchLetter('s', 'a', alike)).toBe('different')
    expect(matchLetter('t', 'd', alike)).toBe('different')
    expect(matchLetter(undefined, 'a', alike)).toBe('different')
  })

  it('changes nothing in a script without such letters', () => {
    expect(matchLetter('à', 'a')).toBe('different')
    expect(foldLetters('àsz')).toBe('àsz')
    expect(foldLetters('àsz', alike)).toBe('azz')
  })
})

describe('what the aid points at', () => {
  it('is either the silent letters or the long ones', () => {
    expect(aidedIndices({ silentIndices: [2] })).toEqual([2])
    expect(aidedIndices({ geminateIndices: [1, 3] })).toEqual([1, 3])
    expect(aidedIndices({})).toBeUndefined()
  })
})

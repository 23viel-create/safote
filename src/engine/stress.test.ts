import { describe, expect, it } from 'vitest'
import { fadeStress, hasStressMark, marksToKeep, splitWords, stripStress } from './stress'

const TEXT = 'Вот река́, ста́рый за́мок и по-ру́сски: «Молоко́!» Ёлка, мой чай.'
const PLAIN = 'Вот река, старый замок и по-русски: «Молоко!» Ёлка, мой чай.'

const keeps = marksToKeep(
  { lemmatize: (word) => (word.toLowerCase().startsWith('рек') ? 'река' : word), stressHomographs: ['замок'] },
  new Set(['река']),
)
const fade = (pass: 1 | 2 | 3, text = TEXT) => fadeStress(text, pass, 'progressive_fade', keeps)

describe('stripStress', () => {
  it('takes off the marks and nothing else', () => {
    expect(stripStress(TEXT)).toBe(PLAIN)
    expect(hasStressMark(TEXT)).toBe(true)
    expect(hasStressMark(PLAIN)).toBe(false)
  })

  it('keeps letters that carry a mark of their own, in one or in two characters', () => {
    expect(stripStress('ё й Ё Й')).toBe('ё й Ё Й')
    expect(stripStress('е\u0308 и\u0306')).toBe('е\u0308 и\u0306')
    expect(stripStress('café')).toBe('café')
  })
})

describe('fadeStress', () => {
  it('shows every mark in the first pass', () => {
    expect(fade(1)).toBe(TEXT)
  })

  it('keeps only target words and homographs in the second', () => {
    expect(fade(2)).toBe('Вот река́, старый за́мок и по-русски: «Молоко!» Ёлка, мой чай.')
  })

  it('keeps a target word in any of its forms, and in capitals', () => {
    expect(fade(2, 'Ре́ки, реки́, ЗА́МОК, вода́')).toBe('Ре́ки, реки́, ЗА́МОК, вода')
  })

  it('shows none in the third', () => {
    expect(fade(3)).toBe(PLAIN)
  })

  it('never changes a letter, a space or a sign', () => {
    for (const pass of [1, 2, 3] as const) expect(stripStress(fade(pass))).toBe(PLAIN)
  })

  it('leaves languages without the policy alone', () => {
    for (const policy of ['none', undefined] as const) {
      for (const pass of [1, 2, 3] as const) {
        expect(fadeStress(TEXT, pass, policy, keeps)).toBe(TEXT)
      }
    }
  })
})

describe('splitWords', () => {
  it('puts words at the odd positions and loses nothing', () => {
    const parts = splitWords(TEXT)
    expect(parts.join('')).toBe(TEXT)
    expect(parts.filter((_, i) => i % 2 === 1)).toEqual([
      'Вот', 'река́', 'ста́рый', 'за́мок', 'и', 'по-ру́сски', 'Молоко́', 'Ёлка', 'мой', 'чай',
    ])
  })
})

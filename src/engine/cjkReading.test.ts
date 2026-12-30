import { describe, expect, it } from 'vitest'
import {
  type ReadingPass,
  countCharacters,
  countReadingUnits,
  familiarityOf,
  isBeforeWord,
  isReadAlone,
  joinTokens,
  recordReadingRecall,
  showsRuby,
  showsRubyInRecall,
  wordGapEm,
  wordSeparator,
} from './cjkReading'
import { chunkUnspacedPhrases } from './reading'
import { START, daysAfterStart, makeUnit } from './testFixtures'
import type { TextToken } from './types'

const PASSES: readonly ReadingPass[] = [1, 2, 3]
const SPACES = { spacingAid: 'fading_word_spaces', rubyAid: 'fading_ruby', scriptPolicy: 'native_only' } as const
const PLAIN = { scriptPolicy: 'native_only' } as const

const tokens: TextToken[] = [
  { surface: '我', ruby: 'wǒ' },
  { surface: '今天', ruby: 'jīntiān' },
  { surface: '，' },
  { surface: '很', ruby: 'hěn' },
  { surface: '忙', ruby: 'máng' },
  { surface: '。' },
]

describe('room between words', () => {
  it('halves in the second pass and is gone in the third', () => {
    expect(PASSES.map((pass) => wordGapEm('fading_word_spaces', pass))).toEqual([0.38, 0.18, 0])
  })

  it('is never added where words are printed with spaces', () => {
    for (const aid of ['none', undefined] as const) {
      expect(PASSES.map((pass) => wordGapEm(aid, pass))).toEqual([0, 0, 0])
    }
    expect(wordSeparator({})).toBe(' ')
    expect(wordSeparator({ spacingAid: 'none' })).toBe(' ')
    expect(wordSeparator(SPACES)).toBe('')
    // A script may have no spaces and need none.
    expect(wordSeparator({ spacingAid: 'none', isUnspaced: true })).toBe('')
  })

  it('comes only between two words, never beside punctuation or at the end', () => {
    expect(tokens.map((_, i) => isBeforeWord(tokens, i))).toEqual([true, false, false, true, false, false])
  })

  it('leaves the text itself as it is printed', () => {
    expect(joinTokens(tokens)).toBe('我今天，很忙。')
  })
})

describe('pronunciation above words', () => {
  const shown = (exposure: number, recalls: number) =>
    PASSES.map((pass) => showsRuby('fading_ruby', pass, { exposure, recalls }))

  it('stays for two passes over a new word, and for one over a word met before', () => {
    expect(shown(1, 0)).toEqual([true, true, false])
    expect(shown(2, 1)).toEqual([true, true, false])
    expect(shown(3, 1)).toEqual([true, false, false])
    expect(shown(9, 2)).toEqual([true, false, false])
  })

  it('is gone for good after three recalls', () => {
    expect(shown(1, 3)).toEqual([false, false, false])
    expect(shown(9, 5)).toEqual([false, false, false])
    expect(isReadAlone({ exposure: 1, recalls: 2 })).toBe(false)
    expect(isReadAlone({ exposure: 1, recalls: 3 })).toBe(true)
  })

  it('counts a word that nobody keeps track of as new', () => {
    expect(PASSES.map((pass) => showsRuby('fading_ruby', pass))).toEqual([true, true, false])
  })

  it('does not exist in other languages', () => {
    for (const aid of ['none', undefined] as const) {
      expect(PASSES.some((pass) => showsRuby(aid, pass))).toBe(false)
    }
  })

  it('helps a single word only in its first two meetings', () => {
    expect([1, 2, 3].map((exposure) => showsRubyInRecall('fading_ruby', { exposure, recalls: 0 }))).toEqual([
      true, true, false,
    ])
  })
})

describe('recalls of a word', () => {
  const unit = makeUnit({ introducedAtIso: START.toISOString() })

  it('count up to the cutoff, and a miss takes nothing back', () => {
    let word = unit
    for (const isCorrect of [true, false, true]) {
      word = recordReadingRecall(SPACES, word, { isCorrect, mode: 'script' })
    }
    expect(familiarityOf(word).recalls).toBe(2)
    word = recordReadingRecall(SPACES, word, { isCorrect: true, mode: 'script' })
    expect(isReadAlone(familiarityOf(word))).toBe(true)
  })

  it('leave units of languages without either support alone', () => {
    expect(recordReadingRecall(PLAIN, unit, { isCorrect: true, mode: 'script' })).toBe(unit)
  })

  it('are not needed for a word that already comes by itself', () => {
    const automated = { ...unit, firstAutomatedIso: daysAfterStart(3).toISOString() }
    expect(isReadAlone(familiarityOf(automated))).toBe(true)
  })
})

describe('characters a minute', () => {
  const split = (text: string) => text.split(/\s+/)

  it('leaves out punctuation, spaces and line breaks', () => {
    expect(countCharacters('我今天，很忙。')).toBe(5)
    expect(countCharacters('“你好！”\n……、《书》（一）')).toBe(4)
    expect(countCharacters('')).toBe(0)
    expect(countCharacters('，。！？')).toBe(0)
  })

  it('counts a digit as one character', () => {
    expect(countCharacters('3月15号')).toBe(5)
  })

  it('is used only by packs that ask for it', () => {
    expect(countReadingUnits('我很忙。', { readingSpeedUnit: 'cpm', tokenize: split })).toBe(3)
    expect(countReadingUnits('I am busy.', { readingSpeedUnit: 'wpm', tokenize: split })).toBe(3)
  })
})

describe('phrases of a text without spaces', () => {
  const words = ['我', '今天', '很', '忙', '明天', '也', '不', '在', '家', '他', '说']
  const tokenize = (text: string) => {
    const found: string[] = []
    for (let at = 0; at < text.length; ) {
      const word = words.find((candidate) => text.startsWith(candidate, at))
      if (word) found.push(word)
      at += word?.length ?? 1
    }
    return found
  }

  it('ends at punctuation, and keeps a closing quote with it', () => {
    expect(chunkUnspacedPhrases('他说：“我很忙。”明天，我不在家。', tokenize)).toEqual([
      '他说：', '“我很忙。”', '明天，', '我不在家。',
    ])
  })

  it('divides a long run between words, and loses nothing', () => {
    const text = '我今天很忙明天也不在家。'
    const phrases = chunkUnspacedPhrases(text, tokenize)
    expect(phrases.length).toBeGreaterThan(1)
    expect(phrases.join('')).toBe(text)
    for (const phrase of phrases) expect(tokenize(phrase).length).toBeLessThanOrEqual(5)
  })
})

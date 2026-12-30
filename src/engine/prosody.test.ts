import { describe, expect, it } from 'vitest'
import { parseProsody, soundMarkup, splitSentences, stripProsody } from './prosody'
import type { PhraseChunk } from './types'

describe('parseProsody', () => {
  it('separates stressed syllables, inside words too', () => {
    expect(parseProsody('she de*ci*ded to *try*')).toEqual([
      { text: 'she de', isStressed: false },
      { text: 'ci', isStressed: true },
      { text: 'ded to ', isStressed: false },
      { text: 'try', isStressed: true },
    ])
  })

  it('handles stress at the start, punctuation and unmarked text', () => {
    expect(parseProsody('*Two* years a*go*,')).toEqual([
      { text: 'Two', isStressed: true },
      { text: ' years a', isStressed: false },
      { text: 'go', isStressed: true },
      { text: ',', isStressed: false },
    ])
    expect(parseProsody('was on the')).toEqual([{ text: 'was on the', isStressed: false }])
    expect(parseProsody('')).toEqual([])
  })

  it('loses no text', () => {
    const markup = '"but *ne*ver to my*self*."'
    expect(parseProsody(markup).map(({ text }) => text).join('')).toBe(stripProsody(markup))
  })
})

describe('splitSentences', () => {
  const phrase = (text: string, startMs: number, endMs: number): PhraseChunk => ({
    text, startMs, endMs, glossL1: '', prosodyMarkup: text, unitIds: [],
  })

  it('groups phrases up to closing punctuation, quotes included', () => {
    const sentences = splitSentences([
      phrase('She woke up,', 0, 900),
      phrase('and read.', 1000, 1900),
      phrase('"Never again."', 2500, 3400),
      phrase('And then', 3500, 4000),
    ])
    expect(sentences.map((s) => s.phrases.length)).toEqual([2, 1, 1])
    expect(sentences.map((s) => [s.startMs, s.endMs])).toEqual([
      [0, 2100],
      [2500, 3500], // never runs into the next sentence
      [3500, 4200],
    ])
  })

  it('knows the full stops and corner quotes of East Asian scripts', () => {
    const texts = ['「大丈夫です。」', '『はい』と', '言いました。']
    const sentences = splitSentences(texts.map((text, i) => phrase(text, i * 1000, i * 1000 + 800)))
    expect(sentences.map((s) => s.phrases.length)).toEqual([1, 2])
  })

  it('knows the Ethiopic full stop, but not the comma, as an end', () => {
    const texts = ['a\u1363', 'b\u1362\u201d', 'c\u1362']
    const sentences = splitSentences(texts.map((text, i) => phrase(text, i * 1000, i * 1000 + 800)))
    expect(sentences.map((s) => s.phrases.length)).toEqual([2, 1])
  })
})

it('carries stress over to a transliteration with the same words', () => {
  const phrase = { text: 'a b', prosodyMarkup: 'a *b*' }
  expect(soundMarkup({ ...phrase, transliterationL1: 'x y' })).toBe('x *y*')
  expect(soundMarkup({ ...phrase, transliterationL1: 'x y z' })).toBe('x y z')
  expect(soundMarkup(phrase)).toBe('')
})

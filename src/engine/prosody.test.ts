import { describe, expect, it } from 'vitest'
import { parseProsody, soundMarkup, splitSentences, stripProsody } from './prosody'
import { chunkMarkedSentences, chunkPhrases } from './reading'
import type { PhraseChunk, SentenceRules } from './types'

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

  const countsOf = (texts: readonly (string | [text: string, endsSentence: boolean])[], rules?: SentenceRules) =>
    splitSentences(
      texts.map((entry, i) => {
        const [text, endsSentence] = typeof entry === 'string' ? [entry] : entry
        return { ...phrase(text, i * 1000, i * 1000 + 800), ...(endsSentence !== undefined && { endsSentence }) }
      }),
      rules,
    ).map(({ phrases }) => phrases.length)
  const GREEK: SentenceRules = { terminators: ';', closers: '»' }

  it('ends a Greek question at `;` only where the pack says so', () => {
    const greek = ['Πού πας;', 'Πάω σπίτι,', 'γιατί νυστάζω.', '«Τι ώρα είναι;»', 'ρώτησε.']
    expect(countsOf(greek, GREEK)).toEqual([1, 2, 1, 1])
    expect(countsOf(greek)).toEqual([3, 2])
  })

  it('keeps `;` inside a sentence in Hebrew and English', () => {
    expect(countsOf(['הוא לא ענה;', 'היא המשיכה.', 'סוף.'])).toEqual([2, 1])
    expect(countsOf(['He said nothing;', 'she went on.', 'The end.'])).toEqual([2, 1])
    // Nor does a closing French quote end one without being asked to.
    expect(countsOf(['« Où vas-tu ? »', 'demande-t-elle.'])).toEqual([2])
  })

  it('knows the separate Greek question mark everywhere', () => {
    expect(countsOf(['Πού πας\u037e', 'Σπίτι.'])).toEqual([1, 1])
    expect(chunkPhrases('Πού πας\u037e Σπίτι.')).toEqual(['Πού πας\u037e', 'Σπίτι.'])
  })

  it('knows the Devanagari and Ethiopic ends without any rule', () => {
    expect(countsOf(['मैं घर जाता हूँ।', 'वह कहती है,', '“आओ।”', 'राम॥', 'क्यों?'])).toEqual([1, 2, 1, 1])
    expect(chunkPhrases('मैं जाता हूँ। वह आती है॥ ठीक')).toEqual(['मैं जाता हूँ।', 'वह आती है॥', 'ठीक'])
    expect(countsOf(['ሰላም።', 'ደሓን ዶ፧', 'እወ፣', 'ደሓን።'])).toEqual([1, 1, 2])
  })

  it('follows only the marks of the phrases where nothing in print ends a sentence', () => {
    const thai: [string, boolean][] = [
      ['ผมตื่นเช้า ', false], ['แล้วดื่มกาแฟ ', true], ['อร่อยมาก! ', false], ['ผมชอบ ', true], ['ไปทำงาน', true],
    ]
    expect(countsOf(thai, { boundaries: 'marked' })).toEqual([2, 2, 1])
    // Marks mean nothing where punctuation rules.
    expect(countsOf([['a', true], ['b.', false], ['c.', true]])).toEqual([2, 1])
  })

  it('takes every line of a generated Thai text as a sentence, and loses no space', () => {
    const words = ['ผม', 'ตื่น', 'เช้า', 'แล้ว', 'ดื่ม', 'กาแฟ', 'ไป', 'ทำงาน']
    const tokenize = (text: string) => text.match(new RegExp(words.join('|'), 'g')) ?? []
    const chunks = chunkMarkedSentences('ผมตื่นเช้า  แล้วดื่มกาแฟ\n\nผมไปทำงาน\n', tokenize)
    expect(chunks).toEqual([
      { text: 'ผมตื่นเช้า ', endsSentence: false },
      { text: 'แล้วดื่มกาแฟ ', endsSentence: true },
      { text: 'ผมไปทำงาน', endsSentence: true },
    ])
    expect(countsOf(chunks.map(({ text, endsSentence }) => [text, endsSentence]), { boundaries: 'marked' })).toEqual([2, 1])
  })
})

it('carries stress over to a transliteration with the same words', () => {
  const phrase = { text: 'a b', prosodyMarkup: 'a *b*' }
  expect(soundMarkup({ ...phrase, transliterationL1: 'x y' })).toBe('x *y*')
  expect(soundMarkup({ ...phrase, transliterationL1: 'x y z' })).toBe('x y z')
  expect(soundMarkup(phrase)).toBe('')
})

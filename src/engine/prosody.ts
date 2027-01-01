import { sentenceEndPattern } from './sentenceEnds'
import type { PhraseChunk, SentenceRules } from './types'

export interface ProsodySegment {
  text: string
  isStressed: boolean
}

/** Splits `she de*ci*ded` into plain and stressed segments; empty ones are dropped. */
export function parseProsody(markup: string): ProsodySegment[] {
  // Splitting on the marker puts the stressed parts at the odd positions.
  return markup
    .split('*')
    .map((text, i) => ({ text, isStressed: i % 2 === 1 }))
    .filter(({ text }) => text !== '')
}

export const stripProsody = (markup: string) => markup.replaceAll('*', '')

/**
 * The transliteration of a phrase with the same words marked as in the phrase itself. Without
 * marks where the two do not match word by word.
 */
export function soundMarkup({
  text,
  prosodyMarkup = text,
  transliterationL1 = '',
}: Pick<PhraseChunk, 'text' | 'prosodyMarkup' | 'transliterationL1'>): string {
  const words = prosodyMarkup.split(' ')
  const sounds = transliterationL1.split(' ')
  if (words.length !== sounds.length) return transliterationL1
  return sounds.map((sound, i) => (words[i]!.includes('*') ? `*${sound}*` : sound)).join(' ')
}

export interface Sentence {
  phrases: PhraseChunk[]
  /** Position in the passage audio, with a little room for the last sound to fade. */
  startMs: number
  endMs: number
}

const FADE_MS = 200

/**
 * Groups phrases into sentences by the punctuation that closes them, or by their own marks where
 * the language has no such punctuation. Pass the rules of the pack (`pack.sentenceRules`).
 */
export function splitSentences(
  phrases: readonly PhraseChunk[],
  rules: SentenceRules = {},
): Sentence[] {
  const pattern = sentenceEndPattern(rules)
  const isEnd = ({ text, endsSentence = false }: PhraseChunk) =>
    rules.boundaries === 'marked' ? endsSentence : pattern.test(text)
  const sentences: Sentence[] = []
  let current: PhraseChunk[] = []
  phrases.forEach((phrase, i) => {
    current.push(phrase)
    const next = phrases[i + 1]
    if (next && !isEnd(phrase)) return
    sentences.push({
      phrases: current,
      startMs: current[0]!.startMs,
      endMs: Math.min(phrase.endMs + FADE_MS, next?.startMs ?? Infinity),
    })
    current = []
  })
  return sentences
}

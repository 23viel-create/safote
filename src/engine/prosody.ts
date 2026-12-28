import type { PhraseChunk } from './types'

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

export interface Sentence {
  phrases: PhraseChunk[]
  /** Position in the passage audio, with a little room for the last sound to fade. */
  startMs: number
  endMs: number
}

const SENTENCE_END = /[.!?…。！？؟]["'”’)\]]*$/u
const FADE_MS = 200

/** Groups phrases into sentences by the punctuation that closes them. */
export function splitSentences(phrases: readonly PhraseChunk[]): Sentence[] {
  const sentences: Sentence[] = []
  let current: PhraseChunk[] = []
  phrases.forEach((phrase, i) => {
    current.push(phrase)
    const next = phrases[i + 1]
    if (next && !SENTENCE_END.test(phrase.text)) return
    sentences.push({
      phrases: current,
      startMs: current[0]!.startMs,
      endMs: Math.min(phrase.endMs + FADE_MS, next?.startMs ?? Infinity),
    })
    current = []
  })
  return sentences
}

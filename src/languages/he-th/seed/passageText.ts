import type { SpokenForm, TextToken } from '../../../engine/types'
import { tokensOf } from '../segmenter'
import { passageSources } from './passageSources'
import { heardIn, print, voiced } from './thaiText'

export interface PassagePhrase {
  /** With the space that the page has after it. */
  text: string
  /** For the voices. */
  voiced: string
  glossL1: string
  tokens: readonly TextToken[]
  heard?: SpokenForm
  endsSentence: boolean
}

/** One line is one clause, with a space after it, and an empty line closes the sentence. */
const phrasesById = new Map(
  passageSources.map(({ id, text: passage }) => {
    const sentences = passage.trim().split(/\n\s*\n/)
    const phrases = sentences.flatMap((sentence, at) => {
      const lines = sentence.split('\n')
      return lines.map((line, i): PassagePhrase => {
        const [words, glossL1] = line.split(' | ') as [string, string]
        const endsSentence = i === lines.length - 1
        const isLast = endsSentence && at === sentences.length - 1
        const source = isLast ? words : `${words} /`
        const text = print(source)
        return { text, voiced: voiced(source), glossL1, tokens: tokensOf(text), heard: heardIn(words), endsSentence }
      })
    })
    return [id, phrases] as const
  }),
)

export const phrasesOf = (id: string): readonly PassagePhrase[] => phrasesById.get(id)!

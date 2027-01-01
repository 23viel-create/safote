import type { SpokenForm } from '../../../engine/types'
import { passageSources } from './passageSources'
import { heardIn, written } from './spokenText'

export interface PassagePhrase {
  text: string
  /** As typed, with its `+`, for the voice. */
  source: string
  glossL1: string
  heard: SpokenForm
}

const phrasesById = new Map(
  passageSources.map(({ id, text }) => [
    id,
    text
      .trim()
      .split('\n')
      .map((line): PassagePhrase => {
        const [phrase, glossL1] = line.split(' | ') as [string, string]
        return { text: written(phrase), source: phrase, glossL1, heard: heardIn(phrase) }
      }),
  ]),
)

export const phrasesOf = (id: string): readonly PassagePhrase[] => phrasesById.get(id)!

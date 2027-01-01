import type { SpokenForm } from '../../../engine/types'
import { passageSources } from './passageSources'
import { heardIn, voiced, written } from './spokenText'

export interface PassagePhrase {
  text: string
  glossL1: string
  heard: SpokenForm
  /** For the voice. */
  spoken: string
}

const phrasesById = new Map(
  passageSources.map(({ id, text }) => [
    id,
    text
      .trim()
      .split('\n')
      .map((line): PassagePhrase => {
        const [phrase, glossL1] = line.split(' | ') as [string, string]
        return { text: written(phrase), glossL1, heard: heardIn(phrase), spoken: voiced(phrase) }
      }),
  ]),
)

export const phrasesOf = (id: string): readonly PassagePhrase[] => phrasesById.get(id)!

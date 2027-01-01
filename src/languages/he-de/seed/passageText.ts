import type { SpokenForm } from '../../../engine/types'
import { passageSources } from './passageSources'
import { heardIn, said, written } from './spokenText'

export interface PassagePhrase {
  text: string
  glossL1: string
  heard?: SpokenForm
  /** What the voice reads. */
  spoken: string
}

const phrasesById = new Map(
  passageSources.map(({ id, text, dialect }) => [
    id,
    text
      .trim()
      .split('\n')
      .map((line): PassagePhrase => {
        const [source, glossL1] = line.split(' | ') as [string, string]
        const heard = heardIn(source, dialect)
        return { text: written(source), glossL1, spoken: said(source), ...(heard && { heard }) }
      }),
  ]),
)

export const phrasesOf = (id: string): readonly PassagePhrase[] => phrasesById.get(id)!

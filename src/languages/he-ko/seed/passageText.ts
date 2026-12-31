import type { SpokenForm } from '../../../engine/types'
import { heardOf, print } from '../sounds'
import { passageSources } from './passageSources'

export interface PassagePhrase {
  text: string
  /** The same with the marks of `sounds.ts`. */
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
        const [source, glossL1] = line.split(' | ') as [string, string]
        return { text: print(source), source, glossL1, heard: heardOf(source) }
      }),
  ]),
)

export const phrasesOf = (id: string): readonly PassagePhrase[] => phrasesById.get(id)!

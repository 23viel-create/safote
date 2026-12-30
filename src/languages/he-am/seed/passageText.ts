import type { SpokenForm } from '../../../engine/types'
import { passageSources } from './passageSources'
import { geminatesIn, heardAs, printed } from './wordForms'

export interface PassagePhrase {
  text: string
  glossL1: string
  geminateIndices: number[]
  heard: SpokenForm
}

const phrasesById = new Map(
  passageSources.map(({ id, text }) => [
    id,
    text
      .trim()
      .split('\n')
      .map((line) => {
        const [source, glossL1] = line.split(' | ') as [string, string]
        return { source, glossL1 }
      }),
  ]),
)

/** The phrases as they were written, with the `#` of a second reading. */
export const phraseSourcesOf = (id: string) => phrasesById.get(id)!

export const phrasesOf = (id: string): readonly PassagePhrase[] =>
  phraseSourcesOf(id).map(({ source, glossL1 }) => ({
    text: printed(source),
    glossL1,
    geminateIndices: geminatesIn(source),
    heard: heardAs(source),
  }))

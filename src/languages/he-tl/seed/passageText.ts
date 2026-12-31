import type { SpokenForm } from '../../../engine/types'
import { soundOf } from '../sounds'
import { plain } from '../tuldik'
import { passageSources } from './passageSources'
import { mark } from './wordForms'

export interface PassagePhrase {
  text: string
  glossL1: string
  heard: SpokenForm
}

/** The listening layer of a text: its marks, and how it sounds. */
export const heardAs = (text: string): SpokenForm => {
  const spoken = mark(text)
  return { spoken, soundL1: soundOf(spoken) }
}

/** The lines of a story as they were written, with the few marks that the table cannot know. */
export const linesOf = (id: string): readonly (readonly [string, string])[] =>
  passageSources
    .find((source) => source.id === id)!
    .text.trim()
    .split('\n')
    .map((line) => line.split(' | ') as [string, string])

const phrasesById = new Map(
  passageSources.map(({ id }) => [
    id,
    linesOf(id).map(([text, glossL1]): PassagePhrase => ({ text: plain(text), glossL1, heard: heardAs(text) })),
  ]),
)

export const phrasesOf = (id: string): readonly PassagePhrase[] => phrasesById.get(id)!

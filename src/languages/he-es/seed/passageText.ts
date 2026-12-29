import type { SpokenForm } from '../../../engine/types'
import { type Dialect, LINK, soundOf } from '../sounds'
import { passageSources } from './passageSources'

export interface PassagePhrase {
  text: string
  glossL1: string
  heard?: SpokenForm
}

/** A text whose words are joined with `‿` where one breath joins them, and how that sounds. */
export const heardAs = (spoken: string, dialect?: Dialect): SpokenForm => ({
  spoken,
  soundL1: soundOf(spoken, dialect),
})

export const withoutLinks = (text: string) => text.replaceAll(LINK, ' ')

const phrasesById = new Map(
  passageSources.map(({ id, text, dialect }) => [
    id,
    text
      .trim()
      .split('\n')
      .map((line): PassagePhrase => {
        const [linked, glossL1] = line.split(' | ') as [string, string]
        return {
          text: withoutLinks(linked),
          glossL1,
          ...(linked.includes(LINK) && { heard: heardAs(linked, dialect) }),
        }
      }),
  ]),
)

export const phrasesOf = (id: string): readonly PassagePhrase[] => phrasesById.get(id)!

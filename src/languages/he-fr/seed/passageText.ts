import type { SpokenForm } from '../../../engine/types'
import { passageSources } from './passageSources'
import { markedText } from './silent'

export interface PassagePhrase {
  text: string
  silentIndices: number[]
  glossL1: string
  heard?: SpokenForm
}

const phrasesById = new Map(
  passageSources.map(({ id, text }) => [
    id,
    text
      .trim()
      .split('\n')
      .map((line): PassagePhrase => {
        const [marked, glossL1, spoken, soundL1] = line.split(' | ')
        return {
          ...markedText(marked!),
          glossL1: glossL1!,
          ...(spoken && soundL1 && { heard: { spoken, soundL1 } }),
        }
      }),
  ]),
)

export const phrasesOf = (id: string): readonly PassagePhrase[] => phrasesById.get(id)!

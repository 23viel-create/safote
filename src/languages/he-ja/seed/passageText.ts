import type { SpokenForm, TextToken } from '../../../engine/types'
import { tokensOf } from '../segmenter'
import { heardIn, print } from './japaneseText'
import { passageSources } from './passageSources'

export interface PassagePhrase {
  text: string
  glossL1: string
  tokens: readonly TextToken[]
  heard?: SpokenForm
}

const phrasesById = new Map(
  passageSources.map(({ id, text: source }) => [
    id,
    source
      .trim()
      .split('\n')
      .map((line): PassagePhrase => {
        const [spaced, glossL1] = line.split(' | ') as [string, string]
        const text = print(spaced)
        return { text, glossL1, tokens: tokensOf(text), heard: heardIn(text) }
      }),
  ]),
)

export const phrasesOf = (id: string): readonly PassagePhrase[] => phrasesById.get(id)!

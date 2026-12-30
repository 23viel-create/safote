import type { SpokenForm, TextToken } from '../../../engine/types'
import { composeLetters } from '../letters'
import { heardAs } from './wordForms'
import { passageSources } from './passageSources'
import { dialectOf } from './seedHvpt'
import { tokensOf } from './tokens'

export interface PassagePhrase {
  text: string
  glossL1: string
  tokens: TextToken[]
  heard: SpokenForm
}

export interface PhraseSource {
  text: string
  glossL1: string
  speakerId: string
}

const phrasesById = new Map(
  passageSources.map(({ id, text, speakerId }) => [
    id,
    text
      .trim()
      .split('\n')
      .map((line): PhraseSource => {
        const [source, glossL1] = line.split(' | ') as [string, string]
        const [, speaker, said] = /^(yi-\S+) > (.*)$/.exec(source) ?? []
        return { text: composeLetters(said ?? source), glossL1, speakerId: speaker ?? speakerId }
      }),
  ]),
)

export const phraseSourcesOf = (id: string): readonly PhraseSource[] => phrasesById.get(id)!

export const phrasesOf = (id: string): readonly PassagePhrase[] =>
  phraseSourcesOf(id).map(({ text, glossL1, speakerId }) => ({
    text,
    glossL1,
    tokens: tokensOf(text),
    heard: heardAs(text, dialectOf(speakerId)),
  }))

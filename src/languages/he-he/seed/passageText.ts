import type { EnforcementTier, SpokenForm } from '../../../engine/types'
import { hasPoints, plain, pointed } from '../niqqud'
import { passageSources } from './passageSources'

export interface PassagePhrase {
  /** Ordinary print, without points. */
  text: string
  glossL1: string
  enforcementTier?: EnforcementTier
  heard?: SpokenForm
}

const TIERS: Readonly<Record<string, EnforcementTier>> = {
  r: 'red_flag',
  y: 'register_upgrade',
  g: 'myth_ok',
}

/** The listening layer of a text: the same words with their points, when there are any. */
export const heardAs = (source: string): SpokenForm | undefined => {
  const spoken = pointed(source)
  return hasPoints(spoken) ? { spoken, soundL1: spoken } : undefined
}

const linesById = new Map(
  passageSources.map(({ id, text }) => [
    id,
    text
      .trim()
      .split('\n')
      .map((line) => {
        const [source, tier = '', noteL1 = ''] = line.split(' | ')
        return { source: source!, tier, noteL1 }
      }),
  ]),
)

export const phrasesOf = (id: string): readonly PassagePhrase[] =>
  linesById.get(id)!.map(({ source, tier, noteL1 }) => {
    // Only a phrase with something to say about it can be opened.
    const heard = noteL1 ? heardAs(source) : undefined
    return {
      text: plain(source),
      glossL1: noteL1,
      ...(TIERS[tier] && { enforcementTier: TIERS[tier] }),
      ...(heard && { heard }),
    }
  })

/** What the voice reads. */
export const spokenPhrasesOf = (id: string): readonly string[] =>
  linesById.get(id)!.map(({ source }) => pointed(source))

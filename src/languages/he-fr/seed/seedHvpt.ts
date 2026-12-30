import { numberPairs } from './numberSources'
import type { HvptPack } from '../../types'
import { audioUrl, textSlug } from './audioPaths'

/**
 * Two people, each in a second pitch and pace as well. Only two different voices exist for
 * France, and the ear must not learn the sound of one speaker instead of the contrast.
 */
export const seedHvpt: HvptPack = {
  pairs: [
    { id: 'u-ou-t', words: ['tu', 'tout'] },
    { id: 'u-ou-r', words: ['rue', 'roue'] },
    { id: 'u-ou-v', words: ['vu', 'vous'] },
    { id: 'o-on', words: ['beau', 'bon'] },
    { id: 'in-en', words: ['vin', 'vent'] },
    { id: 'an-on', words: ['sans', 'son'] },
    { id: 'on-onne', words: ['bon', 'bonne'] },
    { id: 'un-une', words: ['un', 'une'] },
    { id: 'eu-ou', words: ['deux', 'doux'] },
    { id: 'e-closed-open', words: ['allé', 'allait'] },
    { id: 'liaison-ont', words: ['ils ont', 'ils sont'] },
    { id: 'liaison-heros', words: ['les héros', 'les zéros'] },
    ...numberPairs,
  ],
  speakerIds: ['fr-f1', 'fr-m1', 'fr-f1-low', 'fr-m1-high'],
  audioUrl: (word, speakerId) => audioUrl(hvptPath(word, speakerId)),
}

export function hvptPath(word: string, speakerId: string) {
  return `hvpt/${textSlug(word)}_${speakerId}`
}

import { numberPairs } from './numberSources'
import type { HvptPack } from '../../types'
import { audioUrl, textSlug } from './audioPaths'

/**
 * Two people, each in a second pitch and pace as well. There are only two Russian voices, and
 * the ear must not learn the sound of one speaker instead of the contrast.
 */
export const seedHvpt: HvptPack = {
  pairs: [
    { id: 'final-t', words: ['мат', 'мать'] },
    { id: 'final-t-verb', words: ['брат', 'брать'] },
    { id: 'final-s', words: ['вес', 'весь'] },
    { id: 'final-l', words: ['у́гол', 'у́голь'] },
    { id: 'final-l-verb', words: ['стал', 'сталь'] },
    { id: 'y-i-b', words: ['был', 'бил'] },
    { id: 'y-i-m', words: ['мыл', 'мил'] },
    { id: 'stress-castle', words: ['за́мок', 'замо́к'] },
    { id: 'stress-rivers', words: ['ре́ки', 'реки́'] },
    ...numberPairs,
  ],
  speakerIds: ['ru-f1', 'ru-m1', 'ru-f1-low', 'ru-m1-high'],
  audioUrl: (word, speakerId) => audioUrl(hvptPath(word, speakerId)),
}

export function hvptPath(word: string, speakerId: string) {
  return `hvpt/${textSlug(word)}_${speakerId}`
}

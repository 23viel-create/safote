import type { HvptPack, HvptRegion } from '../../types'
import type { Dialect } from '../sounds'
import { audioUrl, textSlug } from './audioPaths'

const LATIN_AMERICA = ['es-co-m', 'es-co-f', 'es-mx-m', 'es-mx-f']
const MEXICO = ['es-mx-m', 'es-mx-f']
const ARGENTINA: HvptRegion = { labelL1: 'ארגנטינה', speakerIds: ['es-ar-m', 'es-ar-f'] }
const SPAIN: HvptRegion = { labelL1: 'ספרד', speakerIds: ['es-es-m', 'es-es-f'] }

/** Which variety each voice speaks. */
export const dialectOf = (speakerId: string): Dialect =>
  speakerId.startsWith('es-ar') ? 'rioplatense' : speakerId.startsWith('es-es') ? 'castilian' : 'neutral_latam'

/**
 * Two people from Colombia and two from Mexico say the word pairs. The last four ask where the
 * speaker is from, by one clear sign each. `b` and `v` are no pair here: they sound the same, so
 * there would be nothing to hear. The card about sounds lets the learner find that out.
 */
export const seedHvpt: HvptPack = {
  pairs: [
    { id: 'r-pero', words: ['pero', 'perro'] },
    { id: 'r-caro', words: ['caro', 'carro'] },
    { id: 'r-coro', words: ['coro', 'corro'] },
    { id: 'stress-hablo', words: ['hablo', 'habló'] },
    { id: 'stress-compro', words: ['compro', 'compró'] },
    { id: 'stress-papa', words: ['papa', 'papá'] },
    { id: 'p-b', words: ['peso', 'beso'] },
    { id: 'n-ny', words: ['cana', 'caña'] },
    { id: 'number-60-70', words: ['sesenta', 'setenta'] },
    { id: 'number-14-40', words: ['catorce', 'cuarenta'] },
    { id: 'number-15-500', words: ['quince', 'quinientos'] },
    { id: 'number-2-12', words: ['dos', 'doce'] },
    // One of the voices from Colombia says `ll` with much friction, so Mexico stands for the rest.
    { id: 'region-ll', words: ['pollo', 'pollo'], regions: [{ labelL1: 'מקסיקו', speakerIds: MEXICO }, ARGENTINA] },
    // Alone, `estos` is said carefully even in Argentina. The breathed `s` comes in a phrase.
    { id: 'region-s', words: ['estos perros', 'estos perros'], regions: [{ labelL1: 'מקסיקו', speakerIds: MEXICO }, ARGENTINA] },
    { id: 'region-c', words: ['cinco cervezas', 'cinco cervezas'], regions: [{ labelL1: 'אמריקה הלטינית', speakerIds: LATIN_AMERICA }, SPAIN] },
    { id: 'region-vos', words: ['tienes', 'tenés'], regions: [{ labelL1: 'רוב אמריקה', speakerIds: LATIN_AMERICA }, ARGENTINA] },
  ],
  speakerIds: LATIN_AMERICA,
  audioUrl: (word, speakerId) => audioUrl(hvptPath(word, speakerId)),
}

/** Every word with every voice that can say it. */
export const hvptClips = seedHvpt.pairs.flatMap(({ words, regions }) =>
  words.flatMap((word, i) =>
    (regions?.[i]?.speakerIds ?? seedHvpt.speakerIds).map((speakerId) => ({ word, speakerId })),
  ),
)

export function hvptPath(word: string, speakerId: string) {
  return `hvpt/${textSlug(word)}_${speakerId}`
}

import type { HvptPack } from '../../types'
import { audioUrl, textSlug } from './audioPaths'

const HOMOGRAPH_L1 = 'אותו כתיב בדפוס. הסימן כאן רק כדי ללמד.'

/**
 * Eighteen pairs of words. The stress pairs carry their marks, because without them there would be
 * nothing to choose from. Each is heard from both people, and from both at another height and pace.
 */
export const seedHvpt: HvptPack = {
  pairs: [
    { id: 'll-pala', words: ['pala', 'palla'], meaningsL1: ['את חפירה', 'כדור'], noteL1: 'הקשיבו כמה זמן העיצור נמשך. התנועה שלפניו עוזרת רק מעט.' },
    { id: 'tt-fato', words: ['fato', 'fatto'], meaningsL1: ['גורל', 'עשוי, עובדה'] },
    { id: 'rr-caro', words: ['caro', 'carro'], meaningsL1: ['יקר', 'עגלה'] },
    { id: 'nn-nono', words: ['nono', 'nonno'], meaningsL1: ['תשיעי', 'סבא'] },
    { id: 'nn-cane', words: ['cane', 'canne'], meaningsL1: ['כלב', 'קנים'] },
    { id: 'tt-note', words: ['note', 'notte'], meaningsL1: ['תווים', 'לילה'] },
    { id: 'ss-casa', words: ['casa', 'cassa'], meaningsL1: ['בית', 'קופה'], noteL1: 'גם הצליל משתנה: {casa} עם ז׳, {cassa} עם ס׳ ארוכה.' },
    { id: 'tt-sete', words: ['sete', 'sette'], meaningsL1: ['צמא', '7'] },
    { id: 'll-polo', words: ['polo', 'pollo'], meaningsL1: ['קוטב', 'עוף'] },
    { id: 'nn-sono', words: ['sono', 'sonno'], meaningsL1: ['אני, הם (פועל)', 'שינה'] },
    { id: 'stress-ancora', words: ['àncora', 'ancóra'], meaningsL1: ['עוגן', 'עוד'], noteL1: HOMOGRAPH_L1 },
    { id: 'stress-subito', words: ['sùbito', 'subìto'], meaningsL1: ['מיד', 'שסבלו'], noteL1: HOMOGRAPH_L1 },
    { id: 'stress-leggere', words: ['lèggere', 'leggère'], meaningsL1: ['לקרוא', 'קלות'], noteL1: HOMOGRAPH_L1 },
    { id: 'stress-capitano', words: ['càpitano', 'capitàno'], meaningsL1: ['קורים', 'קפטן'], noteL1: HOMOGRAPH_L1 },
    { id: 'sc-pesce', words: ['pesce', 'pesca'], meaningsL1: ['דג', 'אפרסק'] },
    { id: 'number-13-30', words: ['tredici', 'trenta'], meaningsL1: ['13', '30'] },
    { id: 'number-14-40', words: ['quattordici', 'quaranta'], meaningsL1: ['14', '40'] },
    { id: 'number-60-70', words: ['sessanta', 'settanta'], meaningsL1: ['60', '70'] },
  ],
  speakerIds: ['it-f1', 'it-m1', 'it-f2', 'it-m2'],
  audioUrl: (word, speakerId) => audioUrl(hvptPath(word, speakerId)),
}

/** Every word with every voice. */
export const hvptClips = seedHvpt.pairs.flatMap(({ words }) =>
  words.flatMap((word) => seedHvpt.speakerIds.map((speakerId) => ({ word, speakerId }))),
)

export function hvptPath(word: string, speakerId: string) {
  return `hvpt/${textSlug(word)}_${speakerId}`
}

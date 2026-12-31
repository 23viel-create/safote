import type { HvptPack, HvptRegion } from '../../types'
import type { Dialect } from '../sounds'
import { audioUrl, textSlug } from './audioPaths'

const ALL_BRAZIL = ['pt-br-f', 'pt-br-m', 'pt-br-f-low', 'pt-br-m-high']
/** For the question where someone is from, only the two people as they speak. */
const BRAZIL: HvptRegion = { labelL1: 'ברזיל', speakerIds: ['pt-br-f', 'pt-br-m'] }
const PORTUGAL: HvptRegion = { labelL1: 'פורטוגל', speakerIds: ['pt-pt-f', 'pt-pt-m'] }
const REGIONS = [BRAZIL, PORTUGAL] as const

/** Which variety each voice speaks. */
export const dialectOf = (speakerId: string): Dialect => (speakerId.startsWith('pt-pt') ? 'pt_pt' : 'pt_br')

/** Sixteen pairs of words in Brazil, and four phrases that tell the two countries apart. */
export const seedHvpt: HvptPack = {
  pairs: [
    { id: 'nasal-pao', words: ['pau', 'pão'], meaningsL1: ['מקל', 'לחם'] },
    { id: 'nasal-la', words: ['lá', 'lã'], meaningsL1: ['שם', 'צמר'] },
    { id: 'nasal-canto', words: ['cato', 'canto'], meaningsL1: ['אני אוסף', 'אני שר'] },
    { id: 'nasal-falam', words: ['fala', 'falam'], meaningsL1: ['הוא מדבר', 'הם מדברים'] },
    { id: 'nasal-som', words: ['só', 'som'], meaningsL1: ['רק', 'צליל'] },
    { id: 'open-avo', words: ['avó', 'avô'], meaningsL1: ['סבתא', 'סבא'], noteL1: 'סבתא: הלסת יורדת. סבא: השפתיים מתעגלות.' },
    { id: 'open-pode', words: ['pode', 'pôde'], meaningsL1: ['יכול', 'היה יכול'] },
    {
      id: 'open-sede',
      words: ['sede-aberta', 'sede-fechada'],
      spelled: [{ text: 'sede', geminateIndices: [] }, { text: 'sede', geminateIndices: [] }],
      meaningsL1: ['משרד ראשי', 'צמא'],
      noteL1: 'אותו כתיב בדיוק. {e} פתוחה היא המשרד הראשי, {e} סגורה היא הצמא.',
    },
    { id: 'open-novo', words: ['novo', 'nova'], meaningsL1: ['חדש', 'חדשה'], noteL1: 'לא רק הסוף משתנה: {o} סגורה בזכר, פתוחה בנקבה.' },
    { id: 'r-caro', words: ['caro', 'carro'], meaningsL1: ['יקר', 'מכונית'] },
    { id: 'push-pull', words: ['puxar', 'empurrar'], meaningsL1: ['למשוך', 'לדחוף'], noteL1: '{puxar} נשמע כמו {push}, והוא ההפך.' },
    { id: 'x-exame', words: ['exame', 'próximo'], meaningsL1: ['בדיקה', 'הבא'], noteL1: 'אותה {x}: פעם ז׳, פעם ס׳.' },
    { id: 'number-6-7', words: ['seis', 'sete'], meaningsL1: ['6', '7'] },
    { id: 'number-60-70', words: ['sessenta', 'setenta'], meaningsL1: ['60', '70'] },
    { id: 'number-14-40', words: ['quatorze', 'quarenta'], meaningsL1: ['14', '40'] },
    { id: 'number-2-12', words: ['dois', 'doze'], meaningsL1: ['2', '12'] },
    { id: 'region-vowels', words: ['pequeno telefone', 'pequeno telefone'], regions: REGIONS, noteL1: 'בפורטוגל {e} חלשה כמעט נעלמת, ולפעמים לגמרי.' },
    { id: 'region-ti-di', words: ['bom dia, gente', 'bom dia, gente'], regions: REGIONS, noteL1: 'בברזיל דְז׳ ו-צ׳. בפורטוגל ד׳ ו-ט׳.' },
    { id: 'region-s', words: ['dois papéis', 'dois papéis'], regions: REGIONS, noteL1: 'בפורטוגל {s} בסוף היא שׁ׳.' },
    { id: 'region-gerund', words: ['estou falando', 'estou a falar'], regions: REGIONS, noteL1: 'שתי הצורות אומרות ״אני מדבר עכשיו״.' },
  ],
  speakerIds: ALL_BRAZIL,
  audioUrl: (word, speakerId) => audioUrl(hvptPath(word, speakerId)),
}

/** Every word with every voice that says it. */
export const hvptClips = seedHvpt.pairs.flatMap(({ words, regions }) =>
  words.flatMap((word, i) =>
    (regions?.[i]?.speakerIds ?? seedHvpt.speakerIds).map((speakerId) => ({ word, speakerId })),
  ),
)

export function hvptPath(word: string, speakerId: string) {
  return `hvpt/${textSlug(word)}_${speakerId}`
}

import type { HvptPack } from '../../types'
import { audioUrl, textSlug } from './audioPaths'

/** Each word is heard from both people, and from both at another height and pace. */
export const seedHvpt: HvptPack = {
  pairs: [
    { id: 'th-t', words: ['θέλω', 'τέλος'], meaningsL1: ['אני רוצה', 'סוף'], noteL1: '{θ} היא הלשון בין השיניים, בלי קול. {τ} יבשה ורגועה.' },
    { id: 'th-ts', words: ['θάλασσα', 'τσάντα'], meaningsL1: ['ים', 'תיק'] },
    { id: 'd-nt-deka', words: ['δέκα', 'ντέρμπι'], meaningsL1: ['10', 'דרבי'], noteL1: '{δ} נמשכת, הלשון בין השיניים. {ντ} היא ד׳ רגילה, קצרה.' },
    { id: 'd-nt-dino', words: ['δίνω', 'ντύνω'], meaningsL1: ['אני נותן', 'אני מלביש'], noteL1: 'רק הצליל הראשון שונה.' },
    { id: 'v-b', words: ['βάζω', 'μπάζω'], meaningsL1: ['אני שם', 'אני מכניס'], noteL1: '{β} היא ו׳. בּ׳ כותבים {μπ}.' },
    { id: 'g-r', words: ['γάτα', 'ράτσα'], meaningsL1: ['חתול', 'גזע'], noteL1: '{γ} היא ה-ר׳ שלכם, מהגרון. {ρ} היא נקישה של קצה הלשון.' },
    { id: 'y-r', words: ['γέρος', 'ρέμα'], meaningsL1: ['זקן', 'נחל'], noteL1: 'לפני {ε} ה-{γ} היא י׳.' },
    { id: 'hy-h', words: ['χέρι', 'χαρά'], meaningsL1: ['יד', 'שמחה'], noteL1: 'לפני {ε} ה-{χ} רכה, עם חיוך. לפני {α} היא ח׳.' },
    { id: 'stress-pote', words: ['πότε', 'ποτέ'], meaningsL1: ['מתי', 'אף פעם'], noteL1: 'אותן אותיות. רק הסימן זז.' },
    { id: 'stress-nomos', words: ['νόμος', 'νομός'], meaningsL1: ['חוק', 'מחוז'] },
    { id: 'stress-geros', words: ['γέρος', 'γερός'], meaningsL1: ['זקן', 'חזק, בריא'] },
    { id: 'stress-pino', words: ['πίνω', 'πεινώ'], meaningsL1: ['אני שותה', 'אני רעב'], noteL1: '{ει} ו-{ί} נשמעות אותו דבר. ההבדל הוא רק בהטעמה.' },
    { id: 'av-af', words: ['αύριο', 'αυτός'], meaningsL1: ['מחר', 'הוא, זה'], noteL1: 'לפני {ρ} שומעים ו׳, לפני {τ} שומעים פ׳.' },
    { id: 'ev-ef', words: ['ευρώ', 'ευχαριστώ'], meaningsL1: ['אירו', 'תודה'] },
    { id: 'aspect-grafo', words: ['γράφω', 'γράψω'], meaningsL1: ['כותב, שוב ושוב', 'אכתוב, פעם אחת'], noteL1: '{φ}: הסרט רץ. {ψ}: תמונה אחת.' },
    { id: 'aspect-anigo', words: ['ανοίγω', 'ανοίξω'], meaningsL1: ['פותח, שוב ושוב', 'אפתח, פעם אחת'] },
    { id: 'number-13-30', words: ['δεκατρία', 'τριάντα'], meaningsL1: ['13', '30'] },
    { id: 'number-14-40', words: ['δεκατέσσερα', 'σαράντα'], meaningsL1: ['14', '40'] },
  ],
  speakerIds: ['el-f1', 'el-m1', 'el-f2', 'el-m2'],
  audioUrl: (word, speakerId) => audioUrl(hvptPath(word, speakerId)),
}

/** Every word with every voice, once: `γέρος` is in two pairs. */
export const hvptClips = [...new Set(seedHvpt.pairs.flatMap(({ words }) => words))].flatMap((word) =>
  seedHvpt.speakerIds.map((speakerId) => ({ word, speakerId })),
)

export function hvptPath(word: string, speakerId: string) {
  return `hvpt/${textSlug(word)}_${speakerId}`
}

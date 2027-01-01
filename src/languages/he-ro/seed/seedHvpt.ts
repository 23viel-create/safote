import type { HvptPack } from '../../types'
import { audioUrl, textSlug } from './audioPaths'

const WHISPER_L1 = 'בלי משפט ובלי רמז: רק הלחישה שבסוף אומרת אם זה אחד או כמה.'

/**
 * Twenty-two pairs of words. The plurals climb from the lips to the front of the mouth, as the ear
 * learns them. Each is heard from both people, and from both at another height and pace.
 */
export const seedHvpt: HvptPack = {
  pairs: [
    { id: 'a-casa', words: ['casă', 'casa'], meaningsL1: ['בית', 'הבית'], noteL1: '{ă} רפה וסגורה יותר, {a} פתוחה. זה כל ההבדל בין ״בית״ ל״הבית״.' },
    { id: 'a-fata', words: ['fată', 'fata'], meaningsL1: ['ילדה', 'הילדה'] },
    { id: 't-fata', words: ['fata', 'fața'], meaningsL1: ['הילדה', 'הפנים'] },
    { id: 'a-par', words: ['păr', 'par'], meaningsL1: ['שיער', 'מוט'] },
    { id: 'i-rau', words: ['rău', 'râu'], meaningsL1: ['רע', 'נהר'] },
    { id: 'i-in', words: ['în', 'in'], meaningsL1: ['ב', 'פשתן'], noteL1: 'ב-{î} הלשון נמשכת לאחור, והשפתיים נשארות רפויות.' },
    { id: 'c-cer', words: ['cer', 'chem'], meaningsL1: ['שמיים', 'אני קורא ל'] },
    { id: 'g-ger', words: ['ger', 'ghete'], meaningsL1: ['כפור', 'מגפיים'] },
    { id: 'stress-copii', words: ['cópii', 'copíi'], meaningsL1: ['עותקים', 'ילדים'], noteL1: 'בדפוס שתיהן {copii}. הסימן כאן רק כדי ללמד.' },
    { id: 'i-lup', words: ['lup', 'lupi'], meaningsL1: ['זאב', 'זאבים'], noteL1: WHISPER_L1 },
    { id: 'i-lupii', words: ['lupi', 'lupii'], meaningsL1: ['זאבים', 'הזאבים'], noteL1: '{lupi} הברה אחת ולחישה. {lupii} שתי הברות.' },
    { id: 'i-plop', words: ['plop', 'plopi'], meaningsL1: ['צפצפה', 'צפצפות'], noteL1: WHISPER_L1 },
    { id: 'i-pomii', words: ['pomi', 'pomii'], meaningsL1: ['עצי פרי', 'עצי הפרי'] },
    { id: 'i-domnii', words: ['domni', 'domnii'], meaningsL1: ['אדונים', 'האדונים'] },
    { id: 'i-sar', words: ['sar', 'sari'], meaningsL1: ['אני קופץ', 'אתה קופץ'], noteL1: 'אותה לחישה, והפעם היא אומרת ״אתה״.' },
    { id: 'i-fac', words: ['fac', 'faci'], meaningsL1: ['אני עושה', 'אתה עושה'], noteL1: 'כאן קל: ה-{c} הופכת לצ׳.' },
    { id: 'i-merg', words: ['merg', 'mergi'], meaningsL1: ['אני הולך', 'אתה הולך'] },
    { id: 'i-arcasii', words: ['arcași', 'arcașii'], meaningsL1: ['קשתים', 'הקשתים'], noteL1: 'אחרי {ș} הלחישה כמעט לא נשמעת, ולכן {arcaș} ו-{arcași} נשמעות כמעט אותו דבר. את {arcașii} שומעים היטב.' },
    { id: 'number-4-14', words: ['patru', 'paisprezece'], meaningsL1: ['4', '14'] },
    { id: 'number-14-40', words: ['paisprezece', 'patruzeci'], meaningsL1: ['14', '40'] },
    { id: 'number-6-16', words: ['șase', 'șaisprezece'], meaningsL1: ['6', '16'] },
    { id: 'number-16-60', words: ['șaisprezece', 'șaizeci'], meaningsL1: ['16', '60'] },
  ],
  speakerIds: ['ro-f1', 'ro-m1', 'ro-f2', 'ro-m2'],
  audioUrl: (word, speakerId) => audioUrl(hvptPath(word, speakerId)),
}

/** Every word with every voice, once: `fata` belongs to two pairs. */
export const hvptClips = [...new Set(seedHvpt.pairs.flatMap(({ words }) => words))].flatMap((word) =>
  seedHvpt.speakerIds.map((speakerId) => ({ word, speakerId })),
)

export function hvptPath(word: string, speakerId: string) {
  return `hvpt/${textSlug(word)}_${speakerId}`
}

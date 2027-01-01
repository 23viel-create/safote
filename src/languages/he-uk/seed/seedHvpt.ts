import type { HvptPack, HvptPair } from '../../types'
import { audioUrl, textSlug } from './audioPaths'

/** In their own pitch: enough where a whole part of the word differs. */
const PLAIN_VOICES = ['uk-f1', 'uk-m1']

const pair = (
  id: string,
  words: readonly [string, string],
  meaningsL1: readonly [string, string],
  noteL1: string,
  speakerIds?: readonly string[],
): HvptPair => ({ id, words, meaningsL1, noteL1, ...(speakerIds && { speakerIds }) })

const BREATH = '{г} נושפת בלי לעצור, {ґ} נסגרת רגע ונפתחת.'
const TWO_I = '{і} צרה כמו ב״מיץ״, {и} רחבה יותר, קרובה ל״אֶה״.'
const VOICED = 'בסוף המילה: האם הקול נמשך עד הסוף, או נעצר?'
const LENGTH = 'ההברה המוטעמת ארוכה יותר. חפשו את האריכות.'

/**
 * Two people, each in a second pitch and pace as well. There are only two Ukrainian voices, and
 * the ear must not learn the sound of one speaker instead of the contrast.
 */
export const seedHvpt: HvptPack = {
  pairs: [
    pair('h-g-play', ['гра́ти', 'ґра́ти'], ['לשחק', 'סורגים'], BREATH),
    pair('h-g-wick', ['гніт', 'ґніт'], ['עול, דיכוי', 'פתיל'], BREATH),
    pair('h-g-bump', ['гу́ля', 'ґу́ля'], ['יונה, בפי ילדים', 'בליטה במצח'], BREATH),
    pair('h-g-clay', ['глей', 'ґлей'], ['אדמה חרסיתית', 'שרף דביק'], BREATH),
    pair('i-y-cat', ['кіт', 'кит'], ['חתול', 'לווייתן'], TWO_I),
    pair('i-y-house', ['дім', 'дим'], ['בית', 'עשן'], TWO_I),
    pair('i-y-forest', ['ліс', 'лис'], ['יער', 'שועל'], TWO_I),
    pair('i-y-side', ['бік', 'бик'], ['צד', 'שור'], TWO_I),
    pair('voiced-mushroom', ['гриб', 'грип'], ['פטרייה', 'שפעת'], VOICED),
    pair('voiced-horn', ['ріг', 'рік'], ['קרן, פינה', 'שנה'], 'בסוף המילה: {г} נושפת ונמשכת, {к} סוגרת ועוצרת.'),
    pair('clear-o', ['пора́', 'пара́'], ['הגיע הזמן', 'אדים'], 'האם ההברה הראשונה היא ״אוֹ״ או ״אַ״? אוקראינית לא מערבבת.'),
    pair('stress-castle', ['за́мок', 'замо́к'], ['טירה', 'מנעול'], LENGTH),
    pair('stress-road', ['доро́га', 'дорога́'], ['דרך', 'יקרה'], LENGTH),
    pair('stress-pay', ['пла́чу', 'плачу́'], ['אני בוכה', 'אני משלם'], LENGTH),
    pair('stress-take', ['бра́ти', 'брати́'], ['לקחת', 'אחים'], LENGTH),
    pair('stress-flour', ['му́ка', 'мука́'], ['סבל', 'קמח'], LENGTH),
    pair('stress-organ', ['о́рган', 'орга́н'], ['איבר', 'עוגב'], LENGTH),
    pair('stress-atlas', ['а́тлас', 'атла́с'], ['אטלס', 'בד סאטן'], LENGTH),
    pair('number-12-20', ['двана́дцять', 'два́дцять'], ['12', '20'], 'ב-12 יש הברה נוספת באמצע: {на}.', PLAIN_VOICES),
    pair('number-15-50', ['пʼятна́дцять', 'пʼятдеся́т'], ['15', '50'], 'הסוף מכריע: {-на́дцять} או {-деся́т}.', PLAIN_VOICES),
    pair('number-16-60', ['шістна́дцять', 'шістдеся́т'], ['16', '60'], 'הסוף מכריע: {-на́дцять} או {-деся́т}.', PLAIN_VOICES),
  ],
  speakerIds: ['uk-f1', 'uk-m1', 'uk-f1-low', 'uk-m1-high'],
  audioUrl: (word, speakerId) => audioUrl(hvptPath(word, speakerId)),
}

export function hvptPath(word: string, speakerId: string) {
  return `hvpt/${textSlug(word)}_${speakerId}`
}

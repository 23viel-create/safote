import type { HvptPack, HvptPair, HvptRegion } from '../../types'
import { composeLetters } from '../letters'
import type { Dialect } from '../sounds'
import { audioUrl, textSlug } from './audioPaths'

/** A woman and a man, each also at another pitch and pace, all in the standard. */
export const YIVO_SPEAKERS = ['yi-f1', 'yi-m1', 'yi-f1-low', 'yi-m1-high'] as const
/** The same voices with Hasidic vowels, so that nothing but the vowels tells the two apart. */
export const HASIDIC_SPEAKERS = ['yi-hf1', 'yi-hm1', 'yi-hf1-low', 'yi-hm1-high'] as const

export const dialectOf = (speakerId: string): Dialect => (speakerId.startsWith('yi-h') ? 'hasidic' : 'yivo')

const YIVO: HvptRegion = { labelL1: 'תקנית', speakerIds: YIVO_SPEAKERS }
const HASIDIC: HvptRegion = { labelL1: 'חסידית', speakerIds: HASIDIC_SPEAKERS }

const composed = ([first, second]: [string, string]) =>
  [composeLetters(first), composeLetters(second)] as const

const pair = (id: string, words: [string, string], meaningsL1: [string, string], noteL1: string): HvptPair => ({
  id,
  words: composed(words),
  meaningsL1,
  noteL1,
})

/** One word in both varieties. The question is who speaks, not what is said. */
const region = (id: string, words: [string, string], noteL1: string): HvptPair => ({
  id,
  words: composed(words),
  regions: [YIVO, HASIDIC],
  noteL1,
})

const RHYTHM_NOTE = 'הקשיבו לקצב לפני האותיות: איזו הברה חזקה, הראשונה, האמצעית או האחרונה?'

export const seedHvpt: HvptPack = {
  pairs: [
    pair('vu-vos', ['וווּ', 'וואָס'], ['איפה', 'מה'], '{וווּ} נגמרת באוּ פתוחה, {וואָס} באוֹ וס׳.'),
    pair('zeyn-zayn', ['זיי', 'זײַ'], ['הם', 'תהיה'], '{יי} היא אֵיי, {ײַ} היא אַיי. הקו שמתחת הוא כל ההבדל.'),
    pair('pas-fas', ['פּאַס', 'פֿאַס'], ['פס, דרכון', 'חבית'], 'הנקודה עוצרת את האוויר, הקו משחרר אותו.'),
    pair('bet-bat', ['בעט', 'באַט'], ['מיטה', '(צליל בלי משמעות)'], '{ע} היא אֶ, {אַ} היא אַ. שתיהן תנועות, ואף אחת לא גרונית.'),
    pair('sheyn-shoyn', ['שיין', 'שוין'], ['יפה', 'כבר'], '{יי} מתחילה באֶ, {וי} מתחילה באוֹ.'),
    pair('kumen-kenen', ['קומען', 'קענען'], ['לבוא', 'יכול'], 'הקשיבו להברה הראשונה: אוּ או אֶ.'),
    pair('stress-emes', ['אמת', 'געזען'], ['אמת', 'ראה'], `${RHYTHM_NOTE} {אמת}: ראשונה.`),
    pair('stress-shabes', ['שבת', 'גענוג'], ['שבת', 'מספיק'], `${RHYTHM_NOTE} {שבת}: ראשונה.`),
    pair('stress-mishpokhe', ['משפּחה', 'אַרבעטער'], ['משפחה', 'פועל'], `${RHYTHM_NOTE} {משפּחה}: אמצעית.`),
    pair('stress-milkhome', ['מלחמה', 'וועטשערע'], ['מלחמה', 'ארוחת ערב'], `${RHYTHM_NOTE} {מלחמה}: אמצעית.`),
    region('region-gut', ['גוט', 'גוט'], '{ו}: אוּ בתקנית, אִי בחסידית.'),
    region('region-vos', ['וואָס', 'וואָס'], '{אָ}: אוֹ בתקנית, אוּ בחסידית.'),
    region('region-mayn', ['מײַן', 'מײַן'], '{ײַ}: אַיי בתקנית, אַ ארוכה בחסידית.'),
    region('region-sheyn', ['שיין', 'שיין'], '{יי}: אֵיי בתקנית, אַיי בחסידית.'),
    region('region-hoyz', ['הויז', 'הויז'], '{וי} של {הויז}: אוֹי בתקנית, אַאוּ בחסידית.'),
    region('region-bruder', ['דער גוטער ברודער', 'דע גוטע ברודער'], 'שני סימנים יחד: אוּ הופכת לאִי, ו-{דער} מתקצרת ל-{דע}.'),
    pair('number-14-40', ['פֿערצן', 'פֿערציק'], ['14', '40'], 'הסוף קובע: {צן} או {ציק}.'),
    pair('number-16-60', ['זעכצן', 'זעכציק'], ['16', '60'], 'הסוף קובע: {צן} או {ציק}.'),
    pair('number-2-12', ['צוויי', 'צוועלף'], ['2', '12'], 'אחרי צוו׳: אֵיי, או אֶלף.'),
  ],
  speakerIds: YIVO_SPEAKERS,
  audioUrl: (word, speakerId) => audioUrl(hvptPath(word, speakerId)),
}

/** Every word with every voice that can say it, once. */
export const hvptClips = [
  ...new Map(
    seedHvpt.pairs
      .flatMap(({ words, regions }) =>
        words.flatMap((word, i) =>
          (regions?.[i]?.speakerIds ?? seedHvpt.speakerIds).map((speakerId) => ({ word, speakerId })),
        ),
      )
      .map((clip) => [hvptPath(clip.word, clip.speakerId), clip]),
  ).values(),
]

export function hvptPath(word: string, speakerId: string) {
  return `hvpt/${textSlug(word)}_${speakerId}`
}

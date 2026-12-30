import type { HvptPack } from '../../types'
import { audioUrl, textSlug } from './audioPaths'

/** Two people, each in an ordinary and in another voice. */
export const VOICES = ['he-m1', 'he-f1', 'he-m1-high', 'he-f1-low'] as const

/**
 * The error and the norm, side by side, so that the ear stops skipping the error. The first word
 * is the one to stop at, except where both are right: opposite directions, and two readings of
 * one spelling. Everything is shown with points, since that is what tells them apart.
 */
export const seedHvpt: HvptPack = {
  pairs: [
    { id: 'future-eese', words: ['אֲנִי יַעֲשֶׂה', 'אֲנִי אֶעֱשֶׂה'], meaningsL1: ['שיבוש', 'תקני'], noteL1: 'הקשיבו לרגע שאחרי ״אני״: יש שם י׳, או רק תנועה?' },
    { id: 'future-elekh', words: ['אֲנִי יֵלֵךְ', 'אֲנִי אֵלֵךְ'], meaningsL1: ['שיבוש', 'תקני'], noteL1: 'י׳ באמצע מחליקה בקלות. נסו לתפוס אותה.' },
    { id: 'future-agid', words: ['אֲנִי יַגִּיד', 'אֲנִי אַגִּיד'], meaningsL1: ['שיבוש', 'תקני'], noteL1: 'הקשיבו לתנועה שלפני ה-ג׳.' },
    { id: 'verb-makir', words: ['אֲנִי מֵכִּיר', 'אֲנִי מַכִּיר'], meaningsL1: ['שיבוש', 'תקני'], noteL1: 'הכ׳ דגושה בשתיהן. ההבדל רק בתנועה הראשונה: אֶ מול אַ.' },
    { id: 'verb-yeshena', words: ['הִיא יוֹשֶׁנֶת', 'הִיא יְשֵׁנָה'], meaningsL1: ['שיבוש', 'תקני'] },
    { id: 'verb-lemale', words: ['לְמַלּוֹת', 'לְמַלֵּא'], meaningsL1: ['שיבוש', 'תקני'] },
    { id: 'verb-lehaziz', words: ['לְהוֹזִיז', 'לְהָזִיז'], meaningsL1: ['שיבוש', 'תקני'] },
    { id: 'verb-hikansu', words: ['כַּנְסוּ', 'הִיכָּנְסוּ'], meaningsL1: ['אספו', 'בואו פנימה'], noteL1: 'שתיהן מילים. רק אחת מזמינה פנימה.' },
    { id: 'number-yeladim', words: ['שָׁלוֹשׁ יְלָדִים', 'שְׁלוֹשָׁה יְלָדִים'], meaningsL1: ['שיבוש', 'תקני'] },
    { id: 'number-shkalim', words: ['שָׁלוֹשׁ שֶׁקֶל', 'שְׁלוֹשָׁה שְׁקָלִים'], meaningsL1: ['שיבוש', 'תקני'] },
    { id: 'number-habanot', words: ['שְׁלוֹשֶׁת הַבָּנוֹת', 'שְׁלוֹשׁ הַבָּנוֹת'], meaningsL1: ['שיבוש', 'תקני'], noteL1: 'כאן הצורה הארוכה היא השגויה.' },
    { id: 'beged-bevayit', words: ['בְּבַּיִת', 'בְּבַיִת'], meaningsL1: ['שיבוש', 'תקני'], noteL1: 'אחרי שווא נע הב׳ השנייה רפה, כמו וו׳.' },
    { id: 'beged-samkhut', words: ['סַמְכּוּת', 'סַמְכוּת'], meaningsL1: ['תיקון יתר', 'תקני'], noteL1: 'כ׳ דגושה נשמעת מוקפדת, אבל כאן היא השגויה.' },
    { id: 'direction-shaalti', words: ['שָׁאַלְתִּי', 'הִשְׁאַלְתִּי'], meaningsL1: ['לקחתי', 'נתתי'], noteL1: 'שתיהן תקינות, בכיוון הפוך.' },
    { id: 'direction-sakharti', words: ['שָׂכַרְתִּי', 'הִשְׂכַּרְתִּי'], meaningsL1: ['שילמתי', 'קיבלתי תשלום'], noteL1: 'שתיהן תקינות, בכיוון הפוך.' },
    { id: 'homograph-sefer', words: ['סֵפֶר', 'סַפָּר'], meaningsL1: ['קוראים אותו', 'גוזר שיער'] },
    { id: 'homograph-hergel', words: ['הָרֶגֶל', 'הֶרְגֵּל'], meaningsL1: ['חלק מהגוף', 'עושים בלי לחשוב'] },
    { id: 'homograph-vatik', words: ['וָתִיק', 'וְתִיק'], meaningsL1: ['כאן שנים', 'ועוד תיק'], noteL1: 'רק התנועה הראשונה שונה.' },
  ],
  speakerIds: [...VOICES],
  audioUrl: (word, speakerId) => audioUrl(hvptPath(word, speakerId)),
}

/** Every word with every voice. */
export const hvptClips = seedHvpt.pairs.flatMap(({ words }) =>
  words.flatMap((word) => seedHvpt.speakerIds.map((speakerId) => ({ word, speakerId }))),
)

export function hvptPath(word: string, speakerId: string) {
  return `hvpt/${textSlug(word)}_${speakerId}`
}

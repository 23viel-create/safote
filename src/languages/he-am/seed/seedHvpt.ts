import type { HvptPack, HvptPair } from '../../types'
import { geminatesOf, withoutSoundMarks } from '../sounds'
import { audioUrl, textSlug } from './audioPaths'

/** A woman and a man, each also at another pitch and pace. */
export const SPEAKERS = ['am-f1', 'am-m1', 'am-f1-low', 'am-m1-high'] as const

const EJECTIVE_NOTE = 'האחת עם רוח מהפה, השנייה נפלטת מגרון סגור: פקיעה יבשה, והתנועה אחריה מתחילה בבת אחת.'
const LONG_NOTE = 'שתי המילים נכתבות אותו דבר. הקשיבו לעיצור שבאמצע: האם הלשון נשארת במקום עוד רגע?'

const ejective = (id: string, words: [string, string], meaningsL1: [string, string], noteL1 = EJECTIVE_NOTE): HvptPair => ({
  id,
  words,
  meaningsL1,
  noteL1,
})

/**
 * Two words with one spelling. `+` marks the letters said long, and is part of the name of the
 * clip; on screen it becomes the dots above the letter.
 */
const long = (id: string, words: [string, string], meaningsL1: [string, string], noteL1 = LONG_NOTE): HvptPair => ({
  id,
  words,
  meaningsL1,
  spelled: words.map((marked) => ({
    text: withoutSoundMarks(marked),
    geminateIndices: geminatesOf(marked),
  })) as unknown as NonNullable<HvptPair['spelled']>,
  noteL1,
})

const number = (id: string, words: [string, string], meaningsL1: [string, string], noteL1: string): HvptPair => ({
  id,
  words,
  meaningsL1,
  noteL1,
})

/** Throat bursts, long consonants, and numbers that a price or an appointment can hang on. */
export const seedHvpt: HvptPack = {
  pairs: [
    ejective('ej-t', ['ተራ', 'ጠራ'], ['תור', 'קרא לו']),
    ejective('ej-t-mid', ['መታ', 'መጣ'], ['הרביץ', 'בא']),
    ejective('ej-k', ['ከበረ', 'ቀበረ'], ['זכה לכבוד', 'קבר']),
    ejective('ej-s', ['ሰም', 'ጾም'], ['שעווה', 'צום'], 'ס׳ נמשכת כמו רוח. צ׳ המתפוצצת קצרה וחדה, בלי שום נשיפה אחריה.'),
    ejective('ej-ch', ['ቸኮለ', 'ጨመረ'], ['מיהר', 'הוסיף'], 'הקשיבו רק להתחלה: צ׳ עם רוח, או פקיעה של צ׳ מגרון סגור.'),
    ejective('ej-p', ['ፖሊስ', 'ጠረጴዛ'], ['משטרה', 'שולחן'], 'שתי פ׳ נדירות. ב״משטרה״ פ׳ עם רוח בהתחלה, וב״שולחן״ פ׳ מתפוצצת באמצע.'),
    long('gem-ale', ['አለ', 'አለ+'], ['אמר', 'יש']),
    long('gem-gena', ['ገና', 'ገና+'], ['עדיין', 'חג המולד']),
    long('gem-lega', ['ለጋ', 'ለጋ+'], ['טרי, צעיר', 'בעט, חבט']),
    long('gem-sefi', ['ሰፊ', 'ሰፊ+'], ['חייט', 'רחב']),
    long('gem-wana', ['ዋና', 'ዋና+'], ['שחייה', 'עיקרי']),
    long('gem-shifta', ['ሽፍታ', 'ሽፍ+ታ'], ['שודד, מורד', 'פריחה בעור'], 'ספרו הברות: שתיים למורד, שלוש לפריחה. העיצור הארוך מוסיף תנועה קצרה אחריו.'),
    long('gem-yisemal', ['ይሰማል', 'ይሰ+ማ+ል'], ['הוא שומע', 'זה נשמע'], 'ב״נשמע״ שני עיצורים נמתחים, הס׳ והמ׳, וכל המילה ארוכה יותר.'),
    number('number-7-70', ['ሰባት', 'ሰባ'], ['7', '70'], 'הסוף קובע: ת׳ בסוף היא 7, בלי ת׳ היא 70.'),
    number('number-8-80', ['ስምንት', 'ሰማንያ'], ['8', '80'], '80 מסתיימת ב״יַא״, כמו 20.'),
    number('number-14-40', ['አስራ አራት', 'አርባ'], ['14', '40'], '14 מתחילה ב״אסרא״, כמו כל המספרים מ-11 עד 19.'),
  ],
  speakerIds: SPEAKERS,
  audioUrl: (word, speakerId) => audioUrl(hvptPath(word, speakerId)),
}

/** Every word with every voice. */
export const hvptClips = [...new Set(seedHvpt.pairs.flatMap(({ words }) => words))].flatMap((word) =>
  SPEAKERS.map((speakerId) => ({ word, speakerId })),
)

export function hvptPath(word: string, speakerId: string) {
  return `hvpt/${textSlug(word)}_${speakerId}`
}

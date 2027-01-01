import type { HvptPack, HvptPair } from '../../types'
import { audioUrl, textSlug } from './audioPaths'

/** Two people, each in two voicings: the service has no third Thai speaker. */
export const SPEAKERS = ['th-f', 'th-m', 'th-f-low', 'th-m-high'] as const

interface PairSource extends Omit<HvptPair, 'words' | 'id'> {
  /** With a space between words. */
  sources: readonly [string, string]
}

/**
 * Tones, length, breath and the women's particle. A word alone sinks at its end, as every sentence
 * does, and then a level tone sounds low and a high one sounds rising. So these three pairs stand
 * before `นี้`, where the recordings keep them apart (`NOTES.md`): not before `ครับ`, which a woman
 * does not say.
 */
const sources: Readonly<Record<string, PairSource>> = {
  'tone-mid-low': { sources: ['คา นี้', 'ข่า นี้'], meaningsL1: ['תקוע', 'גלנגל (שורש)'], noteL1: 'ישר מול נמוך. {นี้}, ״הזה״, עולה בסוף: השוו אליה.' },
  'tone-low-falling': { sources: ['ข่า', 'ค่า'], meaningsL1: ['גלנגל (שורש)', 'ערך'], noteL1: 'נמוך נשאר למטה. יורד מתחיל גבוה מאוד ונופל.' },
  'tone-falling-high': { sources: ['ค่า', 'ค้า'], meaningsL1: ['ערך', 'לסחור'], noteL1: 'יורד מתחיל למעלה. גבוה מתחיל באמצע ועולה רק בסוף.' },
  'tone-high-rising': { sources: ['ค้า นี้', 'ขา นี้'], meaningsL1: ['לסחור', 'רגל'], noteL1: 'לבדן שתיהן עולות בסוף. לפני מילה נוספת, כמו {นี้}, העולה נשארת נמוכה.' },
  'tone-mid-high': { sources: ['มา นี้', 'ม้า นี้'], meaningsL1: ['בוא הנה', 'הסוס הזה'], noteL1: 'לפני מילה נוספת {มา} יורדת קצת, ו-{ม้า} מטפסת.' },
  'tone-mid-rising': { sources: ['มา', 'หมา'], meaningsL1: ['לבוא', 'כלב'], noteL1: '{หมา} צוללת ואז עולה.' },
  'near-far': { sources: ['ใกล้', 'ไกล'], meaningsL1: ['קרוב', 'רחוק'], noteL1: 'הקרובה נופלת מלמעלה. הרחוקה ישרה.' },
  'length-khao': { sources: ['เขา', 'ขาว'], meaningsL1: ['הוא, היא', 'לבן'], noteL1: 'אותו טון. רק האורך מבדיל.' },
  'white-rice': { sources: ['ขาว', 'ข้าว'], meaningsL1: ['לבן', 'אורז'], noteL1: 'אותו אורך. עולה מול יורד.' },
  'length-pan': { sources: ['ปัน', 'ปาน'], meaningsL1: ['לחלק', 'כתם לידה'], noteL1: 'קצרה מול ארוכה, והטון ישר בשתיהן.' },
  'length-dap': { sources: ['ดับ', 'ดาบ'], meaningsL1: ['לכבות', 'חרב'], noteL1: 'הסוף נסגר ולא משתחרר. הקשיבו רק לתנועה.' },
  'length-phak': { sources: ['พัก', 'ภาค'], meaningsL1: ['לנוח', 'אזור'], noteL1: 'כאן האורך משנה גם את הטון: הקצרה גבוהה, הארוכה נופלת.' },
  'voice-baa-paa': { sources: ['บ้า', 'ป้า'], meaningsL1: ['משוגע', 'דודה'], noteL1: 'ב׳ עברית מול פ׳ בלי אוויר. בעברית מבדילים ביניהן כל יום.' },
  'air-paa-phaa': { sources: ['ป้า', 'ผ้า'], meaningsL1: ['דודה', 'בד'], noteL1: 'אותה פ׳ בשבילנו. שימו יד מול הפה: בשנייה יש רוח.' },
  'voice-dam-tam': { sources: ['ดำ', 'ตำ'], meaningsL1: ['שחור', 'לכתוש'], noteL1: 'ד׳ מול ט׳ בלי אוויר.' },
  'air-tam-tham': { sources: ['ตำ', 'ทำ'], meaningsL1: ['לכתוש', 'לעשות'], noteL1: 'ט׳ בלי אוויר מול ט׳ עם אוויר.' },
  'air-kai-khai': { sources: ['ไก่', 'ไข่'], meaningsL1: ['עוף', 'ביצה'], noteL1: 'אותו טון נמוך ואותה תנועה. רק האוויר אחרי ה-ק׳ מבדיל.' },
  'initial-ng-n': { sources: ['งาน', 'นาน'], meaningsL1: ['עבודה', 'הרבה זמן'], noteL1: '{ง} נוצרת מאחור, כמו סוף ״בנק״ לפני ה-ק׳. {น} מקדימה.' },
  'particle-kha': { sources: ['ค่ะ', 'คะ'], meaningsL1: ['סוף של קביעה', 'סוף של שאלה'], noteL1: 'נופלת: אמרתי. גבוהה: שאלתי.', speakerIds: ['th-f', 'th-f-low'] },
  'question-aroy': { sources: ['อร่อย มาก', 'อร่อย ไหม'], meaningsL1: ['טעים מאוד', 'טעים?'], noteL1: '{อร่อย} נמוכה בשתיהן. השאלה היא מילה, לא עלייה.' },
}

export const pairSources = sources

/** What is on screen has no space; the source keeps it. */
const printed = (source: string) => source.replaceAll(' ', '')
const sourceOf = new Map(Object.values(sources).flatMap((pair) => pair.sources.map((source) => [printed(source), source])))

export const hvptPath = (word: string, speakerId: string) => `hvpt/${textSlug(sourceOf.get(word)!)}_${speakerId}`

export const seedHvpt: HvptPack = {
  pairs: Object.entries(sources).map(([id, { sources: [first, second], ...pair }]) => ({
    id,
    ...pair,
    words: [printed(first), printed(second)],
  })),
  speakerIds: SPEAKERS,
  audioUrl: (word, speakerId) => audioUrl(hvptPath(word, speakerId)),
}

/** Every word with every voice that says it, once: some words are in two pairs. */
export const hvptClips = [
  ...new Map(
    Object.values(sources).flatMap(({ sources: pair, speakerIds = SPEAKERS }) =>
      pair.flatMap((source) =>
        speakerIds.map((speakerId) => [`${source}_${speakerId}`, { word: printed(source), source, speakerId }] as const),
      ),
    ),
  ).values(),
]

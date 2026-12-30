import type { LanguagePack } from '../engine/types'

type Phrase =
  | 'contrast'
  | 'explanation'
  | 'heardToggle'
  | 'heard'
  | 'newUnit'
  | 'newPattern'
  | 'newExchange'
  | 'buildExchange'
  | 'decide'
  | 'slotSpoken'
  | 'slotSpelled'
  | 'slotMissed'
  | 'heardWord'
  | 'imitate'
  | 'introShelf'
  | 'patternsShelf'
  | 'letterMissing'
  | 'letterRole'

export interface PackLabels extends Readonly<Record<Phrase, string>> {
  /** One, and the noun after a larger number. */
  readonly strengthened: readonly [string, string]
  readonly introduced: readonly [string, string]
}

/** Wording for someone who meets another language. */
const LEARNER: PackLabels = {
  contrast: 'איפה עברית מבלבלת כאן',
  explanation: 'פירוש',
  heardToggle: 'מה נשמע בפועל',
  heard: 'נשמע',
  newUnit: 'מילה חדשה. אין מה לנחש, רק להכיר.',
  newPattern: 'תבנית חדשה. אין מה לנחש, רק להכיר.',
  newExchange: 'ברכה ותשובה. אין מה לנחש, רק להכיר.',
  buildExchange: 'הרכיבו את חילופי הברכות פעם אחת. הם נשארים למעלה.',
  decide: 'לאיזה רעיון היא שייכת? הקישו או החליקו.',
  slotSpoken: 'איך אומרים את זה?',
  slotSpelled: 'איך כותבים את זה?',
  slotMissed: 'כך אומרים את זה',
  heardWord: 'איזו מילה שמעתם?',
  imitate: 'הקשיבו למשפט, וענו מיד מה הבנתם.',
  introShelf: 'מילים חדשות',
  patternsShelf: 'תבניות שלמות, מילה למילה',
  letterMissing: 'הקשיבו למילה. מה חסר בה?',
  letterRole: 'הקשיבו למילה. מה החלק המסומן עושה בה?',
  strengthened: ['מילה אחת התחזקה', 'מילים התחזקו'],
  introduced: ['מילה חדשה אחת', 'מילים חדשות'],
}

/** The same places for a native speaker, who has nothing to translate and habits to change. */
const NATIVE: PackLabels = {
  contrast: 'תקן מול שיבוש / משלב',
  explanation: 'הסבר ושימוש',
  heardToggle: 'הגייה ומשלב',
  heard: 'הגייה',
  newUnit: 'הצורה התקנית. קראו, הקשיבו ואמרו פעם אחת.',
  newPattern: 'רפלקס חדש. קודם רואים את הצורה התקנית.',
  newExchange: 'שאלה ותשובה. קודם רואים את שתיהן.',
  buildExchange: 'הרכיבו את השאלה והתשובה פעם אחת. הן נשארות למעלה.',
  decide: 'לאן זה שייך? החליטו מייד, בהקשה או בהחלקה.',
  slotSpoken: 'מה תקין כאן?',
  slotSpelled: 'מה הכתיב התקני?',
  slotMissed: 'זו הצורה התקנית',
  heardWord: 'איזו צורה שמעתם?',
  imitate: 'הקשיבו למשפט, וענו מייד. אחר כך אומרים אותו מהזיכרון.',
  introShelf: 'צירופים חדשים',
  patternsShelf: 'הצורה התקנית, מהר ובתוך משפט',
  letterMissing: 'הקשיבו. מה תקין כאן?',
  letterRole: 'הקשיבו. מה החלק המסומן עושה כאן?',
  strengthened: ['צירוף אחד התחזק', 'צירופים התחזקו'],
  introduced: ['צירוף חדש אחד', 'צירופים חדשים'],
}

export const packLabels = ({ isNativeUpgrade }: Pick<LanguagePack, 'isNativeUpgrade'>): PackLabels =>
  isNativeUpgrade ? NATIVE : LEARNER

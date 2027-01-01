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
  | 'wholeWord'
  | 'huntWord'
  | 'precisionTitle'
  | 'precisionIntro'
  | 'unseenReading'
  | 'quickDecisions'
  | 'checkReading'
  | 'checkWords'
  | 'checkSpelling'
  | 'lettersCheck'
  | 'patternsCheck'
  | 'jumpLetters'
  | 'jumpPatterns'
  | 'jumpReading'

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
  wholeWord: 'בחרו את המילה המתאימה',
  huntWord: 'איזו מילה בסיפור משמעותה',
  precisionTitle: 'מילים שלמות',
  precisionIntro: 'בחרו את המילה שמתאימה למשפט.',
  unseenReading: 'קראו סיפור קצר פעם אחת, בקצב שנוח לכם. אחר כך יבואו שתי שאלות, בלי הטקסט.',
  quickDecisions: 'בחרו את המתאימה, מהר ככל שנוח לכם ובלי לתרגם.',
  checkReading: 'קריאה שקטה של סיפור קצר, ושתי שאלות',
  checkWords: 'החלטות מהירות על',
  checkSpelling: 'השלמת אותיות בשמונה מילים, עם שמע',
  lettersCheck: 'תשמעו מילה, ותבחרו מה חסר בה.',
  patternsCheck: 'תקבלו משמעות, ותשלימו את המשפט מתוך צירופים.',
  jumpLetters: 'שמונה אותיות לפי שמיעה, ואז שש מילים להשלמה',
  jumpPatterns: 'שמונה משפטים קצרים מתוך צירופים',
  jumpReading: 'סיפור חדש בקריאה שקטה, ושתי שאלות',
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
  introShelf: 'מילים וצירופים',
  patternsShelf: 'הצורה התקנית, מהר ובתוך משפט',
  letterMissing: 'הקשיבו. מה תקין כאן?',
  letterRole: 'הקשיבו. מה החלק המסומן עושה כאן?',
  wholeWord: 'בחרו את הצורה המדויקת',
  huntWord: 'איזו מילה גבוהה בטקסט מתאימה להגדרה',
  precisionTitle: 'דיוק, תקן ומשלב',
  precisionIntro: 'מילים גבוהות, צורות תקניות, כתיב ופיסוק. יש גם צורות שנחשבות לטעות ואינן כאלה.',
  unseenReading: 'קראו טקסט קצר פעם אחת, בקצב שנוח לכם. אחר כך יבואו שתי שאלות על דיוק וכוונה, בלי הטקסט.',
  quickDecisions: 'החליטו מייד מה המטען של המילה.',
  checkReading: 'קריאה שקטה של טקסט עיוני קצר, ושתי שאלות על דקויות',
  checkWords: 'החלטות מהירות על המטען של',
  checkSpelling: '12 שאלות על מילים גבוהות, תקן, כתיב ופיסוק',
  lettersCheck: 'הקשיבו, ובחרו את הצורה השלמה שנאמרה ונכתבת כתקנה.',
  patternsCheck: 'תקבלו הקשר, ותבחרו את הניסוח המדויק.',
  jumpLetters: 'שמונה כללי כתיב והגייה, ואז שש שאלות על כתיב ופיסוק',
  jumpPatterns: 'שמונה משפטים לבחירת הניסוח המדויק',
  jumpReading: 'טקסט עיוני חדש בקריאה שקטה, ושתי שאלות על דקויות',
  strengthened: ['צירוף אחד התחזק', 'צירופים התחזקו'],
  introduced: ['צירוף חדש אחד', 'צירופים חדשים'],
}

export const packLabels = ({ isNativeUpgrade }: Pick<LanguagePack, 'isNativeUpgrade'>): PackLabels =>
  isNativeUpgrade ? NATIVE : LEARNER

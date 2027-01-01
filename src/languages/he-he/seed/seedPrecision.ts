import type { PrecisionCheck, PrecisionKind } from '../../../engine/precision'
import { type LexiconEntry, lexiconSources } from './lexiconSources'
import { wholeWordOf } from './seedLexicon'

/** Which traps a check asks about, and as what. */
const KINDS: Readonly<Record<string, PrecisionKind>> = {
  elevated: 'vocabulary',
  numbers: 'norm',
  first_person: 'norm',
  verbs: 'norm',
  direction: 'norm',
  precision: 'norm',
  valency: 'norm',
  smikhut: 'myth',
  connectors: 'myth',
  myth: 'myth',
  spelling: 'spelling',
}

const ofUnit = (entry: LexiconEntry): PrecisionCheck[] => {
  const kind = KINDS[entry.trap]
  // A connector with high rivals asks for a meaning, and it is not a high word itself.
  const isMisplaced = entry.trap === 'connectors' && entry.rivals !== undefined
  return kind && !isMisplaced ? [{ id: entry.id, unitId: entry.id, kind, ...wholeWordOf(entry) }] : []
}

/** The first sentence is the right one; where it lands on screen is drawn each time. */
const comma = (id: string, promptL1: string, ...options: [string, string, string]): PrecisionCheck => ({
  id: `comma-${id}`,
  kind: 'punctuation',
  promptL1,
  options,
  answer: 0,
})

const RIGHT = 'באיזה משפט הפיסוק תקין?'
const WRONG = 'באיזה משפט יש פסיק אסור?'

const punctuation: readonly PrecisionCheck[] = [
  comma('subject', RIGHT, 'הוועדה שמונתה אתמול תגיש את הדוח.', 'הוועדה שמונתה אתמול, תגיש את הדוח.', 'הוועדה, שמונתה אתמול תגיש את הדוח.'),
  comma('long-subject', WRONG, 'כל מי שחתם על העצומה, יוזמן לדיון.', 'מי שחתם, שמו יתפרסם.', 'חתמתי, אבל לא שוכנעתי.'),
  comma('list', RIGHT, 'נדרשים תקציב, זמן וסבלנות.', 'נדרשים תקציב, זמן, וסבלנות.', 'נדרשים, תקציב, זמן וסבלנות.'),
  comma('but', RIGHT, 'הטענה נשמעת משכנעת, אבל אין לה ראיה.', 'הטענה נשמעת משכנעת אבל, אין לה ראיה.', 'הטענה, נשמעת משכנעת אבל אין לה ראיה.'),
  comma('verb', WRONG, 'ההחלטה לדחות את הדיון, התקבלה פה אחד.', 'ההחלטה, כידוע, התקבלה פה אחד.', 'הדיון נדחה, וההחלטה התקבלה פה אחד.'),
  comma('semicolon', RIGHT, 'מן התקציב: לחינוך, שליש; לרווחה, רבע.', 'מן התקציב; לחינוך שליש: לרווחה, רבע.', 'מן התקציב, לחינוך; שליש, לרווחה; רבע.'),
]

/**
 * What the checks of this pack draw from. A meaning is asked only of high words; of an everyday
 * word only its form is asked, whole and inside a sentence.
 */
export const seedPrecisionChecks: readonly PrecisionCheck[] = [...lexiconSources.flatMap(ofUnit), ...punctuation]

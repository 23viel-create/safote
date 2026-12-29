import type { CoachCopy, FocusContext } from '../../engine/types'

const towards = (stage: number | null) => (stage === null ? '' : ` לשלב ${stage}`)

/** Which track holds the next stage back, next to one that is already ahead. */
function blockedBy({ blocking, ahead, nextStage }: FocusContext): string {
  if (!blocking || nextStage === null) return ''
  const here = `${blocking.titleL1} עדיין ברמה ${blocking.level} מתוך ${blocking.requiredLevel} שצריך${towards(nextStage)}.`
  return ahead ? `ב${ahead.titleL1} אתם כבר בשלב ${ahead.stage}, אבל ${here} ` : `${here} `
}

/** Wording of the conductor, shared by every pair whose L1 is Hebrew. */
export const hebrewCoachCopy: CoachCopy = {
  focus: {
    reviews: ({ dueCount }) => ({
      headlineL1: 'לרענן לפני ששוכחים',
      rationaleL1: `${dueCount} מילים ותבניות הגיעו לנקודה שבה חזרה קצרה מחזקת אותן הכי הרבה.`,
    }),
    probe: () => ({
      headlineL1: 'לבדוק מה השתנה',
      rationaleL1: 'חמש דקות של קריאה והחלטות מהירות יראו מה התקדם, ויכוונו את התרגול הבא.',
    }),
    foundations: (context) => ({
      headlineL1: context.cardTitleL1 ?? 'יסודות ומבנה',
      rationaleL1: `${blockedBy(context)}כרטיס קצר מסדר את הכלל, וכמה פריטים מקבעים אותו. אם זה מוכר, עוברים הלאה בלחיצה.`,
    }),
    patterns: (context) => ({
      headlineL1: 'ממילים למשפטים',
      rationaleL1: `${blockedBy(context)}תבנית אחת פותחת הרבה משפטים.`,
    }),
    words: (context) => ({
      headlineL1: 'לחזק מילות מפתח',
      rationaleL1: `${blockedBy(context)}מילים שעולות בלי מאמץ משאירות מקום לחשוב על התוכן.`,
    }),
    retrieval: (context) => ({
      headlineL1: 'שליפה מהירה יותר',
      rationaleL1: `${blockedBy(context)}את המילים אתם כבר מכירים, והחלטות קצרות יעזרו להן לעלות מהר.`,
    }),
    sounds: (context) => ({
      headlineL1: 'לחדד את האוזן',
      rationaleL1: `${blockedBy(context)}כשהאוזן מבחינה בין צלילים דומים, קל יותר גם להבין וגם לומר.`,
    }),
    reading: (context) => ({
      headlineL1: 'לקרוא בשטף',
      rationaleL1: `${blockedBy(context)}קריאה חוזרת של סיפור במילים מוכרות בונה קצב.`,
    }),
    speaking: (context) => ({
      headlineL1: 'לדבר ברצף',
      rationaleL1: `${blockedBy(context)}תרגול קצר בקול יעזור למילים לצאת בלי עצירות.`,
    }),
  },
  stepLabels: {
    foundation: 'כרטיס יסוד',
    words: 'מילים וצלילים',
    patterns: 'בניית משפטים',
    reading: 'סיפור קצר',
    shadowing: 'חזרה בקול',
    speaking: 'דיבור בסבבים',
  },
  reasons: {
    unitDue: 'לפני שכחה (FSRS)',
    unitTrap: 'מלכודת תרגום חוזרת',
    unitNew: 'מילה חדשה, בלי מבחן',
    unitUntested: 'שליפה ראשונה אחרי היכרות',
    patternDue: 'תבנית שהגיע זמנה לחזרה',
    patternBridge: (nextStage) => `גשר לבניית משפט${towards(nextStage)}`,
    foundation: (nextStage) => `נושא יסוד בדרך${nextStage === null ? ' הלאה' : towards(nextStage)}`,
    soundWeak: 'צלילים שעוד מתבלבלים לכם',
    soundRotation: 'שומרים על אוזן חדה',
    passageNew: 'סיפור חדש במילים מוכרות',
    passageAgain: 'קריאה חוזרת בונה שטף',
  },
}

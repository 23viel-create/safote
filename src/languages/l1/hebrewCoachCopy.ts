import type { CoachCopy, Level } from '../../engine/types'

const towards = (level: Level | null) => (level === null ? '' : ` לרמה ${level}`)

/** Wording of the level scale and the conductor, shared by every pair whose L1 is Hebrew. */
export const hebrewCoachCopy: CoachCopy = {
  requirementLabels: {
    words: 'מילים שנשלפות מיד',
    patterns: 'תבניות משפט',
    reading: 'קריאה עם הבנה',
    retrieval: 'שליפה חלקה',
    speaking: 'דיבור רציף',
  },
  requirementTargets: {
    reading: 'לקרוא טקסט חדש בשטף ולהבין אותו',
    retrieval: 'להבין מילים מהר, ובקצב אחיד',
    speaking: 'לדבר ברצפים ארוכים יותר בין הפסקות',
  },
  countOf: (current, target) => `${current} מתוך ${target}`,
  closeness: (ratio) => {
    if (ratio === null) return 'עוד לא נמדד'
    if (ratio >= 1) return 'הושג'
    if (ratio >= 0.75) return 'קרוב מאוד'
    if (ratio >= 0.4) return 'באמצע הדרך'
    return 'בתחילת הדרך'
  },
  focus: {
    reviews: ({ dueCount }) => ({
      headlineL1: 'לרענן לפני ששוכחים',
      rationaleL1: `${dueCount} מילים ותבניות הגיעו לנקודה שבה חזרה קצרה מחזקת אותן הכי הרבה.`,
    }),
    probe: () => ({
      headlineL1: 'לבדוק מה השתנה',
      rationaleL1: 'חמש דקות של קריאה והחלטות מהירות יראו מה התקדם, ויכוונו את התרגול הבא.',
    }),
    patterns: ({ nextLevel }) => ({
      headlineL1: 'ממילים למשפטים',
      rationaleL1: `תבניות משפט הן הצעד שיקדם אתכם הכי הרבה${towards(nextLevel)}. תבנית אחת פותחת הרבה משפטים.`,
    }),
    words: ({ nextLevel }) => ({
      headlineL1: 'לחזק מילות מפתח',
      rationaleL1: `מילים שעולות בלי מאמץ משאירות מקום לחשוב על התוכן. זה מה שהכי חסר עכשיו${towards(nextLevel)}.`,
    }),
    retrieval: () => ({
      headlineL1: 'שליפה מהירה יותר',
      rationaleL1: 'את המילים אתם כבר מכירים. החלטות קצרות יעזרו להן לעלות מהר, ובקצב אחיד.',
    }),
    sounds: () => ({
      headlineL1: 'לחדד את האוזן',
      rationaleL1: 'צמד צלילים אחד עוד מתבלבל. כשהאוזן מבחינה ביניהם, קל יותר גם להבין וגם לומר.',
    }),
    reading: () => ({
      headlineL1: 'לקרוא בשטף',
      rationaleL1: 'סיפור במילים מוכרות בונה קצב. קריאה חוזרת של אותו סיפור עוזרת יותר מטקסט קשה.',
    }),
    speaking: () => ({
      headlineL1: 'לדבר ברצף',
      rationaleL1: 'המילים והתבניות כבר שם. סיפור חוזר בפחות זמן יעזור להן לצאת בלי עצירות.',
    }),
  },
  stepLabels: {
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
    patternBridge: (nextLevel) => `גשר לבניית משפט${towards(nextLevel)}`,
    soundWeak: 'צלילים שעוד מתבלבלים לכם',
    soundRotation: 'שומרים על אוזן חדה',
    passageNew: 'סיפור חדש במילים מוכרות',
    passageAgain: 'קריאה חוזרת בונה שטף',
  },
}

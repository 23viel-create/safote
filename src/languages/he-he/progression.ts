import type { AssessmentGate, StageDefinition, TrackDefinition } from '../../engine/types'

/** Evenly spaced steps, both ends included. */
const steps = (from: number, to: number, by: number) =>
  Array.from({ length: Math.round((to - from) / by) + 1 }, (_, i) => from + i * by)

/**
 * With today's seed (36 rules, 4 + 9 cards, 18 sound pairs, 251 units, 39 patterns, 10 passages)
 * practice alone can reach level 30, and so stage 12. More content never lowers anyone.
 */
export const heHeTracks: readonly TrackDefinition[] = [
  {
    id: 'letters_sounds',
    titleL1: 'כתיב, הגייה ופיסוק',
    descriptionL1:
      'כללי 2017, הגייה בלי תיקוני יתר, ופיסוק שעוזר לקורא. הרמה עולה עם כל כרטיס שנסגר, עם כל צמד שהאוזן מבחינה בו ועם כללים ששולטים בהם.',
    maxLevel: 10,
    lookaheadPolicy: 'unbounded',
    levelSources: [
      { kind: 'foundations', levelsPerItem: 1 },
      { kind: 'sounds', levelsPerItem: 1 },
      { kind: 'letters', levelsPerItem: 0.1 },
    ],
  },
  {
    id: 'vocabulary',
    titleL1: 'מילים גבוהות ותקן',
    descriptionL1:
      'מילים גבוהות שעולות מייד, וצורות תקניות שיוצאות בלי לחשב כלל. הרמה עולה כשהתשובה מהירה ובקצב אחיד.',
    maxLevel: 30,
    lookaheadPolicy: 'plus_two_stages',
    levelSources: [
      { kind: 'units', levelsPerItem: 0.5 },
      {
        kind: 'word_access',
        steps: [
          { maxMeanRtMs: 1500, maxCvrt: null },
          { maxMeanRtMs: 1300, maxCvrt: 0.4 },
          { maxMeanRtMs: 1150, maxCvrt: 0.35 },
          { maxMeanRtMs: 1000, maxCvrt: 0.3 },
          { maxMeanRtMs: 900, maxCvrt: 0.25 },
        ],
      },
    ],
  },
  {
    id: 'patterns',
    titleL1: 'רפלקסים במשפט',
    descriptionL1:
      'הצורה התקנית בתוך משפט אמיתי, מעורבבת עם צורות דומות. הרמה עולה עם כל כרטיס שנסגר ועם כל תבנית שיוצאת בלי לחשוב.',
    maxLevel: 30,
    lookaheadPolicy: 'plus_two_stages',
    levelSources: [
      { kind: 'foundations', levelsPerItem: 1 },
      { kind: 'patterns', levelsPerItem: 1 },
    ],
  },
  {
    id: 'reading',
    titleL1: 'קריאה לא מנוקדת',
    descriptionL1:
      'מיילים, חוזים וכתבות, בלי לעצור על ספר, שער ודבר. הרמה עולה עם הטקסטים שקראתם, ובעיקר עם הקצב שנמדד בבדיקה.',
    maxLevel: 30,
    lookaheadPolicy: 'plus_two_stages',
    levelSources: [
      // The last level takes about 260 words a minute, with every text read.
      { kind: 'reading_speed', steps: steps(160, 272, 7) },
      { kind: 'passages', levelsPerItem: 1 },
      { kind: 'sessions', blocks: ['reading'], levelsPerItem: 0.5, maxLevels: 6 },
    ],
  },
  {
    id: 'speaking',
    titleL1: 'דיבור נקי',
    descriptionL1:
      'רצפים ארוכים, והפסקה קצרה במקום מילת פקק. הרמה עולה עם תרגול בקול, ובעיקר עם הרצף שנמדד בבדיקה.',
    maxLevel: 30,
    lookaheadPolicy: 'plus_two_stages',
    levelSources: [
      { kind: 'run_length', steps: steps(2.5, 11, 0.5) },
      { kind: 'sessions', blocks: ['speaking', 'shadowing'], levelsPerItem: 0.5, maxLevels: 12 },
    ],
  },
]

/**
 * What a check has to show for each stage, first for stage 1. Everyone here reads and speaks
 * Hebrew: 160 words a minute is a careful reading of dense print without points, and 260 a fluent
 * one of a contract or a technical text.
 */
const gates: readonly AssessmentGate[] = (
  [
    // mean RT ms, CVRT, reading speed, run length in syllables, mid-clause pauses per minute
    [2000, 0.5, 160, 4, 30],
    [1800, 0.44, 170, 4.5, 28],
    [1650, 0.42, 180, 5, 26],
    [1500, 0.4, 190, 5.5, 24],
    [1400, 0.38, 200, 6, 22],
    [1300, 0.36, 210, 6.5, 20],
    [1200, 0.34, 220, 7, 18],
    [1100, 0.32, 229, 7.5, 16],
    [1050, 0.3, 237, 8, 14],
    [1000, 0.28, 245, 8.5, 12],
    [950, 0.26, 252, 9.5, 11],
    [900, 0.25, 260, 10.5, 9],
  ] as const
).map(([maxMeanRtMs, maxCvrt, minReadingSpeed, minRunLength, maxPausesPerMin]) => ({
  maxMeanRtMs,
  maxCvrt,
  minReadingSpeed,
  minRunLength,
  maxPausesPerMin,
}))

const stage = (
  number: number,
  titleL1: string,
  summaryL1: string,
  [letters_sounds, vocabulary, patterns, reading, speaking]: readonly [
    number,
    number,
    number,
    number,
    number,
  ],
): StageDefinition => ({
  stage: number,
  titleL1,
  summaryL1,
  requiredTrackLevels: { letters_sounds, vocabulary, patterns, reading, speaking },
  assessmentGate: gates[number - 1]!,
})

/** Changing a threshold moves people who are already on the way, so extend content first. */
export const heHeStages: readonly StageDefinition[] = [
  stage(1, 'גוף ראשון ({אעשה} מול {יעשה}), ומילים גבוהות ראשונות', '{אמתלה}, {גושפנקה} ו{משוא פנים} נכנסות לשימוש, לצד {אני אעשה}.', [0, 0, 0, 0, 0]),
  stage(2, 'מוקשי מספר, וניבים גבוהים', '{שבעה שולחנות} יוצא כצירוף מוכן, ו{אוזלת יד} אומרת בשתי מילים מה שדרש משפט.', [3, 2, 1, 1, 1]),
  stage(3, 'סמיכות מספר ({שלושת הילדים}, {שלוש הילדות}) ומספר סתמי', 'גם כשהשם מיודע, וגם בקו חמש ובבית שתיים.', [5, 4, 3, 3, 3]),
  stage(4, 'ציווי ({היכנסו}), הגיית {מַכִּיר} ורפיון בג״ד כפ״ת', 'הוראה ברורה, והגייה נקייה בלי להתאמץ יותר מדי.', [6, 7, 6, 5, 5]),
  stage(5, 'פעלים שצורמים באוזן, ותארים שמדייקים', '{למלא} ולא {למלות}. {מופרך}, {מפוקפק} ו{שרירותי} במקום {לא טוב}.', [7, 10, 9, 8, 7]),
  stage(6, 'הצרכה של פעלים גבוהים ({צידד ב}, {הסתייג מ}, {חלק על}) ובלי כלאיים', '{אם} ולא {במידה ו}, {מאחר ש} ולא {היות ו}.', [8, 13, 12, 11, 10]),
  stage(7, 'ניפוץ מיתוסים, ומסנן נגד הקפדת יתר', 'יודעים מה לתקן, ובעיקר מה לא: {את אותו}, {הרוב קבעו}, {גרב אדומה}.', [9, 16, 15, 14, 13]),
  stage(8, 'מרוץ כיווניות: {שוכר} ו{משכיר}, {שואל} ו{משאיל}, {לווה} ו{מלווה}', 'ברור מייד מי נותן ומי מקבל, גם בחוזה.', [10, 19, 18, 17, 16]),
  stage(9, 'כתיב מלא תקני: כללי 2017, ובלם השווא הנח', '{תוכנית} עם ו׳, ו{שמחה} בלי י׳.', [10, 22, 21, 20, 19]),
  stage(10, 'פיסוק שמשרת בהירות: פסיק, נקודה ופסיק, מקף וקו מפריד', 'כל סימן במקום שבו הוא עוזר לקורא, ולא מעבר לזה.', [10, 25, 24, 24, 23]),
  stage(11, 'החלפת משלבים, ופעלים גבוהים במקום {לעשות}', '{למצות}, {לחתור}, {להתנות}: אותו תוכן לחבר, למנהלת ולמסמך רשמי.', [10, 28, 27, 27, 27]),
  stage(12, 'שטף בלי מילות פקק (2, 1.5, 1), וקריאה מהירה של הומוגרפים', 'הפסקה שקטה במקום {כאילו}, ועין שלא נתקעת.', [10, 30, 30, 30, 30]),
]

import type { AssessmentGate, StageDefinition, TrackDefinition } from '../../engine/types'

/** Evenly spaced steps, both ends included. */
const steps = (from: number, to: number, by: number) =>
  Array.from({ length: Math.round((to - from) / by) + 1 }, (_, i) => from + i * by)

/**
 * With today's seed (36 letters, 5 + 8 cards, 16 sound pairs, 260 units, 37 patterns, 10 passages)
 * practice alone can reach level 30, and so stage 12. More content never lowers anyone.
 */
export const heAmTracks: readonly TrackDefinition[] = [
  {
    id: 'letters_sounds',
    titleL1: 'פידל וצלילים',
    descriptionL1:
      'שבע תנועות לכל משפחה, חמישה עיצורים מתפוצצים ועיצורים ארוכים. הרמה עולה עם כל נושא שנסגר, עם כל צמד צלילים שהאוזן מבחינה בו ועם משפחות ששולטים בהן.',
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
    titleL1: 'אוצר מילים',
    descriptionL1:
      'מילים שעולות מיד, בלי לפענח הברה אחרי הברה. הרמה עולה כשמילים נשלפות מהר ובקצב אחיד.',
    maxLevel: 30,
    lookaheadPolicy: 'plus_two_stages',
    levelSources: [
      { kind: 'units', levelsPerItem: 0.5 },
      {
        kind: 'word_access',
        steps: [
          { maxMeanRtMs: 1700, maxCvrt: null },
          { maxMeanRtMs: 1400, maxCvrt: 0.4 },
          { maxMeanRtMs: 1200, maxCvrt: 0.35 },
          { maxMeanRtMs: 1050, maxCvrt: 0.3 },
          { maxMeanRtMs: 900, maxCvrt: 0.25 },
        ],
      },
    ],
  },
  {
    id: 'patterns',
    titleL1: 'מבנה ומשפטים',
    descriptionL1:
      'צירופים מוכנים מהשיחה, בלי טבלאות דקדוק. הרמה עולה עם כל נושא שנסגר ועם כל תבנית שיוצאת בלי לחשוב.',
    maxLevel: 30,
    lookaheadPolicy: 'plus_two_stages',
    levelSources: [
      { kind: 'foundations', levelsPerItem: 1 },
      { kind: 'patterns', levelsPerItem: 1 },
    ],
  },
  {
    id: 'reading',
    titleL1: 'קריאה',
    descriptionL1:
      'לקרוא טקסט חדש כמו שהוא נדפס, ולהבין אותו. הרמה עולה עם סיפורים שקראתם, ובעיקר עם הקצב שנמדד בבדיקה.',
    maxLevel: 30,
    lookaheadPolicy: 'plus_two_stages',
    levelSources: [
      { kind: 'reading_speed', steps: steps(25, 120, 5) },
      { kind: 'passages', levelsPerItem: 1 },
      { kind: 'sessions', blocks: ['reading'], levelsPerItem: 0.5, maxLevels: 6 },
    ],
  },
  {
    id: 'speaking',
    titleL1: 'דיבור',
    descriptionL1:
      'לענות בזמן, ולדבר ברצפים ארוכים יותר בין הפסקות. הרמה עולה עם תרגול בקול, ובעיקר עם הרצף שנמדד בבדיקה.',
    maxLevel: 30,
    lookaheadPolicy: 'plus_two_stages',
    levelSources: [
      { kind: 'run_length', steps: steps(2.5, 11, 0.5) },
      { kind: 'sessions', blocks: ['speaking', 'shadowing'], levelsPerItem: 0.5, maxLevels: 12 },
    ],
  },
]

/**
 * What a check has to show for each stage, first for stage 1. A page of Fidel is slow at first:
 * 25-30 words a minute is sounding out signs, 50-60 is where a reader begins to follow the
 * story, and 100-120 is fluent reading of print that shows no long consonants. Amharic words
 * hold whole phrases, so these speeds say more than the same numbers would in Hebrew.
 */
const gates: readonly AssessmentGate[] = (
  [
    // mean RT ms, CVRT, reading speed, run length in syllables, mid-clause pauses per minute
    [2600, 0.6, 25, 2, 40],
    [2100, 0.45, 30, 3, 32],
    [1900, 0.42, 35, 3.5, 29],
    [1700, 0.4, 42, 4, 27],
    [1550, 0.38, 50, 4.5, 25],
    [1400, 0.36, 55, 5, 23],
    [1300, 0.34, 60, 5.5, 20],
    [1200, 0.32, 70, 6, 18],
    [1100, 0.3, 80, 7, 16],
    [1000, 0.28, 92, 8, 14],
    [950, 0.26, 105, 9, 12],
    [900, 0.25, 120, 10, 10],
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

/**
 * Script and sentences start together, since three hours with the families open every page. Changing a
 * threshold moves learners who are already on the way, so extend content first.
 */
export const heAmStages: readonly StageDefinition[] = [
  stage(1, 'כיול אוזן: 5 עיצורים מתפוצצים, הכפלה וטקס הברכה', 'שומעים את ההבדל בין {ተራ} ל-{ጠራ}, ויודעים לברך כמו שצריך.', [0, 0, 0, 0, 0]),
  stage(2, 'פיצוח הפידל: 10 משפחות ליבה ו-7 חוקי התנועה', 'מפענחים הברה לפי הגוף והרגל שלה, בלי לשנן טבלה.', [3, 2, 1, 1, 1]),
  stage(3, '28 משפחות הליבה, סדר 6 ({ɨ/∅}) ומילות גשר שמיות', 'קוראים כל מילה, ומזהים בה את השורש העברי.', [5, 4, 3, 3, 3]),
  stage(4, 'הפועל בסוף: {ነው}, {አለ} ומספרים', 'בונים משפט מהזנב, וקונים בשוק.', [6, 7, 6, 5, 5]),
  stage(5, 'אותיות כפולות היסטוריות במילים, יידוע {-ኡ/-ዋ} ומושאי {-ን}', 'כותבים {መጽሐፉን} ויודעים מה עושה כל סיומת.', [7, 10, 9, 8, 7]),
  stage(6, 'פועל שהוא משפט: {እ-...-አለሁ}, שלילה {አል-...-ም} ומושאים', 'שומעים מי, מה ולמי במילה אחת.', [8, 13, 12, 11, 10]),
  stage(7, 'יחס משני הצדדים ({በ-... ላይ}, {ከ-... ጋር}) וסמיכות {የ-}', 'אומרים איפה, עם מי ושל מי.', [9, 16, 15, 14, 13]),
  stage(8, 'בניינים ({ተ- / አ- / አስ-}) וקריאה בלי סימון הכפלה', 'מנחשים מילה חדשה מתוך שורש מוכר.', [10, 19, 18, 17, 16]),
  stage(9, 'פועל מקשר ({በልቼ ሄድኩ}) ו״ש-״ שלפני השם ({የሚ-})', 'מספרים סיפור שלם בנשימה אחת.', [10, 22, 21, 20, 19]),
  stage(10, 'טקס ה-{ቡና}, {ይሉኝታ} וסירוב עקיף מכבד', 'מתארחים, מסרבים וחולקים, ואיש לא נפגע.', [10, 25, 24, 24, 23]),
  stage(11, 'הקשר ישראלי: ביתא ישראל, אמהרית מעוברת וניב גונדר', 'מדברים עם סבתא, עם המרפאה ועם השכונה.', [10, 28, 27, 27, 27]),
  stage(12, 'שטף ספונטני, כבוד ({እርስዎ}) ו״שעווה וזהב״ ({ሰምና ወርቅ})', 'עוברים בין חבר לזקן, ושומעים גם מה שלא נאמר.', [10, 30, 30, 30, 30]),
]

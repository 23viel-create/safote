import type { AssessmentGate, StageDefinition, TrackDefinition } from '../../engine/types'

/** Evenly spaced steps, both ends included. */
const steps = (from: number, to: number, by: number) =>
  Array.from({ length: Math.round((to - from) / by) + 1 }, (_, i) => from + i * by)

/**
 * With today's seed (31 signs, 5 + 7 cards, 6 sound pairs, 60 units, 22 patterns, 4 texts)
 * practice alone can reach 10, 30, 23, 30 and 30, which is stage 9. More patterns open the last
 * three stages; more content never lowers anyone.
 */
export const heArTracks: readonly TrackDefinition[] = [
  {
    id: 'letters_sounds',
    titleL1: 'צלילים ואותיות',
    descriptionL1:
      'קודם האוזן: צלילים כבדים וגרוניים. אחר כך האותיות, לפי משפחות. הרמה עולה עם כל נושא שנסגר, עם כל צמד צלילים שהאוזן מבחינה בו ועם אותיות ששולטים בהן.',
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
      'מילים שמזהים מיד בשמיעה, ואחר כך גם בכתב. הרמה עולה כשמילים נשלפות מהר ובקצב אחיד.',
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
    titleL1: 'ברכות ומשפטים',
    descriptionL1:
      'ברכות ותשובות, בקשות מנומסות ותבניות שמהן בונים משפטים. הרמה עולה עם כל נושא שנסגר ועם כל תבנית שיוצאת בלי לחשוב.',
    maxLevel: 30,
    lookaheadPolicy: 'plus_two_stages',
    levelSources: [
      { kind: 'foundations', levelsPerItem: 1 },
      { kind: 'patterns', levelsPerItem: 0.75 },
    ],
  },
  {
    id: 'reading',
    titleL1: 'קריאה',
    descriptionL1:
      'לקרוא כתב מחובר בלי תנועות. עד שלב 5 היא לא מעכבת שום דבר. אחר כך הרמה עולה עם סיפורים שקראתם, ובעיקר עם הקצב שנמדד בבדיקה.',
    maxLevel: 30,
    lookaheadPolicy: 'plus_two_stages',
    levelSources: [
      { kind: 'reading_speed', steps: steps(30, 125, 5) },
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
      { kind: 'run_length', steps: steps(2, 10.5, 0.5) },
      { kind: 'sessions', blocks: ['speaking', 'shadowing'], levelsPerItem: 0.5, maxLevels: 12 },
    ],
  },
]

/**
 * What a check has to show for each stage, first for stage 1. Up to stage 4 words are heard, and
 * timed from the end of the word. Reading speeds start from a script that is new.
 */
const gates: readonly AssessmentGate[] = (
  [
    // mean RT ms, CVRT, reading speed, run length in syllables, mid-clause pauses per minute
    [2600, 0.6, 30, 2, 40],
    [2100, 0.45, 30, 2.5, 34],
    [1900, 0.42, 35, 3, 30],
    [1800, 0.4, 35, 3.5, 28],
    [1700, 0.38, 40, 4, 26],
    [1500, 0.36, 45, 4.5, 24],
    [1350, 0.34, 55, 5, 22],
    [1200, 0.32, 65, 6, 19],
    [1100, 0.3, 75, 7, 16],
    [1000, 0.28, 90, 8, 14],
    [950, 0.26, 105, 9, 12],
    [900, 0.25, 125, 10, 10],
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
 * Speaking comes first: reading asks for nothing until stage 6. Changing a threshold moves
 * learners who are already on the way, so extend content first.
 */
export const heArStages: readonly StageDefinition[] = [
  stage(1, 'כיול אוזן ורפלקס חברתי', 'מקשיבים, ועונים לברכה בלי לחשוב.', [0, 0, 0, 0, 0]),
  stage(2, 'נחציים וגרוניים + 12 ברכות ליבה', 'שומעים את ההבדל בין צלילים כבדים לקלים, ועונים לברכות הנפוצות.', [2, 2, 2, 0, 2]),
  stage(3, 'מוסאירה, תפדל ומיקרו-אינטראקציה', 'מבקשים, מזמינים ומודים כמו שמקובל.', [3, 5, 5, 0, 4]),
  stage(4, 'הרחבת פרגמטיקה וסירוב שומר-פנים', 'מסרבים בלי לפגוע, ומסתדרים בבית קפה ובמונית.', [4, 8, 8, 0, 6]),
  stage(5, 'דקדוק פרוצדורלי ({بـ}, {ما...ش}, {بدّي})', 'אומרים מה עושים, מה רוצים ומה לא.', [5, 11, 11, 0, 9]),
  stage(6, 'כניסת כתב מחובר על מילים מוכרות', 'מילים שכבר מכירים בשמיעה מקבלות צורה כתובה.', [7, 14, 13, 4, 11]),
  stage(7, 'מנוע שורש-משקל ובניינים', 'מנחשים מילה חדשה לפי השורש שלה.', [8, 17, 16, 8, 14]),
  stage(8, 'גמילה קשיחה מתעתיק (Hard Cutoff)', 'קוראים את הכתב לבדו, בלי אותיות עבריות.', [10, 20, 19, 13, 17]),
  stage(9, 'שטף דיבור ודחיסת זמן 3/2/1', 'מספרים אותו סיפור בפחות זמן ובפחות עצירות.', [10, 23, 22, 17, 21]),
  stage(10, 'אוזן רב-להגית (משולש, דרוזי, בדואי, ערברית)', 'מבינים גם מי שמדבר אחרת מכם.', [10, 26, 25, 21, 24]),
  stage(11, 'גשר לערבית משכילה ושלטים', 'קוראים שלטים והודעות, ועוקבים אחרי חדשות.', [10, 28, 28, 26, 27]),
  stage(12, 'כשירות חברתית ושיחה חופשית', 'משוחחים על כל נושא, ויודעים מה מתאים לומר ולמי.', [10, 30, 30, 30, 30]),
]

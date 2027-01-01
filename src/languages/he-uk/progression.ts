import type { AssessmentGate, StageDefinition, TrackDefinition } from '../../engine/types'

/** Evenly spaced steps, both ends included. */
const steps = (from: number, to: number, by: number) =>
  Array.from({ length: Math.round((to - from) / by) + 1 }, (_, i) => from + i * by)

/**
 * With today's seed (47 letters and rules, 4 + 9 cards, 21 sound pairs, 229 units, 40 patterns,
 * 10 passages) practice alone can reach level 30, and so stage 12. More content never lowers anyone.
 */
export const heUkTracks: readonly TrackDefinition[] = [
  {
    id: 'letters_sounds',
    titleL1: 'אותיות וצלילים',
    descriptionL1:
      'אותיות שנראות מוכרות ונשמעות אחרת, שני צלילי ״אי״, וחוקים ששומרים על שפה מתנגנת. הרמה עולה עם כל נושא שנסגר, עם כל צמד צלילים שהאוזן מבחינה בו ועם אותיות ששולטים בהן.',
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
      'מילים שעולות מיד, בלי לפענח אות אחרי אות. הרמה עולה כשמילים נשלפות מהר ובקצב אחיד.',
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
      'סיומות שמתרגלים בתוך צירופים מוכנים, בלי טבלאות. הרמה עולה עם כל נושא שנסגר ועם כל תבנית שיוצאת בלי לחשוב.',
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
      'לקרוא טקסט חדש בלי סימני הטעמה, ולהבין אותו. הרמה עולה עם סיפורים שקראתם, ובעיקר עם הקצב שנמדד בבדיקה.',
    maxLevel: 30,
    lookaheadPolicy: 'plus_two_stages',
    levelSources: [
      { kind: 'reading_speed', steps: steps(70, 185, 5) },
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
 * What a check has to show for each stage, first for stage 1. Reading speeds follow the research
 * on Ukrainian: about 70 words a minute aloud with stress marks, 140 without, 180 to 200 silently.
 */
const gates: readonly AssessmentGate[] = (
  [
    // mean RT ms, CVRT, reading speed, run length in syllables, mid-clause pauses per minute
    [2600, 0.6, 70, 2, 40],
    [2100, 0.45, 70, 3, 32],
    [1900, 0.42, 75, 3.5, 29],
    [1700, 0.4, 80, 4, 27],
    [1550, 0.38, 90, 4.5, 25],
    [1400, 0.36, 100, 5, 23],
    [1300, 0.34, 110, 5.5, 20],
    [1200, 0.32, 120, 6, 18],
    [1100, 0.3, 130, 7, 16],
    [1000, 0.28, 145, 8, 14],
    [950, 0.26, 165, 9, 12],
    [900, 0.25, 180, 10, 10],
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

/** Changing a threshold moves learners who are already on the way, so extend content first. */
export const heUkStages: readonly StageDefinition[] = [
  stage(1, 'ניפוץ הקירילית', 'שש אותיות שמתחפשות ללטינית, וארבע שיש רק באוקראינית.', [0, 0, 0, 0, 0]),
  stage(2, 'כיול אוזן אוקראיני', 'מבחינים בין {г} ל-{ґ} ובין {и} ל-{і}, ושומרים על {о} מלאה.', [3, 2, 1, 1, 1]),
  stage(3, 'יחסת הפנייה וברכות חמות', 'פונים לאנשים בשמם כמו שפונים באמת: {Оле́но!}, {дру́же!}', [5, 4, 3, 3, 3]),
  stage(4, 'חוקי המלודיות, מספרים, שעות ומחירים', 'בוחרים {у} או {в} לפי האוזן, ומבינים כמה זה עולה.', [6, 7, 6, 5, 5]),
  stage(5, 'פיגום הקטנות, מושא ומקום', 'אומרים מה אוהבים ואיפה נמצאים, בצירופים מוכנים.', [7, 10, 9, 8, 7]),
  stage(6, 'בלי מה, עם מה ומה מוצא חן', 'אומרים מה אין, עם מי ומה אוהבים, ומבינים סדר מילים הפוך.', [8, 13, 12, 11, 10]),
  stage(7, 'חילופי צלילים בשורש', 'מזהים את {кіт} גם בתוך {кота́}, ואת {рука́} בתוך {у руці́}.', [9, 16, 15, 14, 13]),
  stage(8, 'פעלי תנועה, הווה ועבר', 'מספרים מי בדרך, מי נוסע בכל יום ומי כבר הגיע.', [10, 19, 18, 17, 16]),
  stage(9, 'אספקט ועתיד במילה אחת', 'בוחרים בין תהליך לתוצאה, ואומרים {роби́тиму} במילה אחת.', [10, 22, 21, 20, 19]),
  stage(10, 'חומת מגן מול רוסית', 'מילים שנראות רוסיות ואומרות דבר אחר, והטעמות הפוכות.', [10, 25, 24, 24, 23]),
  stage(11, 'נימוס, זהות ודבק שיחה', 'יודעים מתי {Ви} ומתי {ти}, ומחזיקים שיחה חמה.', [10, 28, 27, 27, 27]),
  stage(12, 'קריאה בלי סימנים ודיבור שוטף', 'קוראים כל טקסט רגיל, ומספרים סיפור כמעט בלי עצירות.', [10, 30, 30, 30, 30]),
]

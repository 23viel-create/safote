import type { AssessmentGate, StageDefinition, TrackDefinition } from '../../engine/types'

/** Evenly spaced steps, both ends included. */
const steps = (from: number, to: number, by: number) =>
  Array.from({ length: Math.round((to - from) / by) + 1 }, (_, i) => from + i * by)

/**
 * With today's seed (36 entries of letters, 4 + 10 cards, 22 sound pairs, 227 units, 45 patterns,
 * 10 passages) practice alone can reach level 30, and so stage 12. More content never lowers anyone.
 */
export const heRoTracks: readonly TrackDefinition[] = [
  {
    id: 'letters_sounds',
    titleL1: 'אותיות וצלילים',
    descriptionL1:
      'תנועות שאין בעברית, אותיות רכות וקשות, סוף שרק לוחשים וה״ה״ שבסוף המילה. הרמה עולה עם כל נושא שנסגר, עם כל צמד צלילים שהאוזן מבחינה בו ועם אותיות ששולטים בהן.',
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
      'צירופים מוכנים מהשיחה, בלי טבלאות פעלים. הרמה עולה עם כל נושא שנסגר ועם כל תבנית שיוצאת בלי לחשוב.',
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
      { kind: 'reading_speed', steps: steps(60, 200, 7) },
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
 * What a check has to show for each stage, first for stage 1. Around 100 words a minute is careful
 * reading aloud, 150 is fluent, and 180-200 is what adults read in silence.
 */
const gates: readonly AssessmentGate[] = (
  [
    // mean RT ms, CVRT, reading speed, run length in syllables, mid-clause pauses per minute
    [2600, 0.6, 60, 2, 40],
    [2100, 0.45, 70, 3, 32],
    [1900, 0.42, 80, 3.5, 29],
    [1700, 0.4, 95, 4, 27],
    [1550, 0.38, 105, 4.5, 25],
    [1400, 0.36, 115, 5, 23],
    [1300, 0.34, 125, 5.5, 20],
    [1200, 0.32, 135, 6, 18],
    [1100, 0.3, 150, 7, 16],
    [1000, 0.28, 165, 8, 14],
    [950, 0.26, 180, 9, 12],
    [900, 0.25, 200, 10, 10],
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
 * The letters are known, so reading starts at once and keeps pace with the ear. Changing a
 * threshold moves learners who are already on the way, so extend content first.
 */
export const heRoStages: readonly StageDefinition[] = [
  stage(1, 'כיול אוזן: {ă}, {â} ו-{î}, {ș} ו-{ț}, ו-{c/g} רכה וקשה', 'שומעים הבדל בין {casă} ל-{casa} ובין {rău} ל-{râu}.', [0, 0, 0, 0, 0]),
  stage(2, '{i} לחושה בסוף מילה: {lup, lupi, lupii}', 'שומעים אם מדובר באחד, בכמה, או בכולם, מהלחישה שבסוף.', [3, 2, 1, 1, 1]),
  stage(3, 'ה״ה״ שבסוף המילה: {-ul, -a, -le}', 'אומרים {omul}, {cafeaua} ו-{în parc}, ומזהים {omu\'}.', [5, 4, 3, 3, 3]),
  stage(4, 'מין שלישי, מספרים ושעון', 'אומרים {un scaun bun, două scaune bune}, ושואלים מחיר ושעה.', [6, 7, 6, 5, 5]),
  stage(5, 'שורש שזז: {masă, mese}, והווה חי', 'מספרים על היום, ומזהים {cărți} ו-{seri} כרבים של {carte} ו-{seară}.', [7, 10, 9, 8, 7]),
  stage(6, '{să} במקום שם פועל', 'אומרים {vreau să merg}, והופכים {merge} ל-{să meargă}.', [8, 13, 12, 11, 10]),
  stage(7, 'עבר, עתיד מדובר, שלילה כפולה ו״קר לי״', 'מספרים מה היה ומה יהיה, ואומרים {mi-e foame}.', [9, 16, 15, 14, 13]),
  stage(8, '״של״ ו״ל״ בסוף המילה, ופנייה לאנשים', 'אומרים {casa băiatului} ו-{îi dau fetei}, וקוראים {prietene!}', [10, 19, 18, 17, 16]),
  stage(9, '{pe} והכפלת כינויים: לא כל ״את״', 'אומרים {îl văd pe Ion}, אבל {citesc cartea}.', [10, 22, 21, 20, 19]),
  stage(10, 'זיקה, קיצורים וחברים מזויפים', 'אומרים {filmul pe care l-am văzut}, ולא נופלים ב-{librărie}.', [10, 25, 24, 24, 23]),
  stage(11, 'שלוש רמות נימוס, הקטנות ודבק שיחה', 'בוחרים בין {tu}, {dumneata} ו-{dumneavoastră}, ומקבלים {o cafeluță}.', [10, 28, 27, 27, 27]),
  stage(12, 'דיבור מהיר, שטף 4/3/2 וקריאה מהירה', 'עוקבים אחרי {omu\'} ו-{pă}, ומשתלבים בשיחה.', [10, 30, 30, 30, 30]),
]

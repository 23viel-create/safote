import type { AssessmentGate, StageDefinition, TrackDefinition } from '../../engine/types'

/** Evenly spaced steps, both ends included. */
const steps = (from: number, to: number, by: number) =>
  Array.from({ length: Math.round((to - from) / by) + 1 }, (_, i) => from + i * by)

/**
 * With today's seed (33 letters, 5 + 7 cards, 9 sound pairs, 70 units, 16 patterns, 5 passages)
 * practice alone can reach 10, 30, 23, 30 and 30, which is stage 9. More patterns open the last
 * three stages; more content never lowers anyone.
 */
export const heRuTracks: readonly TrackDefinition[] = [
  {
    id: 'letters_sounds',
    titleL1: 'אותיות וצלילים',
    descriptionL1:
      'אותיות שנראות מוכרות ונשמעות אחרת, עיצורים רכים ותנועות שמתקצרות. הרמה עולה עם כל נושא שנסגר, עם כל צמד צלילים שהאוזן מבחינה בו ועם אותיות ששולטים בהן.',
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
      { kind: 'reading_speed', steps: steps(45, 160, 5) },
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
 * What a check has to show for each stage, first for stage 1. Reading speeds are set for
 * Russian: its words carry endings and are longer, so a fluent reader passes fewer of them.
 */
const gates: readonly AssessmentGate[] = (
  [
    // mean RT ms, CVRT, reading speed, run length in syllables, mid-clause pauses per minute
    [2600, 0.6, 45, 2, 40],
    [2100, 0.45, 45, 3, 32],
    [1900, 0.42, 50, 3.5, 29],
    [1700, 0.4, 55, 4, 27],
    [1550, 0.38, 70, 4.5, 25],
    [1400, 0.36, 85, 5, 23],
    [1300, 0.34, 95, 5.5, 20],
    [1200, 0.32, 105, 6, 18],
    [1100, 0.3, 115, 7, 16],
    [1000, 0.28, 135, 8, 14],
    [950, 0.26, 150, 9, 12],
    [900, 0.25, 160, 10, 10],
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
 * Reading starts early: the alphabet is small, and many first words are known from Hebrew.
 * Changing a threshold moves learners who are already on the way, so extend content first.
 */
export const heRuStages: readonly StageDefinition[] = [
  stage(1, 'כיול אוזן ופירוק התנגשות כתב', 'אותיות שנראות כמו לטינית מקבלות את הצליל הרוסי שלהן.', [0, 0, 0, 0, 0]),
  stage(2, 'אותיות מטעות בדפוס ובנטוי + קוגנטים', 'קוראים מילים שכבר מוכרות מהעברית, גם באותיות נטויות.', [3, 2, 1, 1, 1]),
  stage(3, 'העיקרון ההברתי, {ы}, {ь}/{ъ} וצמצום תנועות', 'שומעים מה רך ומה קשה, ואיפה ההטעמה.', [5, 4, 3, 3, 3]),
  stage(4, 'לוקטיב ואקוזטיב (מיקום מול כיוון) + {Ты}/{Вы}', 'אומרים איפה נמצאים ולאן הולכים, ופונים לכל אחד כמקובל.', [6, 7, 6, 5, 5]),
  stage(5, 'מקבצי גניטיב ודאטיב קפואים + סמני שיח', 'אומרים מה אין, מה צריך ומה כואב, בצירופים מוכנים.', [7, 10, 9, 8, 7]),
  stage(6, 'פירוק שורש-סיומת ודעיכת סימני הטעמה', 'מזהים את המילה גם כשהסיומת מתחלפת והסימן נעלם.', [8, 13, 12, 11, 10]),
  stage(7, 'גניטיב ואינסטרומנטל פעילים + הקטנה מרככת', 'אומרים עם מי ובלי מה, ומבקשים ברכות.', [9, 16, 15, 14, 13]),
  stage(8, 'אספקט הפועל מנקודת מבט (תהליך מול תוצאה)', 'בוחרים בין מה שנמשך לבין מה שהסתיים.', [10, 19, 18, 17, 16]),
  stage(9, 'דאטיב פעיל וסכמות מרחביות של פעלי תנועה', 'מספרים מי הלך, מי חזר ומי עוד בדרך.', [10, 22, 21, 20, 19]),
  stage(10, 'שטף דיבור ({4/3/2}), צבירים עיצוריים וצמצום הפסקות', 'מספרים אותו סיפור בפחות זמן ובפחות עצירות.', [10, 25, 24, 24, 23]),
  stage(11, 'מבנה מידע ({Topic-Comment} / {OVS}) וסירובים עקיפים', 'משנים את סדר המילים כדי להדגיש, ומסרבים בעדינות.', [10, 28, 27, 27, 27]),
  stage(12, 'שליטה עצמאית, קריאה ללא הטעמות ואירוניה', 'קוראים כל טקסט רגיל, ומבינים גם מה שלא נאמר.', [10, 30, 30, 30, 30]),
]

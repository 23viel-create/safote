import type { AssessmentGate, StageDefinition, TrackDefinition } from '../../engine/types'

/** Evenly spaced steps, both ends included. */
const steps = (from: number, to: number, by: number) =>
  Array.from({ length: Math.round((to - from) / by) + 1 }, (_, i) => from + i * by)

/**
 * With today's seed (40 symbols, 6 + 7 cards, 21 sound pairs, 241 units, 36 patterns, 10 passages)
 * practice alone can reach level 30, and so stage 12. More content never lowers anyone.
 */
export const heZhTracks: readonly TrackDefinition[] = [
  {
    id: 'letters_sounds',
    titleL1: 'טונים, צלילים ורכיבים',
    descriptionL1:
      'ארבעה טונים, מה קורה כשהם נפגשים, והרכיבים שמהם בנויים התווים. הרמה עולה עם כל נושא שנסגר, עם כל צמד צלילים שהאוזן מבחינה בו ועם סימנים ששולטים בהם.',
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
      'מילים שעולות מיד מהתו, בלי לעבור דרך פין־יין. הרמה עולה כשמילים נשלפות מהר ובקצב אחיד.',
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
      { kind: 'reading_speed', steps: steps(25, 175, 10) },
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
 * What a check has to show for each stage, first for stage 1. Speeds are in characters a minute,
 * without punctuation: 25-60 at HSK 1-2, 60-85 at HSK 3, 80-110 at HSK 4 and 125-160 at HSK 5-6.
 */
const gates: readonly AssessmentGate[] = (
  [
    // mean RT ms, CVRT, reading speed, run length in syllables, mid-clause pauses per minute
    [2600, 0.6, 25, 2, 40],
    [2100, 0.45, 30, 3, 32],
    [1900, 0.42, 40, 3.5, 29],
    [1700, 0.4, 50, 4, 27],
    [1550, 0.38, 60, 4.5, 25],
    [1400, 0.36, 70, 5, 23],
    [1300, 0.34, 85, 5.5, 20],
    [1200, 0.32, 95, 6, 18],
    [1100, 0.3, 110, 7, 16],
    [1000, 0.28, 125, 8, 14],
    [950, 0.26, 140, 9, 12],
    [900, 0.25, 150, 10, 10],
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
 * The ear comes first and reading keeps pace with it, one level behind the words. Changing a
 * threshold moves learners who are already on the way, so extend content first.
 */
export const heZhStages: readonly StageDefinition[] = [
  stage(1, 'כיול אוזן: 4 הטונים, חצי־טון 3 וטון ניטרלי', 'שומעים הבדל בין {买}, לקנות, ל-{卖}, למכור.', [0, 0, 0, 0, 0]),
  stage(2, '20 זוגות טונים, חוקי {Sandhi} ומלכודות פין־יין', 'אומרים {你好} ו-{不是} כמו שהם נשמעים, לא כמו שהם כתובים.', [3, 2, 1, 1, 1]),
  stage(3, 'רדיקלים, משפחות פונטיות־סמנטיות ומספרים', 'מנחשים במה מדובר לפי חלק אחד של התו.', [5, 4, 3, 3, 3]),
  stage(4, 'שלד משפט בלי הטיות (בלי {是} לתואר) ושליפת צ׳אנקים', 'אומרים ״אני עסוק״ בלי פועל, כמו בעברית.', [6, 7, 6, 5, 5]),
  stage(5, 'סדר זמן־מקום־פעולה ומילות מנייה בדבק', 'מתי, איפה, מה. וכל מספר עם מילת המנייה שלו.', [7, 10, 9, 8, 7]),
  stage(6, 'גמילה מפין־יין וקריאה עם רווחים מתפוגגים', 'קוראים מילים מוכרות ישר מהתו.', [8, 13, 12, 11, 10]),
  stage(7, 'אספקט ({了 / 过 / 着}) ולוואי {的} לפני שם עצם', 'אומרים ״הספר שקניתי״ בסדר ההפוך.', [9, 16, 15, 14, 13]),
  stage(8, 'משלימי תוצאה ({听懂 / 找到}) ונושא־הערה', 'מבדילים בין לחפש למצוא, ובין להקשיב להבין.', [10, 19, 18, 17, 16]),
  stage(9, 'שמירה על טונים בשאלות {吗} (נגד עליית השאלה העברית)', 'שואלים בלי לשנות אף מילה.', [10, 22, 21, 20, 19]),
  stage(10, 'דבק שיחה ({其实, 反正, 那个, 就是}) ושטף {4/3/2}', 'ממשיכים לדבר גם כשמחפשים מילה.', [10, 25, 24, 24, 23]),
  stage(11, 'פרגמטיקה של {面子} (סירוב עקיף, פניות כבוד וצניעות)', 'מסרבים, פונים ומקבלים מחמאה בלי להביך אף אחד.', [10, 28, 27, 27, 27]),
  stage(12, 'קריאה רציפה ללא רווחים ({150+ CPM}) ושטף טבעי', 'קוראים עמוד סיני כמו שהוא, ומדברים ברצף.', [10, 30, 30, 30, 30]),
]

import type { AssessmentGate, StageDefinition, TrackDefinition } from '../../engine/types'

/** Evenly spaced steps, both ends included. */
const steps = (from: number, to: number, by: number) =>
  Array.from({ length: Math.round((to - from) / by) + 1 }, (_, i) => from + i * by)

/**
 * With today's seed (40 symbols, 6 + 8 cards, 20 sound pairs, 245 units, 39 patterns, 10 passages)
 * practice alone can reach level 30, and so stage 12. More content never lowers anyone.
 */
export const heThTracks: readonly TrackDefinition[] = [
  {
    id: 'letters_sounds',
    titleL1: 'טונים, צלילים ואותיות',
    descriptionL1:
      'חמישה טונים, קצר וארוך, אוויר, ושלוש מחלקות של אותיות. הרמה עולה עם כל נושא שנסגר, עם כל צמד צלילים שהאוזן מבחינה בו ועם אותיות ששולטים בהן.',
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
      'מילים שעולות מיד מהכתב התאי, בלי לפענח אות אחרי אות. הרמה עולה כשמילים נשלפות מהר ובקצב אחיד.',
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
      { kind: 'reading_speed', steps: steps(100, 700, 40) },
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
 * What a check has to show for each stage, first for stage 1. Speeds are in written signs a minute
 * (`countSigns`): 250-350 while words are still being found, 450-600 when they are seen at once, and
 * 700 or more in silent reading by Thai adults.
 */
const gates: readonly AssessmentGate[] = (
  [
    // mean RT ms, CVRT, reading speed, run length in syllables, mid-clause pauses per minute
    [2600, 0.6, 100, 2, 40],
    [2100, 0.45, 150, 3, 32],
    [1900, 0.42, 200, 3.5, 29],
    [1700, 0.4, 250, 4, 27],
    [1550, 0.38, 300, 4.5, 25],
    [1400, 0.36, 350, 5, 23],
    [1300, 0.34, 400, 5.5, 20],
    [1200, 0.32, 450, 6, 18],
    [1100, 0.3, 500, 7, 16],
    [1000, 0.28, 550, 8, 14],
    [950, 0.26, 620, 9, 12],
    [900, 0.25, 700, 10, 10],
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
export const heThStages: readonly StageDefinition[] = [
  stage(1, 'כיול אוזן: 5 טונים, אורך תנועה ופער הנשיפה', 'שומעים חמש מילים שונות ב-{คา ข่า ค่า ค้า ขา}.', [0, 0, 0, 0, 0]),
  stage(2, 'עיצורי אמצע, 4 סימני טון ושאלה בלי עלייה', 'שואלים {อร่อยไหม}, ו-{อร่อย} נשארת נמוכה.', [3, 2, 1, 1, 1]),
  stage(3, 'עיצורים גבוהים ונמוכים, {ห} ו-{อ} שקטות', 'יודעים למה {หมา} עולה ו-{มา} לא.', [5, 4, 3, 3, 3]),
  stage(4, '5 תנועות שלפני העיצור, הברה חיה מול מתה', 'קוראים {แตงโม} בלי להתבלבל בסדר.', [6, 7, 6, 5, 5]),
  stage(5, 'שלד המשפט, תואר בלי ״להיות״ וסיומות נימוס', 'אומרים ״האוכל טעים״ כמו בעברית, ומסיימים ב-{ครับ} או {ค่ะ}.', [7, 10, 9, 8, 7]),
  stage(6, '5 סימני אספקט, מספרים, מחירים ושעון', 'מספרים מה כבר קרה, מה קורה ומה יקרה.', [8, 13, 12, 11, 10]),
  stage(7, '8 מילות סיווג, כינויים והשמטת הנושא', 'מזמינים {กาแฟสองแก้ว}, ויודעים למי אומרים {พี่}.', [9, 16, 15, 14, 13]),
  stage(8, 'שבירת קיר הקריאה בלי רווחים', 'רואים מילים ברצף, גם כשהתנועה קופצת קדימה.', [10, 19, 18, 17, 16]),
  stage(9, 'שרשרות פעלים וכיוון: {ไป / มา}', 'אומרים {ลุกไปเปิดหน้าต่าง} בלי ״ו״ ובלי ״כדי״.', [10, 22, 21, 20, 19]),
  stage(10, '{เกรงใจ}, סירוב עקיף וברכות', 'מסרבים, מבקשים ומתקנים בלי להביך.', [10, 25, 24, 24, 23]),
  stage(11, '5 חלקיקי יחס וגשר לאיסאן', 'מרככים ב-{นะ} ומרגיעים ב-{หรอก}, ומצחיקים ב-{แซ่บหลาย}.', [10, 28, 27, 27, 27]),
  stage(12, 'קריאה רציפה ושטף של בנגקוק', 'קוראים עמוד תאי כמו שהוא נדפס, ומדברים ברצף.', [10, 30, 30, 30, 30]),
]

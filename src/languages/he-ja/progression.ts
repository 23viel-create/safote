import type { AssessmentGate, StageDefinition, TrackDefinition } from '../../engine/types'

/** Evenly spaced steps, both ends included. */
const steps = (from: number, to: number, by: number) =>
  Array.from({ length: Math.round((to - from) / by) + 1 }, (_, i) => from + i * by)

/**
 * With today's seed (44 symbols, 6 + 7 cards, 18 sound pairs, 242 units, 33 patterns, 10 passages)
 * practice alone can reach level 30, and so stage 12. More content never lowers anyone.
 */
export const heJaTracks: readonly TrackDefinition[] = [
  {
    id: 'letters_sounds',
    titleL1: 'צלילים, מנגינה וסימנים',
    descriptionL1:
      'אורך של מורה, גובה הקול, ושני כתבים שנקראים ישר מהצליל. הרמה עולה עם כל נושא שנסגר, עם כל צמד צלילים שהאוזן מבחינה בו ועם סימנים ששולטים בהם.',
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
      'מילים שעולות מיד מהכתב, בלי פוריגאנה ובלי אותיות לטיניות. הרמה עולה כשמילים נשלפות מהר ובקצב אחיד.',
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
      { kind: 'reading_speed', steps: steps(90, 390, 20) },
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
 * without punctuation: 150-200 at N5-N4, 250-350 at N2 and 350-400 at N1.
 */
const gates: readonly AssessmentGate[] = (
  [
    // mean RT ms, CVRT, reading speed, run length in beats, mid-clause pauses per minute
    [2600, 0.6, 50, 2, 40],
    [2100, 0.45, 80, 3, 32],
    [1900, 0.42, 110, 3.5, 29],
    [1700, 0.4, 150, 4, 27],
    [1550, 0.38, 170, 4.5, 25],
    [1400, 0.36, 190, 5, 23],
    [1300, 0.34, 210, 5.5, 20],
    [1200, 0.32, 230, 6, 18],
    [1100, 0.3, 250, 7, 16],
    [1000, 0.28, 280, 8, 14],
    [950, 0.26, 320, 9, 12],
    [900, 0.25, 350, 10, 10],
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
export const heJaStages: readonly StageDefinition[] = [
  stage(1, 'שובר ההטעמה העברית: מורה, אורך תנועה, {っ} וגובה הקול', 'שומעים הבדל בין {おばさん}, דודה, ל-{おばあさん}, סבתא.', [0, 0, 0, 0, 0]),
  stage(2, 'אוטומציית היראגאנה, בלי אותיות לטיניות', 'קוראים היראגאנה ישר לצליל.', [3, 2, 1, 1, 1]),
  stage(3, 'קטאקאנה, כללי הוספת תנועה ומספרים', 'מזהים ש-{ホテル} הוא מלון, ומבינים מחיר.', [5, 4, 3, 3, 3]),
  stage(4, 'הפועל בסוף, {です} ו-{ます}, והשמטת הנושא', 'שואלים ועונים בלי {あなた}.', [6, 7, 6, 5, 5]),
  stage(5, 'מפת החלקיקים: {は} מול {が}, {に} מול {で}, {を} ו-{の}', 'בוחרים חלקיק לפי תמונה, לא לפי תרגום.', [7, 10, 9, 8, 7]),
  stage(6, 'קאנג׳י במילים שלמות ופוריגאנה נעלמת', 'קוראים {電車} ו-{火山} בלי עזרה מעל.', [8, 13, 12, 11, 10]),
  stage(7, 'צורת {て}, מקבצי פועל ושינוי במנגינה', 'מבקשים רשות, מנסים, ואומרים שלא רוצים.', [9, 16, 15, 14, 13]),
  stage(8, 'יכולת, סביל של נפגע וגורם כגושים מוכנים', 'אומרים {雨に降られました}: הגשם ירד עליי.', [10, 19, 18, 17, 16]),
  stage(9, 'אייזוצ׳י באמצע משפט ודבק שיחה', 'מראים בקול שאתם מקשיבים.', [10, 22, 21, 20, 19]),
  stage(10, 'סירובים עקיפים וקריאת האוויר', 'מבינים ש-{難しいですね} הוא ״לא״, ומסרבים כך בעצמכם.', [10, 25, 24, 24, 23]),
  stage(11, 'בפנים ובחוץ, ומעברי משלב', 'עוברים בין שפה של חברים לשפה של לקוחות.', [10, 28, 27, 27, 27]),
  stage(12, 'קריאה רציפה של טקסט מעורב, ושטף מלא', 'קוראים עמוד יפני כמו שהוא נדפס, ומדברים ברצף.', [10, 30, 30, 30, 30]),
]

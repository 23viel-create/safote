import type { AssessmentGate, StageDefinition, TrackDefinition } from '../../engine/types'

/** Evenly spaced steps, both ends included. */
const steps = (from: number, to: number, by: number) =>
  Array.from({ length: Math.round((to - from) / by) + 1 }, (_, i) => from + i * by)

/**
 * With today's seed (28 letters, 4 + 9 cards, 16 sound pairs, 222 units, 34 patterns, 10 passages)
 * practice alone can reach level 30, and so stage 12. More content never lowers anyone.
 */
export const heEsTracks: readonly TrackDefinition[] = [
  {
    id: 'letters_sounds',
    titleL1: 'אותיות וצלילים',
    descriptionL1:
      'חמש תנועות נקיות, ר׳ קצרה ומתגלגלת, הטעמה וחיבורים בין מילים. הרמה עולה עם כל נושא שנסגר, עם כל צמד צלילים שהאוזן מבחינה בו ועם אותיות ששולטים בהן.',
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
      { kind: 'reading_speed', steps: steps(60, 225, 7.5) },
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
 * What a check has to show for each stage, first for stage 1. Spanish letters are easy, so many
 * learners stay at 45-60 words a minute, sounding out every syllable. The first gates ask for
 * getting past that; then 110-130 for reading in groups of words, and 170-225 in silence.
 */
const gates: readonly AssessmentGate[] = (
  [
    // mean RT ms, CVRT, reading speed, run length in syllables, mid-clause pauses per minute
    [2600, 0.6, 60, 2, 40],
    [2100, 0.45, 70, 3, 32],
    [1900, 0.42, 85, 3.5, 29],
    [1700, 0.4, 100, 4, 27],
    [1550, 0.38, 115, 4.5, 25],
    [1400, 0.36, 130, 5, 23],
    [1300, 0.34, 145, 5.5, 20],
    [1200, 0.32, 160, 6, 18],
    [1100, 0.3, 175, 7, 16],
    [1000, 0.28, 190, 8, 14],
    [950, 0.26, 205, 9, 12],
    [900, 0.25, 225, 10, 10],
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
 * The letters are known and read as written, so reading starts at once and keeps pace with the ear. Changing a
 * threshold moves learners who are already on the way, so extend content first.
 */
export const heEsStages: readonly StageDefinition[] = [
  stage(1, 'כיול אוזן: 5 תנועות טהורות, {r}/{rr} וחוקי {Tilde}', 'שומעים הבדל בין {pero} ל-{perro} ובין {hablo} ל-{habló}.', [0, 0, 0, 0, 0]),
  stage(2, 'עיצורי מפתח ({b/v, ñ, j, ll/y, h}), מספרים וקוגנאטים', 'קוראים כל מילה בקול, וסופרים עד עשרים ותשע.', [3, 2, 1, 1, 1]),
  stage(3, 'פילוח דיבור מהיר: {Sinalefa}, {Enlace} וקריאה במקבצים', 'מוצאים איפה מילה נגמרת גם כשהכול נשמע מחובר.', [5, 4, 3, 3, 3]),
  stage(4, 'שליפת סיומות פועל ללא כינוי גוף ({Pro-Drop})', 'מבינים מי עשה, רק מהסוף של הפועל.', [6, 7, 6, 5, 5]),
  stage(5, 'פירוק {Ser} מול {Estar} (נגד השמטת אוגד מעברית)', 'אף משפט לא יוצא בלי פועל.', [7, 10, 9, 8, 7]),
  stage(6, 'מהפך {Gustar} ופעלים רפלקסיביים ({ir/irse}, {dormir/dormirse})', 'אומרים מה מוצא חן, ומי הולך או נרדם.', [8, 13, 12, 11, 10]),
  stage(7, 'סכמת המרחב {Por} מול {Para} (מוצא, מסלול, יעד)', 'בוחרים לפי תמונה, לא לפי תרגום.', [9, 16, 15, 14, 13]),
  stage(8, 'עדשת העבר: {Indefinido} מול {Imperfecto} (כולל שבירת אב-טיפוס)', 'מספרים מה קרה, ומה היה מסביב.', [10, 19, 18, 17, 16]),
  stage(9, 'מתאם 3 הלהגים: ארגנטינאית ({Vos}/{Sheísmo}/{s}), קסטיליאנית וניטרלית', 'מבינים את בואנוס איירס ואת מדריד, ועונים בשלכם.', [10, 22, 21, 20, 19]),
  stage(10, 'מסגרות {Subjuntivo} שכיחות ({quiero que}, {para que})', 'אומרים מה רוצים שיקרה, בצירופים מוכנים.', [10, 25, 24, 24, 23]),
  stage(11, 'פרגמטיקה, הקטנות ({-ito}), {Usted de confianza} ודבק שיחה', 'מבקשים, מסרבים ומתקרבים כמו שמקובל שם.', [10, 28, 27, 27, 27]),
  stage(12, 'שטף דיבור מלא ({3/2/1}), פילוח 7.5+ הברות בשנייה והחלפת משלב', 'עוקבים אחרי שיחה מהירה, ומשתלבים בה.', [10, 30, 30, 30, 30]),
]

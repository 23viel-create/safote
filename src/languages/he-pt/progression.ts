import type { AssessmentGate, StageDefinition, TrackDefinition } from '../../engine/types'

/** Evenly spaced steps, both ends included. */
const steps = (from: number, to: number, by: number) =>
  Array.from({ length: Math.round((to - from) / by) + 1 }, (_, i) => from + i * by)

/**
 * With today's seed (36 letters, 4 + 9 cards, 20 sound pairs, 257 units, 40 patterns,
 * 10 passages) practice alone can reach level 30, and so stage 12. More content never lowers anyone.
 */
export const hePtTracks: readonly TrackDefinition[] = [
  {
    id: 'letters_sounds',
    titleL1: 'אותיות וצלילים',
    descriptionL1:
      'תנועות שעוברות באף, תנועות פתוחות וסגורות, ארבעת הצלילים של האות שנראית כמו איקס, ומה שהרחוב מקצר. הרמה עולה עם כל נושא שנסגר, עם כל צמד צלילים שהאוזן מבחינה בו ועם אותיות ששולטים בהן.',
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
      { kind: 'reading_speed', steps: steps(55, 205, 7.5) },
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
 * What a check has to show for each stage, first for stage 1. Portuguese is read a little more
 * slowly than Spanish: 100-120 words a minute are reading in groups of words, 150 is fluent, and
 * from 200 on one reads in silence without hearing every word.
 */
const gates: readonly AssessmentGate[] = (
  [
    // mean RT ms, CVRT, reading speed, run length in syllables, mid-clause pauses per minute
    [2600, 0.6, 55, 2, 40],
    [2100, 0.45, 65, 3, 32],
    [1900, 0.42, 80, 3.5, 29],
    [1700, 0.4, 100, 4, 27],
    [1550, 0.38, 110, 4.5, 25],
    [1400, 0.36, 120, 5, 23],
    [1300, 0.34, 135, 5.5, 20],
    [1200, 0.32, 150, 6, 18],
    [1100, 0.3, 165, 7, 16],
    [1000, 0.28, 180, 8, 14],
    [950, 0.26, 190, 9, 12],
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
export const hePtStages: readonly StageDefinition[] = [
  stage(1, 'כיול אוזן: 5 תנועות ודיפתונגים שעוברים באף ({ã, õ, ão, ões})', 'שומעים הבדל בין {pau} ל-{pão}, והלשון לא סוגרת נ׳ או מ׳.', [0, 0, 0, 0, 0]),
  stage(2, 'תנועות פתוחות מול סגורות ({avó/avô}), ו-{r/rr, lh/nh, l}', 'מבדילים בין סבתא לסבא, ובין היום לאתמול ב-{pode/pôde}.', [3, 2, 1, 1, 1]),
  stage(3, 'חידת 4 הצלילים של {x}, ומספרים, שעות ומחירים', 'יודעים איך קוראים {peixe}, {exame}, {próximo} ו-{táxi}, ומבינים מחיר.', [5, 4, 3, 3, 3]),
  stage(4, '16 הלחמות החובה ({do, na, pelo, à}) ורפלקס ה-{Crase}', 'אומרים {no} ו-{do} בלי לחשוב, ו-{ao parque} הופך מעצמו ל-{à praia}.', [6, 7, 6, 5, 5]),
  stage(5, 'משולש {Ser / Estar / Ficar}, ונטרול ראשון של {Portunhol}', 'שואלים {onde fica?} על מקום קבוע, ולא מתרגמים מספרדית.', [7, 10, 9, 8, 7]),
  stage(6, 'דיבור מחובר ({tô, tá, pra, cê, cadê, bora, né?}) ו-{A gente}', 'מבינים את הרחוב הברזילאי, ומדברים כמוהו.', [8, 13, 12, 11, 10]),
  stage(7, '{Por} מול {Para}, ועדשת העבר: {Perfeito} מול {Imperfeito}', 'מספרים מה קרה ומה היה מסביב, ומבקשים בעדינות עם {queria}.', [9, 16, 15, 14, 13]),
  stage(8, 'עתיד תלוי ({Futuro do Subjuntivo}): {quando eu for, se quiser, se puder}', 'אומרים ״כש...״ ו״אם...״ על מה שעוד לא קרה.', [10, 19, 18, 17, 16]),
  stage(9, 'גשר שמיעתי לפורטוגל: תנועות שנבלעות, {s} שהיא שׁ׳, {dá-me}, {estou a falar}, {tu}', 'מבינים את ליסבון, ועונים בברזילאית שלכם.', [10, 22, 21, 20, 19]),
  stage(10, 'שם פועל אישי ({para nós fazermos}), ומוקשי {Portunhol}', 'אומרים מי יעשה, בלי לפתוח משפט חדש.', [10, 25, 24, 24, 23]),
  stage(11, 'פרגמטיקה: {-inho}, סירוב עקיף בברזיל, והמוקש {você} בפורטוגל', 'מרככים, מסרבים בחיוך ויודעים איך פונים בכל צד של האוקיינוס.', [10, 28, 27, 27, 27]),
  stage(12, 'שטף מלא בשני הלהגים ({4/3/2}), דבק שיחה וקריאה שוטפת', 'עוקבים אחרי שיחה מהירה, ומשתלבים בה.', [10, 30, 30, 30, 30]),
]

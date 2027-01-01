import type { AssessmentGate, StageDefinition, TrackDefinition } from '../../engine/types'

/** Evenly spaced steps, both ends included. */
const steps = (from: number, to: number, by: number) =>
  Array.from({ length: Math.round((to - from) / by) + 1 }, (_, i) => from + i * by)

/**
 * With today's seed (36 entries of letters, 4 + 9 cards, 18 sound pairs, 228 units, 44 patterns,
 * 10 passages) practice alone can reach level 30, and so stage 12. More content never lowers anyone.
 */
export const heItTracks: readonly TrackDefinition[] = [
  {
    id: 'letters_sounds',
    titleL1: 'אותיות וצלילים',
    descriptionL1:
      'עיצורים כפולים, צירופי אותיות, הטעמה נודדת וחיבורים בין מילים. הרמה עולה עם כל נושא שנסגר, עם כל צמד צלילים שהאוזן מבחינה בו ועם אותיות ששולטים בהן.',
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
      { kind: 'reading_speed', steps: steps(60, 220, 7.5) },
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
 * reading aloud, 150 is fluent, and 180-220 is what adults read in silence. Italian words are long,
 * so the last gate stays at 220.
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
    [1200, 0.32, 155, 6, 18],
    [1100, 0.3, 165, 7, 16],
    [1000, 0.28, 180, 8, 14],
    [950, 0.26, 200, 9, 12],
    [900, 0.25, 220, 10, 10],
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
export const heItStages: readonly StageDefinition[] = [
  stage(1, 'כיול אוזן ופה: עיצורים כפולים ({Doppie}) וחמש תנועות נקיות', 'שומעים הבדל בין {pala} ל-{palla} ובין {fato} ל-{fatto}.', [0, 0, 0, 0, 0]),
  stage(2, '7 צירופי אותיות ({ci/chi, gi/ghi, gl, gn, sc}) ושבירת הכבידה המלרעית', 'קוראים {chiave} ו-{famiglia} נכון, ואומרים {telefono} עם ההטעמה במקום.', [3, 2, 1, 1, 1]),
  stage(3, 'תוויות ({il/lo/l\'/la/i/gli/le}), מספרים, שעות ומחירים', 'מזמינים בבר, קונים בשוק ושואלים מה השעה.', [5, 4, 3, 3, 3]),
  stage(4, 'הלחמות בזק ({Preposizioni articolate}): {al, del, nel, sul, dal}', 'אומרים {nella borsa} ו-{nello zaino} בלי לעצור ולחבר.', [6, 7, 6, 5, 5]),
  stage(5, 'פעלים הפוכי-נושא ({mi piace, mi servono, mi manchi}) והווה מדובר', 'אומרים מה אוהבים, מה צריך ולמי מתגעגעים.', [7, 10, 9, 8, 7]),
  stage(6, 'המילים הקטנות {ci} ו-{ne}, {ce l\'ho} וכינויים משולבים', 'עונים במשפט קצר ושלם: {ne prendo due}, {glielo do domani}.', [8, 13, 12, 11, 10]),
  stage(7, 'פעלים פרונומינליים ({farcela, andarsene, volerci, metterci})', 'אומרים שהצלחתם, שאתם זזים וכמה זמן זה לוקח.', [9, 16, 15, 14, 13]),
  stage(8, '{Passato Prossimo} מול {Imperfetto}, ו-{Essere} מול {Avere}', 'מספרים מה קרה ומה היה מסביב, ומבדילים {ha corso} מ-{è corsa}.', [10, 19, 18, 17, 16]),
  stage(9, 'פנייה רשמית ({Lei} מול {Tu}), 7 שימושי {Prego} וטקסי שירות', 'מסתדרים במלון, בחנות ואצל הרופא בלי להישמע דוגריים.', [10, 22, 21, 20, 19]),
  stage(10, 'איטלקית ניאו-סטנדרטית ו-9 צורות {Congiuntivo}', 'אומרים תקווה, דעה וצורך: {spero che tu stia bene}.', [10, 25, 24, 24, 23]),
  stage(11, 'דבק שיחה ({Allora, Dai, Magari, Mica, Boh}) וחברים מזויפים', 'מגיבים, מתפעלים ומוותרים כמו מי שגדל שם.', [10, 28, 27, 27, 27]),
  stage(12, 'האזנה להכפלה בין מילים, מנגינת שאלות ושטף 4/3/2', 'עוקבים אחרי שיחה מהירה מרומא, ומשתלבים בה.', [10, 30, 30, 30, 30]),
]

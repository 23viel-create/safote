import type { AssessmentGate, StageDefinition, TrackDefinition } from '../../engine/types'

/** Evenly spaced steps, both ends included. */
const steps = (from: number, to: number, by: number) =>
  Array.from({ length: Math.round((to - from) / by) + 1 }, (_, i) => from + i * by)

/**
 * With today's seed (32 rules, 3 + 11 cards, 19 sound pairs, 242 units, 36 patterns, 10 passages)
 * practice alone can reach level 30, and so stage 12. More content never lowers anyone.
 */
export const heYiTracks: readonly TrackDefinition[] = [
  {
    id: 'letters_sounds',
    titleL1: 'חיווט וצלילים',
    descriptionL1:
      'אותיות מוכרות שאומרות כאן דבר אחר, הגייה אשכנזית, ותקנית מול חסידית. הרמה עולה עם כל נושא שנסגר, עם כל צמד צלילים שהאוזן מבחינה בו ועם כללים ששולטים בהם.',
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
      'מילים שעולות מיד, בלי לעבור דרך העברית. הרמה עולה כשמילים נשלפות מהר ובקצב אחיד.',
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
      { kind: 'reading_speed', steps: [45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100, 106, 112, 118, 125, 135, 148, 160, 175] },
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
 * What a check has to show for each stage, first for stage 1. The letters are familiar, so what
 * slows a reader of Hebrew is the habit of filling in vowels that are written here: 45-60 words a
 * minute while that is being unlearned, 100-120 once words are met whole, and 140-175 in silent
 * reading that no longer passes through sound.
 */
const gates: readonly AssessmentGate[] = (
  [
    // mean RT ms, CVRT, reading speed, run length in syllables, mid-clause pauses per minute
    [2600, 0.6, 45, 2, 40],
    [2100, 0.45, 55, 3, 32],
    [1900, 0.42, 65, 3.5, 29],
    [1700, 0.4, 75, 4, 27],
    [1550, 0.38, 85, 4.5, 25],
    [1400, 0.36, 95, 5, 23],
    [1300, 0.34, 105, 5.5, 20],
    [1200, 0.32, 115, 6, 18],
    [1100, 0.3, 125, 7, 16],
    [1000, 0.28, 140, 8, 14],
    [950, 0.26, 155, 9, 12],
    [900, 0.25, 175, 10, 10],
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
 * The first stage has no word from Hebrew at all. Changing a threshold moves learners who are
 * already on the way, so extend content first.
 */
export const heYiStages: readonly StageDefinition[] = [
  stage(1, 'חיווט אורתוגרפי מחדש: {ע}, {א}, {ו}, {י}', 'קוראים {לעבן} כ״לחיות״, ולא כ״לבן״. עדיין בלי מילים מעברית.', [0, 0, 0, 0, 0]),
  stage(2, 'צמדי תנועות, {פּ} מול {פֿ}, ומילים מעברית במלעיל', 'שני מסלולי קריאה: מפענחים את {ברויט}, ומזהים את {שבת}.', [3, 2, 1, 1, 1]),
  stage(3, 'גשר חמש התנועות: תקנית מול חסידית', 'כתיב אחד, שתי הגיות: שומעים {גוט} בשתי הדרכים ומבינים מיד.', [5, 4, 3, 3, 3]),
  stage(4, 'הפועל במקום השני, שאלות ומספרים', 'אומרים {הײַנט גיי איך}, וקונים בשוק במספרים הפוכים.', [6, 7, 6, 5, 5]),
  stage(5, '{דער}, {די}, {דאָס}: גושי יידוע והפישוט החסידי', 'אומרים {אויפֿן טיש} כגוש אחד, ומבינים גם {דע}.', [7, 10, 9, 8, 7]),
  stage(6, 'זמן עבר ({האָבן} מול {זײַן}) ושלילה כפולה', 'מספרים מה קרה אתמול, ומה לא היה בכלל.', [8, 13, 12, 11, 10]),
  stage(7, 'פעלים שמתפרקים ומשפטים עם {אַז} ו-{ווײַל}', 'מחכים לסוף המשפט, ומסבירים למה.', [9, 16, 15, 14, 13]),
  stage(8, 'פועל עברי בלבוש יידי: {איך האָב מתפּלל געווען}', 'אומרים בעבר את מה שנשמע כמו הווה.', [10, 19, 18, 17, 16]),
  stage(9, 'שדה מוקשים: 13 חברים מדומים', 'יודעים מתי {חכם} היא מחמאה, ומתי ממש לא.', [10, 22, 21, 20, 19]),
  stage(10, 'הקטנות ({-ל}, {-עלע}) וברכות שמלוות כל משפט', 'מקטינים בחיבה, ומוסיפים {בלי עין־הרע} בזמן.', [10, 25, 24, 24, 23]),
  stage(11, 'שלוש דרגות של כבוד וניגון של גמרא', 'עוברים בין {דו}, {איר} וגוף שלישי, ושומעים את האירוניה.', [10, 28, 27, 27, 27]),
  stage(12, 'שטף בשתי ההגיות: קריאה בלי עזרים ודיבור טבעי', 'מבינים את בני ברק ואת הספר, ומדברים בלי לתרגם.', [10, 30, 30, 30, 30]),
]

import type { AssessmentGate, StageDefinition, TrackDefinition } from '../../engine/types'

/** Evenly spaced steps, both ends included. */
const steps = (from: number, to: number, by: number) =>
  Array.from({ length: Math.round((to - from) / by) + 1 }, (_, i) => from + i * by)

/**
 * Speeds of unseen reading that count, in characters a minute. They lie close together around 100,
 * where the eye stops putting blocks together and begins to take in whole words.
 */
const READING_STEPS = [50, 65, 80, 90, 100, 110, 125, 140, 155, 170, 185, 200, 210, 220, 240]

/**
 * With today's seed (40 symbols, 3 + 10 cards, 18 sound pairs, 229 units, 36 patterns, 10 passages)
 * practice alone can reach level 30, and so stage 12. More content never lowers anyone.
 */
export const heKoTracks: readonly TrackDefinition[] = [
  {
    id: 'letters_sounds',
    titleL1: 'צלילים, בלוקים וחוקי צליל',
    descriptionL1:
      'שלושה סוגי עיצורים, שפתיים רפויות ומעוגלות, ומה קורה כשבלוק פוגש בלוק. הרמה עולה עם כל נושא שנסגר, עם כל צמד צלילים שהאוזן מבחינה בו ועם אותיות ששולטים בהן.',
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
      'מילים שעולות מיד מההנגול, בלי אותיות לטיניות. הרמה עולה כשמילים נשלפות מהר ובקצב אחיד.',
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
      { kind: 'reading_speed', steps: READING_STEPS },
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
 * without spaces and punctuation: 40-60 while blocks are still put together, about 100 where whole
 * words are taken in, 140-180 in fluent reading and 220-250 in silent reading.
 */
const gates: readonly AssessmentGate[] = (
  [
    // mean RT ms, CVRT, reading speed, run length in syllables, mid-clause pauses per minute
    [2600, 0.6, 40, 2, 40],
    [2100, 0.45, 50, 3, 32],
    [1900, 0.42, 65, 3.5, 29],
    [1700, 0.4, 80, 4, 27],
    [1550, 0.38, 100, 4.5, 25],
    [1400, 0.36, 115, 5, 23],
    [1300, 0.34, 130, 5.5, 20],
    [1200, 0.32, 145, 6, 18],
    [1100, 0.3, 165, 7, 16],
    [1000, 0.28, 185, 8, 14],
    [950, 0.26, 205, 9, 12],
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
 * The ear comes first and reading keeps pace with it, one level behind the words. Changing a
 * threshold moves learners who are already on the way, so extend content first.
 */
export const heKoStages: readonly StageDefinition[] = [
  stage(1, 'כיול אוזן סיאולי: שלישיות עיצורים, {어}/{오} ו-{으}/{우}', 'שומעים הבדל בין {달}, ירח, ל-{딸}, בת, ול-{탈}, מסכה.', [0, 0, 0, 0, 0]),
  stage(2, 'גיאומטריית בלוקי ההנגול ושבעת צלילי הסיום', 'קוראים בלוק שלם ישר לצליל, בלי אותיות לטיניות.', [3, 2, 1, 1, 1]),
  stage(3, 'מהעין לאוזן: קישור, מתיחה ואפיון', 'מבינים ש-{한국어} נשמעת {한구거}, ושואלים מה השעה.', [5, 4, 3, 3, 3]),
  stage(4, 'נשיפה, {ㅎ} שנופלת, חנכוך, נזילות וסיום כפול', 'קוראים {같이}, {논리} ו-{읽다} כמו שאומרים אותן.', [6, 7, 6, 5, 5]),
  stage(5, 'הפועל בסוף, {해요체} ותארים בלי אוגד', 'אומרים {커피가 비싸요}, ומנחשים את הפועל לפני שהגיע.', [7, 10, 9, 8, 7]),
  stage(6, 'מפת החלקיקים: {은/는} מול {이/가}, {에} מול {에서}, והשמטות', 'בוחרים חלקיק לפי תמונה, ומשמיטים כשברור.', [8, 13, 12, 11, 10]),
  stage(7, 'שתי מערכות מספרים בדבק מניין, שעון ומחירים', 'מזמינים, משלמים וקובעים שעה בלי לתרגם מספרים.', [9, 16, 15, 14, 13]),
  stage(8, 'שרשראות סיומות: {-고 싶어요}, {-아/어야 해요}, {-는데}, {-거든}', 'מסבירים מה רוצים, מה חייבים ולמה, ולא נופלים ב-{미팅}.', [10, 19, 18, 17, 16]),
  stage(9, 'שני צירי כבוד: {-(으)시-} ומשלבי הדיבור', 'מדברים על סבתא ועם סבתא, ולא מתבלבלים ביניהם.', [10, 22, 21, 20, 19]),
  stage(10, 'גיל, תארים, ומוקשי {당신} ו-{수고하세요}', 'פונים לכל אדם בתואר הנכון, ונפרדים נכון מהמנהל.', [10, 25, 24, 24, 23]),
  stage(11, '{눈치} ו-{정}: סירוב עקיף, צניעות ו-{우리}', 'מבינים ש-{좀 어려울 것 같아요} הוא ״לא״, ומסרבים כך בעצמכם.', [10, 28, 27, 27, 27]),
  stage(12, 'קריאה מהירה, קיצורי שיחה ושטף מלא', 'קוראים עמוד קוריאני בשקט ובקצב, ומספרים סיפור ברצף.', [10, 30, 30, 30, 30]),
]

import type { AssessmentGate, StageDefinition, TrackDefinition } from '../../engine/types'

/** Evenly spaced steps, both ends included. */
const steps = (from: number, to: number, by: number) =>
  Array.from({ length: Math.round((to - from) / by) + 1 }, (_, i) => from + i * by)

/**
 * With today's seed (36 letters, 4 + 9 cards, 21 sound pairs, 236 units, 47 patterns,
 * 10 passages) practice alone can reach level 30, and so stage 12. More content never lowers anyone.
 */
export const heDeTracks: readonly TrackDefinition[] = [
  {
    id: 'letters_sounds',
    titleL1: 'אותיות וצלילים',
    descriptionL1:
      'אומלאוטים, שתי הח׳ של גרמנית, תנועות ארוכות וקצרות, אותיות שמטעות את מי שיודע אנגלית, ומילים ארוכות שמתפרקות. הרמה עולה עם כל נושא שנסגר, עם כל צמד צלילים שהאוזן מבחינה בו ועם אותיות ששולטים בהן.',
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
      'צירופים מוכנים מהשיחה, בלי טבלאות יחסות. הרמה עולה עם כל נושא שנסגר ועם כל תבנית שיוצאת בלי לחשוב.',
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
      { kind: 'reading_speed', steps: steps(65, 205, 7) },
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
 * What a check has to show for each stage, first for stage 1. German words are long, so the numbers
 * are lower than in English for the same ease: 70-90 words a minute are reading word by word,
 * 110-135 in groups of words, 150-185 is fluent, and 200-240 is silent reading.
 */
const gates: readonly AssessmentGate[] = (
  [
    // mean RT ms, CVRT, reading speed, run length in syllables, mid-clause pauses per minute
    [2600, 0.6, 70, 2, 40],
    [2100, 0.45, 80, 3, 32],
    [1900, 0.42, 90, 3.5, 29],
    [1700, 0.4, 110, 4, 27],
    [1550, 0.38, 122, 4.5, 25],
    [1400, 0.36, 135, 5, 23],
    [1300, 0.34, 150, 5.5, 20],
    [1200, 0.32, 160, 6, 18],
    [1100, 0.3, 172, 7, 16],
    [1000, 0.28, 185, 8, 14],
    [950, 0.26, 193, 9, 12],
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
export const heDeStages: readonly StageDefinition[] = [
  stage(1, 'כיול אוזן: {ä, ö, ü}, שתי הח׳ ({ich/ach}), ואותיות שמטעות מאנגלית', 'שומעים הבדל בין {schon} ל-{schön}, ולא קוראים {Wasser} כמו באנגלית.', [0, 0, 0, 0, 0]),
  stage(2, 'סוף מילה: {Tag} בק׳, {-er} שנעשית אַ, {sp/st}, ו-{der/die/das} צמודים לשם', 'אומרים {das Wasser} כיחידה אחת, ו-{Hund} עם ט׳.', [3, 2, 1, 1, 1]),
  stage(3, 'סדר המילים הרגיל, מספרים הפוכים ({einundzwanzig}), שעון ({halb acht}) ומחירים', 'יודעים ש-{halb acht} היא שבע וחצי, ומבינים מחיר.', [5, 4, 3, 3, 3]),
  stage(4, 'פיצוח מילים ארוכות: {Haupt·bahnhof}, והאות הגדולה שמסמנת שם', 'קוראים מילה ארוכה מהסוף, כי החלק האחרון הוא הדבר עצמו.', [6, 7, 6, 5, 5]),
  stage(5, 'מי עושה למי: {der/den/dem}, וגם {Den Mann liebt die Frau}', 'שומעים {den} בתחילת משפט, וכבר יודעים שמישהו אחר הוא העושה.', [7, 10, 9, 8, 7]),
  stage(6, 'סוגרי הפועל: {ich muss ... kaufen}, ופעלים שמתפרקים ({aufmachen/zumachen})', 'מחכים לסוף המשפט, כי שם מתגלה אם פתחו או סגרו.', [8, 13, 12, 11, 10]),
  stage(7, 'הפועל תמיד שני ({Morgen gehe ich}), ועבר מדובר ({Perfekt}, {war/hatte/konnte})', 'פותחים בזמן או במקום, ומספרים מה היה אתמול.', [9, 16, 15, 14, 13]),
  stage(8, 'סיומות תואר עם כלל אחד: {-en}, ושלושת החורים של {ein}. ו-{auf dem} מול {auf den}', 'אומרים {mit dem neuen Auto} בלי לחשב.', [10, 19, 18, 17, 16]),
  stage(9, 'הפועל בסוף: {weil, dass, ob, wenn}, וגם {wegen} ו-{trotz}', 'מסבירים למה, והפועל מחכה לסוף.', [10, 22, 21, 20, 19]),
  stage(10, 'חוגת הטון: {mal, doch, halt, ja, schon, denn, ruhig}', 'אותו משפט נשמע כמו פקודה או כמו בקשה, לפי מילה קטנה אחת.', [10, 25, 24, 24, 23]),
  stage(11, '{Sie} מול {Du}, לומר ״לא״ בלי דוגרי, חברים מזויפים ודיבור רחוב', 'לא מסכימים בישיבה בנימוס, ומבינים {haste mal ’ne Minute?}', [10, 28, 27, 27, 27]),
  stage(12, 'אוסטריה ושווייץ באוזן, עבר של ספרים ({Präteritum}) ושטף מלא ({4/3/2})', 'קוראים ידיעה בעיתון, ומבינים גם את וינה ואת ציריך.', [10, 30, 30, 30, 30]),
]

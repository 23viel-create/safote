import type { AssessmentGate, StageDefinition, TrackDefinition } from '../../engine/types'

/** Evenly spaced steps, both ends included. */
const steps = (from: number, to: number, by: number) =>
  Array.from({ length: Math.round((to - from) / by) + 1 }, (_, i) => from + i * by)

/**
 * With today's seed (48 entries of letters, 5 + 8 cards, 18 sound pairs, 231 units, 50 patterns,
 * 10 passages) practice alone can reach level 30, and so stage 12. More content never lowers anyone.
 */
export const heElTracks: readonly TrackDefinition[] = [
  {
    id: 'letters_sounds',
    titleL1: 'אותיות וצלילים',
    descriptionL1:
      'אותיות שמטעות, צלילים חדשים, צירופי אותיות וחיבורים בין מילים. הרמה עולה עם כל נושא שנסגר, עם כל צמד צלילים שהאוזן מבחינה בו ועם אותיות ששולטים בהן.',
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
      { kind: 'reading_speed', steps: steps(45, 165, 6) },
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
 * What a check has to show for each stage, first for stage 1. Greek words are long, and the letters
 * are new: 45 to 75 words a minute is still decoding, 120 to 140 is fluent, and adults read about
 * 160 to 180 in silence. So the last gate is 165.
 */
const gates: readonly AssessmentGate[] = (
  [
    // mean RT ms, CVRT, reading speed, run length in syllables, mid-clause pauses per minute
    [2600, 0.6, 45, 2, 40],
    [2100, 0.45, 55, 3, 32],
    [1900, 0.42, 65, 3.5, 29],
    [1700, 0.4, 75, 4, 27],
    [1550, 0.38, 90, 4.5, 25],
    [1400, 0.36, 105, 5, 23],
    [1300, 0.34, 120, 5.5, 20],
    [1200, 0.32, 130, 6, 18],
    [1100, 0.3, 140, 7, 16],
    [1000, 0.28, 150, 8, 14],
    [950, 0.26, 155, 9, 12],
    [900, 0.25, 165, 10, 10],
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
 * Letters come first, and with them whole words, because Greek is read as it is written. Writing
 * the five kinds of `i` waits for the end. Changing a threshold moves learners who are already on
 * the way, so extend content first.
 */
export const heElStages: readonly StageDefinition[] = [
  stage(1, 'ניפוץ אותיות מטעות ({Η, Ν, Ρ, Χ, Β, Υ, Γ}), ציד הטונוס ו-5 תנועות נקיות', 'קוראים {νερό} כ״נֶרוֹ״ ולא כ״וֶפּוֹ״, ויודעים איפה להדגיש.', [0, 0, 0, 0, 0]),
  stage(2, 'כיול אוזן: {θ} מול {τ}, {δ} מול {ντ}, {γ} מול {ρ}', 'ה-{γ} היא הר׳ שלכם מהגרון, וה-{ρ} היא נקישה של הלשון.', [3, 2, 1, 1, 1]),
  stage(3, 'צירופי אותיות ({μπ, ντ, γκ, αυ, ευ, τσ}) ומילים שעברו בין יוונית לעברית', 'קוראים {μπίρα}, {ευχαριστώ} ו-{αύριο} נכון, ומזהים את ״אוויר״ ואת ״זוג״.', [5, 4, 3, 3, 3]),
  stage(4, 'שלושת המינים צמודים לשם ({ο, η, το}), הזמנה, פנייה ומספרים', 'מזמינים {έναν καφέ}, קוראים {Γιώργο!} ושואלים מה השעה.', [6, 7, 6, 5, 5]),
  stage(5, 'שישה פעלי שדרה עם {να}', 'אומרים מה רוצים, יכולים, צריכים, יודעים ואוהבים: {θέλω να πάω}.', [7, 10, 9, 8, 7]),
  stage(6, 'המילים הקטנות {μου, σου, με, σε}, ו-{εσύ} מול {εσείς}', 'אומרים ״הוא רואה אותי״ ו״אני אומר לך״, ויודעים מתי לכבד.', [8, 13, 12, 11, 10]),
  stage(7, 'מנוע האספקט: סרט מול תמונה, עם {θα} ו-{να}', 'מבדילים {θα γράφω κάθε μέρα} מ-{θα γράψω ένα μήνυμα}.', [9, 16, 15, 14, 13]),
  stage(8, 'שני עברים ({έγραφα, έγραψα}) והמילים {τον, την, το}', 'מספרים מה קרה ומה היה ברקע, ומבינים {τον ξέρω τον Γιώργο}.', [10, 19, 18, 17, 16]),
  stage(9, 'של מי זה, תגיד לי, והסימן השני', 'אומרים {του Νίκου}, {της Άννας}, {πες μου!} ו-{το αυτοκίνητό μου}.', [10, 22, 21, 20, 19]),
  stage(10, 'דיבור אתונאי מחובר: {μου \'πε, να \'ρθω, θα \'ναι, κι εγώ}', 'מבינים תנועות שנבלעו ומילים שנדבקו, כמו {τον πατέρα}.', [10, 25, 24, 24, 23]),
  stage(11, 'הכנסת אורחים ({Φιλοξενία}), איחולים, הקטנות ודבק שיחה', 'מברכים, מסרבים יפה ומציעים {καφεδάκι}. ויודעים מתי {ρε} מעליב.', [10, 28, 27, 27, 27]),
  stage(12, 'כתיב לפי הדקדוק, שטף 4/3/2 וקריאה מהירה', 'כותבים {-ι, -η, -ει, -οι} בלי לנחש, וקוראים ספר בשקט בקצב נוח.', [10, 30, 30, 30, 30]),
]

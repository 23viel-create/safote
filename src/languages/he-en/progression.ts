import type { AssessmentGate, StageDefinition, TrackDefinition } from '../../engine/types'

/** Evenly spaced steps, both ends included. */
const steps = (from: number, to: number, by: number) =>
  Array.from({ length: Math.round((to - from) / by) + 1 }, (_, i) => from + i * by)

/**
 * With today's seed (34 symbols, 5 + 7 cards, 6 sound pairs, 75 units, 12 patterns, 6 passages)
 * practice alone can reach 10, 30, 22, 30 and 30, which is stage 9. More patterns open the last
 * three stages; more content never lowers anyone.
 */
export const heEnTracks: readonly TrackDefinition[] = [
  {
    id: 'letters_sounds',
    titleL1: 'אותיות וצלילים',
    descriptionL1:
      'איך אותיות הופכות לצלילים, ואיך להבחין בין צלילים דומים. הרמה עולה עם כל נושא שנסגר, עם אותיות ששולטים בהן ועם כל צמד צלילים שהאוזן כבר מבחינה בו.',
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
      'מילים וצירופים שעולים מיד, בלי לתרגם בראש. הרמה עולה כשמילים נשלפות מהר ובקצב אחיד.',
    maxLevel: 30,
    lookaheadPolicy: 'plus_two_stages',
    levelSources: [
      { kind: 'units', levelsPerItem: 0.5 },
      {
        kind: 'word_access',
        steps: [
          { maxMeanRtMs: 1500, maxCvrt: null },
          { maxMeanRtMs: 1200, maxCvrt: 0.4 },
          { maxMeanRtMs: 1000, maxCvrt: 0.35 },
          { maxMeanRtMs: 880, maxCvrt: 0.3 },
          { maxMeanRtMs: 780, maxCvrt: 0.25 },
        ],
      },
    ],
  },
  {
    id: 'patterns',
    titleL1: 'מבנה ומשפטים',
    descriptionL1:
      'סדר המילים, זמנים ותבניות שאפשר לבנות מהן הרבה משפטים. הרמה עולה עם כל נושא שנסגר ועם כל תבנית שיוצאת בלי לחשוב.',
    maxLevel: 30,
    lookaheadPolicy: 'plus_two_stages',
    levelSources: [
      { kind: 'foundations', levelsPerItem: 1 },
      { kind: 'patterns', levelsPerItem: 1.25 },
    ],
  },
  {
    id: 'reading',
    titleL1: 'קריאה',
    descriptionL1:
      'לקרוא טקסט חדש בשטף ולהבין אותו. הרמה עולה עם סיפורים שקראתם, ובעיקר עם הקצב שנמדד בבדיקה.',
    maxLevel: 30,
    lookaheadPolicy: 'plus_two_stages',
    levelSources: [
      { kind: 'reading_speed', steps: steps(60, 230, 10) },
      { kind: 'passages', levelsPerItem: 1 },
      { kind: 'sessions', blocks: ['reading'], levelsPerItem: 0.5, maxLevels: 6 },
    ],
  },
  {
    id: 'speaking',
    titleL1: 'דיבור',
    descriptionL1:
      'לדבר ברצפים ארוכים יותר בין הפסקות. הרמה עולה עם תרגול בקול, ובעיקר עם הרצף שנמדד בבדיקה השבועית.',
    maxLevel: 30,
    lookaheadPolicy: 'plus_two_stages',
    levelSources: [
      { kind: 'run_length', steps: steps(2.5, 11, 0.5) },
      { kind: 'sessions', blocks: ['speaking', 'shadowing'], levelsPerItem: 0.5, maxLevels: 12 },
    ],
  },
]

/**
 * What a check has to show for each stage, first for stage 1. Practice alone reaches a level
 * through many small gains; a check has a few minutes, so its bar is the skill itself.
 */
const gates: readonly AssessmentGate[] = (
  [
    // mean RT ms, CVRT, reading speed, run length in syllables, mid-clause pauses per minute
    [2000, 0.6, 60, 2, 40],
    [1500, 0.45, 90, 3, 30],
    [1300, 0.42, 100, 3.5, 28],
    [1200, 0.4, 110, 4, 26],
    [1100, 0.37, 120, 4.5, 24],
    [1000, 0.35, 130, 5, 22],
    [950, 0.33, 145, 5.5, 20],
    [900, 0.3, 155, 6, 18],
    [860, 0.28, 165, 7, 16],
    [820, 0.27, 180, 8, 14],
    [800, 0.26, 200, 9, 12],
    [780, 0.25, 220, 10, 10],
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
 * Stages 2 and 3 can be earned in a few weeks, and today's content reaches stage 9; the rest
 * rise evenly to the top of every track. Changing a threshold moves learners who are already on the way,
 * so extend content first.
 */
export const heEnStages: readonly StageDefinition[] = [
  stage(1, 'כיול אוזן וסימנים ראשונים', 'מסדרים את הבסיס: צלילים, אותיות ומילים שכבר מוכרות.', [0, 0, 0, 0, 0]),
  stage(2, 'מילים שמתחברות', 'קוראים סיפור קצר, ומרכיבים משפט פשוט נכון.', [3, 3, 2, 4, 1]),
  stage(3, 'משפטים ראשונים משלכם', 'מבנה המשפט ברור, ומילים נפוצות עולות מהר.', [5, 6, 5, 7, 3]),
  stage(4, 'סיפור קצר עד הסוף', 'קוראים בנוחות, ומספרים סיפור קצר עם כמה עצירות.', [7, 9, 8, 10, 6]),
  stage(5, 'שיחה קצרה ביומיום', 'מסתדרים במצבים מוכרים בלי להתכונן מראש.', [8, 12, 11, 12, 8]),
  stage(6, 'לספר מה קרה', 'עוברים בין עבר, הווה ועתיד בלי לעצור על כל פועל.', [9, 15, 13, 15, 11]),
  stage(7, 'לקרוא בלי לעצור', 'טקסט יומיומי נקרא ברצף, ורוב המילים זמינות מיד.', [10, 18, 16, 18, 14]),
  stage(8, 'להסביר ולנמק', 'מביעים דעה ומסבירים אותה בכמה משפטים מחוברים.', [10, 20, 19, 20, 17]),
  stage(9, 'שיחה שזורמת', 'עוקבים אחרי שיחה מהירה, ומגיבים בזמן.', [10, 23, 22, 23, 20]),
  stage(10, 'לדייק במילים', 'בוחרים את הניסוח המתאים, ולא רק את הראשון שעולה.', [10, 25, 25, 25, 23]),
  stage(11, 'לחשוב באנגלית', 'קוראים ומדברים בלי לעבור דרך העברית.', [10, 28, 28, 28, 26]),
  stage(12, 'השפה זורמת מעצמה', 'האנגלית זמינה בכל נושא, במאמץ קטן מאוד.', [10, 30, 30, 30, 30]),
]

import type { LevelDefinition } from '../../engine/types'

/**
 * Levels 1 to 4 can be reached with the current seed pack (29 units, 6 patterns). Level 5
 * leaves room to grow: it needs more units and patterns than the pack has today.
 *
 * Changing a gate moves learners who are already on the scale, so extend content first.
 * Level 1 rests on the first check alone, which places new learners at 0 or 1.
 */
export const heEnLevelScale: readonly LevelDefinition[] = [
  {
    level: 0,
    titleL1: 'יוצאים לדרך',
    summaryL1: 'מכירים מילים בודדות, ומשפט שלם עוד דורש מאמץ.',
    automatedUnitsTarget: 0,
    masteredPatternsTarget: 0,
    minReadingSpeed: null,
    minComprehensionRatio: null,
    maxMeanRtMs: null,
    maxCvrt: null,
    minMlr: null,
  },
  {
    level: 1,
    titleL1: 'מבינים טקסט פשוט',
    summaryL1: 'קוראים סיפור קצר לאט, ומבינים את העיקר.',
    automatedUnitsTarget: 0,
    masteredPatternsTarget: 0,
    minReadingSpeed: 70,
    minComprehensionRatio: 0.8,
    maxMeanRtMs: 1500,
    maxCvrt: null,
    minMlr: null,
  },
  {
    level: 2,
    titleL1: 'בונים משפטים ראשונים',
    summaryL1: 'מילים נפוצות עולות מהר, ותבניות בסיס יוצאות נכון.',
    automatedUnitsTarget: 5,
    masteredPatternsTarget: 2,
    minReadingSpeed: 100,
    minComprehensionRatio: 0.8,
    maxMeanRtMs: 1200,
    maxCvrt: 0.4,
    minMlr: null,
  },
  {
    level: 3,
    titleL1: 'מדברים במשפטים שלמים',
    summaryL1: 'קוראים בנוחות, ומספרים סיפור קצר עם כמה עצירות.',
    automatedUnitsTarget: 12,
    masteredPatternsTarget: 4,
    minReadingSpeed: 130,
    minComprehensionRatio: 0.8,
    maxMeanRtMs: 1000,
    maxCvrt: 0.35,
    minMlr: 4,
  },
  {
    level: 4,
    titleL1: 'מסתדרים ביומיום',
    summaryL1: 'רוב המילים זמינות מיד, והדיבור זורם בנושאים מוכרים.',
    automatedUnitsTarget: 25,
    masteredPatternsTarget: 6,
    minReadingSpeed: 160,
    minComprehensionRatio: 0.8,
    maxMeanRtMs: 880,
    maxCvrt: 0.3,
    minMlr: 5.5,
  },
  {
    level: 5,
    titleL1: 'השפה זורמת מעצמה',
    summaryL1: 'קוראים, מבינים ומדברים בלי לתרגם בראש.',
    automatedUnitsTarget: 60,
    masteredPatternsTarget: 12,
    minReadingSpeed: 190,
    minComprehensionRatio: 0.8,
    maxMeanRtMs: 780,
    maxCvrt: 0.25,
    minMlr: 7,
  },
]

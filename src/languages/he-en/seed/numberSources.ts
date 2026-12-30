import type { HvptPair } from '../../types'
import type { FoundationSource } from './foundationSources'
import type { LexiconRow } from './lexiconSources'
import type { PatternSource } from './patternSources'
import { drill, imitation } from './patternSourceHelpers'

/**
 * Numbers, prices, clock and dates (Milestone 5.5b), added next to what was there. A text that
 * is already recorded for one use is shared by the others through `numberClips`.
 */

/** Two voices each, spread so that all six take part. Which part is stressed tells them apart. */
export const numberPairs: readonly HvptPair[] = [
  { id: 'number-13-30', words: ['thirteen', 'thirty'], speakerIds: ['us-m1', 'gb-f1'] },
  { id: 'number-14-40', words: ['fourteen', 'forty'], speakerIds: ['us-f1', 'au-m1'] },
  { id: 'number-15-50', words: ['fifteen', 'fifty'], speakerIds: ['us-f1', 'gb-m1'] },
  { id: 'number-16-60', words: ['sixteen', 'sixty'], speakerIds: ['ca-f1', 'us-m1'] },
  { id: 'number-17-70', words: ['seventeen', 'seventy'], speakerIds: ['gb-f1', 'au-m1'] },
  { id: 'number-18-80', words: ['eighteen', 'eighty'], speakerIds: ['ca-f1', 'gb-m1'] },
  { id: 'number-19-90', words: ['nineteen', 'ninety'], speakerIds: ['us-m1', 'gb-f1'] },
]

export const everydayNumbers: readonly LexiconRow[] = [
  ['forty', '40, ארבעים', 'בלי {u}: {four}, {fourteen}, אבל {forty}. ההטעמה בהתחלה.', 'My brother is forty today.', 'יותר מעשרים', 'פחות מעשרים'],
  ['fifteen', '15, חמש עשרה', 'הסוף ארוך ומוטעם. מ-{five} נשאר {fif}, בלי {ve}.', 'The bus leaves in fifteen minutes.', 'פחות מעשרים', 'יותר מעשרים'],
  ['fifty', '50, חמישים', 'ההתחלה מוטעמת והסוף קצר. בספק שואלים: {five zero?}', 'This shirt costs fifty dollars.', 'יותר מעשרים', 'פחות מעשרים'],
  ['quarter past', 'ורבע (בשעה)', 'הדקות קודם, והשעה אחריהן: {quarter past three} היא 3:15.', 'It is quarter past three.', 'אחרי השעה', 'לפני השעה'],
  ['half past', 'וחצי (בשעה)', '{half past three} היא 3:30. החצי תמיד שייך לשעה שעברה.', 'We eat at half past seven.', 'שלושים דקות', 'חמש עשרה דקות'],
  ['ten to six', 'עשרה לשש, 5:50', 'אחרי החצי סופרים מה שנשאר עד השעה הבאה, עם {to}.', 'The train leaves at ten to six.', 'לפני שש', 'אחרי שש'],
]

export const datesAndCodes: readonly LexiconRow[] = [
  ['fifth', 'חמישי, ה-5', 'ה-{ve} של {five} הופכת ל-{f}: {fif-th}. בכתב מקוצר: {5th}.', 'We live on the fifth floor.', 'מקום בתור', 'כמות'],
  ['twelfth', 'שנים עשר (בסדר), ה-12', 'גם כאן {ve} הופכת ל-{f}. בכתב מקוצר: {12th}.', 'My birthday is on the twelfth of May.', 'מקום בתור', 'כמות'],
  ['twenty-first', 'עשרים ואחד (בסדר), ה-21', 'רק החלק האחרון הופך לסידורי: {twenty-first}. בכתב: {21st}.', 'The party is on the twenty-first of June.', 'סוף החודש', 'תחילת החודש'],
  ['nineteen ninety-eight', '1998 (שנה)', 'שנה נחתכת לשני מספרים: 19 ואז 98. מ-2000 עד 2009 אומרים {two thousand five}.', 'I was born in nineteen ninety-eight.', 'לפני שנת 2000', 'אחרי שנת 2000'],
  ['double three', '33 (במספר טלפון)', 'ספרה כפולה בטלפון היא {double}, ואפס הוא {oh}.', 'My number ends in double three.', 'מכתיבים מספר', 'משלמים בקופה'],
]

/** Recorded once, for the ear training or as a word of the lexicon. */
export const numberClips: ReadonlyMap<string, string> = new Map([
  ...['forty', 'fifteen', 'fifty'].map((word) => [word, `hvpt/${word}_us-f1`] as const),
  ['thirteen', 'hvpt/thirteen_us-m1'],
  ['ninety', 'hvpt/ninety_gb-f1'],
  ...['half past', 'ten to six', 'twelfth', 'twenty-first', 'nineteen ninety-eight', 'double three'].map(
    (text) => [text, `words/${text.replaceAll(' ', '-')}`] as const,
  ),
])

export const numberPatterns: readonly PatternSource[] = [
  {
    id: 'numbers-prices',
    frame: "It's [nineteen ninety-nine]",
    contrastTipL1:
      'בעברית אומרים את כל המספר. באנגלית חותכים אותו לזוגות, במחיר ובשנה: {nineteen ninety-nine}, {nineteen ninety-eight}. בחדר ובטלפון אומרים ספרה אחר ספרה, ואפס הוא {oh}.',
    intro: {
      chunks: ["It's", 'nineteen', 'ninety-nine.'],
      slotIndices: [1, 2],
      meaningL1: 'זה עולה 19.99',
    },
    drills: [
      drill('המחיר: 19.99', "It's ___ ___.", ['ninety-nine', 'nineteen', 'ninety', 'nineteenth'], 'nineteen|ninety-nine'),
      drill('המחיר: 2.50', "That's ___ ___, please.", ['fifteen', 'two', 'fifty', 'second'], 'two|fifty'),
      drill('שנת 1998', 'She was born in ___ ___.', ['ninety-eight', 'nineteen', 'one thousand', 'eighty-nine'], 'nineteen|ninety-eight'),
      drill('שנת 2005', 'We moved here in ___ five.', ['twenty', 'two thousand', 'two thousands'], 'two thousand'),
      drill('חדר 402', "I'm in room ___ ___ ___.", ['oh', 'four', 'two', 'forty', 'second'], 'four|oh|two'),
    ],
    imitations: [
      imitation('In twenty twenty-six it cost nineteen ninety-nine.', 'כמה זה עלה?', ['19.90', '19.99'], 1),
      imitation('My number is oh five, double three, nine.', 'מה המספר?', ['05339', '05239'], 0),
    ],
  },
  {
    id: 'clock-and-dates',
    frame: "It's [quarter past] three",
    contrastTipL1:
      'בעברית השעה באה קודם: ״חמש ועשרה״. באנגלית הדקות קודם: {ten past five}. אחרי החצי סופרים מה שנשאר: {ten to six}. ובתאריך המספר סידורי: {the third of May}.',
    intro: {
      chunks: ["It's", 'quarter past', 'three.'],
      slotIndices: [1],
      meaningL1: 'השעה שלוש ורבע',
    },
    drills: [
      drill('השעה 3:15', "It's ___ ___ three.", ['past', 'quarter', 'to', 'fifteen'], 'quarter|past'),
      drill('השעה 5:50', "It's ten ___ ___.", ['six', 'to', 'past', 'five'], 'to|six'),
      drill('השעה 7:30', 'The bus leaves at half ___ ___.', ['eight', 'past', 'to', 'seven'], 'past|seven'),
      drill('ה-3 במאי', 'My birthday is on the ___ of May.', ['three', 'third', 'thirteenth'], 'third'),
      drill('קומה 12', 'The office is on the ___ floor.', ['twelve', 'twentieth', 'twelfth'], 'twelfth'),
    ],
    imitations: [
      imitation('The meeting starts at quarter past three.', 'מתי הישיבה מתחילה?', ['14:45', '15:15'], 1),
      imitation('Come on the twenty-first, at ten to six.', 'מתי צריך לבוא?', ['ב-21 לחודש, ב-17:50', 'ב-21 לחודש, ב-18:10'], 0),
    ],
  },
]

export const numberCard: FoundationSource = {
  id: 'numbers-and-clock',
  trackId: 'patterns',
  targetTrackLevel: 3,
  titleL1: 'מספרים, מחירים, שנים ושעות',
  summaryL1: '{-teen} מול {-ty}, מחיר בשני חלקים, ושעון שסופר לאחור.',
  relatedTags: [
    ...numberPairs.map(({ id }) => `sound:${id}`),
    'trap:number', 'pattern:numbers-prices', 'pattern:clock-and-dates',
  ],
  explanationBlocks: [
    {
      ruleL1: '{-teen} ארוכה ומוטעמת. ב-{-ty} ההתחלה מוטעמת והסוף קצר.',
      examples: [
        { target: 'fif[teen]', glossL1: '15, חמש עשרה' },
        { target: '[fif]ty', glossL1: '50, חמישים' },
      ],
    },
    {
      ruleL1: 'מחיר ושנה נחתכים לשני מספרים, בלי ״ו...״.',
      examples: [
        { target: '[nineteen] ninety-nine', glossL1: 'מחיר: 19.99' },
        { target: '[nineteen] ninety-eight', glossL1: 'שנת 1998' },
      ],
    },
    {
      ruleL1: 'בטלפון ובחדר מכתיבים ספרות. אפס הוא {oh}, וספרה כפולה היא {double}.',
      examples: [
        { target: 'room four [oh] two', glossL1: 'חדר 402' },
        { target: '[double] three', glossL1: 'ספרות 33' },
      ],
    },
    {
      ruleL1: 'עד החצי {past}, ואחריו {to} עם השעה הבאה. בתאריך ובקומה המספר סידורי: {1st}, {2nd}, {3rd}, {5th}.',
      examples: [
        { target: 'quarter [past] three', glossL1: 'השעה 3:15' },
        { target: 'ten [to] six', glossL1: 'השעה 5:50' },
        { target: 'twenty-[first]', glossL1: 'ה-21 לחודש' },
      ],
    },
  ],
  hebrewContrastL1:
    'בעברית 13 ו-30 נשמעים שונים לגמרי. באנגלית ההבדל הוא רק טעם ואורך, וגם ילידי השפה שואלים שוב.',
  drills: [
    { type: 'sound_pick', promptL1: 'איזה מספר שמעתם?', word: 'thirteen', options: ['thirty', 'thirteen'], answer: 1 },
    { type: 'sound_pick', promptL1: 'איזה מספר שמעתם?', word: 'fifty', options: ['fifty', 'fifteen'], answer: 0 },
    { type: 'sound_pick', promptL1: 'איזה מספר שמעתם?', word: 'ninety', options: ['nineteen', 'ninety'], answer: 1 },
    { type: 'slot_build', cueL1: 'השעה 5:50', frame: "It's ten ___ ___.", tiles: ['five', 'to', 'past', 'six'], acceptedVariants: [['to', 'six']] },
    { type: 'slot_build', cueL1: 'ה-21 לחודש', frame: 'the ___', tiles: ['twenty-one', 'twenty-first', 'twentieth-one'], acceptedVariants: [['twenty-first']] },
  ],
}

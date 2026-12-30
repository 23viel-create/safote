import type { HvptPair } from '../../types'
import { type FoundationSource, build, example, hear } from './foundationSourceTypes'
import { type PatternSource, drill, heardForm, imitate } from './patternSourceTypes'

/**
 * Numbers, prices and the clock (Milestone 5.5b), added next to what was there. A text that is
 * already recorded for one use is shared by the others through `numberClips`.
 */

/** The two people in their own pitch. `deux` alone already has them from another pair. */
const speakerIds = ['fr-f1', 'fr-m1']

export const numberPairs: readonly HvptPair[] = [
  { id: 'number-2-12', words: ['deux euros', 'douze euros'], speakerIds },
  { id: 'number-2-link', words: ['deux', 'deux euros'], speakerIds },
  { id: 'number-6-10', words: ['six euros', 'dix euros'], speakerIds },
  { id: 'number-6-link', words: ['six euros', 'six livres'], speakerIds },
  { id: 'number-9-link', words: ['neuf euros', 'neuf heures'], speakerIds },
  { id: 'number-20-22', words: ['vingt', 'vingt-deux'], speakerIds },
]

/** In the format of `lexiconSources.ts`. */
export const numberRows = {
  tier1: `
cinq | cinq | number | 5, חמש | סֶ~ק | ה-{q} נשמעת כשהמספר לבד. לפני עיצור רבים מוותרים עליה. | Il est cinq heures. | פחות משבע/יותר משבע | 0
six | six | number | 6, שש | סִיס | שלוש צורות: לבד {-s}, לפני תנועה {-z}, ולפני עיצור כלום: {si livres}. | Il est six heures. | יותר משבע/פחות משבע | 1
huit | huit | number | 8, שמונה | וִויט | ה-{t} נעלמת לפני עיצור: {huit livres}. | Il est huit heures. | יותר משבע/פחות משבע | 0
neuf | neuf | number | 9, תשע | נֶוּף | רק ב-{neuf heures} ו-{neuf ans} ה-{f} הופכת ל-{v}. | Il est neuf heures. | פחות משבע/יותר משבע | 1
dix | dix | number | 10, עשר | דִיס | כמו {six}: {dis}, {diz}, {di}, לפי מה שבא אחריה. | Il est dix heures. | יותר משבע/פחות משבע | 0
cent | cent | number | 100, מאה | סָ~ | נשמעת בדיוק כמו {sans}, ״בלי״. ההקשר מחליט. | Ça fait cent euros. | פחות משמונים/יותר משמונים | 1
midi | midi | number | 12:00 בצהריים | מִידִי | בצרפתית לא אומרים ״שתים עשרה״ בצהריים, אלא {midi}. | On mange à midi. | אור/חושך | 0
minuit | minuit | number | חצות, 00:00 | מִינְוִוי | ה-{t} שותקת. | Il est minuit. | אור/חושך | 1
quatorze | quatorze | number | 14, ארבע עשרה | קָטוֹרְז | בשעון של 24 זו גם השעה שתיים בצהריים. | Il est quatorze heures. | פחות מעשרים/יותר מעשרים | 0
`,
  tier2: `
vingt-et-un | vingt‿et un | number | 21, עשרים ואחת | וֶ~ טֶה אֶ~ | רק באחת אומרים {et}, וה-{t} של {vingt} נשמעת. ב-22 אין {et}: {vingt-deux}. | Elle a vingt‿et un ans. | יותר מעשרים/פחות מעשרים | 0
soixante-dix | soixante-dix | number | 70, שבעים | סוּאָסָ~ט דִיס | שישים ועשר. ה-{x} באמצע נשמעת {s}. | Mon père a soixante-dix ans. | פחות משמונים/יותר משמונים | 0
soixante-et-onze | soixante et onze | number | 71, שבעים ואחת | סוּאָסָ~ט אֶה אוֹ~ז | שישים ואחת עשרה. ממשיכים כך עד 79, שישים ותשע עשרה. | Il a soixante et onze ans. | יותר משמונים/פחות משמונים | 1
quatre-vingts | quatre-vin(g)ts | number | 80, שמונים | קָטְר וֶ~ | ״ארבע עשרים״, 4 כפול 20. ה-{s} נעלמת כשיש המשך: {quatre-vingt-un}. | Ça fait quatre-vingts euros. | יותר משבעים/פחות משבעים | 0
quatre-vingt-dix | quatre-vingt-dix | number | 90, תשעים | קָטְר וֶ~ דִיס | ״ארבע עשרים ועשר״. כאן ה-{t} של {vingt} שותקת תמיד. | Il a quatre-vingt-dix ans. | פחות משבעים/יותר משבעים | 1
quatre-vingt-quinze | quatre-vingt-quinze | number | 95, תשעים וחמש | קָטְר וֶ~ קֶ~ז | ״ארבע עשרים וחמש עשרה״. אל תכתבו 80 לפני ששמעתם את הסוף. | Ça fait quatre-vingt-quinze euros. | יותר משבעים/פחות משבעים | 0
`,
}

/** Recorded once, for the ear training or as a word of the lexicon. */
export const numberClips: ReadonlyMap<string, string> = new Map([
  ...['deux', 'douze', 'six', 'dix', 'neuf'].map(
    (word) => [`${word} euros`, `hvpt/${word}-euros_fr-f1`] as const,
  ),
  ['six livres', 'hvpt/six-livres_fr-m1'],
  ['neuf heures', 'hvpt/neuf-heures_fr-m1'],
  ['six', 'words/six'],
  ['midi', 'words/midi'],
  ['soixante-dix', 'words/soixante-dix'],
  ['quatre-vingts', 'words/quatre-vingts'],
  ['quatre-vingt-quinze', 'words/quatre-vingt-quinze'],
])

export const numberPatterns: readonly PatternSource[] = [
  {
    id: 'nombres-prix',
    frame: 'Ça fait [douze euros cinquante]',
    contrastTipL1: '{euros} עומדת במקום הפסיק, ואין ״ו...״: {douze euros cinquante}. מ-70 ממשיכים לספור מ-60, ומ-80 עד 99 מארבע פעמים עשרים.',
    intro: {
      chunks: ['Ça fait', 'douze euros', 'cinquante'],
      slotIndices: [1, 2],
      meaningL1: 'זה יוצא שנים עשר אירו וחמישים',
      ...heardForm(['Ça fait douze euros cinquante', 'סָה פֶה דוּזֶוּרוֹ סֶ~קָ~ט']),
    },
    drills: [
      drill('המחיר: 12,50 אירו', 'Ça fait douze ___ ___.', ['cinquante', 'euros', 'virgule', 'et'], 'euros', 'cinquante'),
      drill('בן 71', 'Il a soixante et ___ ans.', ['un', 'dix', 'onze'], 'onze'),
      drill('בת 95', 'Elle a ___ ans.', ['quatre-vingt-cinq', 'quatre-vingt-quinze', 'soixante-quinze'], 'quatre-vingt-quinze'),
      drill('בן 21', 'Il a ___ ans.', ['vingt-un', 'vingt et un', 'vingt et onze'], 'vingt et un'),
      drill('המחיר: 80 אירו', 'Ça fait ___ euros.', ['quatre-vingt-dix', 'soixante-vingt', 'quatre-vingts'], 'quatre-vingts'),
    ],
    imitations: [
      imitate('Ça fait douze euros cinquante.', 'מה המחיר?', ['12,50 אירו', '2,50 אירו'], 0, ['Ça fait douze euros cinquante.', 'סָה פֶה דוּזֶוּרוֹ סֶ~קָ~ט']),
      imitate("C'est le zéro six, douze, trente-quatre, cinquante-six, soixante-dix-huit.", 'איך נגמר מספר הטלפון?', ['בספרות 68', 'בספרות 78'], 1),
    ],
  },
  {
    id: 'heure-vingt-quatre',
    frame: 'Le rendez-vous est à [quatorze heures trente]',
    contrastTipL1: 'תורים, רכבות וסרטים הולכים לפי שעון של 24: {quatorze heures trente}. בשיחה חופשית: {trois heures et quart}, {trois heures moins le quart}. ל-12 יש שני שמות: {midi} ו-{minuit}.',
    intro: {
      chunks: ['Le rendez-vous est à', 'quatorze heures', 'trente'],
      slotIndices: [1, 2],
      meaningL1: 'הפגישה ב-14:30',
    },
    drills: [
      drill('ב-14:30', 'à ___ heures trente', ['quatre', 'quatorze', 'quarante'], 'quatorze'),
      drill('השעה 2:45', 'Il est trois heures ___.', ['et quart', 'moins le quart', 'et demie'], 'moins le quart'),
      drill('השעה 3:15', 'Il est trois heures ___.', ['moins le quart', 'quart', 'et quart'], 'et quart'),
      drill('ב-12:00 בצהריים', 'On mange à ___.', ['minuit', 'midi', 'douze'], 'midi'),
      drill('ב-21:00', 'Le film est à ___ heures.', ['vingt-un', 'vingt et onze', 'vingt et une'], 'vingt et une'),
    ],
    imitations: [
      imitate('Le train part à quatorze heures trente.', 'מתי הרכבת יוצאת?', ['בשתיים וחצי בצהריים', 'בארבע וחצי אחר הצהריים'], 0),
      imitate('Il est trois heures moins le quart.', 'מה השעה?', ['שלוש ורבע', 'רבע לשלוש'], 1, ["Il est trois heures moins l'quart.", 'אִילֶה טְרוּאָה זֶוּר מוּאֶ~ לְקָאר']),
    ],
  },
]

export const numberCard: FoundationSource = {
  id: 'nombres-et-heures',
  trackId: 'patterns',
  targetTrackLevel: 3,
  titleL1: 'מספרים, מחירים ושעות',
  summaryL1: 'למה 95 הוא ״ארבע עשרים וחמש עשרה״, ולמה 6 נשמע בשלוש צורות.',
  relatedTags: [
    ...numberPairs.map(({ id }) => `sound:${id}`),
    'trap:number', 'pattern:nombres-prix', 'pattern:heure-vingt-quatre',
  ],
  explanationBlocks: [
    {
      ruleL1: 'עד 69 הכול רגיל. 70 הוא ״שישים ועשר״, 80 ״ארבע עשרים״, ו-90 ״ארבע עשרים ועשר״. מתרגלים כמילה שלמה, לא כחשבון.',
      examples: [
        example('soixante-[dix]', '70, ״שישים ועשר״'),
        example('[quatre]-vingts', '80, ״ארבע עשרים״'),
        example('quatre-vingt-[quinze]', '95, ״ארבע עשרים וחמש עשרה״'),
      ],
    },
    {
      ruleL1: 'המילה הבאה קובעת איך נשמע סוף המספר. כך ב-5, ב-6, ב-8 וב-10, וב-{neuf heures} ה-{f} הופכת ל-{v}. {cent} נשמעת כמו {sans}.',
      examples: [
        example('si[x]', '6 לבד', 'סִיס'),
        example('si[x]‿euros', '6 אירו', 'סִי זֶוּרוֹ'),
        example('six [l]ivres', '6 ספרים', 'סִי לִיבְר'),
        example('neu[f]‿heures', 'השעה 9', 'נֶוּ וֶוּר'),
      ],
    },
    {
      ruleL1: 'במחיר יש פסיק ולא נקודה, ובקול {euros} יושבת במקומו. טלפון נאמר בזוגות: 06, 12, 34.',
      examples: [
        example('douze euros [cinquante]', '12,50 אירו'),
        example('[zéro six], douze, trente-quatre', 'תחילת מספר טלפון: 06-12-34'),
      ],
    },
    {
      ruleL1: 'בלוחות זמנים השעון הוא של 24. הצהריים והחצות הם {midi} ו-{minuit}.',
      examples: [example('[quatorze] heures trente', 'השעה 14:30'), example('[midi]', '12:00 בצהריים')],
    },
  ],
  hebrewContrastL1: 'בעברית שומעים ״תשעים״ ויודעים. כאן שומעים ״ארבע״ והמספר עוד לא נגמר, ולכן כותבים רק אחרי שהדובר סיים.',
  drills: [
    hear('douze euros', ['deux euros', 'douze euros']),
    hear('six euros', ['six euros', 'dix euros']),
    build('המחיר: 95 אירו', '___ euros', ['quatre-vingt-cinq', 'quatre-vingt-quinze', 'soixante-quinze'], 'quatre-vingt-quinze'),
    build('המחיר: 12,50 אירו', 'douze ___ ___', ['cinquante', 'euros', 'virgule'], 'euros', 'cinquante'),
    build('ב-14:30', 'à ___ heures trente', ['quarante', 'quatorze', 'quatre'], 'quatorze'),
  ],
}

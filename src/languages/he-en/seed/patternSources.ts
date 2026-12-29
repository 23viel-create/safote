import type { ChunkSlotDrill, ImitationSentence, SentencePatternItem } from '../../types'

/** Pattern content without audio URLs, so that the audio generator can read it. */
export interface PatternSource extends Omit<SentencePatternItem, 'intro' | 'drills' | 'imitations'> {
  intro: Omit<SentencePatternItem['intro'], 'audioUrl'>
  drills: readonly Omit<ChunkSlotDrill, 'id'>[]
  imitations: readonly Omit<ImitationSentence, 'id' | 'audioUrl'>[]
}

export const patternIntroPath = (id: string) => `patterns/${id}_intro`
export const patternImitationPath = (id: string, index: number) => `patterns/${id}_eit${index + 1}`

/** In teaching order: common and concrete first, the easily confused pair last. */
export const patternSources: readonly PatternSource[] = [
  {
    id: 'it-depends-on',
    frame: 'It depends on [X]',
    contrastTipL1: 'בעברית אומרים ״תלוי ב...״, אבל באנגלית זה תמיד {depend on}, לא {depend in}.',
    intro: {
      chunks: ['It depends on', 'the weather.'],
      slotIndices: [1],
      meaningL1: 'זה תלוי במזג האוויר.',
    },
    drills: [
      {
        cueL1: 'זה תלוי במחיר.',
        frame: 'It ___ ___ the price.',
        tiles: ['in', 'depends', 'on', 'depend'],
        acceptedVariants: [['depends', 'on']],
      },
      {
        cueL1: 'ההחלטה תלויה בך.',
        frame: 'The decision ___ ___.',
        tiles: ['on you', 'is depend', 'in you', 'depends'],
        acceptedVariants: [['depends', 'on you']],
      },
      {
        cueL1: 'זה לא תלוי בי.',
        frame: 'It ___ ___ me.',
        tiles: ["isn't depend", 'on', "doesn't depend", 'in'],
        acceptedVariants: [
          ["doesn't depend", 'on'],
          ['does not depend', 'on'],
        ],
      },
      {
        cueL1: 'במה זה תלוי?',
        frame: 'What does it ___ ___?',
        tiles: ['depends', 'on', 'in', 'depend'],
        acceptedVariants: [['depend', 'on']],
      },
      {
        cueL1: 'זה תלוי במה שהיא תגיד.',
        frame: 'It depends ___ ___ she says.',
        tiles: ['what', 'in', 'on', 'that'],
        acceptedVariants: [['on', 'what']],
      },
    ],
    imitations: [
      {
        sentence: 'It depends on how much time we have.',
        questionL1: 'במה זה תלוי?',
        options: ['בזמן', 'בכסף'],
        answer: 0,
      },
      {
        sentence: 'The price depends on the size of the room.',
        questionL1: 'מה קובע את המחיר?',
        options: ['מיקום החדר', 'גודל החדר'],
        answer: 1,
      },
    ],
  },
  {
    id: 'there-is-are',
    frame: 'There is / There are [X]',
    contrastTipL1:
      'ל״יש״ יש שתי צורות: {there is} לדבר אחד, {there are} לכמה. לא מתחילים ב-{have} או ב-{it has}.',
    intro: {
      chunks: ['There are', 'two keys', 'on the table.'],
      slotIndices: [1],
      meaningL1: 'יש שני מפתחות על השולחן.',
    },
    drills: [
      {
        cueL1: 'יש רק בעיה אחת.',
        frame: '___ only ___ problem.',
        tiles: ['one', 'There are', 'It has', 'There is'],
        acceptedVariants: [
          ['There is', 'one'],
          ["There's", 'one'],
        ],
      },
      {
        cueL1: 'יש הרבה אנשים בחוץ.',
        frame: '___ ___ people outside.',
        tiles: ['There is', 'many', 'There are', 'much'],
        acceptedVariants: [
          ['There are', 'many'],
          ['There are', 'a lot of'],
          ['There are', 'lots of'],
        ],
      },
      {
        cueL1: 'אין זמן.',
        frame: '___ ___ time.',
        tiles: ['not', 'There is', 'no', 'There are'],
        acceptedVariants: [
          ['There is', 'no'],
          ["There's", 'no'],
          ["There isn't", 'any'],
          ['There is not', 'any'],
        ],
      },
      {
        cueL1: 'יש מסעדה קרובה?',
        frame: '___ ___ a restaurant nearby?',
        tiles: ['there', 'Have', 'Is', 'it'],
        acceptedVariants: [['Is', 'there']],
      },
      {
        cueL1: 'היו שלושה ילדים בפארק.',
        frame: '___ ___ three children in the park.',
        tiles: ['was', 'There', 'It', 'were'],
        acceptedVariants: [['There', 'were']],
      },
    ],
    imitations: [
      {
        sentence: 'There is a small kitchen next to the office.',
        questionL1: 'מה נמצא ליד המשרד?',
        options: ['מקום לבשל', 'מקום לישון'],
        answer: 0,
      },
      {
        sentence: 'There are only two seats left.',
        questionL1: 'כמה מקומות נשארו?',
        options: ['הרבה', 'כמעט כלום'],
        answer: 1,
      },
    ],
  },
  {
    id: 'its-a-adj-noun',
    frame: "It's a [adj] [noun]",
    contrastTipL1:
      'בעברית אומרים ״זה רעיון טוב״. באנגלית חייבים גם {is} וגם {a}, והתואר בא לפני שם העצם.',
    intro: {
      chunks: ["It's a", 'good', 'idea.'],
      slotIndices: [1, 2],
      meaningL1: 'זה רעיון טוב.',
    },
    drills: [
      {
        cueL1: 'זו עיר קטנה.',
        frame: "It's ___ ___.",
        tiles: ['city', 'small', 'a small', 'a city'],
        acceptedVariants: [
          ['a small', 'city'],
          ['a little', 'city'],
          ['a small', 'town'],
        ],
      },
      {
        cueL1: 'זה סיפור מעניין.',
        frame: "It's ___ ___ story.",
        tiles: ['a', 'interesting', 'an', 'interested'],
        acceptedVariants: [['an', 'interesting']],
      },
      {
        cueL1: 'היא מורה טובה.',
        frame: '___ ___ good teacher.',
        tiles: ['She', 'a', "She's", 'the'],
        acceptedVariants: [
          ["She's", 'a'],
          ['She is', 'a'],
        ],
      },
      {
        cueL1: 'זו לא שאלה קשה.',
        frame: "It's ___ ___ question.",
        tiles: ['hard', 'not', 'a hard', 'not a'],
        acceptedVariants: [
          ['not a', 'hard'],
          ['not', 'a hard'],
          ['not a', 'difficult'],
          ['not', 'a difficult'],
        ],
      },
      {
        cueL1: 'זה היה יום ארוך.',
        frame: 'It ___ ___ day.',
        tiles: ['long', 'was', 'a long', 'is'],
        acceptedVariants: [['was', 'a long']],
      },
    ],
    imitations: [
      {
        sentence: "It's a quiet street with a small park.",
        questionL1: 'איך הרחוב?',
        options: ['רועש', 'רגוע'],
        answer: 1,
      },
      {
        sentence: "She's a good doctor, but she's very busy.",
        questionL1: 'קל לקבוע אליה תור?',
        options: ['כנראה לא', 'כנראה כן'],
        answer: 0,
      },
    ],
  },
  {
    id: 'make-a',
    frame: 'make a [decision / mistake / plan]',
    contrastTipL1: 'בעברית ״עושים״ טעות ו״מקבלים״ החלטה. באנגלית אומרים {make} בשני המקרים, לא {do}.',
    intro: {
      chunks: ['We need to', 'make a', 'decision.'],
      slotIndices: [2],
      meaningL1: 'אנחנו צריכים לקבל החלטה.',
    },
    drills: [
      {
        cueL1: 'עשיתי טעות.',
        frame: 'I ___ ___.',
        tiles: ['did', 'a mistake', 'made', 'mistake'],
        acceptedVariants: [['made', 'a mistake']],
      },
      {
        cueL1: 'בואו נעשה תוכנית.',
        frame: "Let's ___ ___.",
        tiles: ['a plan', 'do', 'plan', 'make'],
        acceptedVariants: [['make', 'a plan']],
      },
      {
        cueL1: 'הם קיבלו החלטה קשה.',
        frame: 'They ___ ___ decision.',
        tiles: ['got', 'a hard', 'hard', 'made'],
        acceptedVariants: [
          ['made', 'a hard'],
          ['made', 'a difficult'],
          ['made', 'a tough'],
        ],
      },
      {
        cueL1: 'כולם עושים טעויות.',
        frame: 'Everyone ___ ___.',
        tiles: ['mistakes', 'does', 'makes', 'mistake'],
        acceptedVariants: [['makes', 'mistakes']],
      },
      {
        cueL1: 'אפשר להציע הצעה?',
        frame: 'Can I ___ ___?',
        tiles: ['do', 'a suggestion', 'suggestion', 'make'],
        acceptedVariants: [['make', 'a suggestion']],
      },
    ],
    imitations: [
      {
        sentence: 'I made a mistake, so I had to start again.',
        questionL1: 'מה קרה בסוף?',
        options: ['התחלה מחדש', 'הכול המשיך כרגיל'],
        answer: 0,
      },
      {
        sentence: 'She made a plan before the meeting.',
        questionL1: 'היא הגיעה מוכנה?',
        options: ['לא', 'כן'],
        answer: 1,
      },
    ],
  },
  {
    id: 'have-been-for',
    frame: "I've been [V-ing] for [duration]",
    contrastTipL1:
      'בעברית אומרים בהווה ״אני מחכה כבר שעה״. באנגלית מה שהתחיל קודם ונמשך הוא {I have been waiting}, לא {I wait}.',
    intro: {
      chunks: ["I've been", 'waiting', 'for', 'an hour.'],
      slotIndices: [1, 3],
      meaningL1: 'אני מחכה כבר שעה.',
    },
    drills: [
      {
        cueL1: 'אנחנו לומדים אנגלית כבר שנה.',
        frame: "We've been ___ English ___ a year.",
        tiles: ['since', 'learning', 'learn', 'for'],
        acceptedVariants: [
          ['learning', 'for'],
          ['studying', 'for'],
        ],
      },
      {
        cueL1: 'הם גרים כאן כבר עשר שנים.',
        frame: 'They ___ here ___ ten years.',
        tiles: ['for', 'live', 'have been living', 'from'],
        acceptedVariants: [
          ['have been living', 'for'],
          ["'ve been living", 'for'],
          ['have lived', 'for'],
        ],
      },
      {
        cueL1: 'היא עובדת מהבית כבר חודשיים.',
        frame: 'She ___ ___ from home for two months.',
        tiles: ['is', 'working', 'has been', 'works'],
        acceptedVariants: [
          ['has been', 'working'],
          ['has', 'worked'],
          ['has', 'been working'],
        ],
      },
      {
        cueL1: 'כמה זמן אתם כבר מחכים?',
        frame: 'How long ___ ___ waiting?',
        tiles: ['are you', 'been', 'be', 'have you'],
        acceptedVariants: [['have you', 'been']],
      },
      {
        cueL1: 'יורד גשם כבר שלושה ימים.',
        frame: "It's ___ ___ for three days.",
        tiles: ['raining', 'be', 'rain', 'been'],
        acceptedVariants: [['been', 'raining']],
      },
    ],
    imitations: [
      {
        sentence: "I've been working on this project for three weeks.",
        questionL1: 'העבודה כבר הסתיימה?',
        options: ['כן', 'עדיין לא'],
        answer: 1,
      },
      {
        sentence: "We've been living here for ten years.",
        questionL1: 'איפה הם גרים היום?',
        options: ['באותו מקום', 'במקום אחר'],
        answer: 0,
      },
    ],
  },
  {
    id: 'used-to',
    frame: 'used to [V] / be used to [V-ing]',
    contrastTipL1:
      '{I used to work}: עבדתי פעם, וכבר לא. {I am used to working}: לעבוד זה דבר שאני כבר בהרגל שלו.',
    intro: {
      chunks: ['We used to', 'live in the city.', "Now we're used to", 'living here.'],
      slotIndices: [1, 3],
      meaningL1: 'פעם גרנו בעיר. עכשיו אנחנו רגילים לגור כאן.',
    },
    drills: [
      {
        cueL1: 'פעם שיחקנו כאן.',
        frame: 'We ___ ___ here.',
        tiles: ['playing', 'used to', 'play', 'are used to'],
        acceptedVariants: [['used to', 'play']],
      },
      {
        cueL1: 'היא רגילה לקום מוקדם.',
        frame: 'She ___ ___ up early.',
        tiles: ['get', 'is used to', 'used to', 'getting'],
        acceptedVariants: [
          ['is used to', 'getting'],
          ["'s used to", 'getting'],
          ['is used to', 'waking'],
        ],
      },
      {
        cueL1: 'פעם הייתה כאן חנות.',
        frame: 'There ___ ___ a shop here.',
        tiles: ['be', 'being', 'used to', 'is used to'],
        acceptedVariants: [['used to', 'be']],
      },
      {
        cueL1: 'אנחנו רגילים לעבוד בלילה.',
        frame: "We're ___ ___ at night.",
        tiles: ['working', 'use to', 'work', 'used to'],
        acceptedVariants: [['used to', 'working']],
      },
      {
        cueL1: 'פעם שתיתי יותר קפה.',
        frame: 'I ___ ___ more coffee.',
        tiles: ['am used to', 'drinking', 'drink', 'used to'],
        acceptedVariants: [['used to', 'drink']],
      },
    ],
    imitations: [
      {
        sentence: 'He used to smoke, but he stopped last year.',
        questionL1: 'הוא מעשן היום?',
        options: ['כבר לא', 'עדיין כן'],
        answer: 0,
      },
      {
        sentence: "I'm used to working with a lot of noise.",
        questionL1: 'הרעש מפריע?',
        options: ['כן, מאוד', 'לא במיוחד'],
        answer: 1,
      },
    ],
  },
]

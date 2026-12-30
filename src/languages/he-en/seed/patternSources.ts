import type { ChunkSlotDrill, ImitationSentence, SentencePatternItem } from '../../types'
import { numberPatterns } from './numberSources'
import { advancedPatternSources } from './patternSourcesAdvanced'

/** Pattern content without audio URLs, so that the audio generator can read it. */
export interface PatternSource extends Omit<SentencePatternItem, 'intro' | 'drills' | 'imitations'> {
  intro: Omit<SentencePatternItem['intro'], 'audioUrl'>
  drills: readonly Omit<ChunkSlotDrill, 'id'>[]
  imitations: readonly Omit<ImitationSentence, 'id' | 'audioUrl'>[]
}

export const patternIntroPath = (id: string) => `patterns/${id}_intro`
export const patternImitationPath = (id: string, index: number) => `patterns/${id}_eit${index + 1}`

/** The first dozen, in teaching order: common and concrete first, the easily confused pair last. */
const firstPatternSources: readonly PatternSource[] = [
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
    id: 'did-you',
    frame: 'Did you [V]? / I didn\'t [V]',
    contrastTipL1:
      'אחרי {did} ו-{didn\'t} הפועל חוזר לצורת הבסיס: {Did you see}, לא {Did you saw}. העבר כבר נמצא ב-{did}.',
    intro: {
      chunks: ['Did you', 'see the news?', 'No, I didn\'t', 'have time.'],
      slotIndices: [1, 3],
      meaningL1: 'ראיתם את החדשות? לא, לא היה לי זמן.',
    },
    drills: [
      {
        cueL1: 'קנית חלב?',
        frame: '___ you ___ milk?',
        tiles: ['bought', 'Did', 'buy', 'Do'],
        acceptedVariants: [['Did', 'buy']],
      },
      {
        cueL1: 'לא ראיתי אותה.',
        frame: 'I ___ ___ her.',
        tiles: ['saw', 'didn\'t', 'see', 'don\'t'],
        acceptedVariants: [['didn\'t', 'see'], ['did not', 'see']],
      },
      {
        cueL1: 'הם התקשרו אתמול?',
        frame: '___ they ___ yesterday?',
        tiles: ['called', 'Did', 'call', 'Were'],
        acceptedVariants: [['Did', 'call']],
      },
      {
        cueL1: 'היא לא ענתה לי.',
        frame: 'She ___ ___ me.',
        tiles: ['wasn\'t', 'answered', 'didn\'t', 'answer'],
        acceptedVariants: [['didn\'t', 'answer'], ['did not', 'answer']],
      },
      {
        cueL1: 'לאן הלכתם?',
        frame: 'Where ___ you ___?',
        tiles: ['went', 'go', 'did', 'were'],
        acceptedVariants: [['did', 'go']],
      },
    ],
    imitations: [
      {
        sentence: 'Did you remember to close the window?',
        questionL1: 'על מה שואלים?',
        options: ['אם החלון נסגר', 'אם הדלת נסגרה'],
        answer: 0,
      },
      {
        sentence: 'I didn\'t know that you were at home.',
        questionL1: 'מה הוא לא ידע?',
        options: ['מתי לצאת', 'שמישהו בבית'],
        answer: 1,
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
    id: 'going-to-will',
    frame: 'I\'m going to [V] / I\'ll [V]',
    contrastTipL1:
      'תוכנית שכבר קיימת: {I\'m going to}. החלטה של הרגע: {I\'ll}. בעברית שתיהן פשוט עתיד.',
    intro: {
      chunks: ['I\'m going to', 'cook tonight.', 'Then I\'ll', 'bring the bread.'],
      slotIndices: [1, 3],
      meaningL1: 'אני מתכוון לבשל הערב. אז אני אביא את הלחם.',
    },
    drills: [
      {
        cueL1: 'אנחנו מתכננים לעבור דירה בקיץ.',
        frame: 'We\'re ___ ___ in the summer.',
        tiles: ['will', 'going to', 'move', 'moving to'],
        acceptedVariants: [['going to', 'move']],
      },
      {
        cueL1: 'הטלפון! אני אענה. (מחליטים עכשיו)',
        frame: 'The phone! ___ ___ it.',
        tiles: ['I\'m going to', 'get', 'I\'ll', 'getting'],
        acceptedVariants: [['I\'ll', 'get'], ['I\'ll', 'answer'], ['I will', 'get'], ['I will', 'answer']],
      },
      {
        cueL1: 'היא מתכוונת לחפש עבודה.',
        frame: 'She\'s ___ ___ for a job.',
        tiles: ['look', 'going to', 'will', 'looking'],
        acceptedVariants: [['going to', 'look']],
      },
      {
        cueL1: 'קר לך? אני אסגור את החלון.',
        frame: 'Are you cold? ___ ___ the window.',
        tiles: ['close', 'I\'ll', 'to close', 'I'],
        acceptedVariants: [['I\'ll', 'close'], ['I will', 'close'], ['I\'ll', 'shut']],
      },
      {
        cueL1: 'מה אתם מתכננים לעשות מחר?',
        frame: 'What are you ___ ___ tomorrow?',
        tiles: ['do', 'going to', 'will', 'to do'],
        acceptedVariants: [['going to', 'do']],
      },
    ],
    imitations: [
      {
        sentence: 'We\'re going to visit my parents this weekend.',
        questionL1: 'מתי הביקור?',
        options: ['בסוף השבוע', 'בחופשה הבאה'],
        answer: 0,
      },
      {
        sentence: 'Don\'t worry, I\'ll carry the heavy bags.',
        questionL1: 'מי יסחב את התיקים?',
        options: ['מי ששומע', 'מי שמדבר'],
        answer: 1,
      },
    ],
  },
  {
    id: 'should-could-might',
    frame: 'should / could / might [V]',
    contrastTipL1:
      'אחרי {should}, {could} ו-{might} הפועל בא מיד, בלי {to}: {You should rest}, לא {should to rest}.',
    intro: {
      chunks: ['You should', 'rest today.', 'It might', 'rain later.'],
      slotIndices: [1, 3],
      meaningL1: 'כדאי לכם לנוח היום. אולי ירד גשם אחר כך.',
    },
    drills: [
      {
        cueL1: 'כדאי לך לדבר איתה.',
        frame: 'You ___ ___ to her.',
        tiles: ['to talk', 'should', 'talk', 'should to'],
        acceptedVariants: [['should', 'talk'], ['should', 'speak']],
      },
      {
        cueL1: 'אולי נאחר.',
        frame: 'We ___ ___ late.',
        tiles: ['be', 'might', 'to be', 'might to'],
        acceptedVariants: [['might', 'be'], ['may', 'be'], ['could', 'be']],
      },
      {
        cueL1: 'אפשר ללכת ברגל. (הצעה)',
        frame: 'We ___ ___ there.',
        tiles: ['walk', 'could', 'to walk', 'could to'],
        acceptedVariants: [['could', 'walk'], ['can', 'walk']],
      },
      {
        cueL1: 'לא כדאי לו לעבוד כל כך הרבה.',
        frame: 'He ___ ___ so much.',
        tiles: ['doesn\'t should', 'to work', 'shouldn\'t', 'work'],
        acceptedVariants: [['shouldn\'t', 'work'], ['should not', 'work']],
      },
      {
        cueL1: 'אולי היא יודעת.',
        frame: 'She ___ ___.',
        tiles: ['knows', 'might', 'know', 'might to'],
        acceptedVariants: [['might', 'know'], ['may', 'know'], ['could', 'know']],
      },
    ],
    imitations: [
      {
        sentence: 'You should drink more water in the summer.',
        questionL1: 'מה ההמלצה?',
        options: ['לשתות יותר', 'לאכול פחות'],
        answer: 0,
      },
      {
        sentence: 'They might come back later this evening.',
        questionL1: 'הם חוזרים בוודאות?',
        options: ['כן, בוודאות', 'לא בטוח'],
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
    id: 'since-for',
    frame: 'since [point] / for [duration]',
    contrastTipL1:
      '{since} באה עם נקודת התחלה, ו-{for} עם משך זמן. בעברית ״מ״ ו״כבר״ מתחלפות בקלות, ואין כאן {from}.',
    intro: {
      chunks: ['I\'ve known her', 'since school.', 'I haven\'t seen her', 'for a month.'],
      slotIndices: [1, 3],
      meaningL1: 'אני מכיר אותה מבית הספר. לא ראיתי אותה כבר חודש.',
    },
    drills: [
      {
        cueL1: 'הוא כאן מיום ראשון.',
        frame: 'He\'s been here ___ ___.',
        tiles: ['Sunday', 'since', 'for', 'from'],
        acceptedVariants: [['since', 'Sunday']],
      },
      {
        cueL1: 'אנחנו מחכים כבר שעה.',
        frame: 'We\'ve been waiting ___ ___.',
        tiles: ['an hour', 'for', 'since', 'already'],
        acceptedVariants: [['for', 'an hour'], ['for', 'one hour']],
      },
      {
        cueL1: 'לא אכלתי מהבוקר.',
        frame: 'I haven\'t eaten ___ ___.',
        tiles: ['this morning', 'since', 'for', 'from'],
        acceptedVariants: [['since', 'this morning'], ['since', 'the morning']],
      },
      {
        cueL1: 'היא מורה כבר עשר שנים.',
        frame: 'She\'s been a teacher ___ ___.',
        tiles: ['ten years', 'since', 'for', 'from'],
        acceptedVariants: [['for', 'ten years'], ['for', '10 years']],
      },
      {
        cueL1: 'הם חברים מאז הצבא.',
        frame: 'They\'ve been friends ___ ___.',
        tiles: ['the army', 'for', 'since', 'from'],
        acceptedVariants: [['since', 'the army']],
      },
    ],
    imitations: [
      {
        sentence: 'I\'ve been awake since four in the morning.',
        questionL1: 'ממתי הוא ער?',
        options: ['מארבע בבוקר', 'מארבע אחר הצהריים'],
        answer: 0,
      },
      {
        sentence: 'We haven\'t talked for almost two years.',
        questionL1: 'כמה זמן הם לא דיברו?',
        options: ['כמעט שבועיים', 'כמעט שנתיים'],
        answer: 1,
      },
    ],
  },
  {
    id: 'comparatives',
    frame: '[adj]-er than / more [adj] than',
    contrastTipL1:
      'מילה קצרה מקבלת {er} בסוף, ומילה ארוכה באה עם {more}. אף פעם לא שתיהן יחד, ותמיד {than}, לא {from}.',
    intro: {
      chunks: ['The train is', 'faster than the bus,', 'but it is', 'more expensive.'],
      slotIndices: [1, 3],
      meaningL1: 'הרכבת מהירה יותר מהאוטובוס, אבל היא יקרה יותר.',
    },
    drills: [
      {
        cueL1: 'היא גבוהה ממני.',
        frame: 'She\'s ___ ___ me.',
        tiles: ['more tall', 'taller', 'from', 'than'],
        acceptedVariants: [['taller', 'than']],
      },
      {
        cueL1: 'הספר מעניין יותר מהסרט.',
        frame: 'The book is ___ ___ than the film.',
        tiles: ['interestinger', 'more', 'interesting', 'most'],
        acceptedVariants: [['more', 'interesting']],
      },
      {
        cueL1: 'היום קר יותר מאתמול.',
        frame: 'Today is ___ ___ yesterday.',
        tiles: ['than', 'colder', 'more cold', 'from'],
        acceptedVariants: [['colder', 'than']],
      },
      {
        cueL1: 'זה היה קל יותר ממה שחשבתי.',
        frame: 'It was ___ ___ I thought.',
        tiles: ['more easy', 'than', 'easier', 'from'],
        acceptedVariants: [['easier', 'than']],
      },
      {
        cueL1: 'הקפה כאן טוב יותר מאשר בבית.',
        frame: 'The coffee is ___ here ___ at home.',
        tiles: ['gooder', 'than', 'better', 'from'],
        acceptedVariants: [['better', 'than']],
      },
    ],
    imitations: [
      {
        sentence: 'The second question was harder than the first.',
        questionL1: 'איזו שאלה הייתה קשה יותר?',
        options: ['השנייה', 'הראשונה'],
        answer: 0,
      },
      {
        sentence: 'My new job is more interesting than the old one.',
        questionL1: 'איזו עבודה מעניינת יותר?',
        options: ['הישנה', 'החדשה'],
        answer: 1,
      },
    ],
  },
  {
    id: 'tell-say',
    frame: 'tell [person] / say [something]',
    contrastTipL1:
      '{tell} דורשת לומר למי: {tell me}. {say} הולכת עם מה שנאמר, ואם מוסיפים למי, אז עם {to}: {say to me}.',
    intro: {
      chunks: ['She told', 'me a story.', 'She said', 'it was true.'],
      slotIndices: [1, 3],
      meaningL1: 'היא סיפרה לי סיפור. היא אמרה שהוא אמיתי.',
    },
    drills: [
      {
        cueL1: 'הוא אמר לי לחכות.',
        frame: 'He ___ ___ to wait.',
        tiles: ['me', 'said', 'told', 'to me'],
        acceptedVariants: [['told', 'me']],
      },
      {
        cueL1: 'היא אמרה שהיא עייפה.',
        frame: 'She ___ ___ was tired.',
        tiles: ['she', 'told', 'said', 'me'],
        acceptedVariants: [['said', 'she']],
      },
      {
        cueL1: 'ספרו לנו על הטיול.',
        frame: '___ ___ about the trip.',
        tiles: ['us', 'Say', 'Tell', 'to us'],
        acceptedVariants: [['Tell', 'us']],
      },
      {
        cueL1: 'מה אמרת לה?',
        frame: 'What did you ___ ___?',
        tiles: ['tell', 'to her', 'say', 'said'],
        acceptedVariants: [['say', 'to her'], ['tell', 'her']],
      },
      {
        cueL1: 'אל תספרו לאף אחד.',
        frame: 'Don\'t ___ ___.',
        tiles: ['anyone', 'say', 'tell', 'to anyone'],
        acceptedVariants: [['tell', 'anyone'], ['tell', 'anybody']],
      },
    ],
    imitations: [
      {
        sentence: 'She told me that the shop was closed.',
        questionL1: 'מי שמע שהחנות סגורה?',
        options: ['מי שמדבר', 'מי שעובד בחנות'],
        answer: 0,
      },
      {
        sentence: 'He said he was sorry about the noise.',
        questionL1: 'על מה הוא התנצל?',
        options: ['על האיחור', 'על הרעש'],
        answer: 1,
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

export const patternSources = [...firstPatternSources, ...numberPatterns, ...advancedPatternSources]

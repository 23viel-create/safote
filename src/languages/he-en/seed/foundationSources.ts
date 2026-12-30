import { numberCard, numberClips } from './numberSources'
import type {
  FoundationBlock,
  FoundationBuildItem,
  FoundationCard,
  FoundationExample,
  SoundPickItem,
} from '../../types'

/** Card content without audio URLs, so that the audio generator can read it. */
export interface FoundationSource extends Omit<FoundationCard, 'order' | 'explanationBlocks' | 'drills'> {
  explanationBlocks: readonly (Omit<FoundationBlock, 'examples'> & {
    examples: readonly Omit<FoundationExample, 'audioUrl'>[]
  })[]
  drills: readonly (Omit<SoundPickItem, 'id' | 'audioUrl'> | Omit<FoundationBuildItem, 'id'>)[]
}

/**
 * The 13 foundation cards in teaching order: from letters to tenses.
 *
 * `targetTrackLevel` places a card on its track. The levels between cards come from telling
 * sounds apart, or from using sentence patterns.
 */
export const foundationSources: readonly FoundationSource[] = [
  {
    id: 'letters-consonants',
    trackId: 'letters_sounds',
    targetTrackLevel: 2,
    titleL1: 'אותיות ועיצורים בסיסיים',
    summaryL1: 'איזו אות עושה איזה צליל, ובמיוחד האותיות שמבלבלות.',
    relatedTags: ['sound:west-vest'],
    explanationBlocks: [
      {
        ruleL1: 'רוב העיצורים נשמעים כמו בעברית: {b}, {d}, {f}, {l}, {m}, {n}, {p}, {s}, {t}, {z}. ויש גם {y} כמו י׳, {qu} כמו ״קוו״ ו-{x} כמו ״קס״.',
        examples: [
          { target: '[y]es', glossL1: 'כן' },
          { target: '[qu]ick', glossL1: 'מהיר' },
          { target: 'bo[x]', glossL1: 'קופסה' },
        ],
      },
      {
        ruleL1: '{c} נשמעת כמו {k}. לפני {e}, {i} או {y} היא נשמעת כמו {s}.',
        examples: [
          { target: '[c]at', glossL1: 'חתול' },
          { target: '[c]ity', glossL1: 'עיר' },
          { target: '[k]ing', glossL1: 'מלך' },
        ],
      },
      {
        ruleL1: '{g} היא בדרך כלל ג׳ רגילה, כמו בגן. לפני {e} או {i} היא לפעמים כמו בג׳ירפה, ו-{j} תמיד כזאת.',
        examples: [
          { target: '[g]ood', glossL1: 'טוב' },
          { target: '[g]iant', glossL1: 'ענק' },
          { target: '[j]ob', glossL1: 'עבודה' },
        ],
      },
      {
        ruleL1: '{v}: השיניים נוגעות בשפה. {w}: רק שפתיים מעוגלות. {r}: הלשון לא נוגעת בכלום. {h}: נשיפה שתמיד צריך לשמוע.',
        examples: [
          { target: '[v]est', glossL1: 'גופייה' },
          { target: '[w]est', glossL1: 'מערב' },
          { target: '[r]ed', glossL1: 'אדום' },
          { target: '[h]eat', glossL1: 'חום' },
        ],
      },
    ],
    hebrewContrastL1: 'בעברית ו׳ משמשת גם ל-{v} וגם ל-{w}, ור׳ מגיעה מהגרון. באנגלית {vest} ו-{west} הן שתי מילים שונות.',
    drills: [
      {
        type: 'sound_pick',
        promptL1: 'איזו מילה שמעתם?',
        word: 'wine',
        options: ['vine', 'wine'],
        answer: 1,
      },
      {
        type: 'sound_pick',
        promptL1: 'הקשיבו ל-{city}. איזו מילה נפתחת באותו צליל?',
        word: 'city',
        options: ['sun', 'king'],
        answer: 0,
      },
      {
        type: 'sound_pick',
        promptL1: 'הקשיבו ל-{giant}. איזו מילה נפתחת באותו צליל?',
        word: 'giant',
        options: ['green', 'job'],
        answer: 1,
      },
      {
        type: 'sound_pick',
        promptL1: 'איזו מילה שמעתם?',
        word: 'jet',
        options: ['get', 'jet'],
        answer: 1,
      },
      {
        type: 'sound_pick',
        promptL1: 'איזו מילה שמעתם?',
        word: 'red',
        options: ['red', 'wed'],
        answer: 0,
      },
      {
        type: 'sound_pick',
        promptL1: 'איזו מילה שמעתם?',
        word: 'heat',
        options: ['heat', 'eat'],
        answer: 0,
      },
    ],
  },
  {
    id: 'short-vowels',
    trackId: 'letters_sounds',
    targetTrackLevel: 4,
    titleL1: 'תנועות קצרות',
    summaryL1: 'איך {a}, {e}, {i}, {o} ו-{u} נשמעות במילה קצרה.',
    relatedTags: ['sound:bad-bed'],
    explanationBlocks: [
      {
        ruleL1: 'תנועה אחת בין שני עיצורים נשמעת קצרה.',
        examples: [
          { target: 'c[a]t', glossL1: 'חתול' },
          { target: 'b[e]d', glossL1: 'מיטה' },
          { target: 's[i]t', glossL1: 'לשבת' },
          { target: 'h[o]t', glossL1: 'חם' },
          { target: 'c[u]p', glossL1: 'כוס' },
        ],
      },
      {
        ruleL1: 'ב-{a} הפה פתוח יותר מאשר ב-{e}.',
        examples: [
          { target: 'm[a]n', glossL1: 'גבר' },
          { target: 'm[e]n', glossL1: 'גברים' },
        ],
      },
      {
        ruleL1: '{i} קצרה ורפויה, ולא ״אי״ מתוחה. {u} קצרה היא מעין ״אַ״ קטנה וסתמית.',
        examples: [
          { target: 'sh[i]p', glossL1: 'אונייה' },
          { target: 'c[u]t', glossL1: 'לחתוך' },
        ],
      },
    ],
    hebrewContrastL1: 'בעברית יש רק חמש תנועות, אז {cat} ו-{cut} נשמעות לנו אותו דבר. באנגלית הפה פתוח לרווחה רק ב-{cat}.',
    drills: [
      {
        type: 'sound_pick',
        promptL1: 'איזו מילה שמעתם?',
        word: 'men',
        options: ['man', 'men'],
        answer: 1,
      },
      {
        type: 'sound_pick',
        promptL1: 'איזו מילה שמעתם?',
        word: 'cap',
        options: ['cap', 'cup'],
        answer: 0,
      },
      {
        type: 'sound_pick',
        promptL1: 'איזו מילה שמעתם?',
        word: 'hut',
        options: ['hot', 'hut'],
        answer: 1,
      },
      {
        type: 'sound_pick',
        promptL1: 'איזו מילה שמעתם?',
        word: 'bad',
        options: ['bad', 'bed'],
        answer: 0,
      },
      {
        type: 'sound_pick',
        promptL1: 'איזו מילה שמעתם?',
        word: 'sit',
        options: ['seat', 'sit'],
        answer: 1,
      },
      {
        type: 'slot_build',
        cueL1: 'חתול',
        frame: 'c___t',
        tiles: ['u', 'a', 'e'],
        acceptedVariants: [['a']],
      },
    ],
  },
  {
    id: 'consonant-pairs',
    trackId: 'letters_sounds',
    targetTrackLevel: 6,
    titleL1: 'צירופי עיצורים: {th}, {sh}, {ch}, {ph}, {wh}',
    summaryL1: 'שתי אותיות שהן צליל אחד.',
    relatedTags: ['sound:think-sink'],
    explanationBlocks: [
      {
        ruleL1: 'ב-{th} קצה הלשון יוצא מעט בין השיניים. לפעמים רק נושפים, ולפעמים מוסיפים קול.',
        examples: [
          { target: '[th]ink', glossL1: 'לחשוב' },
          { target: '[th]ree', glossL1: 'שלוש' },
          { target: '[th]is', glossL1: 'זה' },
          { target: 'mo[th]er', glossL1: 'אימא' },
        ],
      },
      {
        ruleL1: '{sh} היא ש׳, ו-{ch} היא צ׳ כמו בצ׳יפס.',
        examples: [
          { target: '[sh]op', glossL1: 'חנות' },
          { target: '[ch]air', glossL1: 'כיסא' },
        ],
      },
      {
        ruleL1: '{ph} היא פשוט {f}.',
        examples: [
          { target: '[ph]one', glossL1: 'טלפון' },
        ],
      },
      {
        ruleL1: '{wh} נשמעת כמו {w}. רק ב-{who} שומעים {h}.',
        examples: [
          { target: '[wh]en', glossL1: 'מתי' },
          { target: '[wh]o', glossL1: 'מי' },
        ],
      },
    ],
    hebrewContrastL1: 'בעברית אין {th}, ולכן {think} נשמעת אצלנו כמו {sink}, ו-{they} כמו {day}. הלשון בין השיניים פותרת את זה.',
    drills: [
      {
        type: 'sound_pick',
        promptL1: 'איזו מילה שמעתם?',
        word: 'think',
        options: ['sink', 'think'],
        answer: 1,
      },
      {
        type: 'sound_pick',
        promptL1: 'איזו מילה שמעתם?',
        word: 'they',
        options: ['they', 'day'],
        answer: 0,
      },
      {
        type: 'sound_pick',
        promptL1: 'איזו מילה שמעתם?',
        word: 'chair',
        options: ['share', 'chair'],
        answer: 1,
      },
      {
        type: 'sound_pick',
        promptL1: 'איזו מילה שמעתם?',
        word: 'ship',
        options: ['ship', 'chip'],
        answer: 0,
      },
      {
        type: 'sound_pick',
        promptL1: 'איזו מילה שמעתם?',
        word: 'mouth',
        options: ['mouse', 'mouth'],
        answer: 1,
      },
      {
        type: 'slot_build',
        cueL1: 'טלפון',
        frame: '___one',
        tiles: ['f', 'ph', 'wh'],
        acceptedVariants: [['ph']],
      },
    ],
  },
  {
    id: 'silent-e',
    trackId: 'letters_sounds',
    targetTrackLevel: 8,
    titleL1: 'תנועות ארוכות ו-{e} שלא שומעים',
    summaryL1: '{e} אחת בסוף משנה את כל המילה.',
    relatedTags: ['trap:silent_e', 'unit:quite'],
    explanationBlocks: [
      {
        ruleL1: '{e} בסוף מילה קצרה לא נשמעת. היא גורמת לתנועה שלפניה להישמע כמו שם האות.',
        examples: [
          { target: 'b[i]t', glossL1: 'קצת' },
          { target: 'b[i]t[e]', glossL1: 'לנשוך' },
          { target: 'h[o]p', glossL1: 'לקפץ' },
          { target: 'h[o]p[e]', glossL1: 'לקוות' },
          { target: 'c[a]p', glossL1: 'כובע' },
          { target: 'c[a]p[e]', glossL1: 'גלימה' },
        ],
      },
      {
        ruleL1: 'גם {u} משתנה.',
        examples: [
          { target: 'c[u]t', glossL1: 'לחתוך' },
          { target: 'c[u]t[e]', glossL1: 'חמוד' },
        ],
      },
      {
        ruleL1: 'כמה מילים נפוצות לא שומרות על הכלל.',
        examples: [
          { target: 'h[a]ve', glossL1: 'יש, להחזיק' },
          { target: 'g[i]ve', glossL1: 'לתת' },
        ],
      },
    ],
    hebrewContrastL1: 'בעברית כל תנועה נשמעת, ולכן קל לקרוא {hope} בשתי הברות. היא רק הברה אחת.',
    drills: [
      {
        type: 'sound_pick',
        promptL1: 'איזו מילה שמעתם?',
        word: 'cape',
        options: ['cap', 'cape'],
        answer: 1,
      },
      {
        type: 'sound_pick',
        promptL1: 'איזו מילה שמעתם?',
        word: 'hop',
        options: ['hop', 'hope'],
        answer: 0,
      },
      {
        type: 'sound_pick',
        promptL1: 'איזו מילה שמעתם?',
        word: 'bite',
        options: ['bit', 'bite'],
        answer: 1,
      },
      {
        type: 'transform',
        cueL1: 'הוסיפו אות אחת, ותקבלו ״לקוות״.',
        source: 'hop',
        frame: 'I ___ so.',
        tiles: ['hop', 'hope', 'hoop'],
        acceptedVariants: [['hope']],
      },
      {
        type: 'transform',
        cueL1: 'הוסיפו אות אחת, ותקבלו ״מטוס״.',
        source: 'plan',
        frame: 'The ___ is late.',
        tiles: ['plain', 'plan', 'plane'],
        acceptedVariants: [['plane']],
      },
      {
        type: 'transform',
        cueL1: 'הורידו אות אחת, ותקבלו ״לחתוך״.',
        source: 'cute',
        frame: 'Please ___ the bread.',
        tiles: ['cute', 'coot', 'cut'],
        acceptedVariants: [['cut']],
      },
    ],
  },
  {
    id: 'vowel-pairs',
    trackId: 'letters_sounds',
    targetTrackLevel: 10,
    titleL1: 'צירופי תנועות נפוצים',
    summaryL1: 'שתי תנועות יחד, בדרך כלל צליל אחד ארוך.',
    relatedTags: ['trap:vowel_choice', 'unit:loose', 'sound:beat-bit', 'sound:sheep-ship', 'sound:live-leave'],
    explanationBlocks: [
      {
        ruleL1: '{ee} ו-{ea} הן ״אי״ ארוכה.',
        examples: [
          { target: 'gr[ee]n', glossL1: 'ירוק' },
          { target: 't[ea]ch', glossL1: 'ללמד' },
        ],
      },
      {
        ruleL1: '{oa} נשמעת כמו שם האות {o}.',
        examples: [
          { target: 'b[oa]t', glossL1: 'סירה' },
          { target: 'r[oa]d', glossL1: 'כביש' },
        ],
      },
      {
        ruleL1: '{ai} באמצע מילה ו-{ay} בסוף מילה נשמעות אותו דבר.',
        examples: [
          { target: 'r[ai]n', glossL1: 'גשם' },
          { target: 'd[ay]', glossL1: 'יום' },
        ],
      },
      {
        ruleL1: '{oo} היא ״או״, ארוכה או קצרה.',
        examples: [
          { target: 'm[oo]n', glossL1: 'ירח' },
          { target: 'b[oo]k', glossL1: 'ספר' },
        ],
      },
    ],
    hebrewContrastL1: 'בעברית אורך התנועה לא משנה משמעות. באנגלית {sheep} היא כבשה, ו-{ship} היא אונייה. יש גם חריגות, כמו {bread}.',
    drills: [
      {
        type: 'sound_pick',
        promptL1: 'איזו מילה שמעתם?',
        word: 'sheep',
        options: ['ship', 'sheep'],
        answer: 1,
      },
      {
        type: 'sound_pick',
        promptL1: 'איזו מילה שמעתם?',
        word: 'green',
        options: ['green', 'grin'],
        answer: 0,
      },
      {
        type: 'sound_pick',
        promptL1: 'איזו מילה שמעתם?',
        word: 'boat',
        options: ['boot', 'boat'],
        answer: 1,
      },
      {
        type: 'sound_pick',
        promptL1: 'איזו מילה שמעתם?',
        word: 'rain',
        options: ['rain', 'ran'],
        answer: 0,
      },
      {
        type: 'slot_build',
        cueL1: 'יום',
        frame: 'd___',
        tiles: ['ai', 'ay', 'ee'],
        acceptedVariants: [['ay']],
      },
      {
        type: 'slot_build',
        cueL1: 'כביש',
        frame: 'r___d',
        tiles: ['oo', 'oa', 'ea'],
        acceptedVariants: [['oa']],
      },
    ],
  },
  {
    id: 'sentence-core',
    trackId: 'patterns',
    targetTrackLevel: 1,
    titleL1: 'שלד המשפט ו-{to be}',
    summaryL1: 'לכל משפט באנגלית יש נושא ופועל.',
    relatedTags: ['pattern:there-is-are'],
    explanationBlocks: [
      {
        ruleL1: 'הסדר קבוע: מי, עושה, מה.',
        examples: [
          { target: 'She [drinks] coffee.', glossL1: 'היא שותה קפה.' },
          { target: 'We [live] here.', glossL1: 'אנחנו גרים כאן.' },
        ],
      },
      {
        ruleL1: 'כשאין פועל אחר, חייבים {am}, {is} או {are}.',
        examples: [
          { target: 'I [am] tired.', glossL1: 'אני עייף.' },
          { target: 'He [is] at home.', glossL1: 'הוא בבית.' },
          { target: 'They [are] ready.', glossL1: 'הם מוכנים.' },
        ],
      },
      {
        ruleL1: 'גם נושא חייב להיות. כשאין, שמים {it}.',
        examples: [
          { target: '[It] is cold.', glossL1: 'קר.' },
        ],
      },
      {
        ruleL1: 'בשאלה {am}, {is} או {are} עוברים להתחלה. בשלילה מוסיפים {not}.',
        examples: [
          { target: '[Are] you ready?', glossL1: 'אתם מוכנים?' },
          { target: 'He is [not] here.', glossL1: 'הוא לא כאן.' },
        ],
      },
    ],
    hebrewContrastL1: 'בעברית ״אני עייף״ הוא משפט שלם בלי פועל. באנגלית {I tired} חסר, וצריך {I am tired}.',
    drills: [
      {
        type: 'slot_build',
        cueL1: 'אני עייף.',
        frame: 'I ___ ___.',
        tiles: ['tired', 'am', 'is', 'have'],
        acceptedVariants: [['am', 'tired']],
      },
      {
        type: 'slot_build',
        cueL1: 'היא בבית.',
        frame: '___ ___ at home.',
        tiles: ['is', 'She', 'are', 'Her'],
        acceptedVariants: [['She', 'is']],
      },
      {
        type: 'slot_build',
        cueL1: 'קר היום.',
        frame: '___ ___ cold today.',
        tiles: ['is', 'Has', 'It', 'are'],
        acceptedVariants: [['It', 'is']],
      },
      {
        type: 'transform',
        cueL1: 'הפכו לשאלה.',
        source: 'They are ready.',
        frame: '___ ___ ready?',
        tiles: ['they', 'Are', 'Do', 'is'],
        acceptedVariants: [['Are', 'they']],
      },
      {
        type: 'slot_build',
        cueL1: 'אני אוהב את העבודה שלי.',
        frame: 'I ___ ___.',
        tiles: ['my job', 'like', 'am like', 'the my job'],
        acceptedVariants: [['like', 'my job']],
      },
      {
        type: 'transform',
        cueL1: 'הפכו לשלילה.',
        source: 'He is here.',
        frame: 'He ___ here.',
        tiles: ['no is', 'not is', 'is not'],
        acceptedVariants: [['is not'], ["isn't"]],
      },
    ],
  },
  {
    id: 'articles-plurals',
    trackId: 'patterns',
    targetTrackLevel: 2,
    titleL1: '{a}, {an}, {the} ויחיד מול רבים',
    summaryL1: 'מתי חייבים מילה קטנה לפני שם, ומתי לא.',
    relatedTags: ['pattern:its-a-adj-noun'],
    explanationBlocks: [
      {
        ruleL1: 'דבר אחד, לא מסוים: {a}. לפני צליל של תנועה: {an}.',
        examples: [
          { target: 'I have [a] car.', glossL1: 'יש לי מכונית.' },
          { target: 'She ate [an] apple.', glossL1: 'היא אכלה תפוח.' },
        ],
      },
      {
        ruleL1: 'כשברור על מה מדברים: {the}.',
        examples: [
          { target: 'Close [the] door.', glossL1: 'סגרו את הדלת.' },
        ],
      },
      {
        ruleL1: 'על דברים באופן כללי מדברים בלי שום מילה.',
        examples: [
          { target: 'I love [dogs].', glossL1: 'אני אוהב כלבים.' },
          { target: '[Life] is short.', glossL1: 'החיים קצרים.' },
        ],
      },
      {
        ruleL1: 'ברבים מוסיפים {s}, חוץ מכמה מילים נפוצות.',
        examples: [
          { target: 'two [cars]', glossL1: 'שתי מכוניות' },
          { target: 'three [children]', glossL1: 'שלושה ילדים' },
          { target: 'many [people]', glossL1: 'הרבה אנשים' },
        ],
      },
    ],
    hebrewContrastL1: 'בעברית ״קניתי ספר״ מספיק, ובאנגלית צריך {a book}. ולהפך: ״החיים קצרים״ עם ה׳, ובאנגלית {life} בלי {the}.',
    drills: [
      {
        type: 'slot_build',
        cueL1: 'קניתי ספר.',
        frame: 'I bought ___ ___.',
        tiles: ['book', 'a', 'an', 'one the'],
        acceptedVariants: [['a', 'book']],
      },
      {
        type: 'slot_build',
        cueL1: 'היא אכלה תפוח.',
        frame: 'She ate ___ ___.',
        tiles: ['apple', 'an', 'a', 'apples'],
        acceptedVariants: [['an', 'apple']],
      },
      {
        type: 'slot_build',
        cueL1: 'סגרו את הדלת.',
        frame: 'Close ___ ___.',
        tiles: ['door', 'the', 'a', 'it'],
        acceptedVariants: [['the', 'door']],
      },
      {
        type: 'slot_build',
        cueL1: 'החיים קצרים.',
        frame: '___ ___ short.',
        tiles: ['The life', 'is', 'Life', 'are'],
        acceptedVariants: [['Life', 'is']],
      },
      {
        type: 'transform',
        cueL1: 'מילד אחד לשלושה.',
        source: 'one child',
        frame: 'three ___',
        tiles: ['childs', 'children', 'childrens'],
        acceptedVariants: [['children']],
      },
      {
        type: 'slot_build',
        cueL1: 'אני אוהב כלבים.',
        frame: 'I love ___.',
        tiles: ['the dogs', 'dog', 'dogs'],
        acceptedVariants: [['dogs']],
      },
    ],
  },
  numberCard,
  {
    id: 'do-does',
    trackId: 'patterns',
    targetTrackLevel: 4,
    titleL1: 'שאלה ושלילה עם {do} ו-{does}',
    summaryL1: 'מילת עזר שאין לה תרגום לעברית.',
    relatedTags: ['pattern:it-depends-on', 'pattern:indirect-question'],
    explanationBlocks: [
      {
        ruleL1: 'שאלה בהווה מתחילה ב-{do}. עם {he}, {she} או {it} זה {does}.',
        examples: [
          { target: '[Do] you work here?', glossL1: 'אתם עובדים כאן?' },
          { target: '[Does] she know him?', glossL1: 'היא מכירה אותו?' },
        ],
      },
      {
        ruleL1: "שלילה: {don't} או {doesn't} לפני הפועל.",
        examples: [
          { target: "I [don't] know.", glossL1: 'אני לא יודע.' },
          { target: "He [doesn't] eat meat.", glossL1: 'הוא לא אוכל בשר.' },
        ],
      },
      {
        ruleL1: 'ה-{s} כבר נמצאת ב-{does}, ולכן הפועל נשאר בלעדיה.',
        examples: [
          { target: 'She work[s] here.', glossL1: 'היא עובדת כאן.' },
          { target: 'Does she [work] here?', glossL1: 'היא עובדת כאן?' },
        ],
      },
      {
        ruleL1: 'עם {am}, {is} ו-{are} לא צריך {do}.',
        examples: [
          { target: '[Are] you tired?', glossL1: 'אתם עייפים?' },
        ],
      },
    ],
    hebrewContrastL1: 'בעברית שאלה היא רק שינוי בטון: ״את עובדת כאן?״. באנגלית {You work here?} נשמע חסר, וצריך {Do you work here?}',
    drills: [
      {
        type: 'transform',
        cueL1: 'הפכו לשאלה.',
        source: 'You work here.',
        frame: '___ ___ work here?',
        tiles: ['you', 'Do', 'Are', 'Does'],
        acceptedVariants: [['Do', 'you']],
      },
      {
        type: 'slot_build',
        cueL1: 'היא מכירה אותו?',
        frame: '___ she ___ him?',
        tiles: ['knows', 'Does', 'know', 'Do'],
        acceptedVariants: [['Does', 'know']],
      },
      {
        type: 'slot_build',
        cueL1: 'אני לא יודע.',
        frame: 'I ___ ___.',
        tiles: ['know', 'not', "don't", 'am not'],
        acceptedVariants: [["don't", 'know'], ['do not', 'know']],
      },
      {
        type: 'transform',
        cueL1: 'הפכו לשלילה.',
        source: 'He eats meat.',
        frame: 'He ___ ___ meat.',
        tiles: ['eats', "doesn't", 'eat', "don't"],
        acceptedVariants: [["doesn't", 'eat'], ['does not', 'eat']],
      },
      {
        type: 'slot_build',
        cueL1: 'איפה אתם גרים?',
        frame: 'Where ___ ___ live?',
        tiles: ['you', 'are', 'do', 'does'],
        acceptedVariants: [['do', 'you']],
      },
      {
        type: 'slot_build',
        cueL1: 'אתם עייפים?',
        frame: '___ you tired?',
        tiles: ['Do', 'Does', 'Are'],
        acceptedVariants: [['Are']],
      },
    ],
  },
  {
    id: 'present-tenses',
    trackId: 'patterns',
    targetTrackLevel: 6,
    titleL1: 'הווה פשוט מול הווה ממושך',
    summaryL1: 'הרגל קבוע, או משהו שקורה ממש עכשיו.',
    relatedTags: [],
    explanationBlocks: [
      {
        ruleL1: 'הרגל או עובדה: הפועל לבדו. עם {he}, {she} או {it} מוסיפים {s}.',
        examples: [
          { target: 'I [drink] coffee every morning.', glossL1: 'אני שותה קפה כל בוקר.' },
          { target: 'She [works] in a bank.', glossL1: 'היא עובדת בבנק.' },
        ],
      },
      {
        ruleL1: 'עכשיו, ברגע זה: {am}, {is} או {are}, ואז פועל עם {ing}.',
        examples: [
          { target: 'I [am drinking] coffee now.', glossL1: 'אני שותה קפה עכשיו.' },
          { target: 'They [are waiting] outside.', glossL1: 'הם מחכים בחוץ.' },
        ],
      },
      {
        ruleL1: '{want}, {know}, {like} ו-{need} נשארים בצורה הפשוטה גם כשמדברים על עכשיו.',
        examples: [
          { target: 'I [want] tea.', glossL1: 'אני רוצה תה.' },
        ],
      },
    ],
    hebrewContrastL1: '״אני שותה קפה״ יכול להיות גם הרגל וגם עכשיו. באנגלית חייבים לבחור: {I drink} או {I am drinking}.',
    drills: [
      {
        type: 'slot_build',
        cueL1: 'אני שותה קפה כל בוקר.',
        frame: 'I ___ coffee ___.',
        tiles: ['every morning', 'drink', 'am drinking', 'now'],
        acceptedVariants: [['drink', 'every morning']],
      },
      {
        type: 'slot_build',
        cueL1: 'היא מדברת בטלפון ברגע זה.',
        frame: 'She ___ ___ on the phone right now.',
        tiles: ['talking', 'is', 'talks', 'are'],
        acceptedVariants: [['is', 'talking']],
      },
      {
        type: 'slot_build',
        cueL1: 'הוא עובד בבנק.',
        frame: 'He ___ in a bank.',
        tiles: ['work', 'is work', 'works'],
        acceptedVariants: [['works']],
      },
      {
        type: 'slot_build',
        cueL1: 'אני רוצה תה.',
        frame: 'I ___ tea.',
        tiles: ['am wanting', 'want', 'wants'],
        acceptedVariants: [['want']],
      },
      {
        type: 'transform',
        cueL1: 'העבירו למה שקורה עכשיו.',
        source: 'It rains a lot here.',
        frame: 'It ___ ___ now.',
        tiles: ['raining', 'is', 'rains', 'rain'],
        acceptedVariants: [['is', 'raining']],
      },
      {
        type: 'transform',
        cueL1: 'הפכו להרגל של כל יום שישי.',
        source: 'They are playing football.',
        frame: 'They ___ football ___.',
        tiles: ['every Friday', 'playing', 'play', 'right now'],
        acceptedVariants: [['play', 'every Friday']],
      },
    ],
  },
  {
    id: 'past-simple',
    trackId: 'patterns',
    targetTrackLevel: 8,
    titleL1: 'עבר פשוט',
    summaryL1: 'מה שקרה ונגמר: {ed}, פעלים חריגים ו-{did}.',
    relatedTags: ['pattern:used-to', 'pattern:did-you', 'pattern:said-that'],
    explanationBlocks: [
      {
        ruleL1: 'לרוב הפעלים מוסיפים {ed}.',
        examples: [
          { target: 'We [walked] home.', glossL1: 'הלכנו הביתה ברגל.' },
          { target: 'She [called] me.', glossL1: 'היא התקשרה אליי.' },
        ],
      },
      {
        ruleL1: 'הפעלים הנפוצים ביותר משתנים, וכדאי פשוט להכיר אותם.',
        examples: [
          { target: 'I [went] to work.', glossL1: 'הלכתי לעבודה.' },
          { target: 'We [saw] a film.', glossL1: 'ראינו סרט.' },
          { target: 'She [made] dinner.', glossL1: 'היא הכינה ארוחת ערב.' },
          { target: 'He [took] the bus.', glossL1: 'הוא לקח אוטובוס.' },
          { target: 'They [had] a party.', glossL1: 'הייתה להם מסיבה.' },
        ],
      },
      {
        ruleL1: 'שאלה ושלילה עם {did}. הפועל עצמו חוזר לצורת הבסיס.',
        examples: [
          { target: '[Did] you [see] it?', glossL1: 'ראיתם את זה?' },
          { target: "I [didn't go].", glossL1: 'לא הלכתי.' },
        ],
      },
    ],
    hebrewContrastL1: "בעברית הפועל נשאר בעבר גם בשלילה: ״לא הלכתי״. באנגלית העבר עובר ל-{did}: {I didn't go}, ולא {I didn't went}.",
    drills: [
      {
        type: 'slot_build',
        cueL1: 'הלכתי הביתה.',
        frame: 'I ___ ___.',
        tiles: ['home', 'goed', 'went', 'at home'],
        acceptedVariants: [['went', 'home']],
      },
      {
        type: 'transform',
        cueL1: 'העבירו לאתמול.',
        source: 'We see a film.',
        frame: 'We ___ a film ___.',
        tiles: ['yesterday', 'see', 'saw', 'tomorrow'],
        acceptedVariants: [['saw', 'yesterday']],
      },
      {
        type: 'slot_build',
        cueL1: 'היא הכינה ארוחת ערב.',
        frame: 'She ___ ___.',
        tiles: ['dinner', 'made', 'maked', 'make'],
        acceptedVariants: [['made', 'dinner']],
      },
      {
        type: 'transform',
        cueL1: 'הפכו לשאלה.',
        source: 'He took the bus.',
        frame: '___ he ___ the bus?',
        tiles: ['took', 'Did', 'take', 'Does'],
        acceptedVariants: [['Did', 'take']],
      },
      {
        type: 'slot_build',
        cueL1: 'לא ראיתי אותה.',
        frame: 'I ___ ___ her.',
        tiles: ['saw', "didn't", 'see', 'not'],
        acceptedVariants: [["didn't", 'see'], ['did not', 'see']],
      },
      {
        type: 'slot_build',
        cueL1: 'הם התקשרו אליי אתמול.',
        frame: 'They ___ me yesterday.',
        tiles: ['call', 'were call', 'called'],
        acceptedVariants: [['called']],
      },
    ],
  },
  {
    id: 'future',
    trackId: 'patterns',
    targetTrackLevel: 10,
    titleL1: 'עתיד: {will} מול {going to}',
    summaryL1: 'החלטה של הרגע, או תוכנית שכבר קיימת.',
    relatedTags: ['pattern:going-to-will', 'pattern:if-will'],
    explanationBlocks: [
      {
        ruleL1: 'החלטה ברגע הדיבור, הצעה או הבטחה: {will}.',
        examples: [
          { target: "I['ll help] you.", glossL1: 'אני אעזור לך.' },
          { target: "I [won't be] late.", glossL1: 'אני לא אאחר.' },
        ],
      },
      {
        ruleL1: 'תוכנית שכבר החלטנו עליה: {am}, {is} או {are}, ואז {going to}.',
        examples: [
          { target: 'We [are going to] move in June.', glossL1: 'אנחנו עוברים דירה ביוני.' },
          { target: 'She [is going to] study law.', glossL1: 'היא הולכת ללמוד משפטים.' },
        ],
      },
      {
        ruleL1: 'אחרי {will} ואחרי {going to} בא תמיד פועל בצורת הבסיס.',
        examples: [
          { target: 'He will [call].', glossL1: 'הוא יתקשר.' },
        ],
      },
    ],
    hebrewContrastL1: 'בעברית ״אני אעזור״ ו״אני אעבור דירה״ נראים אותו דבר. באנגלית שואלים קודם: החלטתי עכשיו, או שכבר תכננתי?',
    drills: [
      {
        type: 'slot_build',
        cueL1: 'הטלפון מצלצל, ומחליטים ברגע זה: אני אענה!',
        frame: 'I ___ ___ it.',
        tiles: ['answer', 'will', 'am going to', 'answering'],
        acceptedVariants: [['will', 'answer']],
      },
      {
        type: 'slot_build',
        cueL1: 'כבר החלטנו: אנחנו עוברים דירה ביוני.',
        frame: 'We ___ ___ move in June.',
        tiles: ['going to', 'will to', 'are', 'is'],
        acceptedVariants: [['are', 'going to']],
      },
      {
        type: 'slot_build',
        cueL1: 'אני לא אאחר, זו הבטחה.',
        frame: 'I ___ be late.',
        tiles: ["don't will", 'not will', "won't"],
        acceptedVariants: [["won't"], ['will not']],
      },
      {
        type: 'slot_build',
        cueL1: 'היא כבר נרשמה: היא הולכת ללמוד משפטים.',
        frame: 'She ___ ___ study law.',
        tiles: ['going to', 'is', 'will to', 'are'],
        acceptedVariants: [['is', 'going to']],
      },
      {
        type: 'transform',
        cueL1: 'הפכו לשאלה.',
        source: 'You are going to call him.',
        frame: '___ you ___ call him?',
        tiles: ['going to', 'Do', 'Are', 'will'],
        acceptedVariants: [['Are', 'going to']],
      },
      {
        type: 'slot_build',
        cueL1: 'זה נראה כבד! אני אעזור לך.',
        frame: 'That looks heavy! I ___ ___ you.',
        tiles: ['help', 'am', 'will', 'helping'],
        acceptedVariants: [['will', 'help']],
      },
    ],
  },
  {
    id: 'present-perfect',
    trackId: 'patterns',
    targetTrackLevel: 12,
    titleL1: 'גשר הזמן: {Present Perfect}',
    summaryL1: 'משהו שהתחיל או קרה בעבר, ונוגע לעכשיו.',
    relatedTags: ['pattern:have-been-for', 'pattern:since-for', 'pattern:how-long-have-you', 'pattern:passive-was-made'],
    explanationBlocks: [
      {
        ruleL1: '{have} או {has}, ואז הצורה השלישית של הפועל. התוצאה מורגשת עכשיו.',
        examples: [
          { target: 'I [have lost] my keys.', glossL1: 'איבדתי את המפתחות, והם עדיין אינם.' },
          { target: 'She [has finished].', glossL1: 'היא סיימה.' },
        ],
      },
      {
        ruleL1: 'מצב שנמשך עד עכשיו: {for} עם משך זמן, {since} עם נקודת התחלה.',
        examples: [
          { target: 'We [have lived] here [for] ten years.', glossL1: 'אנחנו גרים כאן עשר שנים.' },
          { target: 'I [have known] her [since] March.', glossL1: 'אני מכיר אותה מאז מרץ.' },
        ],
      },
      {
        ruleL1: 'כשאומרים מתי זה קרה, חוזרים לעבר פשוט.',
        examples: [
          { target: 'I [lost] my keys [yesterday].', glossL1: 'איבדתי את המפתחות אתמול.' },
        ],
      },
    ],
    hebrewContrastL1: '״אני גר כאן עשר שנים״ נאמר בעברית בהווה. באנגלית לא {I live here ten years}, אלא {I have lived here for ten years}.',
    drills: [
      {
        type: 'slot_build',
        cueL1: 'אנחנו גרים כאן עשר שנים.',
        frame: 'We ___ ___ here for ten years.',
        tiles: ['lived', 'have', 'live', 'are'],
        acceptedVariants: [['have', 'lived']],
      },
      {
        type: 'slot_build',
        cueL1: 'אני מכיר אותה מאז מרץ.',
        frame: 'I ___ her ___ March.',
        tiles: ['since', 'have known', 'know', 'for'],
        acceptedVariants: [['have known', 'since']],
      },
      {
        type: 'slot_build',
        cueL1: 'איבדתי את המפתחות, ואני עדיין מחפש.',
        frame: 'I ___ my keys, and I am still looking.',
        tiles: ['lose', 'have lost', 'has lost'],
        acceptedVariants: [['have lost']],
      },
      {
        type: 'slot_build',
        cueL1: 'איבדתי את המפתחות אתמול.',
        frame: 'I ___ my keys yesterday.',
        tiles: ['have lost', 'lost', 'lose'],
        acceptedVariants: [['lost']],
      },
      {
        type: 'transform',
        cueL1: 'הוסיפו קשר לעכשיו: היא כבר סיימה.',
        source: 'She finished.',
        frame: 'She ___ ___ finished.',
        tiles: ['already', 'has', 'have', 'is'],
        acceptedVariants: [['has', 'already']],
      },
      {
        type: 'slot_build',
        cueL1: 'הייתם פעם בלונדון?',
        frame: '___ you ever ___ to London?',
        tiles: ['were', 'Have', 'been', 'Did'],
        acceptedVariants: [['Have', 'been']],
      },
    ],
  },
]

/** What is read aloud: the text without the marks around the part to notice. */
export const spokenText = (target: string) => target.replace(/[[\]]/g, '')

/** The same word or sentence shares one clip wherever it appears. */
export const foundationAudioPath = (text: string) =>
  numberClips.get(text) ??
  `foundations/${text
    .toLowerCase()
    .replace(/'/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')}`

/** Every text that needs a clip of its own, once. */
export const foundationAudioTexts: readonly string[] = [
  ...new Set(
    foundationSources.flatMap(({ explanationBlocks, drills }) => [
      ...explanationBlocks.flatMap(({ examples }) => examples.map(({ target }) => target)),
      ...drills.flatMap((drill) => (drill.type === 'sound_pick' ? drill.word : [])),
    ]),
  ),
]
  .map(spokenText)
  .filter((text, i, all) => all.indexOf(text) === i && !numberClips.has(text))

import { numberCard, numberClips } from './numberSources'
import { hvptPath } from './seedHvpt'
import type {
  FoundationBlock,
  FoundationBuildItem,
  FoundationCard,
  FoundationExample,
  SoundPickItem,
} from '../../types'
import { textSlug } from './audioPaths'

export interface FoundationSource extends Omit<FoundationCard, 'order' | 'explanationBlocks' | 'drills'> {
  explanationBlocks: readonly (Omit<FoundationBlock, 'examples'> & {
    examples: readonly Omit<FoundationExample, 'audioUrl'>[]
  })[]
  drills: readonly (SoundPickSource | Omit<FoundationBuildItem, 'id'>)[]
}

type DrillSource = FoundationSource['drills'][number]

type SoundPickSource = Omit<SoundPickItem, 'id' | 'audioUrl'>

const hear = (word: string, options: readonly string[]): SoundPickSource => ({
  type: 'sound_pick',
  promptL1: 'איזו מילה שמעתם?',
  word,
  options,
  answer: options.indexOf(word),
})

/** The word is heard, and has to be recognized in italics. */
const hearItalic = (word: string, options: readonly string[]): SoundPickSource => ({
  ...hear(word, options),
  promptL1: 'איזו מילה שמעתם? האפשרויות בכתב נטוי.',
  isItalic: true,
})

const build = (
  cueL1: string,
  frame: string,
  tiles: readonly string[],
  ...answer: string[]
): DrillSource => ({ type: 'slot_build', cueL1, frame, tiles, acceptedVariants: [answer] })

const change = (
  cueL1: string,
  source: string,
  frame: string,
  tiles: readonly string[],
  ...answer: string[]
): DrillSource => ({ type: 'transform', cueL1, source, frame, tiles, acceptedVariants: [answer] })

const italic = (target: string, glossL1: string) => ({ target, glossL1, isItalic: true })

/** The 13 cards in teaching order: reading and sound first, then sentences. */
export const foundationSources: readonly FoundationSource[] = [
  {
    id: 'latin-lookalikes',
    trackId: 'letters_sounds',
    targetTrackLevel: 1,
    titleL1: 'שש אותיות שמתחפשות ללטינית',
    summaryL1: '{В}, {Н}, {Р}, {С}, {У} ו-{Х}: מוכרות לעין, זרות לאוזן.',
    relatedTags: [],
    explanationBlocks: [
      {
        ruleL1: '{В} היא ו׳, {Н} היא נ׳, ו-{Р} היא ר׳. העין שלמדה אנגלית רוצה לקרוא {B}, {H} ו-{P}.',
        examples: [
          { target: '[в]ода́', glossL1: 'מים' },
          { target: '[н]ос', glossL1: 'אף' },
          { target: '[р]ука́', glossL1: 'יד' },
        ],
      },
      {
        ruleL1: '{С} היא תמיד ס׳, {У} היא ״אוּ״, ו-{Х} היא כ׳ רפויה עדינה.',
        examples: [
          { target: '[с]ок', glossL1: 'מיץ' },
          { target: '[у́]тро', glossL1: 'בוקר' },
          { target: '[х]леб', glossL1: 'לחם' },
        ],
      },
      {
        ruleL1: 'חמש אותיות באמת דומות גם בצליל: {А}, {К}, {М}, {О} ו-{Т}. הן נקודת אחיזה טובה.',
        examples: [
          { target: '[мак]', glossL1: 'פרג' },
          { target: '[том]', glossL1: 'כרך של ספר' },
        ],
      },
    ],
    hebrewContrastL1: 'הבלבול הזה מגיע מהאנגלית, לא מהעברית. לכן מתרגלים אותו לבד, לפני שלומדים מילים חדשות.',
    drills: [
      hear('нос', ['нос', 'рос']),
      hear('рука́', ['рука́', 'нау́ка']),
      hear('вода́', ['беда́', 'вода́']),
      build('לחם', '___леб', ['н', 'х', 'к'], 'х'),
      build('מיץ', '___ок', ['к', 'з', 'с'], 'с'),
      build('בוקר', '___тро', ['у́', 'и́', 'ю́'], 'у́'),
    ],
  },
  {
    id: 'italic-shapes',
    trackId: 'letters_sounds',
    targetTrackLevel: 2,
    titleL1: 'כשהכתב נטוי האותיות מתחלפות',
    summaryL1: 'אותן חמש אותיות, בצורה אחרת לגמרי.',
    relatedTags: [],
    explanationBlocks: [
      {
        ruleL1: 'בכתב נטוי {т} נראית כמו {m}, ו-{п} נראית כמו {n}. כך זה בתפריטים, בהזמנות ובכותרות.',
        examples: [italic('[т]ам', 'שם'), italic('[п]а́па', 'אבא'), italic('[т]е́ма', 'נושא')],
      },
      {
        ruleL1: '{и} נראית כמו {u}. {д} מקבלת זנב למעלה, כמו ∂, ובכתב יד זנב למטה, כמו {g}.',
        examples: [italic('к[и]но́', 'קולנוע'), italic('[д]ом', 'בית'), italic('во[д]а́', 'מים')],
      },
      {
        ruleL1: '{г} מתעגלת: בכתב יד היא מזכירה {r}, ובדפוס {s} הפוכה. האותיות הגדולות כמעט לא משתנות, אז התחילו מהן.',
        examples: [italic('[г]од', 'שנה'), italic('Интегра́ция', 'אינטגרציה')],
      },
    ],
    hebrewContrastL1: 'גם בעברית יש דפוס וכתב, אבל שם יודעים שמחליפים אלפבית. ברוסית ההחלפה קורית באמצע שורה, בלי אזהרה.',
    drills: [
      hearItalic('дом', ['дом', 'том']),
      hearItalic('кино́', ['кино́', 'окно́']),
      hearItalic('па́па', ['ма́ма', 'па́па']),
      hearItalic('там', ['дам', 'там']),
      hearItalic('год', ['год', 'тот']),
    ],
  },
  {
    id: 'hard-and-soft',
    trackId: 'letters_sounds',
    targetTrackLevel: 3,
    titleL1: 'קשה או רך: {ы}, {ь} ו-{ъ}',
    summaryL1: 'כמעט לכל עיצור יש שתי גרסאות, והן מחליפות מילה.',
    relatedTags: [
      'sound:final-t', 'sound:final-t-verb', 'sound:final-s', 'sound:final-l', 'sound:final-l-verb',
      'sound:y-i-b', 'sound:y-i-m', 'trap:soft_consonant',
    ],
    explanationBlocks: [
      {
        ruleL1: 'עיצור רך נאמר כשאמצע הלשון עולה אל החך, כאילו מתחילים לומר י׳. הסימן {ь} מראה זאת בסוף מילה.',
        examples: [
          { target: 'ма[т]', glossL1: 'מט בשחמט' },
          { target: 'ма[ть]', glossL1: 'אימא' },
          { target: 'бра[т]', glossL1: 'אח' },
          { target: 'бра[ть]', glossL1: 'לקחת' },
        ],
      },
      {
        ruleL1: 'התנועות {я}, {ё}, {ю}, {е} ו-{и} מרככות את העיצור שלפניהן. {а}, {о}, {у}, {э} ו-{ы} משאירות אותו קשה.',
        examples: [
          { target: 'м[ы]л', glossL1: 'רחץ' },
          { target: 'м[и]л', glossL1: 'חמוד' },
          { target: 'б[ы]л', glossL1: 'היה' },
          { target: 'б[и]л', glossL1: 'הכה' },
        ],
      },
      {
        ruleL1: '{ь} ו-{ъ} באמצע מילה גם מפרידים: אחריהם שומעים י׳ ברורה.',
        examples: [
          { target: 'сем[ь]я́', glossL1: 'משפחה' },
          { target: 'под[ъ]е́зд', glossL1: 'כניסה לבניין' },
        ],
      },
    ],
    hebrewContrastL1: 'לאוזן העברית שתי הגרסאות הן אותה אות במבטא קצת אחר. לאוזן הרוסית אלה שתי מילים. לכן קודם מקשיבים, ורק אחר כך אומרים.',
    drills: [
      hear('мать', ['мат', 'мать']),
      hear('брат', ['брат', 'брать']),
      hear('был', ['бил', 'был']),
      hear('у́голь', ['у́гол', 'у́голь']),
      build('אימא', 'мат___', ['ъ', 'ь', 'й'], 'ь'),
      build('משפחה', 'сем___я́', ['ъ', 'и', 'ь'], 'ь'),
    ],
  },
  {
    id: 'stress-and-reduction',
    trackId: 'letters_sounds',
    targetTrackLevel: 4,
    titleL1: 'הטעמה נודדת וצמצום',
    summaryL1: 'רק הברה אחת נשמעת כמו שהיא כתובה.',
    relatedTags: [
      'sound:stress-castle', 'sound:stress-rivers', 'trap:vowel_reduction', 'trap:final_devoicing',
    ],
    explanationBlocks: [
      {
        ruleL1: '{о} בלי הטעמה נשמעת ״אַ״. זה נקרא {а́канье}, וכך מדברים ברוב רוסיה.',
        examples: [
          { target: 'м[о]л[о]ко́', glossL1: 'חלב' },
          { target: 'х[о]р[о]шо́', glossL1: 'טוב' },
          { target: 'с[о]ба́ка', glossL1: 'כלב' },
        ],
      },
      {
        ruleL1: '{е} ו-{я} בלי הטעמה נוטות ל״אִי״. זה {и́канье}.',
        examples: [
          { target: 'р[е]ка́', glossL1: 'נהר' },
          { target: '[я]зы́к', glossL1: 'שפה' },
        ],
      },
      {
        ruleL1: 'ההטעמה יכולה לנדוד, ואז משתנה המילה או הצורה. בסוף מילה עיצור קולי נעשה אטום.',
        examples: [
          { target: 'з[а́]мок', glossL1: 'טירה' },
          { target: 'зам[о́]к', glossL1: 'מנעול' },
          { target: 'го́ро[д]', glossL1: 'עיר, נשמע ט׳' },
          { target: 'дру[г]', glossL1: 'חבר, נשמע ק׳' },
        ],
      },
    ],
    hebrewContrastL1: 'בעברית כל תנועה נשמעת כמעט אותו דבר בכל מקום. ברוסית ההברות החלשות מתקצרות, ומי שאומר ״חוֹרוֹשוֹ״ נשמע כמו מי שמקריא אותיות.',
    drills: [
      hear('замо́к', ['за́мок', 'замо́к']),
      hear('ре́ки', ['ре́ки', 'реки́']),
      build('חלב', 'м___локо́', ['а', 'о', 'у'], 'о'),
      build('נהר', 'р___ка́', ['и', 'я', 'е'], 'е'),
      build('עיר', 'го́ро___', ['т', 'д', 'к'], 'д'),
      build('חבר', 'дру___', ['к', 'х', 'г'], 'г'),
    ],
  },
  {
    id: 'consonant-clusters',
    trackId: 'letters_sounds',
    targetTrackLevel: 5,
    titleL1: 'הרבה עיצורים ברצף',
    summaryL1: 'בונים מהסוף להתחלה, בלי להכניס תנועות.',
    relatedTags: ['trap:consonant_cluster'],
    explanationBlocks: [
      {
        ruleL1: 'מתחילים מהסוף ומוסיפים עיצור אחד בכל פעם: {ре́ча}, {тре́ча}, {стре́ча}, {встре́ча}.',
        examples: [
          { target: '[р]е́ча', glossL1: 'שלב ראשון, לא מילה' },
          { target: '[тр]е́ча', glossL1: 'שלב שני, לא מילה' },
          { target: '[стр]е́ча', glossL1: 'שלב שלישי, לא מילה' },
          { target: '[встр]е́ча', glossL1: 'פגישה' },
        ],
      },
      {
        ruleL1: 'במילים נפוצות עיצור אחד נעלם בדיבור.',
        examples: [
          { target: 'здра́[в]ствуйте', glossL1: 'שלום' },
          { target: 'чу́[в]ство', glossL1: 'רגש' },
          { target: 'со́[л]нце', glossL1: 'שמש' },
        ],
      },
      {
        ruleL1: 'מילות היחס {в}, {с} ו-{к} הן אות אחת בלי תנועה. הן נדבקות למילה הבאה.',
        examples: [
          { target: '[в] го́роде', glossL1: 'בעיר' },
          { target: '[с] дру́гом', glossL1: 'עם חבר' },
          { target: '[к] ба́бушке', glossL1: 'אל סבתא' },
        ],
      },
    ],
    hebrewContrastL1: 'בעברית מוסיפים תנועה קטנה כדי להקל. ברוסית תנועה כזו נשמעת כמו עוד הברה, והמילה נעשית לא מובנת.',
    drills: [
      build('פגישה', '___е́ча', ['стр', 'втр', 'встр'], 'встр'),
      build('רגש', 'чу́___ство', ['ф', 'в', 'л'], 'в'),
      build('שמש', 'со́___нце', ['в', 'л', 'н'], 'л'),
      build('אני גר בעיר', 'Я живу́ ___ го́роде', ['к', 'с', 'в'], 'в'),
      hear('встре́ча', ['вре́мя', 'встре́ча']),
    ],
  },
  {
    id: 'gender-and-order',
    trackId: 'patterns',
    targetTrackLevel: 1,
    titleL1: 'בלי ה״א הידיעה, עם שלושה מינים',
    summaryL1: 'הסיומת מגלה את המין, והסדר מגלה מה חדש.',
    relatedTags: ['pattern:have-or-describe', 'pattern:word-order'],
    explanationBlocks: [
      {
        ruleL1: 'לרוב מספיקה האות האחרונה: עיצור הוא זכר, {-а} או {-я} נקבה, {-о} או {-е} מין סתמי.',
        examples: [
          { target: 'мой го́ро[д]', glossL1: 'העיר שלי, זכר' },
          { target: 'моя́ кни́г[а]', glossL1: 'הספר שלי, נקבה' },
          { target: 'моё окн[о́]', glossL1: 'החלון שלי, סתמי' },
        ],
      },
      {
        ruleL1: 'אין ״ה-״ ואין ״הוא״ נסתר שצריך לתרגם. {дом} הוא גם בית וגם הבית, ו״הוא רופא״ הוא פשוט {он врач}.',
        examples: [
          { target: 'Э́то [дом]', glossL1: 'זה בית' },
          { target: 'Он [врач]', glossL1: 'הוא רופא' },
        ],
      },
      {
        ruleL1: 'מה שכבר ידוע בא בהתחלה, ומה שחדש בא בסוף. כך מבדילים בין הספר לבין ספר כלשהו.',
        examples: [
          { target: 'Кни́га [на столе́]', glossL1: 'הספר נמצא על השולחן' },
          { target: 'На столе́ [кни́га]', glossL1: 'על השולחן יש ספר' },
        ],
      },
    ],
    hebrewContrastL1: 'בעברית ה״א אומרת שמדובר במשהו ידוע. ברוסית אומר את זה המקום במשפט, אז אל תחפשו מילה מיותרת.',
    drills: [
      build('הספר שלי', '___ кни́га', ['мой', 'моя́', 'моё'], 'моя́'),
      build('החלון שלי', '___ окно́', ['моя́', 'мой', 'моё'], 'моё'),
      build('העיר שלי', '___ го́род', ['моё', 'мой', 'моя́'], 'мой'),
      build('הוא רופא', 'Он ___', ['есть врач', 'врач', 'врачо́м'], 'врач'),
      build('על השולחן יש ספר', '___ ___', ['кни́га', 'На столе́', 'стол'], 'На столе́', 'кни́га'),
    ],
  },
  {
    id: 'where-and-where-to',
    trackId: 'patterns',
    targetTrackLevel: 2,
    titleL1: 'איפה מול לאן',
    summaryL1: 'אותה מילת יחס, סיומת אחרת.',
    relatedTags: ['pattern:place-direction', 'pattern:direct-object', 'trap:case_ending'],
    explanationBlocks: [
      {
        ruleL1: 'איפה? הסיומת היא {-е}.',
        examples: [
          { target: 'в Москв[е́]', glossL1: 'במוסקבה' },
          { target: 'на рабо́т[е]', glossL1: 'בעבודה' },
          { target: 'в ко́мнат[е]', glossL1: 'בחדר' },
        ],
      },
      {
        ruleL1: 'לאן? מילה שנגמרת ב-{а} מחליפה אותה ב-{у}.',
        examples: [
          { target: 'в Москв[у́]', glossL1: 'למוסקבה' },
          { target: 'на рабо́т[у]', glossL1: 'לעבודה' },
          { target: 'в ко́мнат[у]', glossL1: 'לחדר' },
        ],
      },
      {
        ruleL1: 'גם ״בבית״ ו״הביתה״ נפרדים, כמו בעברית.',
        examples: [
          { target: 'Я [до́ма]', glossL1: 'אני בבית' },
          { target: 'Я иду́ [домо́й]', glossL1: 'אני הולך הביתה' },
        ],
      },
    ],
    hebrewContrastL1: 'בעברית ההבדל הוא בין ב׳ ל-ל׳. ברוסית {в} ו-{на} נשארות, ורק סוף המילה זז. קל להחמיץ אותו, כי הוא חלש ובסוף.',
    drills: [
      change('אני בעבודה ← אני הולך לעבודה', 'Я на рабо́те', 'Я иду́ на рабо́т___', ['е', 'у', 'а'], 'у'),
      change('אני הולך לחדר ← אני בחדר', 'Я иду́ в ко́мнату', 'Я в ко́мнат___', ['у', 'а', 'е'], 'е'),
      build('אני נוסע למוסקבה', 'Я е́ду ___', ['в Москве́', 'в Москву́', 'Москва́'], 'в Москву́'),
      build('היא בבית', 'Она́ ___', ['домо́й', 'дом', 'до́ма'], 'до́ма'),
      build('הם הולכים הביתה', 'Они́ иду́т ___', ['до́ма', 'домо́й', 'в до́ме'], 'домо́й'),
    ],
  },
  {
    id: 'have-lack-need',
    trackId: 'patterns',
    targetTrackLevel: 3,
    titleL1: 'יש לי, אין לי, קר לי',
    summaryL1: 'שלושה צירופים שזוכרים שלמים, בלי טבלה.',
    relatedTags: ['pattern:have-or-describe', 'pattern:absence', 'pattern:to-me', 'pattern:quantity', 'pattern:from-until', 'pattern:dative-people'],
    explanationBlocks: [
      {
        ruleL1: '{У меня́ есть} אומר שמשהו קיים אצלי. בתיאור של גוף, כאב או חום אומרים {У меня́} בלי {есть}.',
        examples: [
          { target: 'У меня́ [есть] соба́ка', glossL1: 'יש לי כלב' },
          { target: 'У меня́ [боли́т голова́]', glossL1: 'כואב לי הראש' },
          { target: 'У меня́ [температу́ра]', glossL1: 'יש לי חום' },
        ],
      },
      {
        ruleL1: 'אחרי {нет} ו-{без} הסיומת משתנה. בזכר זה בדרך כלל {-а}, בנקבה {-ы} או {-и}.',
        examples: [
          { target: 'нет вре́мен[и]', glossL1: 'אין זמן' },
          { target: 'нет бра́т[а]', glossL1: 'אין אח' },
          { target: 'без са́хар[а]', glossL1: 'בלי סוכר' },
        ],
      },
      {
        ruleL1: 'תחושה, צורך וגיל באים עם {мне}, כמו ״קר לי״.',
        examples: [
          { target: '[Мне] хо́лодно', glossL1: 'קר לי' },
          { target: '[Мне] ну́жно домо́й', glossL1: 'אני צריך הביתה' },
          { target: '[Мне] со́рок лет', glossL1: 'אני בן ארבעים' },
        ],
      },
    ],
    hebrewContrastL1: '״יש לי״ מתרגם מצוין, עד שמגיעים לכאב. {У меня́ есть голова́} פירושו שיש לכם ראש, ושמחים בשבילכם.',
    drills: [
      build('כואב לי הראש', 'У меня́ ___ голова́', ['есть', 'боли́т', 'нет'], 'боли́т'),
      build('יש לי אח', 'У меня́ ___ брат', ['нет', 'мне', 'есть'], 'есть'),
      change('יש לי אח ← אין לי אח', 'У меня́ есть брат', 'У меня́ нет ___', ['брат', 'бра́та', 'бра́ту'], 'бра́та'),
      build('קר לי', '___ хо́лодно', ['Я', 'У меня́', 'Мне'], 'Мне'),
      build('תה בלי סוכר', 'чай без ___', ['са́хара', 'са́хар', 'са́харом'], 'са́хара'),
    ],
  },
  numberCard,
  {
    id: 'aspect-camera',
    trackId: 'patterns',
    targetTrackLevel: 4,
    titleL1: 'שתי מצלמות על אותו פועל',
    summaryL1: 'באמצע הדרך, או בקו הסיום.',
    relatedTags: ['pattern:aspect-view', 'pattern:aspect-choice', 'trap:aspect'],
    explanationBlocks: [
      {
        ruleL1: 'מצלמה אחת עומדת בתוך הפעולה: מה עשו, כמה זמן, באיזו תדירות. אין הבטחה שהגיעו לסוף.',
        examples: [
          { target: 'Я [чита́л] весь ве́чер', glossL1: 'קראתי כל הערב' },
          { target: 'Я ча́сто [писа́л] пи́сьма', glossL1: 'כתבתי מכתבים לעיתים קרובות' },
        ],
      },
      {
        ruleL1: 'השנייה עומדת בסוף ומראה תוצאה. לעיתים קרובות מוסיפים תחילית.',
        examples: [
          { target: 'Я [прочита́л] кни́гу', glossL1: 'סיימתי לקרוא את הספר' },
          { target: 'Я [написа́л] письмо́', glossL1: 'המכתב כתוב' },
        ],
      },
      {
        ruleL1: 'גם בעתיד: {бу́ду де́лать} הוא תהליך, {сде́лаю} הוא הבטחה לתוצאה.',
        examples: [
          { target: 'Я [бу́ду рабо́тать] за́втра', glossL1: 'מחר אעבוד' },
          { target: 'Я [сде́лаю] э́то за́втра', glossL1: 'מחר זה יהיה מוכן' },
        ],
      },
    ],
    hebrewContrastL1: 'בעברית ״קראתי את הספר״ משאיר את השאלה פתוחה. ברוסית חייבים לבחור מצלמה, ומי שלא סיים לא יגיד {прочита́л}.',
    drills: [
      build('קראתי כל הערב', 'Я ___ весь ве́чер', ['прочита́л', 'чита́л', 'прочита́ю'], 'чита́л'),
      build('סיימתי לקרוא את הספר', 'Я уже́ ___ кни́гу', ['чита́л', 'чита́ю', 'прочита́л'], 'прочита́л'),
      build('זה יהיה מוכן מחר', 'Я ___ э́то за́втра', ['де́лал', 'сде́лаю', 'сде́лал'], 'сде́лаю'),
      change('כתבתי מכתב ← המכתב כתוב', 'Я писа́л письмо́', 'Я ___писа́л письмо́', ['при', 'на', 'у'], 'на'),
      build('מחר אעבוד כל היום', 'За́втра я ___ весь день', ['порабо́тал', 'рабо́тал', 'бу́ду рабо́тать'], 'бу́ду рабо́тать'),
    ],
  },
  {
    id: 'motion-map',
    trackId: 'patterns',
    targetTrackLevel: 5,
    titleL1: 'מפה של פעלי תנועה',
    summaryL1: 'ברגל או בנסיעה, פעם אחת או שוב ושוב.',
    relatedTags: ['pattern:motion-verbs', 'pattern:prefixed-motion', 'trap:motion_prefix'],
    explanationBlocks: [
      {
        ruleL1: 'חץ אחד, עכשיו: {иду́} ברגל, {е́ду} בנסיעה.',
        examples: [
          { target: 'Я [иду́] домо́й', glossL1: 'אני בדרך הביתה, ברגל' },
          { target: 'Я [е́ду] в Ха́йфу', glossL1: 'אני בדרך לחיפה' },
        ],
      },
      {
        ruleL1: 'הלוך ושוב, או הרגל קבוע: {хожу́} ו-{е́зжу}.',
        examples: [
          { target: 'Я [хожу́] в бассе́йн', glossL1: 'אני הולך לבריכה, בקביעות' },
          { target: 'Я [е́зжу] на рабо́ту', glossL1: 'אני נוסע לעבודה, בכל יום' },
        ],
      },
      {
        ruleL1: 'התחילית היא חץ על המפה: {при-} אל כאן, {у-} מכאן והלאה, {по-} יציאה לדרך.',
        examples: [
          { target: 'Он [при]шёл', glossL1: 'הוא בא' },
          { target: 'Он [у]шёл', glossL1: 'הוא הלך, איננו' },
          { target: '[По]е́хали!', glossL1: 'יאללה, נוסעים!' },
        ],
      },
    ],
    hebrewContrastL1: 'בעברית ״הולך״ מספיק גם לדרך אחת, גם להרגל וגם לנסיעה. ברוסית {я иду́ в Ха́йфу} אומר שאתם צועדים לשם ברגל.',
    drills: [
      build('אני בדרך הביתה, ברגל', 'Я ___ домо́й', ['хожу́', 'е́ду', 'иду́'], 'иду́'),
      build('בכל יום אני נוסע לעבודה', 'Ка́ждый день я ___ на рабо́ту', ['е́ду', 'е́зжу', 'иду́'], 'е́зжу'),
      build('הוא בא!', 'Он ___шёл!', ['у', 'при', 'по'], 'при'),
      build('היא כבר הלכה, היא לא כאן', 'Она́ уже́ ___шла́', ['при', 'у', 'по'], 'у'),
      build('יאללה, נוסעים!', '___е́хали!', ['У', 'При', 'По'], 'По'),
    ],
  },
  {
    id: 'manners-and-table',
    trackId: 'patterns',
    targetTrackLevel: 6,
    titleL1: '{Ты}, {Вы} וסביב השולחן',
    summaryL1: 'איך פונים, איך מרככים ואיך מתארחים.',
    relatedTags: ['pattern:polite-requests', 'pattern:softening-diminutives', 'pattern:with-instrumental', 'pattern:instrumental-verbs', 'pattern:indirect-refusal'],
    explanationBlocks: [
      {
        ruleL1: 'למבוגר, לזר ולבעל תפקיד אומרים {Вы}. עוברים ל-{ты} רק כשמציעים, והמבוגר מציע.',
        examples: [
          { target: 'Как [у вас] дела́?', glossL1: 'מה שלומך? בנימוס' },
          { target: 'Как [у тебя́] дела́?', glossL1: 'מה שלומך? לחבר' },
        ],
      },
      {
        ruleL1: 'לרופאה או למורה פונים בשם פרטי ובשם האב, לא ב״גברת״ ולא בשם המשפחה.',
        examples: [
          { target: 'А́нна [Ива́новна]', glossL1: 'אנה, בתו של איוואן' },
          { target: 'Ива́н [Петро́вич]', glossL1: 'איוואן, בנו של פיוטר' },
        ],
      },
      {
        ruleL1: '{Засто́лье} היא ארוחה ארוכה עם אורחים. מביאים משהו קטן, טועמים מהכול, ומקשיבים כשמרימים כוס.',
        examples: [
          { target: 'Угоща́йтесь!', glossL1: 'תתכבדו!' },
          { target: 'ча[ёк] и води́[чка]', glossL1: 'תה ומים, בחמימות' },
          { target: 'За [встре́чу]!', glossL1: 'לחיי הפגישה!' },
        ],
      },
    ],
    hebrewContrastL1: 'בישראל קופצים ישר ל״אחי״. ברוסית {ты} מוקדם מדי נשמע כמו חוסר כבוד, ו-{Вы} אף פעם לא מעליב.',
    drills: [
      build('מה שלומך? (לרופאה)', 'Как ___ дела́?', ['у тебя́', 'у вас', 'ты'], 'у вас'),
      build('מה שלומך? (לחבר)', 'Как ___ дела́?', ['у вас', 'вы', 'у тебя́'], 'у тебя́'),
      build('תוכל לעזור? (לאדם ברחוב)', '___ помо́чь?', ['Ты мо́жешь', 'Вы не могли́ бы', 'Помоги́'], 'Вы не могли́ бы'),
      build('חכה רגע! (ברכות)', 'Подожди́ ___!', ['мину́та', 'мину́тка', 'мину́тку'], 'мину́тку'),
      build('לחיי הפגישה!', '___ встре́чу!', ['На', 'За', 'С'], 'За'),
    ],
  },
  {
    id: 'false-friends',
    trackId: 'patterns',
    targetTrackLevel: 7,
    titleL1: 'תשעה חברים מדומים',
    summaryL1: 'מילים שהעברית לקחה, ושינתה להן את המשמעות.',
    relatedTags: ['trap:false_friend', 'pattern:discourse-and-calques'],
    explanationBlocks: [
      {
        ruleL1: 'אנשים ובית: {фами́лия} היא שם משפחה, ו-{ба́бушка} היא סבתא.',
        examples: [
          { target: 'моя́ [фами́лия]', glossL1: 'שם המשפחה שלי' },
          { target: 'моя́ [семья́]', glossL1: 'המשפחה שלי' },
          { target: 'моя́ [ба́бушка]', glossL1: 'הסבתא שלי' },
        ],
      },
      {
        ruleL1: 'חפצים: {магази́н} חנות, {чемода́н} מזוודה, {жук} חיפושית, {фарш} בשר טחון.',
        examples: [
          { target: 'но́вый [магази́н]', glossL1: 'חנות חדשה' },
          { target: 'но́вый [журна́л]', glossL1: 'מגזין חדש' },
          { target: 'большо́й [жук]', glossL1: 'חיפושית גדולה' },
        ],
      },
      {
        ruleL1: 'תיאורים: {симпати́чный} נאה, {аккура́тный} מסודר, ו-{барда́к} הוא בלגן, במילה גסה יותר מבעברית.',
        examples: [
          { target: '[прия́тный] челове́к', glossL1: 'אדם סימפטי' },
          { target: '[аккура́тный] челове́к', glossL1: 'אדם מסודר' },
        ],
      },
      {
        ruleL1: 'גם צירופים מטעים. אומרים {приня́ть душ}, {пое́хать на авто́бусе} ו-{живу́ тут уже́ пять лет}.',
        examples: [
          { target: '[приня́ть] душ', glossL1: 'להתקלח' },
          { target: 'пое́хать [на] авто́бусе', glossL1: 'לנסוע באוטובוס' },
        ],
      },
    ],
    hebrewContrastL1: 'דווקא המילים המוכרות מסוכנות, כי אין סיבה לעצור ולבדוק. אם שאלו {Как ва́ша фами́лия?}, לא התעניינו בילדים.',
    drills: [
      build('אני הולך לחנות', 'Я иду́ в ___', ['журна́л', 'магази́н', 'чемода́н'], 'магази́н'),
      build('זו המשפחה שלי', 'Э́то моя́ ___', ['фами́лия', 'семья́', 'ба́бушка'], 'семья́'),
      build('מה שם המשפחה שלך?', 'Как ва́ша ___?', ['семья́', 'фами́лия', 'ба́бушка'], 'фами́лия'),
      build('הוא אדם סימפטי', 'Он ___ челове́к', ['симпати́чный', 'прия́тный', 'аккура́тный'], 'прия́тный'),
      build('אני רוצה להתקלח', 'Я хочу́ ___ душ', ['сде́лать', 'взять', 'приня́ть'], 'приня́ть'),
    ],
  },
]

const plain = (target: string) => target.replace(/[[\]]/g, '')
const shared = numberClips(hvptPath)
export const foundationAudioPath = (target: string) =>
  shared.get(plain(target)) ?? `foundations/${textSlug(plain(target))}`

/** Every text of the cards that needs a clip of its own, once. */
export const foundationAudioTexts: readonly string[] = [
  ...new Map(
    foundationSources
      .flatMap(({ explanationBlocks, drills }) => [
        ...explanationBlocks.flatMap(({ examples }) => examples.map(({ target }) => plain(target))),
        ...drills.flatMap((drill) => (drill.type === 'sound_pick' ? [drill.word] : [])),
      ])
      .filter((text) => !shared.has(text))
      .map((text) => [foundationAudioPath(text), text] as const),
  ).values(),
]

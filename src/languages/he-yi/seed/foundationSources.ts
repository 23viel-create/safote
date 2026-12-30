import type { Dialect } from '../sounds'
import { textSlug } from './audioPaths'
import { type FoundationSource, build, hear, said } from './foundationSourceTypes'
import { sentenceCards } from './foundationSourcesSentences'

const soundCards: readonly FoundationSource[] = [
  {
    id: 'orthography-reset',
    trackId: 'letters_sounds',
    targetTrackLevel: 1,
    titleL1: 'אותן אותיות, חוקים אחרים: ע, א, ו, י',
    summaryL1: 'ביידיש האותיות האלה הן תנועות. מי שקורא אותן בעברית שומע מילים שלא קיימות.',
    relatedTags: [
      'trap:vowel_letters', 'trap:digraph',
      'sound:vu-vos', 'sound:zeyn-zayn', 'sound:pas-fas', 'sound:bet-bat', 'sound:sheyn-shoyn', 'sound:kumen-kenen',
    ],
    explanationBlocks: [
      {
        ruleL1: '{ע} היא תמיד התנועה אֶ, בלי גרון. לכן {לעבן} היא לֶבּן, ״לחיות״, ולא הצבע לבן.',
        examples: [said('[ע]סן', 'לאכול'), said('ל[ע]בן', 'לחיות'), said('ר[ע]דן', 'לדבר')],
      },
      {
        ruleL1: 'קו מתחת ל-{אַ} הוא אַ, וסימן קמץ ב-{אָ} הוא אוֹ. בלי סימן, לפני {ו} או {י}, א׳ רק מחזיקה מקום ושותקת.',
        examples: [said('וו[אַ]סער', 'מים'), said('וו[אָ]ס', 'מה'), said('[א]יך', 'אני')],
      },
      {
        ruleL1: '{ו} אחת היא אוּ. שתיים, {וו}, הן העיצור וו׳. וזוגות הם צליל אחד: {וי} אוֹי, {יי} אֵיי, {ײַ} אַיי.',
        examples: [said('ג[ו]ט', 'טוב'), said('[וו]ער', 'מי'), said('ש[וי]ן', 'כבר'), said('ש[יי]ן', 'יפה'), said('ה[ײַ]נט', 'היום')],
      },
      {
        ruleL1: 'נקודה או קו קובעים: {פּ} פּ׳ דגושה, {פֿ} פ׳ רפה. {ב} היא תמיד בּ׳.',
        examples: [said('[פּ]לאָנטער', 'סבך'), said('[פֿ]לייש', 'בשר'), said('לע[ב]ן', 'לחיות')],
      },
    ],
    hebrewContrastL1: 'בעברית הקורא משלים תנועות מהראש. ביידיש הן כתובות, אות אחר אות. קוראים לאט בהתחלה, ובלי לנחש.',
    drills: [
      hear('וואָס', ['וווּ', 'וואָס']),
      hear('שוין', ['שיין', 'שוין']),
      hear('בעט', ['בעט', 'באַט']),
      build('מי: וו׳, אֶ, ר׳', '___', ['וואָר', 'ווער', 'ווּר'], 'ווער'),
      build('טוב: ג׳, אוּ, ט׳', '___', ['גאָט', 'גוט', 'געט'], 'גוט'),
    ],
  },
  {
    id: 'dual-route',
    trackId: 'letters_sounds',
    targetTrackLevel: 2,
    titleL1: 'שני מסלולי קריאה: לפענח או לזהות',
    summaryL1: 'מילה גרמנית או סלאבית קוראים אות אחר אות. מילה מעברית מזהים כתמונה, ואומרים בהגייה אשכנזית.',
    relatedTags: ['trap:loshn_koydesh', 'sound:stress-emes', 'sound:stress-shabes', 'sound:stress-mishpokhe', 'sound:stress-milkhome'],
    explanationBlocks: [
      {
        ruleL1: 'מילים מעברית שומרות על הכתיב שלהן, בלי תנועות. אם אין במילה {ע}, {אַ} או {אָ}, כנראה היא מעברית.',
        examples: [said('שבת', 'שבת'), said('אמת', 'אמת'), said('משפּחה', 'משפחה')],
      },
      {
        ruleL1: 'הטעם זז אחורה, להברה שלפני האחרונה: לא מִשפּחָה אלא מישפּוֹכע. מה שאחרי הטעם נחלש לאֶ קצרה.',
        examples: [said('מלחמה', 'מלחמה'), said('חתונה', 'חתונה'), said('מתּנה', 'מתנה')],
      },
      {
        ruleL1: '{ת} בלי נקודה היא ס׳, ו-{תּ} עם נקודה היא ט׳. קמץ הוא לרוב אוֹ: {שלום} היא שוֹלעם.',
        examples: [said('שב[ת]', 'שבת'), said('[תּ]כלית', 'תכלית'), said('שלום', 'שלום')],
      },
    ],
    hebrewContrastL1: 'דווקא מילים שאתם מכירים הן המלכודת: העין קוראת אותן בעברית לפני שהאוזן מתעוררת. ההגייה שמעל המילה תיעלם בהדרגה.',
    drills: [
      hear('שבת', ['שבת', 'שלום']),
      hear('משפּחה', ['מתּנה', 'משפּחה']),
      hear('אמת', ['אמת', 'חתן']),
      build('טאַכלעס', '___', ['תּכלית', 'חתונה', 'תּכלת'], 'תּכלית'),
      build('כּאַווער, חבר', '___', ['חכם', 'חבֿר', 'חתן'], 'חבֿר'),
    ],
  },
  {
    id: 'one-plus-one',
    trackId: 'letters_sounds',
    targetTrackLevel: 4,
    titleL1: 'אחת ועוד אחת: תקנית לקרוא, חסידית להבין',
    summaryL1: 'כתיב אחד ושתי הגיות. חמש תנועות זזות בקביעות, ואחרי שמכירים אותן כל בני ברק נפתחת.',
    relatedTags: [
      'trap:dialect', 'sound:region-gut', 'sound:region-vos', 'sound:region-mayn',
      'sound:region-sheyn', 'sound:region-hoyz', 'sound:region-bruder',
    ],
    explanationBlocks: [
      {
        ruleL1: '{אָ}: אוֹ הופכת לאוּ. {ו}: אוּ הופכת לאִי. כל אחת תופסת את המקום של הבאה אחריה.',
        examples: [
          said('ז[אָ]גן', 'להגיד, תקנית'), said('ז[אָ]גן', 'להגיד, חסידית', 'hasidic'),
          said('ג[ו]ט', 'טוב, תקנית'), said('ג[ו]ט', 'טוב, חסידית', 'hasidic'),
        ],
      },
      {
        ruleL1: '{יי}: אֵיי הופכת לאַיי. {ײַ}: אַיי הופכת לאַ ארוכה.',
        examples: [
          said('ש[יי]ן', 'יפה, תקנית'), said('ש[יי]ן', 'יפה, חסידית', 'hasidic'),
          said('מ[ײַ]ן', 'שלי, תקנית'), said('מ[ײַ]ן', 'שלי, חסידית', 'hasidic'),
        ],
      },
      {
        ruleL1: '{וי} מתפצלת: ב-{שוין} נשארת אוֹי, וב-{הויז} ו-{אויס} הופכת לאַאוּ. זוכרים לפי המילה.',
        examples: [
          said('ש[וי]ן', 'כבר, חסידית', 'hasidic'), said('ה[וי]ז', 'בית, תקנית'), said('ה[וי]ז', 'בית, חסידית', 'hasidic'),
        ],
      },
    ],
    hebrewContrastL1: 'אנחנו מדברים ומתרגלים את התקנית, ומבינים את שתיהן. לא כל {אָ} זזה: {מאָרגן} ו-{האָבן} נשארות באוֹ, וגם {ר} משתנה מדובר לדובר.',
    drills: [
      hear('גוט', ['גוט', 'געט'], 'hasidic'),
      hear('וואָס', ['וווּ', 'וואָס'], 'hasidic'),
      hear('הויז', ['הויז', 'הײַנט'], 'hasidic'),
      hear('זײַ', ['זיי', 'זײַ']),
      build('שמעתם בחסידית טוּג. מה כתוב?', '___', ['טוג', 'טאָג', 'טיג'], 'טאָג'),
    ],
  },
]

/** Sound and script first, then sentences and people. */
export const foundationSources: readonly FoundationSource[] = [...soundCards, ...sentenceCards]

/** Without the brackets around what matters. */
export const withoutMarks = (text: string) => text.replace(/[[\]]/g, '')

export const foundationAudioPath = (target: string, dialect: Dialect = 'yivo') =>
  `foundations/${textSlug(withoutMarks(target))}${dialect === 'hasidic' ? '_h' : ''}`

/** Every word and sentence that needs a clip, once. */
export const foundationAudioTexts: readonly { text: string; dialect?: Dialect }[] = [
  ...new Map(
    foundationSources
      .flatMap(({ explanationBlocks, drills }) => [
        ...explanationBlocks.flatMap(({ examples }) =>
          examples.map(({ target, dialect }) => ({ text: withoutMarks(target), dialect })),
        ),
        ...drills.flatMap((drill) =>
          drill.type === 'sound_pick' ? [{ text: drill.word, dialect: drill.dialect }] : [],
        ),
      ])
      .map((item) => [foundationAudioPath(item.text, item.dialect), item]),
  ).values(),
]

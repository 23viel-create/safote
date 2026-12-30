import type { ScriptGroup, ScriptSymbol, ScriptSystem, SymbolRole } from '../../../engine/types'
import { composeLetters } from '../letters'
import type { Dialect } from '../sounds'
import { audioUrl, textSlug } from './audioPaths'

/**
 * Whoever reads Hebrew knows every letter here. What has to change is what the letters do, so
 * these are 32 rules at the points where the habit of Hebrew gives the wrong sound.
 */

const groups: readonly ScriptGroup[] = [
  {
    id: 'vowels',
    titleL1: 'ארבע אותיות שהן תנועות',
    descriptionL1: 'ע, א, ו, י: בעברית הן עיצורים או רמז. כאן הן אומרות בדיוק איזו תנועה.',
    order: 1,
    symbolNounL1: 'הכלל הזה',
    isBasic: true,
  },
  {
    id: 'units',
    titleL1: 'זוגות וסימנים',
    descriptionL1: 'שתיים או שלוש אותיות שהן צליל אחד, ונקודה או קו שמחליפים עיצור.',
    order: 2,
    symbolNounL1: 'הכלל הזה',
  },
  {
    id: 'loshn-koydesh',
    titleL1: 'מילים מעברית: מזהים, לא מפענחים',
    descriptionL1: 'הכתיב עברי, הצליל אשכנזי, והטעם לפני הסוף. מתאים משלב 2.',
    order: 3,
    symbolNounL1: 'הכלל הזה',
  },
  {
    id: 'bridge',
    titleL1: 'הגשר: תקנית וחסידית',
    descriptionL1: 'אותה מילה כתובה, שתי הגיות. חמש תנועות שזזות, ר׳ אחת שמשתנה, ומה שנשאר במקום. מתאים משלב 3.',
    order: 4,
    symbolNounL1: 'הכלל הזה',
  },
]

interface RoleSource {
  soundLabelL1: string
  whenL1: string
  /** `[ע]סן=לאכול`. The first word is the anchor. */
  words: string
  rivals: readonly string[]
  dialect?: Dialect
}

const plain = (word: string) => word.replace(/[[\]]/g, '')

export const letterAudioPath = (word: string, dialect: Dialect = 'yivo') =>
  `letters/${textSlug(plain(word))}${dialect === 'hasidic' ? '_h' : ''}`

function role({ soundLabelL1, whenL1, words, rivals, dialect }: RoleSource): SymbolRole {
  const [first, ...more] = words.split(';').map((entry) => {
    const [word, glossL1] = entry.split('=') as [string, string]
    return { word: composeLetters(word), glossL1 }
  })
  const wrong = rivals.map(composeLetters)
  const clip = (word: string) => audioUrl(letterAudioPath(word, dialect))
  return {
    soundLabelL1,
    whenL1,
    exampleWord: first!.word,
    exampleGlossL1: first!.glossL1,
    audioUrl: clip(first!.word),
    rivals: wrong,
    moreWords: more.map(({ word }) => ({ word, audioUrl: clip(word), rivals: wrong })),
  }
}

type RuleSource = readonly [
  id: string,
  glyph: string,
  nameL1: string,
  hebrewContrastL1: string,
  confusableWith: readonly string[],
  roles: readonly RoleSource[],
]

/** The same words in both varieties, as two sounds of one spelling. */
const shift = (yivoL1: string, hasidicL1: string, whenL1: string, words: string, rivals: readonly string[]): RoleSource[] => [
  { soundLabelL1: `בתקנית: ${yivoL1}`, whenL1: 'כך קוראים בקול וכך מדברים אצלנו בתרגול.', words, rivals },
  { soundLabelL1: `בחסידית: ${hasidicL1}`, whenL1, words, rivals, dialect: 'hasidic' },
]

const SOURCES: Readonly<Record<string, readonly RuleSource[]>> = {
  vowels: [
    ['ayin', 'ע', '{ע} היא תנועה, תמיד', 'שכחו את הגרון. {לעבן} היא לֶבּן, ״לחיות״, ולא ״לבן״.', ['pasekh', 'komets', 'yud'], [
      { soundLabelL1: 'אֶ ברורה', whenL1: 'בהברה המוטעמת, בדרך כלל הראשונה.', words: '[ע]סן=לאכול;ר[ע]דן=לדבר;ב[ע]ט=מיטה', rivals: ['אַ', 'אָ', 'ו'] },
      { soundLabelL1: 'אֶ קצרצרה, כמעט שווא', whenL1: 'אחרי הטעם, ובעיקר בסוף המילה.', words: 'מאַמ[ע]=אמא;טאַט[ע]=אבא;וואַס[ע]ר=מים', rivals: ['אַ', 'אָ', 'ו'] },
    ]],
    ['pasekh', 'אַ', '{אַ} עם קו: אַ', 'הקו הוא חלק מהאות. בלעדיו האות שותקת.', ['komets', 'silent-alef', 'ayin'], [
      { soundLabelL1: 'אַ', whenL1: 'בכל מקום, ובשתי ההגיות.', words: 'וו[אַ]סער=מים;ק[אַ]לט=קר;[אַ]כט=שמונה', rivals: ['אָ', 'ע', 'ו'] },
    ]],
    ['komets', 'אָ', '{אָ} עם קמץ: אוֹ', 'בעברית קמץ הוא לרוב אַ. ביידיש הוא אף פעם לא אַ.', ['pasekh', 'silent-alef', 'vov'], [
      { soundLabelL1: 'אוֹ', whenL1: 'בתקנית תמיד. על החסידית יש קבוצה נפרדת.', words: 'וו[אָ]ס=מה;ז[אָ]גן=להגיד;ט[אָ]ג=יום', rivals: ['אַ', 'ע', 'י'] },
    ]],
    ['silent-alef', 'א', '{א} בלי סימן: שותקת', 'היא רק כיסא לתנועה שבאה אחריה, כי מילה לא נפתחת ב-{ו} או ב-{י}.', ['pasekh', 'komets', 'ayin'], [
      { soundLabelL1: 'שום צליל', whenL1: 'בתחילת מילה, לפני {ו}, {י}, {וי}, {יי} או {ײַ}.', words: '[א]יך=אני;[א]ון=ו-;[א]ויך=גם', rivals: ['ע', 'אַ', 'ה'] },
    ]],
    ['vov', 'ו', '{ו} אחת: אוּ', 'לא וו׳, ולא אוֹ. {בוך} היא בּוּך.', ['double-vov', 'melupm-vov', 'komets'], [
      { soundLabelL1: 'אוּ', whenL1: 'בתקנית תמיד. בחסידית היא זזה לאִי.', words: 'ג[ו]ט=טוב;ב[ו]ך=ספר;ד[ו]=אתה', rivals: ['אָ', 'ע', 'וו'] },
    ]],
    ['melupm-vov', 'וּ', '{וּ} עם נקודה: שוב אוּ', 'אותו צליל בדיוק. הנקודה רק מפרידה בין {ו} אחת לזוג שלידה.', ['vov', 'double-vov', 'khirik-yud'], [
      { soundLabelL1: 'אוּ', whenL1: 'ליד {וו}: שתי ו׳ הראשונות הן וו׳, והשלישית תנועה.', words: 'וו[וּ]=איפה', rivals: ['אָ', 'ע', 'י'] },
    ]],
    ['double-vov', 'וו', '{וו} כפולה: וו׳', 'רק הזוג הוא העיצור של ״ורד״. גם בתחילת מילה.', ['vov', 'melupm-vov', 'vey-beys'], [
      { soundLabelL1: 'וו׳, עיצור', whenL1: 'בתחילה, באמצע ובסוף.', words: '[וו]אָס=מה;[וו]ער=מי;ש[וו]עסטער=אחות', rivals: ['פֿ', 'ב', 'ה'] },
    ]],
    ['yud', 'י', '{י}: אִי, או י׳ לפני תנועה', 'לבדה בין עיצורים היא תנועה קצרה: {מיר} היא מִיר.', ['khirik-yud', 'double-yud', 'ayin'], [
      { soundLabelL1: 'אִי', whenL1: 'בין עיצורים ובסוף מילה.', words: 'ט[י]ש=שולחן;ק[י]נד=ילד;ז[י]=היא', rivals: ['ע', 'ו', 'אָ'] },
      { soundLabelL1: 'י׳, עיצור', whenL1: 'לפני תנועה, בתחילת הברה.', words: '[י]אָר=שנה;[י]ונג=צעיר', rivals: ['ה', 'ל', 'ר'] },
    ]],
    ['khirik-yud', 'יִ', '{יִ} עם נקודה: אִי בטוחה', 'הנקודה אומרת: זו תנועה, לא חלק מ-{יי}. {ייִדיש} היא יִידיש.', ['yud', 'double-yud', 'pasekh-tsvey-yudn'], [
      { soundLabelL1: 'אִי', whenL1: 'אחרי {י} שהיא עיצור.', words: 'י[יִ]דיש=יידיש;י[יִ]נגל=ילד', rivals: ['אַ', 'ע', 'ו'] },
    ]],
  ],
  units: [
    ['vov-yud', 'וי', '{וי}: אוֹי, תנועה אחת', 'לא ״וִי״. קוראים את שתי האותיות כאחת.', ['double-yud', 'pasekh-tsvey-yudn', 'vov'], [
      { soundLabelL1: 'אוֹי', whenL1: 'בתקנית תמיד.', words: 'ש[וי]ן=כבר;בר[וי]ט=לחם;גר[וי]ס=גדול', rivals: ['יי', 'ײַ', 'ו'] },
    ]],
    ['double-yud', 'יי', '{יי}: אֵיי', 'כמו ״בֵּית״, עם זנב של י׳.', ['pasekh-tsvey-yudn', 'vov-yud', 'yud'], [
      { soundLabelL1: 'אֵיי', whenL1: 'בלי קו מתחת.', words: 'ש[יי]ן=יפה;קל[יי]ן=קטן;צוו[יי]=שתיים', rivals: ['וי', 'ײַ', 'ע'] },
    ]],
    ['pasekh-tsvey-yudn', 'ײַ', '{ײַ} עם קו: אַיי', 'קו אחד מפריד בין ״לא״, {ניין}, לבין ״תשע״, {נײַן}.', ['double-yud', 'vov-yud', 'pasekh'], [
      { soundLabelL1: 'אַיי', whenL1: 'הקו נמצא מתחת לשתי ה-{י}.', words: 'ה[ײַ]נט=היום;דר[ײַ]=שלוש;נ[ײַ]=חדש', rivals: ['יי', 'וי', 'אַ'] },
    ]],
    ['pey', 'פּ', '{פּ} עם נקודה, {פֿ} עם קו', 'הסימן תמיד כתוב, ולכן אין מה לנחש. בסוף מילה גם {פּ} יכולה לבוא.', ['vey-beys', 'double-vov', 'tav'], [
      { soundLabelL1: '{פּ}: פּ׳ דגושה', whenL1: 'גם בסוף מילה: {קאָפּ}.', words: '[פּ]לאָנטער=סבך;קאָ[פּ]=ראש;זו[פּ]=מרק', rivals: ['פֿ', 'ב', 'ט'] },
      { soundLabelL1: '{פֿ}: פ׳ רפה', whenL1: 'גם בתחילת מילה: {פֿיר}.', words: '[פֿ]יר=ארבע;[פֿ]לייש=בשר;קוי[פֿ]ן=לקנות', rivals: ['פּ', 'וו', 'ט'] },
    ]],
    ['vey-beys', 'ב', '{ב}: בּ׳. {בֿ} עם קו: וו׳', '{ב} בלי סימן היא בּ׳ גם באמצע מילה. {בֿ} באה רק במילים מעברית.', ['pey', 'double-vov', 'tav'], [
      { soundLabelL1: '{ב}: בּ׳', whenL1: 'בכל מילה שנכתבת כמו שהיא נשמעת.', words: 'לע[ב]ן=לחיות;אַר[ב]עט=עבודה;[ב]רודער=אח', rivals: ['וו', 'פּ', 'מ'] },
      { soundLabelL1: '{בֿ}: וו׳', whenL1: 'רק במילים מעברית.', words: 'ח[בֿ]ר=חבר;כּ[בֿ]וד=כבוד', rivals: ['פּ', 'ד', 'מ'] },
    ]],
    ['tav', 'ת', '{ת}: ס׳. {תּ} עם נקודה: ט׳', 'שתיהן רק במילים מעברית. בשאר המילים כותבים {ס} ו-{ט}.', ['pey', 'vey-beys', 'lk-letters'], [
      { soundLabelL1: '{ת}: ס׳', whenL1: 'בלי נקודה, כמו באשכנז.', words: 'שב[ת]=שבת;אמ[ת]=אמת', rivals: ['ט', 'ד', 'מ'] },
      { soundLabelL1: '{תּ}: ט׳', whenL1: 'עם נקודה.', words: '[תּ]כלית=תכלית;מ[תּ]נה=מתנה', rivals: ['ד', 'ז', 'פּ'] },
    ]],
    ['tes-shin', 'טש', '{טש}: צ׳', 'שתי אותיות במקום צ׳ עם גרש.', ['daled-zayen-shin', 'zayen-shin', 'tav'], [
      { soundLabelL1: 'צ׳', whenL1: 'צליל אחד, בלי הפסקה באמצע.', words: 'מענ[טש]=אדם;פּי[טש]עווקעס=קטנטנות', rivals: ['דזש', 'זש', 'צ'] },
    ]],
    ['daled-zayen-shin', 'דזש', '{דזש}: ג׳', 'שלוש אותיות במקום ג׳ עם גרש.', ['tes-shin', 'zayen-shin', 'double-vov'], [
      { soundLabelL1: 'ג׳', whenL1: 'בעיקר במילים שבאו מאנגלית או מסלאבית.', words: '[דזש]אָב=עבודה, משרה', rivals: ['טש', 'זש', 'ג'] },
    ]],
    ['zayen-shin', 'זש', '{זש}: ז׳', 'שתי אותיות במקום ז׳ עם גרש.', ['tes-shin', 'daled-zayen-shin', 'double-vov'], [
      { soundLabelL1: 'ז׳', whenL1: 'בעיקר במילים מסלאבית.', words: '[זש]אַבע=צפרדע', rivals: ['טש', 'דזש', 'ש'] },
    ]],
  ],
  'loshn-koydesh': [
    ['sight-words', 'שבת', 'מילה שמזהים במבט', 'העין תרצה לקרוא בעברית. תנו לאוזן להקדים אותה.', ['schwa-ending', 'penult', 'tav'], [
      { soundLabelL1: 'הטעם על ההברה הראשונה', whenL1: 'במילים של שתי הברות.', words: '[שבת]=שבת;[אמת]=אמת;[חתן]=חתן;[שכן]=שכן', rivals: ['שלום', 'חכם', 'מזל'] },
    ]],
    ['penult', 'מתּנה', 'הטעם לפני האחרון', 'בעברית מִשפָּחָה, בסוף. ביידיש מישפּוֹכע, באמצע.', ['sight-words', 'schwa-ending', 'final-hey'], [
      { soundLabelL1: 'הטעם על ההברה שלפני האחרונה', whenL1: 'במילים של שלוש הברות.', words: '[משפּחה]=משפחה;[מלחמה]=מלחמה;[מתּנה]=מתנה', rivals: ['חתונה', 'ישיבֿה', 'חוצפּה'] },
    ]],
    ['final-hey', 'ה', '{ה} בסוף: אֶ חלשה', 'לא אָ. {כּלה} היא קַאלע.', ['schwa-ending', 'penult', 'ayin'], [
      { soundLabelL1: 'אֶ קצרצרה', whenL1: 'בסוף מילה מעברית. במילה אחרת הייתה שם {ע}.', words: 'כּל[ה]=כלה;חתונ[ה]=חתונה;צר[ה]=צרה', rivals: ['ים', 'ות', 'ן'] },
    ]],
    ['schwa-ending', 'ית', 'מה שאחרי הטעם נחלש', '״תַּכְלִית״ הופכת לטַכלעס: ה-אִי כמעט נעלמת.', ['final-hey', 'plural-im', 'sight-words'], [
      { soundLabelL1: 'אֶס חלשה', whenL1: 'בסיומות {ית} ו-{ות}, אחרי ההברה המוטעמת.', words: 'תּכל[ית]=תכלית', rivals: ['ה', 'ים', 'דיק'] },
      { soundLabelL1: 'אֶס חלשה, ברבים', whenL1: '{ות} של רבים.', words: 'קול[ות]=קולות;צר[ות]=צרות', rivals: ['ה', 'ים', 'דיק'] },
    ]],
    ['plural-im', 'ים', '{ים} ברבים: אִים חלשה', 'הטעם לא קופץ לסוף: חַאוויירִים, לא חֲבֵרִים.', ['schwa-ending', 'final-hey', 'hybrids'], [
      { soundLabelL1: 'אִים, בלי טעם', whenL1: 'גם ההברה שלפניה לפעמים משתנה: {חבֿר}, {חבֿרים}.', words: 'חבֿר[ים]=חברים;חכמ[ים]=חכמים', rivals: ['ות', 'ה', 'דיק'] },
    ]],
    ['hybrids', 'דיק', 'שורש עברי, זנב יידי', 'שני המסלולים במילה אחת: ההתחלה כתמונה, הסוף אות אחר אות.', ['plural-im', 'schwa-ending', 'yud'], [
      { soundLabelL1: 'דִיק: ״בעל, של״', whenL1: 'הופך שם עצם מעברית לתואר.', words: 'שבת[דיק]=שבתי, חגיגי;מזל[דיק]=בר מזל;אמת[דיק]=אמיתי', rivals: ['ים', 'ות', 'ה'] },
    ]],
    ['lk-letters', 'ח', 'אותיות שמסגירות מילה מעברית', 'רואים {ח}, {כּ}, {שׂ}, {תּ}, {ת} או {בֿ}? עוברים מיד למסלול הזיהוי.', ['tav', 'vey-beys', 'sight-words'], [
      { soundLabelL1: 'כ׳ רפה', whenL1: 'במילה רגילה אותו צליל נכתב {כ}.', words: '[ח]כם=חכם;[ח]תונה=חתונה;מל[ח]מה=מלחמה', rivals: ['ה', 'ק', 'ג'] },
      { soundLabelL1: 'ק׳', whenL1: '{כּ} עם נקודה. במילה רגילה כותבים {ק}.', words: '[כּ]לה=כלה;[כּ]בֿוד=כבוד', rivals: ['ה', 'ג', 'ט'] },
      { soundLabelL1: 'ס׳', whenL1: '{שׂ} עם נקודה משמאל. במילה רגילה כותבים {ס}.', words: '[שׂ]ימחה=שמחה;מע[שׂ]ה=סיפור', rivals: ['ש', 'ז', 'צ'] },
    ]],
  ],
  bridge: [
    ['shift-komets', 'אָ', '{אָ}: אוֹ מול אוּ', 'החסידית שומרת לפעמים על אוֹ: {מאָרגן}, {קאָפּ}. לומדים עם המילה.', ['shift-vov', 'shift-stays', 'komets'], shift('אוֹ', 'אוּ', 'ברוב המילים הנפוצות.', 'ז[אָ]גן=להגיד;ט[אָ]ג=יום;וו[אָ]ס=מה;שלאָפֿן=לישון'.replace('שלאָפֿן', 'של[אָ]פֿן'), ['אַ', 'ע', 'יי'])],
    ['shift-vov', 'ו', '{ו}: אוּ מול אִי', 'לכן {ברודער} נשמעת בחסידית כמו ״ברידער״.', ['shift-komets', 'shift-yudn', 'vov'], shift('אוּ', 'אִי', 'כמעט תמיד, חוץ ממילים חדשות כמו {נודניק}.', 'ג[ו]ט=טוב;ב[ו]ך=ספר;ד[ו]=אתה;ה[ו]נט=כלב', ['אַ', 'ע', 'יי'])],
    ['shift-yudn', 'יי', '{יי}: אֵיי מול אַיי', 'החסידית תופסת את הצליל של {ײַ} התקנית. לכן {ײַ} הייתה חייבת לזוז.', ['shift-pasekh-yudn', 'shift-vov', 'double-yud'], shift('אֵיי', 'אַיי', 'תמיד.', 'ש[יי]ן=יפה;קל[יי]ן=קטן;פֿל[יי]ש=בשר', ['וי', 'אָ', 'ו'])],
    ['shift-pasekh-yudn', 'ײַ', '{ײַ}: אַיי מול אַ ארוכה', '{מײַן} החסידית נשמעת מַאן, ארוכה, ולא כמו {מאַן}, ״גבר״, הקצרה.', ['shift-yudn', 'shift-komets', 'pasekh-tsvey-yudn'], shift('אַיי', 'אַ ארוכה', 'תמיד.', 'מ[ײַ]ן=שלי;ז[ײַ]ן=להיות;ה[ײַ]נט=היום', ['וי', 'ו', 'ע'])],
    ['shift-vov-yud', 'וי', '{וי} מתפצלת: {הויז} מול {שוין}', 'בחסידית יש כאן שני צלילים. בתקנית רק אחד.', ['shift-yudn', 'shift-stays', 'vov-yud'], [
      { soundLabelL1: 'בתקנית: אוֹי', whenL1: 'בכל המילים.', words: 'ה[וי]ז=בית;פֿר[וי]=אישה', rivals: ['ו', 'יי', 'ע'] },
      { soundLabelL1: 'בחסידית, סוג ראשון: אַאוּ', whenL1: 'ב-{הויז}, {אויס}, {פֿרוי}, {מויל}.', words: 'ה[וי]ז=בית;פֿר[וי]=אישה', rivals: ['ו', 'יי', 'ע'], dialect: 'hasidic' },
      { soundLabelL1: 'בחסידית, סוג שני: אוֹי', whenL1: 'ב-{שוין}, {ברויט}, {גרויס}, {קויפֿן}.', words: 'ש[וי]ן=כבר;בר[וי]ט=לחם', rivals: ['ו', 'ײַ', 'ע'], dialect: 'hasidic' },
    ]],
    ['shift-stays', 'אַ', 'מה שלא זז: {אַ}, {ע}, {י}', 'עוגן לאוזן: שלוש תנועות קצרות זהות בשתי ההגיות.', ['shift-komets', 'shift-vov', 'pasekh'], [
      { soundLabelL1: 'אותו צליל בשתיהן', whenL1: 'אם שמעתם {מאַמע} או {קינד}, אין מה לתרגם.', words: 'מ[אַ]מע=אמא;ק[אַ]לט=קר', rivals: ['אָ', 'ע', 'ו'], dialect: 'hasidic' },
    ]],
    ['reysh', 'ר', '{ר}: בגרון או בלשון', 'שתי ההגיות נכונות, ושתיהן בישראל. אצלנו ההקלטה בקול ממוחשב ואינה מראה את ההבדל.', ['shift-stays', 'shift-vov-yud', 'yud'], [
      { soundLabelL1: 'ר׳', whenL1: 'בגרון, קרוב לר׳ ישראלית, או בהקשת לשון, כמו בספרדית. תלוי בחצר ובמשפחה.', words: '[ר]עדן=לדבר;ב[ר]ודער=אח;פֿי[ר]=ארבע', rivals: ['ל', 'ד', 'ה'] },
    ]],
  ],
}

const symbols: readonly ScriptSymbol[] = groups.flatMap(({ id: groupId }) =>
  SOURCES[groupId]!.map(
    ([id, glyph, nameL1, hebrewContrastL1, confusableWith, roles], index): ScriptSymbol => ({
      id,
      groupId,
      order: groups.findIndex((group) => group.id === groupId) * 100 + index + 1,
      glyph: composeLetters(glyph),
      nameL1,
      roles: roles.map(role),
      hebrewContrastL1,
      confusableWith,
    }),
  ),
)

/** Every word of the lab that needs a clip, once. */
export const letterAudioWords: readonly { word: string; dialect: Dialect }[] = [
  ...new Map(
    Object.values(SOURCES)
      .flat()
      .flatMap(([, , , , , roles]) =>
        roles.flatMap(({ words, dialect = 'yivo' }) =>
          words.split(';').map((entry) => ({ word: plain(entry.split('=')[0]!), dialect })),
        ),
      )
      .map((item) => [letterAudioPath(item.word, item.dialect), item] as const),
  ).values(),
]

export const seedScriptSystem: ScriptSystem = {
  groups,
  symbols,
  basicCardIds: ['orthography-reset'],
  copyL1: {
    tabL1: 'חיווט',
    titleL1: 'חיווט אורתוגרפי מחדש',
    introL1: 'את האותיות אתם מכירים. כאן מחליפים רק את מה שהן עושות: 32 כללים, בדיוק במקומות שבהם העברית מטעה.',
    practiceL1: 'תרגול חיווט',
    backL1: 'חזרה למעבדת החיווט',
    missingL1: 'את האותיות החסרות',
    spellingL1: 'הקשיבו והשלימו את האותיות החסרות',
    spellingTitleL1: 'השלמת אותיות',
  },
}

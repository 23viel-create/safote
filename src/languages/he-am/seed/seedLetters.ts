import type { ScriptGroup, ScriptSymbol, ScriptSystem, SymbolRole } from '../../../engine/types'
import { fidelLetter, inRow, rowOf } from '../sounds'
import { audioUrl, textSlug } from './audioPaths'
import { sameSoundLetters } from './sameSound'

/**
 * The script as a rule and not as 231 signs: 33 rows of seven forms, in families that change
 * alike, two signs for `kʷa` and `gʷa`, and the vowel that is never written.
 */

const groups: readonly ScriptGroup[] = [
  {
    id: 'core',
    titleL1: '10 משפחות הפתיחה',
    descriptionL1: 'עשר משפחות עיצורים שהן 70 הברות. לומדים את הכלל של כל משפחה, לא 70 כרטיסים.',
    order: 1,
    formPromptL1: 'איזו הברה שייכת לאותה משפחה?',
    symbolNounL1: 'המשפחה הזו',
    isBasic: true,
  },
  {
    id: 'ejectives',
    titleL1: 'מתפוצצים וחכיים',
    descriptionL1: 'חמישה עיצורים שנאמרים בלי אוויר מהריאות, חמישה שהלשון נוגעת בהם בחך, ושניים בשפתיים עגולות.',
    order: 2,
    formPromptL1: 'איזו הברה שייכת לאותה משפחה?',
    symbolNounL1: 'המשפחה הזו',
  },
  {
    id: 'rest',
    titleL1: 'שאר משפחות הליבה',
    descriptionL1: 'שמונה משפחות שמשלימות ל-28, והתנועה הקצרה שאף אחד לא כותב.',
    order: 3,
    formPromptL1: 'איזו הברה שייכת לאותה משפחה?',
    symbolNounL1: 'המשפחה הזו',
  },
  {
    id: 'historical',
    titleL1: 'כפולות היסטוריות',
    descriptionL1: 'חמש משפחות שנשמעות בדיוק כמו אחרות. לא משננים אותן, אלא זוכרים באיזו מילה הן כתובות. מתאים משלב 5.',
    order: 4,
    formPromptL1: 'איזו הברה שייכת לאותה משפחה?',
    symbolNounL1: 'המשפחה הזו',
  },
]

const HEADS = ['אֶ', 'אוּ', 'אִי', 'אַ', 'אֵ', 'אִ / ∅', 'אוֹ'] as const

type FamilyId = 'legs-0' | 'legs-1' | 'legs-2' | 'legs-3'

const rowFamilies: NonNullable<ScriptSystem['rowFamilies']> = [
  {
    id: 'legs-0',
    titleL1: 'בלי רגליים',
    noteL1: 'סדר 4 מוסיף רגל, סדר 3 מוסיף לה קו למטה וסדר 5 מוסיף לה טבעת: {መ ማ ሚ ሜ}. {ረ} ו-{ፈ} חריגות.',
  },
  {
    id: 'legs-1',
    titleL1: 'רגל אחת',
    noteL1: 'סדר 2 קו באמצע מימין, סדר 3 קו למטה, סדר 4 הרגל נכפפת שמאלה, סדר 5 טבעת למטה: {ተ ቱ ቲ ታ ቴ}.',
  },
  {
    id: 'legs-2',
    titleL1: 'שתי רגליים',
    noteL1: 'סדר 2 קו באמצע מימין, סדר 3 קו למטה, סדר 4 רגל ימין ארוכה, סדר 5 טבעת למטה, סדר 7 רגל שמאל ארוכה: {በ ቡ ቢ ባ ቤ ቦ}.',
  },
  {
    id: 'legs-3',
    titleL1: 'שלוש רגליים',
    noteL1: 'אותם כללים, תמיד ברגל הימנית: {ጠ ጡ ጢ ጣ ጤ}.',
  },
]

interface FamilySource {
  id: string
  first: string
  family: FamilyId
  /** In the narrow column of the matrix. */
  label: string
  soundL1: string
  /** How it is made, or what to listen for. */
  howL1: string
  hebrewContrastL1: string
  /** Rows that are easily taken for this one, by eye or by ear. */
  confusable: readonly string[]
  /** `[ቤ]ት=בית`. The first word is the anchor. */
  words: string
}

const family = (
  id: string,
  first: string,
  familyId: FamilyId,
  label: string,
  soundL1: string,
  howL1: string,
  hebrewContrastL1: string,
  confusable: string,
  words: string,
): FamilySource => ({
  id,
  first,
  family: familyId,
  label,
  soundL1,
  howL1,
  hebrewContrastL1,
  confusable: confusable.split(' '),
  words,
})

const EJECTIVE_HOW = 'סוגרים את הגרון כמו לפני ״אָה״, דוחסים את האוויר שבפה ומשחררים. אמורה להישמע פקיעה, בלי רוח. נסו מול נר: הלהבה לא זזה.'

const SOURCES: Readonly<Record<string, readonly FamilySource[]>> = {
  core: [
    family('h', 'ሀ', 'legs-0', 'ה', 'ה׳', 'ה׳ נשמעת תמיד, גם בסוף הברה. סדר 1 נשמע כמו סדר 4: הַא.', 'בעברית ה׳ נבלעת בדיבור מהיר. כאן לא: {ሃያ} היא ״הַאיַא״.', 'w l s', '[ሃ]ያ=עשרים;ው[ሃ]=מים;[ሁ]ለት=שתיים;ደ[ህ]ና=בסדר'),
    family('l', 'ለ', 'legs-2', 'ל', 'ל׳', 'כמו ל׳ עברית. סדר 6 מאבד את הזנב.', 'אין הבדל בצליל, רק באורך: {አለ} בל׳ ארוכה היא ״יש״.', 's b h', '[ል]ጅ=ילד;ሰ[ላ]ም=שלום;[ሌ]ሊት=לילה;ት[ል]ቅ=גדול'),
    family('m', 'መ', 'legs-0', 'מ', 'מ׳', 'כמו מ׳ עברית. שתי בטנים, בלי רגליים.', 'נראית קצת כמו {ሠ} הפוכה. הבטנים למטה הן מ׳.', 's r w', '[መ]ንገድ=דרך;[ማ]ን=מי;ስ[ም]=שם;[ሚ]ስት=אישה (נשואה)'),
    family('r', 'ረ', 'legs-0', 'ר', 'ר׳', 'בקצה הלשון, נגיעה אחת. ארוכה: כמה נגיעות.', 'לא הר׳ הגרונית מהעברית. קרובה לר׳ של ערבית או ספרדית.', 'f d s', '[ራ]ስ=ראש;ሥ[ራ]=עבודה;በ[ር]=דלת;አ[ር]ባ=ארבעים'),
    family('s', 'ሰ', 'legs-2', 'ס', 'ס׳', 'כמו ס׳. ש׳ שמאלית בעברית היא הרבה פעמים {ሰ}.', 'ש׳ עברית נעשתה כאן ס׳: שלום הוא {ሰላም}, שם הוא {ስም}.', 'sh l ts', '[ሰ]ላም=שלום;[ስ]ም=שם;እ[ሳ]ት=אש;[ሴ]ት=אישה'),
    family('b', 'በ', 'legs-2', 'בּ', 'בּ׳', 'ב׳ דגושה בתחילת מילה, רפה יותר בין תנועות.', 'אותיות ב׳ ו-{በ} דומות גם בצליל וגם ברעיון: בית.', 'l s v', '[ቤ]ት=בית;አ[ባ]ት=אבא;ል[ብ]=לב;[ቡ]ና=קפה'),
    family('t', 'ተ', 'legs-1', 'ת', 'ת׳', 'רכה, עם קצת רוח אחריה. היד מול הפה מרגישה אוויר.', 'ת׳ וט׳ בעברית הן אותו צליל. כאן {ተ} ו-{ጠ} הן שתי מילים שונות.', 'tt c q', '[ት]ልቅ=גדול;ቤ[ት]=בית;[ተ]ማሪ=תלמיד;[ታ]ሪክ=סיפור'),
    family('n', 'ነ', 'legs-1', 'נ', 'נ׳', 'כמו נ׳ עברית.', 'ההבדל בין {ነ} ל-{ኘ} הוא קו אחד למעלה, ונְי במקום נ׳.', 'ny t g', '[ና]ት=היא (להיות);[ነ]ው=הוא (להיות);ቡ[ና]=קפה;ዓይ[ን]=עין'),
    family('a', 'አ', 'legs-2', 'א', 'א׳', 'רק התנועה, בלי עצירה. סדר 1 נשמע כמו סדר 4: אַ.', 'א׳ וע׳ בעברית הן כאן {አ} ו-{ዐ}, ושתיהן שקטות.', 's h l', '[አ]ባት=אבא;[እ]ናት=אמא;[አ]ፍ=פה;[እ]ሳት=אש'),
    family('k', 'ከ', 'legs-2', 'כּ', 'כּ׳', 'רכה, עם רוח אחריה.', 'בעברית כ׳ דגושה וק׳ זהות. כאן {ከ} ו-{ቀ} מבדילות בין מילים.', 'q h s', '[ከ]ተማ=עיר;ታሪ[ክ]=סיפור;መ[ኪ]ና=מכונית;[ከ]ፈለ=שילם'),
  ],
  ejectives: [
    family('tt', 'ጠ', 'legs-3', 'ט!', 'ט׳ מתפוצצת', EJECTIVE_HOW, 'ט׳ עברית היא {ተ}. כאן צריך גרון סגור: {ጠዋት}.', 't cc q', '[ጠ]ዋት=בוקר;[ጤ]ና=בריאות;[ጥ]ሩ=טוב;ውስ[ጥ]=בתוך'),
    family('q', 'ቀ', 'legs-1', 'ק!', 'ק׳ מתפוצצת', EJECTIVE_HOW, 'ק׳ תימנית קרובה, אבל כאן בלי רוח ועם פקיעה: {ቀን}.', 'k t tt', '[ቀ]ን=יום;ሱ[ቅ]=חנות;ወር[ቅ]=זהב;[ቆ]ንጆ=יפה'),
    family('pp', 'ጰ', 'legs-2', 'פ!', 'פ׳ מתפוצצת', EJECTIVE_HOW, 'נדירה מאוד. פוגשים אותה ב-{ጠረጴዛ}.', 'ts a p', 'ጠረ[ጴ]ዛ=שולחן;ኢትዮ[ጵ]ያ=אתיופיה'),
    family('cc', 'ጨ', 'legs-3', 'צ׳!', 'צ׳ מתפוצצת', EJECTIVE_HOW, 'כמו צ׳ של ״צ׳יפס״, עם פקיעה: {ጨው}.', 'c tt ts', '[ጨ]ው=מלח;ጣፋ[ጭ]=טעים;[ጨ]መረ=הוסיף;[ጨ]ረሰ=סיים'),
    family('ts', 'ጸ', 'legs-2', 'צ!', 'צ׳ מתפוצצת', EJECTIVE_HOW, 'צ׳ עברית כמעט מתאימה, רק בלי הרוח: {ጾም} הוא צום.', 's cc pp', '[ጾ]ም=צום;[ጻ]ፈ=כתב;ን[ጹ]ህ=נקי;መ[ጽ]ሐፍ=ספר'),
    family('c', 'ቸ', 'legs-1', 'צ׳', 'צ׳', 'צ׳ רגילה, עם רוח. {ተ} עם קו למעלה.', 'כמו בצ׳יפס. {ች} בסוף פועל היא ״היא״: {አለች}.', 't cc sh', 'መ[ቼ]=מתי;አን[ቺ]=את;ድን[ች]=תפוח אדמה;[ቸ]ኮለ=מיהר'),
    family('j', 'ጀ', 'legs-2', 'ג׳', 'ג׳', 'כמו בג׳ירפה. {ደ} עם קו למעלה.', 'בעברית היא רק במילים זרות. כאן היא בכל מקום: {ልጅ}.', 'd zh c', '[ጀ]በና=קנקן קפה;ል[ጅ]=ילד;እን[ጀ]ራ=אינג׳רה;[ጆ]ሮ=אוזן'),
    family('zh', 'ዠ', 'legs-3', 'ז׳', 'ז׳', 'כמו בז׳קט. {ዘ} עם קו למעלה. נדירה.', 'הרבה דוברים אומרים במקומה ג׳.', 'z j cc', 'ግብ[ዣ]=הזמנה'),
    family('ny', 'ኘ', 'legs-1', 'נְי', 'נְי', 'נ׳ וי׳ בעיצור אחד, כמו ב״סניור״. {ነ} עם קו למעלה.', '{ኛ} ארוכה היא סיומת של שפות ושל ״מי ש-״: {አማርኛ}.', 'n t c', 'አማር[ኛ]=אמהרית;ሰ[ኞ]=יום שני;እ[ኛ]=אנחנו;ዘጠ[ኝ]=תשע'),
    family('sh', 'ሸ', 'legs-2', 'שׁ', 'שׁ׳', 'כמו ש׳ ימנית. {ሰ} עם קו למעלה.', '{ሽ} בסוף מילה היא ״שלך״ לנקבה: {ቤትሽ}.', 's c v', '[ሻ]ይ=תה;እ[ሺ]=בסדר;ትን[ሽ]=קטן;[ሺ]ህ=אלף'),
  ],
  rest: [
    family('d', 'ደ', 'legs-2', 'ד', 'ד׳', 'כמו ד׳ עברית.', 'הקו שלמעלה הופך אותה ל-{ጀ}, ג׳.', 'j r z', '[ዳ]ቦ=לחם;አን[ድ]=אחת;[ደ]ህና=בסדר;ወን[ድ]=גבר'),
    family('g', 'ገ', 'legs-1', 'ג', 'ג׳', 'כמו ג׳ עברית.', 'דומה לג׳ גם בצורה: רגל אחת וגג.', 'n k y', '[ገ]በያ=שוק;እ[ግ]ር=רגל;ም[ግ]ብ=אוכל;ነ[ገ]=מחר'),
    family('f', 'ፈ', 'legs-0', 'פ', 'פ׳ רפה', 'כמו פ׳ רפה, גם בתחילת מילה.', 'פ׳ דגושה היא {ፐ}, ורק במילים זרות.', 'r p v', 'አ[ፍ]=פה;[ፎ]ቅ=קומה;ሰ[ፊ]=רחב;ከ[ፈ]ለ=שילם'),
    family('z', 'ዘ', 'legs-2', 'ז', 'ז׳', 'כמו ז׳ עברית.', 'שני עמודים וקו ביניהם. עם קו למעלה היא {ዠ}.', 'zh d s', '[ዛ]ሬ=היום;ገን[ዘ]ብ=כסף;[ዜ]ሮ=אפס;[ዝ]ናብ=גשם'),
    family('w', 'ወ', 'legs-0', 'וו', 'ו׳ של ״וואו״', 'בשפתיים עגולות, לא ב׳ רפה.', 'ו׳ עברית רגילה היא {ቨ}. כאן זו ו׳ כפולה, כמו ב״ווטסאפ״: {ውሃ}.', 'm h aa', '[ወ]ተት=חלב;[ው]ሃ=מים;ሰ[ው]=אדם;ጠ[ዋ]ት=בוקר'),
    family('y', 'የ', 'legs-1', 'י', 'י׳', 'כמו י׳ עברית. {የ} לפני שם היא ״של״.', 'לא לבלבל עם {ያ}, ״ההוא״: אותה משפחה, תנועה אחרת.', 'g n t', '[የ]ት=איפה;[ያ]=ההוא;ሻ[ይ]=תה;ገበ[ያ]=שוק'),
    family('p', 'ፐ', 'legs-1', 'פּ', 'פּ׳', 'פ׳ דגושה עם רוח. רק במילים זרות.', 'במילה אמהרית אמיתית תמצאו {ፈ} או {በ}.', 'f t pp', '[ፖ]ሊስ=משטרה;[ፓ]ስታ=פסטה'),
    family('v', 'ቨ', 'legs-2', 'ב', 'ב׳ רפה', '{በ} עם קו למעלה. רק במילים זרות.', 'דוברים מבוגרים אומרים במקומה בּ׳.', 'b sh s', '[ቪ]ዛ=ויזה;ቴሌ[ቪ]ዥን=טלוויזיה'),
  ],
  historical: [
    family('hh', 'ሐ', 'legs-3', 'ה', 'ה׳, כמו {ሀ}', 'פעם ח׳. היום אין שום הבדל בשמיעה.', 'כשבעברית יש ח׳, כאן יש לא פעם {ሐ}: {ሐሙስ} חמישי, {ሐኪም} רופא.', 'tt cc h', 'መጽ[ሐ]ፍ=ספר;[ሐ]ሙስ=יום חמישי;[ሐ]ኪም=רופא;[ሐ]ሳብ=רעיון'),
    family('x', 'ኀ', 'legs-1', 'ה', 'ה׳, כמו {ሀ}', 'פעם ח׳ גרונית, כמו ב״חמש״. היום ה׳.', 'נדירה מאוד. מספיק לזהות אותה ב-{መድኃኒት}.', 'n g t', 'መድ[ኃ]ኒት=תרופה'),
    family('aa', 'ዐ', 'legs-0', 'א', 'א׳, כמו {አ}', 'פעם ע׳. היום שקטה, כמו בעברית.', 'במקום ע׳ עברית: {ዓይን} עין, {ዓርብ} ערב שבת.', 'w tz h', '[ዓ]ይን=עין;[ዕ]ጣን=קטורת;[ዓ]መት=שנה;[ዓ]ርብ=יום שישי'),
    family('sz', 'ሠ', 'legs-0', 'ס', 'ס׳, כמו {ሰ}', 'פעם שׂ׳. היום ס׳ לכל דבר.', 'הבטנים למעלה: ס׳. למטה, {መ}: מ׳.', 'm l w', '[ሥ]ራ=עבודה;[ሥ]ጋ=בשר;[ሠ]ላሳ=שלושים;[ሠ]ራ=עבד'),
    family('tz', 'ፀ', 'legs-0', 'צ!', 'צ׳ מתפוצצת, כמו {ጸ}', 'עיגול עם קו באמצע. אותו צליל בדיוק.', 'שווה לזכור אותה בשביל {ፀሐይ}, שמש.', 'aa w pp', '[ፀ]ሐይ=שמש'),
  ],
}


export const letterAudioPath = (word: string) => `letters/${textSlug(word)}`
const plain = (word: string) => word.replace(/[[\]]/g, '')
const url = (word: string) => audioUrl(letterAudioPath(plain(word)))

const rowsById = new Map(Object.values(SOURCES).flat().map(({ id, first }) => [id, first]))

const isSameSound = (a: string, b: string) =>
  sameSoundLetters.some((set) => set.includes(a) && set.includes(b))

/** The same consonant with two other vowels, and the consonant that it is taken for. */
function rivalsOf(source: FamilySource, word: string): string[] {
  const target = /\[(.)\]/u.exec(word)![1]!
  const { order } = fidelLetter(target)!
  const near = [order + 2, order + 4, order + 1, order + 3].map((n) => rowOf(source.first)[n % 7]!)
  const taken = inRow(target, rowsById.get(source.confusable[0]!)!)
  return [...near.filter((glyph) => glyph !== target && !isSameSound(glyph, target)).slice(0, 2), taken]
}

const wordRow = (entry: string) => {
  const [word, glossL1] = entry.split('=') as [string, string]
  return { word, glossL1 }
}

const familySymbol = (groupId: string, order: number, source: FamilySource): ScriptSymbol => {
  const words = source.words.split(';').map(wordRow)
  const [anchor, ...more] = words
  const forms = rowOf(source.first)
  const role: SymbolRole = {
    soundLabelL1: source.soundL1,
    whenL1: source.howL1,
    exampleWord: anchor!.word,
    exampleGlossL1: anchor!.glossL1,
    audioUrl: url(anchor!.word),
    rivals: rivalsOf(source, anchor!.word),
    moreWords: more.map(({ word, glossL1 }) => ({
      word,
      glossL1,
      audioUrl: url(word),
      rivals: rivalsOf(source, word),
    })),
  }
  return {
    id: source.id,
    groupId,
    order,
    glyph: source.first,
    forms: forms.map((glyph, i) => ({ glyph, labelL1: `${i + 1} · ${HEADS[i]}` })),
    rowFamilyId: source.family,
    rowLabelL1: source.label,
    nameL1: `המשפחה של {${source.first}}: ${source.soundL1}`,
    roles: [role],
    hebrewContrastL1: source.hebrewContrastL1,
    confusableWith: source.confusable,
  }
}

const sign = (
  id: string,
  groupId: string,
  order: number,
  glyph: string,
  nameL1: string,
  roles: readonly { soundLabelL1: string; whenL1: string; words: string; rivals: string[] }[],
  hebrewContrastL1: string,
  confusableWith: string[],
): ScriptSymbol => ({
  id,
  groupId,
  order,
  glyph,
  nameL1,
  roles: roles.map(({ soundLabelL1, whenL1, words, rivals }) => {
    const [anchor, ...more] = words.split(';').map(wordRow)
    return {
      soundLabelL1,
      whenL1,
      exampleWord: anchor!.word,
      exampleGlossL1: anchor!.glossL1,
      audioUrl: url(anchor!.word),
      rivals,
      moreWords: more.map(({ word, glossL1 }) => ({ word, glossL1, audioUrl: url(word), rivals })),
    }
  }),
  hebrewContrastL1,
  confusableWith,
})

const signs: readonly ScriptSymbol[] = [
  sign('kwa', 'ejectives', 11, 'ቋ', 'ק׳ מתפוצצת בשפתיים עגולות: {ቋ}', [
    {
      soundLabelL1: 'קְ!וַ, בעיצור אחד',
      whenL1: 'השפתיים מתעגלות כבר בזמן הק׳, ולא אחריה.',
      words: 'ቋን[ቋ]=שפה',
      rivals: ['ቃ', 'ቆ', 'ኳ'],
    },
  ], 'לא ״קוּ-אַ״ בשתי הברות. הטבעת שלמטה היא ה-ו׳.', ['q', 'k', 'gwa']),
  sign('gwa', 'ejectives', 12, 'ጓ', 'ג׳ בשפתיים עגולות: {ጓ}', [
    {
      soundLabelL1: 'גְוַ, בעיצור אחד',
      whenL1: 'כמו בשם ״גואטמלה״, בלי הפסקה.',
      words: '[ጓ]ደኛ=חבר',
      rivals: ['ጋ', 'ጎ', 'ቋ'],
    },
  ], 'גם כאן הטבעת אומרת שהשפתיים מתעגלות.', ['g', 'kwa', 'n']),
  sign('sixth', 'rest', 9, 'ም', 'סדר 6: תנועה קצרה, או כלום', [
    {
      soundLabelL1: 'תנועה קצרה: אִ',
      whenL1: 'בתחילת מילה, אחרי עיצור ארוך, ובכל מקום שבו היו נפגשים שלושה עיצורים.',
      words: '[ም]ግብ=אוכל;[ት]ልቅ=גדול;[ክ]ፍል=חדר',
      rivals: ['መ', 'ሙ', 'ማ'],
    },
    {
      soundLabelL1: 'בלי תנועה: ∅',
      whenL1: 'בסוף מילה, וגם לפני הברה שיש לה תנועה.',
      words: 'ሰላ[ም]=שלום;ቤ[ት]=בית;አ[ር]ባ=ארבעים',
      rivals: ['ሙ', 'ሞ', 'ማ'],
    },
  ], 'זו השווא של האמהרית: פעם נע ופעם נח, והכתב לא מגלה מי. האוזן כן.', ['m', 't', 'l']),
]

const symbols: readonly ScriptSymbol[] = groups.flatMap(({ id }) => [
  ...SOURCES[id]!.map((source, i) => familySymbol(id, i + 1, source)),
  ...signs.filter(({ groupId }) => groupId === id),
])

/** Every word of the script screens that needs a clip, once. */
export const letterAudioWords: readonly string[] = [
  ...new Set(
    symbols.flatMap(({ roles }) =>
      roles.flatMap(({ exampleWord, moreWords = [] }) =>
        [exampleWord, ...moreWords.map(({ word }) => word)].map(plain),
      ),
    ),
  ),
]

export const seedScriptSystem: ScriptSystem = {
  groups,
  symbols,
  basicCardIds: ['fidel-logic'],
  equivalentLetters: sameSoundLetters,
  rowHeadsL1: HEADS,
  rowFamilies,
  copyL1: {
    tabL1: 'פידל',
    titleL1: 'מעבדת הפידל',
    introL1: 'כל שורה היא עיצור אחד עם שבע תנועות. הקישו עליה כדי לשמוע, ולראות מה חוזר בכל משפחה.',
    practiceL1: 'תרגול פידל',
    backL1: 'חזרה לפידל',
    missingL1: 'את ההברות החסרות',
    spellingL1: 'הקשיבו והשלימו את ההברות החסרות',
    spellingTitleL1: 'השלמת הברות',
  },
}

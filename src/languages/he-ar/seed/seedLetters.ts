import type { ScriptGroup, ScriptSymbol, ScriptSystem, SymbolRole } from '../../../engine/types'
import { audioUrl, textSlug } from './audioPaths'
import { easternDigits } from './numberSources'

const plain = (word: string) => word.replace(/[[\]]/g, '')
export const letterAudioPath = (word: string) => `letters/${textSlug(plain(word))}`

/** Letters that do not join the one after them. */
const NON_JOINING = 'اأإآدذرزوؤةىء'

type ExampleWord = readonly [word: string, ...alsoFitIds: string[]]

/**
 * `alsoFitIds` are letters that sound the same in this word when spoken in the city, so they
 * are never offered as wrong answers.
 */
const role = (
  soundLabelL1: string,
  whenL1: string,
  exampleGlossL1: string,
  first: ExampleWord,
  ...more: ExampleWord[]
): SymbolRole => {
  const [example, ...moreWords] = [first, ...more].map(([word, ...alsoFitIds]) => ({
    word,
    audioUrl: audioUrl(letterAudioPath(word)),
    alsoFitIds,
  }))
  return {
    soundLabelL1,
    whenL1,
    exampleWord: example!.word,
    exampleGlossL1,
    audioUrl: example!.audioUrl,
    alsoFitIds: example!.alsoFitIds,
    moreWords,
  }
}

/** For a word that is heard here in another dialect than the one learners speak. */
const saidAs = (exampleSoundL1: string, source: SymbolRole): SymbolRole => ({
  ...source,
  exampleSoundL1,
})

const TATWEEL = 'ـ'

/** The four shapes by position. A letter that does not join keeps its shape at the start. */
function contextualForms(glyph: string): NonNullable<ScriptSymbol['forms']> {
  const joins = !NON_JOINING.includes(glyph)
  const stops = joins ? undefined : 'האות הבאה עומדת בנפרד'
  return [
    { labelL1: 'בודדת', glyph },
    { labelL1: 'תחילית', glyph: joins ? glyph + TATWEEL : glyph, noteL1: stops },
    {
      labelL1: 'אמצעית',
      glyph: joins ? TATWEEL + glyph + TATWEEL : TATWEEL + glyph,
      noteL1: stops,
    },
    { labelL1: 'סופית', glyph: TATWEEL + glyph },
  ]
}

type SymbolSource = Omit<ScriptSymbol, 'groupId' | 'order'>

const letter = (
  id: string,
  glyph: string,
  nameL1: string,
  hebrewContrastL1: string,
  confusableWith: string[],
  ...roles: SymbolRole[]
): SymbolSource => ({
  id,
  glyph,
  forms: contextualForms(glyph),
  nameL1,
  roles,
  hebrewContrastL1,
  confusableWith,
})

const boat: SymbolSource[] = [
  letter('ba', 'ب', 'בָּא', 'תמיד דגושה, גם בסוף מילה. אין לה צליל רפה כמו ב״אב״.', ['ta', 'tha', 'nun', 'ya'],
    role('כמו ב דגושה', 'תמיד. נקודה אחת מתחת לסירה.', 'דלת', ['[ب]اب'], ['[ب]يت'], ['حلي[ب]'])),
  letter('ta', 'ت', 'תָא', 'כמו ת רגילה, קלה ובקדמת הפה. אם התנועה שאחריה כהה, זו {ط}.', ['ba', 'tha', 'nun', 'ya', 'tah'],
    role('כמו ת', 'תמיד. שתי נקודות מעל.', 'תאנים', ['[ت]ين'], ['[ت]اكسي'], ['بي[ت]'])),
  letter('tha', 'ث', 'ת׳א', 'בכתב היא צליל בין השיניים, אבל ברחוב העירוני שומעים ת או ס.', ['ba', 'ta', 'nun', 'ya', 'sin'],
    role('כמו ת', 'ברוב המילים היומיומיות.', 'שום', ['[ث]وم', 'ta'], ['[ث]لج', 'ta']),
    role('כמו ס', 'במילים שהגיעו מהשפה הכתובה.', 'שנייה', ['[ث]انية', 'sin'], ['م[ث]لا', 'sin'])),
  letter('nun', 'ن', 'נוּן', 'הסירה שלה עמוקה יותר כשהיא בסוף או לבדה. באמצע מילה רק הנקודה מבדילה אותה.', ['ba', 'ta', 'tha', 'ya'],
    role('כמו נ', 'תמיד. נקודה אחת מעל.', 'אנשים', ['[ن]اس'], ['[ن]هار'], ['لب[ن]'])),
  letter('ya', 'ي', 'יָא', 'כמו י, היא גם עיצור וגם תנועה. באמצע מילה נשארות ממנה שן ושתי נקודות מתחת.', ['ba', 'ta', 'tha', 'nun', 'maqsura'],
    role('כמו י', 'בתחילת מילה או הברה.', 'ימין', ['[ي]مين'], ['[ي]لّا']),
    role('אִי ארוכה', 'אחרי עיצור.', 'גדול', ['كب[ي]ر'], ['حل[ي]ب']),
    role('אֵי', 'במילים עירוניות רבות.', 'אורח', ['ض[ي]ف'], ['ز[ي]ت'])),
]

const throat: SymbolSource[] = [
  letter('jim', 'ج', 'גִ׳ים', 'לא ג רגילה. בירושלים ובגליל היא כמו ז׳ בז׳קט, ויש מי שאומרים ג׳.', ['hah', 'kha'],
    role('כמו ז׳ או ג׳', 'תמיד. נקודה בתוך הבטן.', 'חדש', ['[ج]ديد'], ['[ج]ار'], ['[ج]بنة'])),
  letter('hah', 'ح', 'חָא', 'נשיפה חמה מעומק הגרון, כמו לנשוף על משקפיים. בלי הגירוד של כ׳ רפה.', ['kha', 'jim', 'ha'],
    role('ח׳ גרונית ונקייה', 'תמיד. בלי שום נקודה.', 'מתוק', ['[ح]لو'], ['[ح]ليب'], ['ل[ح]م'])),
  letter('kha', 'خ', 'חָ׳א', 'זה הצליל הישראלי של כ׳ רפה. מי שאומר כך גם {ح} מחליף מילה: {خال} הוא דוד, ו-{حال} מצב.', ['hah', 'jim', 'ghayn'],
    role('כמו כ׳ רפה', 'תמיד. נקודה מעל.', 'לחם', ['[خ]بز'], ['[خ]ال'], ['س[خ]ن'])),
  letter('ayn', 'ع', 'עַיִן', 'הגרון מתכווץ והקול ממשיך. בעברית רבים מוותרים עליה, וכאן זו מילה אחרת: {عمل} מול {أمل}.', ['ghayn', 'hamza', 'alif'],
    role('כיווץ בגרון, עם קול', 'תמיד.', 'דוד', ['[ع]مّ'], ['[ع]ربي'], ['شار[ع]'])),
  letter('ghayn', 'غ', 'עַ׳יְן', 'קרובה מאוד לר׳ הישראלית. לכן את {ر} צריך לגלגל, אחרת שתיהן נשמעות אותו דבר.', ['ayn', 'kha', 'ra'],
    role('כמו ר ישראלית, בגרון', 'תמיד. נקודה מעל העין.', 'יקר', ['[غ]الي'], ['ش[غ]ل'], ['[غ]رفة'])),
]

const loners: SymbolSource[] = [
  letter('alif', 'ا', 'אַלִף', 'כאן היא מסמנת תנועה ארוכה, ולא עיצור כמו א. כשיש עליה {ء} זו עצירה בגרון.', ['lam', 'hamza'],
    role('אָ ארוכה', 'באמצע מילה ובסופה.', 'בית, חמולה', ['د[ا]ر'], ['ن[ا]ر'], ['ش[ا]ي'])),
  letter('dal', 'د', 'דַאל', 'כמו ד רגילה. בכתב היא זווית קטנה שנשארת על השורה, ואילו {ر} גולשת מתחתיה.', ['dhal', 'ra', 'dad'],
    role('כמו ד', 'תמיד.', 'תרופה', ['[د]وا'], ['[د]كتور'], ['جدي[د]'])),
  letter('dhal', 'ذ', 'ד׳אל', 'בכתב היא צליל בין השיניים, אבל בעיר שומעים ד או ז.', ['dal', 'zay', 'zah'],
    role('כמו ד', 'במילים ותיקות ויומיומיות.', 'זהב', ['[ذ]هب', 'dal'], ['[ذ]بابة', 'dal']),
    role('כמו ז', 'במילים שהגיעו מהשפה הכתובה.', 'מורה, אדוני', ['أستا[ذ]', 'zay'], ['[ذ]كي', 'zay'])),
  letter('ra', 'ر', 'רָא', 'קצה הלשון רוטט, כמו ר מתגלגלת. ר גרונית נשמעת לאוזן ערבית כמו {غ}.', ['zay', 'waw', 'dal', 'ghayn'],
    role('ר מתגלגלת', 'תמיד.', 'ראש', ['[ر]اس'], ['ف[ر]ح'], ['كبي[ر]'])),
  letter('zay', 'ز', 'זָאי', 'כמו ז רגילה. רק הנקודה מבדילה בינה לבין {ر}.', ['ra', 'dhal', 'zah'],
    role('כמו ז', 'תמיד. נקודה אחת מעל.', 'שמן', ['[ز]يت'], ['[ز]عتر'], ['خب[ز]'])),
  letter('waw', 'و', 'וָאו', 'אף פעם לא כמו ב רפה. השפתיים מתעגלות, כמו ב״וואו״.', ['ra', 'zay', 'fa', 'qaf'],
    role('כמו וו בוואו', 'בתחילת מילה או הברה.', 'ילד', ['[و]لد'], ['[و]رقة']),
    role('אוּ ארוכה', 'אחרי עיצור.', 'אור', ['ن[و]ر'], ['ف[و]ل']),
    role('אוֹ', 'במילים עירוניות רבות.', 'יום', ['ي[و]م'], ['ه[و]ن'])),
]

const teeth: SymbolSource[] = [
  letter('sin', 'س', 'סִין', 'ס קלה ובהירה. התנועה שאחריה נשארת בהירה, ובזה היא נבדלת מ-{ص}.', ['shin', 'sad', 'tha'],
    role('כמו ס', 'תמיד. שלוש שיניים בלי נקודות.', 'סוכר', ['[س]كّر'], ['[س]فر'], ['نا[س]'])),
  letter('shin', 'ش', 'שִׁין', 'אותן שלוש שיניים, עם שלוש נקודות מעל. תמיד שׁ, אף פעם לא שׂ.', ['sin', 'tha'],
    role('כמו שׁ', 'תמיד.', 'תה', ['[ش]اي'], ['[ش]ارع'], ['[ش]غل'])),
  letter('sad', 'ص', 'צָאד', 'לא צ. זו ס כבדה: גב הלשון עולה, והתנועה שאחריה מתכהה.', ['dad', 'sin', 'tah'],
    role('ס כבדה', 'תמיד.', 'בוקר', ['[ص]باح'], ['[ص]احب'], ['[ص]وت'])),
  letter('dad', 'ض', 'צָ׳אד', 'ד כבדה, עם אותה לשון מורמת. {دار} הוא בית, ו-{ضار} מזיק.', ['sad', 'dal', 'zah'],
    role('ד כבדה', 'תמיד. נקודה אחת מעל.', 'אור', ['[ض]و', 'zah'], ['[ض]يف', 'zah'], ['أبي[ض]', 'zah'])),
  letter('tah', 'ط', 'טָא', 'בעברית ט ו-ת נשמעות אותו דבר. כאן {ط} כבדה, ו-{طين} הוא בוץ ולא תאנים.', ['zah', 'ta', 'sad'],
    role('ת כבדה', 'תמיד.', 'ארוך', ['[ط]ويل'], ['[ط]يب'], ['[ط]الب'])),
  letter('zah', 'ظ', 'טָ׳א', 'נדירה יחסית. ברחוב היא נחלקת בין ז כבדה לד כבדה.', ['tah', 'dad', 'zay'],
    role('ז כבדה', 'בחלק מהמילים.', 'נחמד', ['[ظ]ريف'], ['[ظ]رف']),
    role('ד כבדה', 'במילים יומיומיות, כמו {ض}.', 'צהריים', ['[ظ]هر', 'dad'], ['ع[ظ]م', 'dad'])),
]

const rounds: SymbolSource[] = [
  letter('fa', 'ف', 'פָא', 'תמיד פ רפה, גם בתחילת מילה. פ דגושה לא קיימת, ולכן פיצה היא {بيتزا}.', ['qaf', 'waw'],
    role('כמו פ רפה', 'תמיד. נקודה אחת מעל.', 'מאפייה, תנור', ['[ف]رن'], ['[ف]راطة'], ['ضي[ف]'])),
  letter('qaf', 'ق', 'קָאף', 'כותבים אותה תמיד, אבל הצליל משתנה לפי הקהילה. בעיר זו רק עצירה בגרון.', ['fa', 'kaf', 'hamza'],
    role('עצירה בגרון', 'בעיר: ירושלים, יפו, חיפה, נצרת. כך מדברים כאן.', 'קפה', ['[ق]هوة', 'hamza', 'alif'], ['[ق]ديش', 'hamza', 'alif']),
    saidAs('קַמַר', role('ק עמוקה', 'אצל הדרוזים, וגם במילים רשמיות.', 'ירח', ['[ق]مر'], ['[ق]رآن'])),
    saidAs('כַּאל', role('כמו כ דגושה', 'בחלק מהכפרים, בעיקר במשולש.', 'אמר', ['[ق]ال', 'kaf'], ['[ق]ام', 'kaf'])),
    saidAs('גַרִיבּ', role('כמו ג רגילה', 'אצל הבדואים.', 'קרוב', ['[ق]ريب', 'jim'], ['[ق]دام', 'jim']))),
  letter('mim', 'م', 'מִים', 'כמו מ. בכתב היא עיגול קטן וסגור על השורה.', ['ha', 'fa', 'ayn'],
    role('כמו מ', 'תמיד.', 'מים', ['[م]يّ'], ['[م]كتب'], ['يو[م]'])),
  letter('ha', 'ه', 'הָא', 'בעברית מדוברת ה נעלמת. כאן נושפים אותה, גם באמצע מילה. היא האות שמשנה צורה הכי הרבה.', ['tamarbuta', 'hah', 'mim'],
    role('כמו ה, עם נשיפה', 'בתחילת מילה ובאמצעה.', 'כאן', ['[ه]ون'], ['[ه]لّأ'], ['ن[ه]ار']),
    role('אוֹ, במובן ״שלו״', 'כסיומת אחרי שם.', 'הבית שלו', ['بيت[ه]', 'waw'], ['كتاب[ه]', 'waw'])),
]

const endings: SymbolSource[] = [
  letter('kaf', 'ك', 'כָּאף', 'תמיד כ דגושה. הצליל של כ׳ רפה הוא אות אחרת, {خ}.', ['lam', 'qaf'],
    role('כמו כ דגושה', 'תמיד.', 'ספר', ['[ك]تاب'], ['[ك]بير'], ['دي[ك]'])),
  letter('lam', 'ل', 'לָאם', 'כמו ל. בניגוד ל-{ا} היא מתחברת לשני הצדדים. יחד הן נכתבות {لا}.', ['alif', 'kaf'],
    role('כמו ל', 'תמיד.', 'בשר', ['[ل]حم'], ['[ل]بن'], ['طوي[ل]'])),
  {
    id: 'tamarbuta',
    glyph: 'ة',
    forms: [
      { labelL1: 'בודדת', glyph: 'ة', noteL1: 'אחרי אות שלא מתחברת' },
      { labelL1: 'סופית', glyph: 'ـة', noteL1: 'היא באה רק בסוף מילה' },
    ],
    nameL1: 'תָא מַרְבּוּטָה',
    roles: [
      role('אֶ', 'בסוף רוב המילים בנקבה.', 'עיר', ['مدين[ة]', 'ha', 'alif', 'maqsura', 'hamza'], ['سن[ة]', 'ha', 'alif', 'maqsura', 'hamza']),
      role('אַ', 'אחרי אות גרונית או כבדה.', 'תיק', ['شنط[ة]', 'ha', 'alif', 'maqsura', 'hamza'], ['فراط[ة]', 'ha', 'alif', 'maqsura', 'hamza']),
      role('אֶת', 'כשצמודה אליה מילה נוספת, כמו -ת בסמיכות.', 'המכונית של הדוד שלי', ['سيار[ة] عمّي', 'ta'], ['شنط[ة] إمي', 'ta']),
    ],
    hebrewContrastL1: 'היא עושה את העבודה של ״ָה״ בסוף מילה בעברית: שותקת לבדה, והופכת ל-ת בסמיכות.',
    confusableWith: ['ha', 'maqsura', 'ta'],
  },
  {
    id: 'maqsura',
    glyph: 'ى',
    forms: [
      { labelL1: 'בודדת', glyph: 'ى', noteL1: 'אחרי אות שלא מתחברת' },
      { labelL1: 'סופית', glyph: 'ـى', noteL1: 'היא באה רק בסוף מילה' },
    ],
    nameL1: 'אַלִף מַקְסוּרָה',
    roles: [
      role('אָ', 'תמיד, ורק בסוף מילה.', 'דיבר', ['حك[ى]', 'alif', 'tamarbuta', 'ha', 'hamza'], ['عل[ى]', 'alif', 'tamarbuta', 'ha', 'hamza'], ['مستشف[ى]', 'alif', 'tamarbuta', 'ha', 'hamza']),
    ],
    hebrewContrastL1: 'היא נראית כמו {ي} בלי נקודות, אבל נשמעת אָ. חלק מהאנשים כותבים כך גם {ي}.',
    confusableWith: ['ya', 'alif', 'tamarbuta'],
  },
  {
    id: 'hamza',
    glyph: 'ء',
    forms: [
      { labelL1: 'על אליף', glyph: 'أ', noteL1: 'או מתחתיה: إ' },
      { labelL1: 'על ואו', glyph: 'ؤ' },
      { labelL1: 'על שן', glyph: 'ئ' },
    ],
    variants: ['أ', 'إ', 'ؤ', 'ئ'],
    nameL1: 'הַמְזָה',
    roles: [
      role('עצירה קצרה בגרון', 'באמצע מילה, או בסוף ברור.', 'שאל', ['س[أ]ل', 'alif', 'qaf'], ['س[ؤ]ال', 'waw', 'qaf']),
      role('לא נשמעת', 'בסוף מילים רבות, ברחוב.', 'ערב', ['مسا[ء]', 'alif', 'ha', 'tamarbuta', 'maqsura'], ['شتا[ء]', 'alif', 'ha', 'tamarbuta', 'maqsura']),
    ],
    hebrewContrastL1: 'זו א׳ כשבאמת שומעים אותה, כמו ב״מֵאָה״. היא יושבת לבדה או על אות אחרת.',
    confusableWith: ['ayn', 'alif'],
  },
]

const FORM_PROMPT = 'מצאו את אותה אות בצורה אחרת'

const families: readonly (Pick<ScriptGroup, 'id' | 'titleL1' | 'descriptionL1' | 'isNumerals'> & {
  symbols: SymbolSource[]
})[] = [
  {
    id: 'boat',
    titleL1: 'משפחת הסירה',
    descriptionL1: 'אותו גוף לכולן. באמצע מילה הוא מתכווץ לשן קטנה, ורק הנקודות מבדילות.',
    symbols: boat,
  },
  {
    id: 'throat',
    titleL1: 'משפחת הלוע והגרון',
    descriptionL1: 'שני גופים, חמישה צלילים. כאן נמצאים {ح} ו-{ع}, שהעברית המדוברת כמעט איבדה.',
    symbols: throat,
  },
  {
    id: 'loners',
    titleL1: 'האותיות האגואיסטיות',
    descriptionL1: 'הן מתחברות למה שלפניהן, אבל לא נותנות יד לאות הבאה משמאל.',
    symbols: loners,
  },
  {
    id: 'teeth',
    titleL1: 'שיניים ונחציים',
    descriptionL1: 'לשתי הראשונות צליל קל. בארבע הנחציות גב הלשון עולה והתנועה שלידן מתכהה.',
    symbols: teeth,
  },
  {
    id: 'rounds',
    titleL1: 'הראש העגול והאות הרב־להגית',
    descriptionL1: 'אותיות עם ראש עגול. {ق} נכתבת תמיד אותו דבר, ונשמעת אחרת בכל קהילה.',
    symbols: rounds,
  },
  {
    id: 'endings',
    titleL1: 'עמוד, חיבור וסיומות',
    descriptionL1: 'שתי אותיות גבוהות, ושלושה סימנים מיוחדים שנוספים ל-28 האותיות.',
    symbols: endings,
  },
  {
    id: 'digits',
    titleL1: 'הספרות שעל השלט',
    descriptionL1: 'בכתב ערבי יש ספרות אחרות. הן נקראות משמאל לימין, כמו שלנו.',
    isNumerals: true,
    symbols: easternDigits(audioUrl),
  },
]

export const seedScriptSystem: ScriptSystem = {
  groups: families.map(({ id, titleL1, descriptionL1, isNumerals = false }, i) => ({
    id,
    titleL1,
    descriptionL1,
    order: i + 1,
    formPromptL1: isNumerals ? 'מצאו את אותה ספרה בכתב השני' : FORM_PROMPT,
    isBasic: !isNumerals,
    isNumerals,
  })),
  symbols: families
    .flatMap(({ id: groupId, symbols }) => symbols.map((symbol) => ({ ...symbol, groupId })))
    .map((symbol, index) => ({
      ...symbol,
      // An alif that carries a mark is still read as an alif.
      ...(symbol.id === 'alif' && { variants: ['أ', 'إ', 'آ'] }),
      order: index + 1,
    })),
  basicCardIds: ['skeleton-dots'],
  nonJoiningLetters: NON_JOINING,
  // Vowel signs and shadda.
  optionalMarks: '\u064b\u064c\u064d\u064e\u064f\u0650\u0651\u0652\u0670',
}

/** Every word that needs a clip, once. The role tells which community speaks it. */
export const letterAudioWords: readonly { word: string; symbolId: string; roleIndex: number }[] = [
  ...new Map(
    seedScriptSystem.symbols
      // The digits use the recordings of the number words.
      .filter(({ groupId }) => groupId !== 'digits')
      .flatMap(({ id: symbolId, roles }) =>
        roles.flatMap(({ exampleWord, moreWords = [] }, roleIndex) =>
          [exampleWord, ...moreWords.map(({ word }) => word)].map((word) => ({
            word: plain(word),
            symbolId,
            roleIndex,
          })),
        ),
      )
      .map((entry) => [entry.word, entry]),
  ).values(),
]

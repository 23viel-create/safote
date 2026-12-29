import type { ScriptGroup, ScriptSymbol, ScriptSystem, SymbolRole } from '../../../engine/types'
import { audioUrl } from './audioPaths'

const plain = (word: string) => word.replace(/[[\]]/g, '')
export const letterAudioPath = (word: string) => `letters/${plain(word).toLowerCase()}`
const clip = (word: string) => audioUrl(letterAudioPath(word))

/** Words with a real homophone that differs only in the marked symbol: `bite` and `byte`. */
const ALSO_FIT: Readonly<Record<string, readonly string[]>> = {
  'b[i]te': ['y'],
  's[u]n': ['o'],
  'br[ea]d': ['e'],
  '[wh]ole': ['h'],
}

/** @param moreWords Further words with the same sound, used in practice only. */
const role = (
  soundLabelL1: string,
  whenL1: string,
  exampleWord: string,
  exampleGlossL1: string,
  ...moreWords: string[]
): SymbolRole => ({
  soundLabelL1,
  whenL1,
  exampleWord,
  exampleGlossL1,
  audioUrl: clip(exampleWord),
  alsoFitIds: ALSO_FIT[exampleWord],
  moreWords: moreWords.map((word) => ({
    word,
    audioUrl: clip(word),
    alsoFitIds: ALSO_FIT[word],
  })),
})

type SymbolSource = Omit<ScriptSymbol, 'groupId' | 'order'>

const letter = (
  id: string,
  nameL1: string,
  hebrewContrastL1: string,
  confusableWith: string[],
  ...roles: SymbolRole[]
): SymbolSource => ({
  id,
  glyph: id.toUpperCase(),
  secondaryGlyph: id,
  nameL1,
  roles,
  hebrewContrastL1,
  confusableWith,
})

const consonants: SymbolSource[] = [
  letter('b', 'בִּי', 'גם בסוף מילה ה-{b} נשמעת בקול: {cab}, ולא {cap}.', ['d', 'p'],
    role('כמו ב דגושה', 'תמיד. אין לה גרסה רפה.', '[b]ag', 'תיק', '[b]us', '[b]ig')),
  letter('c', 'סִי', 'בעברית אות לא מחליפה צליל בגלל האות שאחריה. כאן מסתכלים תמיד על האות הבאה.', ['k', 's', 'g'],
    role('כמו ק', 'לפני {a}, {o}, {u} ולפני עיצור.', '[c]at', 'חתול', '[c]up', '[c]old'),
    role('כמו ס', 'לפני {e}, {i} או {y}.', '[c]ity', 'עיר', 'ri[c]e', 'fa[c]e')),
  letter('d', 'דִּי', '{d} ו-{b} הן תמונת מראה. ב-{d} העיגול בא לפני הקו, וב-{b} אחריו.', ['b', 't'],
    role('כמו ד', 'תמיד, גם בסוף מילה.', '[d]og', 'כלב', '[d]esk', 're[d]')),
  letter('f', 'אֶף', 'בעברית פ רפה כמעט לא פותחת מילה. {f} פותחת הרבה מילים: {fish}, {five}.', ['v', 't'],
    role('כמו פ רפה', 'כמעט תמיד. רק ב-{of} שומעים {v}.', '[f]ish', 'דג', '[f]ive', '[f]ood')),
  letter('g', 'גִ׳י', '{get} ו-{give} לא שומרות על הכלל, ונשמעות כמו ג רגילה.', ['j', 'q', 'c'],
    role('כמו ג בגן', 'לפני {a}, {o}, {u} ולפני עיצור.', '[g]ood', 'טוב', '[g]ame', '[g]reen'),
    role('כמו ג׳ בג׳ירפה', 'לרוב לפני {e}, {i} או {y}.', '[g]iant', 'ענק', 'pa[g]e', 'oran[g]e')),
  letter('h', 'אֵייץ׳', 'בעברית מדוברת ה נבלעת. כאן צריך לשמוע נשיפה: {heat} מול {eat}.', ['n', 'w'],
    role('נשיפה, כמו ה', 'כמעט תמיד בתחילת מילה.', '[h]ouse', 'בית', '[h]at', '[h]and'),
    role('לא נשמעת', 'במילים אחדות, כמו {hour} ו-{honest}.', '[h]our', 'שעה', '[h]onest')),
  letter('j', 'גֵ׳יי', 'היא נראית כמו י, אבל {job} נפתחת כמו ג׳ירפה.', ['g', 'y'],
    role('כמו ג׳ בג׳ירפה', 'תמיד.', '[j]ob', 'עבודה', '[j]uice', '[j]ump')),
  letter('k', 'קֵיי', 'בעברית אומרים את שני העיצורים ב״קנה״. ב-{knee} שומעים רק {n}.', ['c', 'x'],
    role('כמו ק', 'כמעט תמיד.', '[k]ey', 'מפתח', '[k]ing', '[k]itchen'),
    role('לא נשמעת', 'לפני {n} בתחילת מילה.', '[k]now', 'לדעת', '[k]nee', '[k]nife')),
  letter('l', 'אֶל', 'בסוף מילה היא כבדה ועמוקה יותר מ-ל בעברית, כמו ב-{ball}.', ['i', 'r'],
    role('כמו ל', 'כמעט תמיד.', '[l]ight', 'אור', '[l]eg', '[l]emon')),
  letter('m', 'אֶם', 'הצליל זהה ל-מ. בכתב יש ל-{m} שתי גבעות, ול-{n} רק אחת.', ['n', 'w'],
    role('כמו מ', 'תמיד.', '[m]an', 'גבר', '[m]ilk', '[m]oney')),
  letter('n', 'אֶן', 'לפני {g} או {k} היא עוברת לאף, כמו ב-{bank}, ולא נשמעת כמו נ נפרדת.', ['m', 'h'],
    role('כמו נ', 'כמעט תמיד.', '[n]ose', 'אף', '[n]ight', '[n]ame')),
  letter('p', 'פִּי', 'בעברית פ יכולה להיות קשה או רפה. {p} לבדה תמיד קשה, והצליל הרפה נכתב {f} או {ph}.', ['b', 'q'],
    role('כמו פ דגושה', 'תמיד, חוץ מהצירוף {ph}.', '[p]en', 'עט', '[p]ark', '[p]aper')),
  letter('q', 'קְיוּ', 'בעברית ק עומדת לבדה. כאן {q} באה כמעט תמיד עם {u}, ויחד הן ״קוו״.', ['p', 'g', 'k'],
    role('כמו קוו, יחד עם {u}', 'תמיד בצמד {qu}.', '[q]uick', 'מהיר', '[q]ueen', '[q]uestion')),
  letter('r', 'אָר', 'הלשון לא נוגעת בכלום, והשפתיים מתעגלות מעט. זו לא ר גרונית.', ['l', 'w', 'n'],
    role('ר אנגלית, בלי גרון', 'תמיד.', '[r]ed', 'אדום', '[r]ain', '[r]oom')),
  letter('s', 'אֶס', 'בעברית ס ו-ז הן שתי אותיות. כאן {s} אחת עושה את שתיהן: {bus} מול {rose}.', ['c', 'z'],
    role('כמו ס', 'בתחילת מילה, וליד עיצור בלי קול.', '[s]un', 'שמש', '[s]ea', 'bu[s]'),
    role('כמו ז', 'לרוב בין שתי תנועות, ובסוף הרבה מילים.', 'ro[s]e', 'ורד', 'mu[s]ic', 'dog[s]')),
  letter('t', 'טִי', 'לבדה היא כמו ט עם נשיפה קטנה. עם {h} אחריה זה כבר צליל אחר: {th}.', ['d', 'f'],
    role('כמו ט', 'כמעט תמיד.', '[t]en', 'עשר', '[t]own', '[t]able')),
  letter('v', 'וִי', 'השיניים נוגעות בשפה התחתונה, כמו ב-ב רפה. ב-{w} הן לא נוגעות.', ['w', 'f', 'b'],
    role('כמו ב רפה', 'תמיד.', '[v]oice', 'קול', '[v]ery', '[v]illage')),
  letter('w', 'דַבֶּל-יוּ', 'השפתיים מתעגלות והשיניים לא נוגעות: {west}, ולא {vest}.', ['v', 'm'],
    role('כמו וו בוואו', 'בתחילת מילה או הברה.', '[w]ater', 'מים', '[w]indow', '[w]est'),
    role('לא נשמעת', 'לפני {r}.', '[w]rite', 'לכתוב', '[w]rong')),
  letter('x', 'אֶקְס', 'בעברית כותבים את שני הצלילים: ״קס״. כאן אות אחת עושה את שניהם.', ['k', 's', 'z'],
    role('כמו קס', 'לרוב בסוף מילה.', 'bo[x]', 'קופסה', 'si[x]', 'ta[x]i'),
    role('כמו גז', 'בין {e} לתנועה מוטעמת.', 'e[x]am', 'מבחן', 'e[x]ample')),
  letter('z', 'זִי', 'כמו ז רגילה. הרבה פעמים אותו צליל נכתב {s}, כמו ב-{rose}.', ['s', 'x'],
    role('כמו ז', 'תמיד.', '[z]oo', 'גן חיות', '[z]ero', 'pri[z]e')),
]

const vowels: SymbolSource[] = [
  letter('a', 'אֵיי', 'ה-{a} הקצרה יושבת בין ״אַ״ ל״אֶ״, ולכן קל לשמוע {bed} במקום {bad}.', ['e', 'o', 'u'],
    role('קצרה, פה פתוח', 'בין עיצורים במילה קצרה.', 'c[a]t', 'חתול', 'm[a]p', 'b[a]g'),
    role('אֵיי, כמו שם האות', 'כשבסוף המילה יש {e} שותקת.', 'c[a]ke', 'עוגה', 'n[a]me', 'g[a]me'),
    role('אוֹ עמוקה', 'לפני {ll}.', 'b[a]ll', 'כדור', 't[a]ll')),
  letter('e', 'אִי', 'בעברית אין תנועה כתובה ששותקת. כאן {e} בסוף מילה כמעט תמיד שותקת, ורק משנה את התנועה שלפניה.', ['a', 'i'],
    role('אֶ קצרה', 'בין עיצורים במילה קצרה.', 'b[e]d', 'מיטה', 't[e]n', 'r[e]d'),
    role('אִי ארוכה', 'בסוף מילה בת הברה אחת.', 'm[e]', 'אותי', 'h[e]', 'w[e]'),
    role('לא נשמעת', 'בסוף מילה. היא מאריכה את התנועה שלפניה.', 'cak[e]', 'עוגה', 'nam[e]', 'hop[e]')),
  letter('i', 'אַיי', 'ה-{i} הקצרה רפויה יותר מ״אִי״ בעברית: {ship}, ולא {sheep}.', ['e', 'y', 'l'],
    role('אִי קצרה ורפויה', 'בין עיצורים במילה קצרה.', 'b[i]t', 'קצת', 's[i]t', 'b[i]g'),
    role('אַיי, כמו שם האות', 'כשבסוף המילה יש {e} שותקת.', 'b[i]te', 'לנשוך', 't[i]me', 'l[i]ke')),
  letter('o', 'אוֹו', 'ה-{o} הארוכה נסגרת בסוף ל״אוֹו״. בעברית ״אוֹ״ נשארת אחידה.', ['a', 'u'],
    role('קצרה ופתוחה', 'בין עיצורים במילה קצרה.', 'h[o]p', 'לקפץ', 'h[o]t', 'st[o]p'),
    role('אוֹו, כמו שם האות', 'כשבסוף המילה יש {e} שותקת, או בסוף מילה קצרה.', 'h[o]pe', 'תקווה', 'h[o]me', 'n[o]')),
  letter('u', 'יוּ', 'במילה קצרה היא לרוב לא ״אוּ״: {bus} קרובה ל״באס״.', ['a', 'o'],
    role('אַ קטנה וסתמית', 'בין עיצורים במילה קצרה.', 'c[u]p', 'כוס', 'b[u]s', 's[u]n'),
    role('יוּ, כמו שם האות', 'כשבסוף המילה יש {e} שותקת.', 'c[u]te', 'חמוד', 'h[u]ge'),
    role('אוּ קצרה', 'במילים נפוצות אחדות, כמו {put} ו-{full}.', 'p[u]t', 'לשים', 'f[u]ll')),
  letter('y', 'וַויי', 'בתחילת מילה היא כמו י. בסוף מילה היא תנועה, ולא ״יי״.', ['i', 'j', 'e'],
    role('כמו י', 'בתחילת מילה.', '[y]es', 'כן', '[y]ear', '[y]ellow'),
    role('אַיי', 'בסוף מילה בת הברה אחת.', 'm[y]', 'שלי', 'sk[y]', 'fl[y]'),
    role('אִי', 'בסוף מילה ארוכה יותר.', 'happ[y]', 'שמח', 'cit[y]', 'ver[y]')),
]

const combinations: SymbolSource[] = [
  {
    id: 'th',
    glyph: 'th',
    nameL1: 'טִי-אֵייץ׳',
    hebrewContrastL1: 'הצליל לא קיים בעברית, ולכן יוצא לנו {sink} או {dis}. קצה הלשון צריך להציץ בין השיניים.',
    confusableWith: ['t', 's', 'd', 'sh'],
    roles: [
      role('לשון בין השיניים, רק אוויר', 'ברוב המילים.', '[th]ink', 'לחשוב', '[th]ree', 'ba[th]'),
      role('לשון בין השיניים, עם קול', 'במילים קטנות ונפוצות, ובין תנועות.', '[th]is', 'זה', '[th]ey', 'mo[th]er'),
    ],
  },
  {
    id: 'sh',
    glyph: 'sh',
    nameL1: 'אֶס-אֵייץ׳',
    hebrewContrastL1: 'בעברית די באות אחת, ש. כאן שתי אותיות עושות צליל אחד.',
    confusableWith: ['ch', 's', 'th'],
    roles: [role('כמו ש', 'תמיד.', '[sh]ip', 'אונייה', 'fi[sh]', '[sh]op')],
  },
  {
    id: 'ch',
    glyph: 'ch',
    nameL1: 'סִי-אֵייץ׳',
    hebrewContrastL1: 'אנחנו כותבים כך ח בשמות, אבל באנגלית {chair} נפתחת כמו צ׳יפס.',
    confusableWith: ['sh', 'c', 'k'],
    roles: [
      role('כמו צ׳ בצ׳יפס', 'ברוב המילים.', '[ch]air', 'כיסא', 'lun[ch]', '[ch]eese'),
      role('כמו ק', 'במילים אחדות, כמו {school}.', 's[ch]ool', 'בית ספר', 'stoma[ch]'),
    ],
  },
  {
    id: 'ph',
    glyph: 'ph',
    nameL1: 'פִּי-אֵייץ׳',
    hebrewContrastL1: 'שתי האותיות יחד הן פ רפה. לא אומרים ״פּ״ ואז ״ה״.',
    confusableWith: ['p', 'f', 'th'],
    roles: [role('כמו פ רפה', 'תמיד.', '[ph]one', 'טלפון', '[ph]oto', 'ele[ph]ant')],
  },
  {
    id: 'wh',
    glyph: 'wh',
    nameL1: 'דַבֶּל-יוּ-אֵייץ׳',
    hebrewContrastL1: 'ה-{h} כאן שותקת ברוב המילים, ולכן {what} נפתחת בשפתיים מעוגלות, בלי ״ה״.',
    confusableWith: ['w', 'h', 'th'],
    roles: [
      role('כמו {w}', 'ברוב מילות השאלה.', '[wh]at', 'מה', '[wh]ite', '[wh]en'),
      role('כמו ה', 'לפני {o}.', '[wh]o', 'מי', '[wh]ole'),
    ],
  },
  {
    id: 'ck',
    glyph: 'ck',
    nameL1: 'סִי-קֵיי',
    hebrewContrastL1: 'באה רק אחרי תנועה קצרה, ואף פעם לא פותחת מילה: {back}, אבל {bake}.',
    confusableWith: ['c', 'k', 'ch'],
    roles: [role('כמו ק', 'אחרי תנועה קצרה.', 'bla[ck]', 'שחור', 'clo[ck]', 'si[ck]')],
  },
  {
    id: 'ee-ea',
    glyph: 'ee',
    secondaryGlyph: 'ea',
    nameL1: 'שני כתיבים לאותה תנועה',
    hebrewContrastL1: 'בעברית אורך התנועה לא משנה מילה. כאן הוא כן: {sheep} הוא כבשה, ו-{ship} אונייה.',
    confusableWith: ['i', 'e', 'oo'],
    roles: [
      role('אִי ארוכה', '{ee} תמיד, ו-{ea} ברוב המילים.', 'tr[ee]', 'עץ', 'm[ea]t', 'sl[ee]p', 't[ea]'),
      role('אֶ קצרה', 'רק {ea}, במילים אחדות.', 'br[ea]d', 'לחם', 'h[ea]d'),
    ],
  },
  {
    id: 'oo',
    glyph: 'oo',
    nameL1: 'דַבֶּל אוֹו',
    hebrewContrastL1: 'שתי {o} הן לא ״אוֹ״ ארוכה. הן תמיד בכיוון של ״אוּ״.',
    confusableWith: ['o', 'u', 'ee-ea'],
    roles: [
      role('אוּ ארוכה', 'ברוב המילים.', 'f[oo]d', 'אוכל', 'm[oo]n', 'r[oo]m'),
      role('אוּ קצרה ורפויה', 'לרוב לפני {k}, וגם ב-{good}.', 'b[oo]k', 'ספר', 'l[oo]k', 'g[oo]d'),
    ],
  },
]

const FORM_PROMPT = 'מצאו את בת הזוג: גדולה מול קטנה'

const groups: readonly ScriptGroup[] = [
  {
    id: 'consonants',
    titleL1: 'עיצורים',
    descriptionL1: 'רובם עושים צליל אחד. כמה מהם מחליפים צליל לפי האות שאחריהם.',
    order: 1,
    formPromptL1: FORM_PROMPT,
    isBasic: true,
  },
  {
    id: 'vowels',
    titleL1: 'תנועות',
    descriptionL1: 'לכל אחת צליל קצר וצליל ארוך, ו-{e} שותקת בסוף מילה מחליפה ביניהם.',
    order: 2,
    formPromptL1: FORM_PROMPT,
    isBasic: true,
  },
  {
    id: 'combinations',
    titleL1: 'צירופי אותיות',
    descriptionL1: 'שתי אותיות שעובדות יחד ועושות צליל אחד.',
    order: 3,
  },
]

const sources: [groupId: string, symbols: SymbolSource[]][] = [
  ['consonants', consonants],
  ['vowels', vowels],
  ['combinations', combinations],
]

export const seedScriptSystem: ScriptSystem = {
  groups,
  symbols: sources
    .flatMap(([groupId, symbols]) => symbols.map((symbol) => ({ ...symbol, groupId })))
    .map((symbol, index) => ({ ...symbol, order: index + 1 })),
  basicCardIds: ['letters-consonants', 'short-vowels'],
}

/** Every word that needs a clip, once. */
export const letterAudioWords: readonly string[] = [
  ...new Set(
    seedScriptSystem.symbols.flatMap(({ roles }) =>
      roles.flatMap(({ exampleWord, moreWords = [] }) =>
        [exampleWord, ...moreWords.map(({ word }) => word)].map(plain),
      ),
    ),
  ),
]

import type { ScriptSymbol, ScriptSystem, SymbolRole } from '../../../engine/types'
import { audioUrl, textSlug } from './audioPaths'

const plain = (word: string) => word.replace(/[[\]]/g, '')
export const letterAudioPath = (word: string) => `letters/${textSlug(plain(word))}`

/**
 * `alsoFitIds` are spellings that would sound the same in the words, as `g` for `j` before `e`, so they
 * are never offered as wrong answers.
 */
const role = (
  soundLabelL1: string,
  whenL1: string,
  exampleGlossL1: string,
  words: readonly [string, ...string[]],
  alsoFitIds: readonly string[] = [],
): SymbolRole => {
  const [example, ...moreWords] = words.map((word) => ({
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
    alsoFitIds,
    moreWords,
  }
}

type SymbolSource = Omit<ScriptSymbol, 'groupId' | 'order'>

/** @param spellings The main one first, and then others with the same sound. */
const symbol = (
  id: string,
  spellings: readonly [string, ...string[]],
  nameL1: string,
  hebrewContrastL1: string,
  confusableWith: string[],
  roles: SymbolRole[],
): SymbolSource => ({
  id,
  glyph: spellings[0],
  ...(spellings.length > 1 && {
    forms: spellings.slice(1).map((glyph) => ({ labelL1: 'עוד כתיב', glyph })),
  }),
  nameL1,
  hebrewContrastL1,
  confusableWith,
  roles,
})

const loadAndTraps = [
  symbol('r', ['r'], '{r} אחת', 'הקשה אחת קצרה של קצה הלשון, כמו ד׳ מהירה. לא הר׳ הגרונית של עברית.', ['rr', 'bv', 'll-y'], [
    role('הקשה אחת', 'באמצע מילה או בסופה.', 'אבל', ['pe[r]o', 'ca[r]o', 'habla[r]']),
  ]),
  symbol('rr', ['rr', 'r'], '{rr} מתגלגלת', 'כמה הקשות ברצף. לא חייב לצאת מושלם, אבל חייב להישמע ארוך יותר.', ['ll-y', 'n-tilde', 'bv'], [
    role('מתגלגלת', 'כשכתוב {rr}.', 'כלב', ['pe[rr]o', 'ca[rr]o', 'co[rr]eo'], ['r']),
    role('מתגלגלת גם כשיש רק אחת', 'בתחילת מילה, ואחרי {l}, {n} או {s}.', 'אדום', ['[r]ojo', 'En[r]ique', 'al[r]ededor'], ['r']),
  ]),
  symbol('bv', ['b', 'v'], '{b} ו-{v}', 'אות אחת בשני בגדים: ב׳ רכה, השפתיים כמעט נוגעות. אין בספרדית צליל {v} של אנגלית.', ['h', 'll-y', 'j'], [
    role('ב׳', 'בתחילת דיבור ואחרי {m} או {n}.', 'טוב', ['[b]ueno', '[v]aca', 'tam[b]ién']),
    role('ב׳ רכה, בלי סגירה מלאה', 'בין תנועות.', 'לחיות', ['vi[v]ir', 'ca[b]eza', 'nue[v]e']),
  ]),
  symbol('h', ['h'], '{h}', 'שותקת תמיד. ה׳ עברית כאן היא טעות. רק {ch} היא צליל אחר.', ['j', 'bv', 'n-tilde', 'll-y'], [
    role('שותקת', 'תמיד.', 'שלום', ['[h]ola', '[h]oy', 'a[h]ora']),
  ]),
  symbol('n-tilde', ['ñ'], '{ñ}', 'נ׳ וי׳ ביחד, כמו ב״קניון״. בלי הגל זו מילה אחרת.', ['ll-y', 'rr', 'ch', 'h'], [
    role('נְי', 'תמיד.', 'ילד', ['ni[ñ]o', 'ma[ñ]ana', 'espa[ñ]ol']),
  ]),
  symbol('ll-y', ['ll', 'y'], '{ll} ו-{y}', 'י׳ ברוב העולם, ולפעמים קרובה לג׳ רכה. בארגנטינה ובאורוגוואי היא שׁ׳.', ['n-tilde', 'j', 'rr', 'ch'], [
    role('כמו י׳, ובארגנטינה שׁ׳', 'לפני תנועה.', 'רחוב', ['ca[ll]e', '[ll]ave', '[y]o', 'pla[y]a']),
  ]),
]

const hebrewHeadStart = [
  symbol('j', ['j'], '{j}', 'היתרון שלכם: ח׳ עברית, קצת רכה יותר. לא ג׳ כמו באנגלית.', ['h', 'll-y', 'ch', 'x'], [
    role('כמו ח׳', 'תמיד.', 'עבודה', ['traba[j]o', '[j]efe', 'mu[j]er'], ['g']),
  ]),
  symbol('g', ['g', 'gu'], '{g}', 'שני צלילים לפי השכנה: ח׳ לפני {e} ו-{i}, ג׳ בכל השאר.', ['c', 'ch', 'll-y', 'qu'], [
    role('כמו ח׳', 'לפני {e} או {i}.', 'אנשים', ['[g]ente', 'pá[g]ina', '[g]imnasio'], ['j']),
    role('ג׳ רגילה', 'לפני {a}, {o}, {u} או עיצור.', 'מים', ['a[g]ua', '[g]ato', '[g]racias']),
    role('ג׳, וה-{u} לא נשמעת', '{gue} ו-{gui}.', 'מלחמה', ['[gu]erra', '[gu]itarra', 'lle[gu]é']),
  ]),
  symbol('c', ['c'], '{c}', 'שני צלילים לפי השכנה: ס׳ לפני {e} ו-{i}, ק׳ בכל השאר.', ['g', 'ch', 'j', 'x'], [
    role('ס׳, וברוב ספרד הלשון בין השיניים', 'לפני {e} או {i}.', 'חמש', ['[c]inco', '[c]ena', 'gra[c]ias'], ['z']),
    role('ק׳', 'לפני {a}, {o}, {u} או עיצור.', 'בית', ['[c]asa', '[c]omer', '[c]uatro'], ['qu']),
  ]),
  symbol('z', ['z'], '{z}', 'ס׳, ולא ז׳. בספרדית אין צליל של ז׳. ברוב ספרד הלשון בין השיניים.', ['x', 'ch', 'j', 'g'], [
    role('ס׳', 'תמיד.', 'נעל', ['[z]apato', 'die[z]', 'pla[z]a'], ['c']),
  ]),
  symbol('qu', ['qu'], '{qu}', 'ק׳ פשוטה. ה-{u} רק לכתיב, ולא נשמעת.', ['ch', 'g', 'j', 'z'], [
    role('ק׳', 'רק לפני {e} או {i}.', 'גבינה', ['[qu]eso', 'a[qu]í', 'pe[qu]eño']),
  ]),
  symbol('ch', ['ch'], '{ch}', 'צ׳ כמו ב״צ׳יפס״.', ['qu', 'j', 'g', 'll-y'], [
    role('צ׳', 'תמיד.', 'לילה', ['no[ch]e', 'le[ch]e', '[ch]ico']),
  ]),
  symbol('x', ['x'], '{x}', 'קס בדרך כלל. בשמות מקסיקניים נשארה ח׳ מהכתיב הישן.', ['ch', 'z', 'c', 'qu'], [
    role('קס', 'בין תנועות.', 'מונית', ['ta[x]i', 'e[x]amen', 'e[x]acto']),
    role('כמו ח׳', 'ב-{México} ובשמות משם.', 'מקסיקו', ['Mé[x]ico', 'me[x]icano', 'Oa[x]aca'], ['j', 'g']),
  ]),
]

const vowels = [
  symbol('a', ['a'], 'אַ', 'פתוחה וקצרה, כמו בעברית. גם כשהיא מוטעמת לא מאריכים אותה.', ['e', 'o', 'u', 'i'], [
    role('אַ קצרה', 'תמיד אותו צליל.', 'מיטה', ['c[a]ma', 'm[a]pa', 'p[a]n'], ['a-acute']),
  ]),
  symbol('e', ['e'], 'אֶ', 'אֶ קצרה שנשארת במקום. לא ״אֵיי״ כמו באנגלית.', ['a', 'i', 'o', 'ie'], [
    role('אֶ קצרה', 'תמיד אותו צליל.', 'שולחן', ['m[e]sa', 'l[e]che', 'tr[e]s'], ['e-acute']),
  ]),
  symbol('i', ['i'], 'אִי', 'חיוך קצר, אף פעם לא ״אַיי״.', ['e', 'a', 'u', 'ie'], [
    role('אִי קצרה', 'תמיד אותו צליל.', 'אלף', ['m[i]l', 's[i]n', 'v[i]no'], ['i-acute']),
  ]),
  symbol('o', ['o'], 'אוֹ', 'אוֹ קצרה. לא ״אוֹו״ כמו באנגלית: {no} נגמרת בלי ו׳.', ['u', 'a', 'e', 'ue'], [
    role('אוֹ קצרה', 'תמיד אותו צליל.', 'לא', ['n[o]', 't[o]do', 's[o]l'], ['o-acute']),
  ]),
  symbol('u', ['u'], 'אוּ', 'אוּ עגולה וקצרה. לא ״יוּ״ כמו באנגלית.', ['o', 'i', 'a', 'ue'], [
    role('אוּ קצרה', 'חוץ מ-{que, qui, gue, gui}, ששם היא שותקת.', 'ירח', ['l[u]na', 'm[u]cho', '[u]no'], ['u-acute']),
  ]),
  symbol('ue', ['ue'], '{ue}', 'הברה אחת: ו׳ מהירה ואחריה אֶ. הרבה פעמים היא {o} שקיבלה הטעמה: {dormir}, {duermo}.', ['ie', 'u', 'oi', 'o'], [
    role('ווֶה בהברה אחת', 'כשהיא מוטעמת.', 'טוב', ['b[ue]no', 'n[ue]ve', 'p[ue]rta']),
  ]),
  symbol('ie', ['ie'], '{ie}', 'הברה אחת: י׳ מהירה ואחריה אֶ. הרבה פעמים היא {e} שקיבלה הטעמה: {tener}, {tiene}.', ['ue', 'ai', 'e', 'i'], [
    role('יֶה בהברה אחת', 'כשהיא מוטעמת.', 'יש לו', ['t[ie]ne', 's[ie]te', 'b[ie]n']),
  ]),
  symbol('ai', ['ai', 'ay'], '{ai}', 'כמו ״אַי״ בעברית, בהברה אחת. בסוף מילה כותבים {ay}.', ['oi', 'ie', 'a', 'ue'], [
    role('אַי בהברה אחת', 'באמצע {ai}, ובסוף {ay}.', 'ריקוד', ['b[ai]le', '[ai]re', 'h[ay]']),
  ]),
  symbol('oi', ['oi', 'oy'], '{oi}', 'כמו ״אוֹי״ בעברית, בהברה אחת. בסוף מילה כותבים {oy}.', ['ai', 'ue', 'o', 'ie'], [
    role('אוֹי בהברה אחת', 'באמצע {oi}, ובסוף {oy}.', 'היום', ['h[oy]', 's[oy]', '[oi]go']),
  ]),
]

const FINAL_L1 = 'בסוף מילה: שובר את הכלל, ולכן חייבים לסמן.'
const EARLY_L1 = 'שתי הברות או יותר לפני הסוף: תמיד מסומן.'

const stressMarks = [
  symbol('a-acute', ['á'], '{á}', 'אותו צליל כמו {a}. הסימן אומר רק: כאן ההטעמה.', ['a', 'e-acute', 'o-acute'], [
    role('הטעמה בסוף', FINAL_L1, 'אבא', ['pap[á]', 'est[á]', 'mam[á]']),
    role('הטעמה רחוק מהסוף', EARLY_L1, 'שבת', ['s[á]bado', 'r[á]pido', 'p[á]gina']),
  ]),
  symbol('e-acute', ['é'], '{é}', 'בעבר, הסימן הוא ״אני״: {compré} קניתי, {compre} שיקנה.', ['e', 'a-acute', 'i-acute'], [
    role('הטעמה בסוף', FINAL_L1, 'קפה', ['caf[é]', 'compr[é]', 'ingl[é]s']),
    role('הטעמה רחוק מהסוף', EARLY_L1, 'רופא', ['m[é]dico', 'tel[é]fono', 'Am[é]rica']),
  ]),
  symbol('i-acute', ['í'], '{í}', 'ליד תנועה אחרת הסימן מפריד לשתי הברות: {dí-a}, ולא {dia} אחת.', ['i', 'e-acute', 'u-acute'], [
    role('הטעמה בסוף', FINAL_L1, 'כאן', ['aqu[í]', 'as[í]', 'viv[í]']),
    role('הברה בפני עצמה', 'ליד תנועה אחרת.', 'יום', ['d[í]a', 'fr[í]o', 'pa[í]s']),
  ]),
  symbol('o-acute', ['ó'], '{ó}', 'בעבר, הסימן הוא ״הוא״ או ״היא״: {hablo} אני מדבר, {habló} היא דיברה.', ['o', 'u-acute', 'a-acute'], [
    role('הטעמה בסוף', FINAL_L1, 'היא דיברה', ['habl[ó]', 'compr[ó]', 'estaci[ó]n']),
    role('הטעמה רחוק מהסוף', EARLY_L1, 'הבא', ['pr[ó]ximo', 'c[ó]digo', 'econ[ó]mico']),
  ]),
  symbol('u-acute', ['ú'], '{ú}', 'אותו צליל כמו {u}, עם ההטעמה.', ['u', 'o-acute', 'i-acute'], [
    role('הטעמה בסוף', FINAL_L1, 'תפריט', ['men[ú]', 'alg[ú]n', 'Per[ú]']),
    role('הטעמה רחוק מהסוף', EARLY_L1, 'מוזיקה', ['m[ú]sica', 'n[ú]mero', '[ú]ltimo']),
  ]),
  symbol('endings', ['n', 's', 'l', 'r', 'd'], 'האות האחרונה', 'בלי סימן, האות האחרונה קובעת. אין מה לנחש, ואין חריגים.', ['a-acute', 'e-acute', 'o-acute', 'n-tilde'], [
    role('הטעמה לפני האחרונה', 'המילה נגמרת בתנועה, ב-{n} או ב-{s}. קוראים לזה {llana}.', 'הם מדברים', ['habla[n]', 'jove[n]', 'lune[s]']),
    role('הטעמה באחרונה', 'המילה נגמרת בכל עיצור אחר. קוראים לזה {aguda}.', 'מלון', ['hote[l]', 'come[r]', 'ciuda[d]'], ['r']),
  ]),
]

const groups = [
  {
    id: 'load-and-traps',
    titleL1: 'עומס פונקציונלי גבוה ומלכודות',
    descriptionL1: 'שישה צלילים שמשנים מילה, או שהעברית והאנגלית מושכות בהם לכיוון הלא נכון.',
    symbols: loadAndTraps,
  },
  {
    id: 'hebrew-head-start',
    titleL1: 'יתרון עברי וכללי הקשר',
    descriptionL1: 'ח׳, צ׳ וס׳ כבר יש לכם. נשאר לדעת מתי {g} ו-{c} מחליפות צליל.',
    symbols: hebrewHeadStart,
  },
  {
    id: 'pure-vowels',
    titleL1: '5 תנועות טהורות ודיפתונגים',
    descriptionL1: 'חמישה צלילים קצרים שלא זזים, וארבעה צירופים בהברה אחת.',
    symbols: vowels,
  },
  {
    id: 'stress-marks',
    titleL1: 'מערכת ההטעמה וסימן ה-{Tilde}',
    descriptionL1: 'שני כללים וסימן אחד. אחריהם אפשר לקרוא נכון כל מילה, גם כזו שלא ראיתם.',
    symbols: stressMarks,
  },
]

export const seedScriptSystem: ScriptSystem = {
  groups: groups.map(({ id, titleL1, descriptionL1 }, i) => ({
    id,
    titleL1,
    descriptionL1,
    order: i + 1,
    // The alphabet itself is known. What a speller has to know is what is not heard, and the marks.
    ...((id === 'load-and-traps' || id === 'stress-marks') && { isBasic: true }),
  })),
  symbols: groups
    .flatMap(({ id: groupId, symbols }) => symbols.map((source) => ({ ...source, groupId })))
    .map((source, index) => ({ ...source, order: index + 1 })),
  basicCardIds: ['sounds-that-matter'],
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

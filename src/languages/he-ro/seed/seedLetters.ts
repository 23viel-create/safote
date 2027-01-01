import type { ScriptSymbol, ScriptSystem, SymbolRole } from '../../../engine/types'
import { soundOf } from '../sounds'
import { audioUrl, textSlug } from './audioPaths'

const plain = (word: string) => word.replace(/[[\]]/g, '')
export const letterAudioPath = (word: string) => `letters/${textSlug(plain(word))}`

/** Every word of the symbols as its source has it, for the recordings. */
const spokenWords = new Set<string>()

/**
 * `alsoFitIds` are spellings that would sound the same in the words, as `î` for `â`, so they
 * are never offered as wrong answers.
 */
const role = (
  soundLabelL1: string,
  whenL1: string,
  exampleGlossL1: string,
  words: readonly [string, ...string[]],
  alsoFitIds: readonly string[] = [],
): SymbolRole => {
  for (const source of words) spokenWords.add(plain(source))
  const [example, ...moreWords] = words.map((source) => ({
    word: source,
    audioUrl: audioUrl(letterAudioPath(source)),
    alsoFitIds,
  }))
  return {
    soundLabelL1,
    whenL1,
    exampleWord: example!.word,
    exampleGlossL1,
    exampleSoundL1: soundOf(plain(words[0])),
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

const vowels = [
  symbol('a-breve', ['ă'], '{ă}', 'השווא הנע של פעם: תנועה רפה, הפה כמעט סגור. אבל כאן היא גם יכולה להיות מוטעמת.', ['a-circ', 'i-circ', 'je'], [
    role('רפה, בסוף מילה', 'בסוף מילה היא אומרת ״בלי ה״ה״״: {casă} בית, {casa} הבית.', 'בית', ['cas[ă]', 'mam[ă]', 'ap[ă]']),
    role('מוטעמת', 'באמצע מילה היא מלאה ולא נבלעת.', 'שיער', ['p[ă]r', 'v[ă]d', 'm[ă]r']),
  ]),
  symbol('a-circ', ['â'], '{â}', 'אמרו ״אי״, ומשכו את הלשון לאחור בלי לעגל שפתיים. {â} ו-{î} הן אותו צליל.', ['a-breve', 'u-closing', 'ea'], [
    role('אי עמוקה', 'תמיד באמצע מילה.', 'כאשר', ['c[â]nd', 'rom[â]n', 'p[â]ine'], ['i-circ']),
  ]),
  symbol('i-circ', ['î'], '{î}', 'אותו צליל של {â}. כותבים {î} רק בקצה המילה, ואחרי תחילית.', ['a-breve', 'je', 'oa'], [
    role('אי עמוקה', 'בתחילת מילה או בסופה.', 'ב, בתוך', ['[î]n', 'cobor[î]', '[î]ntreb'], ['a-circ']),
    role('אי עמוקה, אחרי תחילית', 'התחילית נוספה למילה שהתחילה ב-{î}.', 'לא מובן', ['ne[î]nțeles'], ['a-circ']),
  ]),
  symbol('ea', ['ea'], '{ea}', 'הברה אחת, ״יָא״ קצרה. לא ״אֶ-אָ״.', ['oa', 'a-breve', 'u-closing'], [
    role('יָא, הברה אחת', 'כמעט תמיד. אחרי {c} ו-{g} ה-{e} רק מרככת.', 'ערב', ['s[ea]ră', 'cart[ea]', 'd[ea]l']),
  ]),
  symbol('oa', ['oa'], '{oa}', 'הברה אחת: {o} קצרצרה ומיד {a}. כמו ״וָא״.', ['ea', 'u-a', 'u-closing'], [
    role('וָא, הברה אחת', 'תמיד.', 'לילה', ['n[oa]pte', 'fl[oa]re', 'd[oa]mnă']),
  ]),
  symbol('je', ['e'], '{e} עם י׳', 'בתחילת כמה מילים קצרות יש י׳ שלא כותבים: {eu} הוא יֶאוּ.', ['ea', 'a-breve', 'i-circ'], [
    role('יֶ', 'רק בכינויים ובפועל ״להיות״.', 'אני', ['[e]u', '[e]l', '[e]ste', '[e]ști']),
  ]),
  symbol('ia', ['ia', 'ie'], '{ia}, {ie}', '{i} לפני תנועה היא י׳: {piață} הוא פְּיָא-צְה, שתי הברות.', ['ea', 'oa', 'u-a'], [
    role('י׳ לפני התנועה', 'באמצע מילה.', 'שוק, כיכר', ['p[ia]ță', 'b[ie]re', 'f[ie]r']),
  ]),
  symbol('u-closing', ['ou', 'au', 'eu'], '{ou}, {au}, {eu} בסוף', '{u} קצרה שסוגרת את ההברה, כמו ב-{wow}.', ['oa', 'u-a', 'ea'], [
    role('{u} קצרה בסוף', 'בסוף מילה אחרי תנועה.', 'חדש', ['n[ou]', 'st[au]', 'mer[eu]']),
  ]),
  symbol('u-a', ['uă'], '{uă} בסוף', 'וו׳ רפה בין שתי תנועות: דוֹ-ווְה.', ['a-breve', 'oa', 'u-closing'], [
    role('ווְה', 'בסוף מילה אחרי תנועה.', 'שתיים', ['do[uă]', 'no[uă]', 'plo[uă]']),
  ]),
]

const consonants = [
  symbol('s-comma', ['ș'], '{ș}', 'שׁ׳. הפסיק שמתחת נפרד מהאות. בלעדיו זו ס׳.', ['t-comma', 'j', 'ce-ci'], [
    role('שׁ', 'תמיד.', '7', ['[ș]apte', 'ora[ș]', 'u[ș]ă']),
  ]),
  symbol('t-comma', ['ț'], '{ț}', 'צ רגילה. בלי הפסיק זו ט: {fata} הילדה, {fața} הפנים.', ['s-comma', 'ce-ci', 'j'], [
    role('צ', 'תמיד.', 'מחיר', ['pre[ț]', '[ț]ară', 'fa[ț]a']),
  ]),
  symbol('ce-ci', ['ce', 'ci'], '{ce}, {ci}', '{c} לפני {e} או {i} היא צ׳, כמו באיטלקית.', ['ge-gi', 'che-chi', 'ghe-ghi'], [
    role('צ׳', 'לפני {e} או {i}.', '10', ['ze[ce]', '[ci]ne', '[ce]r']),
  ]),
  symbol('ge-gi', ['ge', 'gi'], '{ge}, {gi}', '{g} לפני {e} או {i} היא ג׳ עם גרש.', ['ce-ci', 'ghe-ghi', 'che-chi'], [
    role('ג׳ עם גרש', 'לפני {e} או {i}.', 'כפור', ['[ge]r', '[gi]gant', 'fra[ge]d']),
  ]),
  symbol('che-chi', ['che', 'chi'], '{che}, {chi}', 'ה-{h} שותקת ושומרת על ק׳ קשה. לא צ׳ כמו באנגלית!', ['ghe-ghi', 'ce-ci', 'ge-gi'], [
    role('ק׳', 'תמיד.', 'מפתח', ['[che]ie', '[chi]brit', 'ure[che]']),
  ]),
  symbol('ghe-ghi', ['ghe', 'ghi'], '{ghe}, {ghi}', 'גם כאן {h} שותקת: ג׳ רגילה, כמו ב״גיל״.', ['che-chi', 'ge-gi', 'ce-ci'], [
    role('ג׳ רגילה', 'תמיד.', 'מדריך', ['[ghi]d', '[ghe]te', 'în[ghe]țată']),
  ]),
  symbol('cea-cio', ['cea', 'cio', 'ciu'], '{cea}, {cio}, {ciu}', 'ה-{e} וה-{i} רק מרככות ולא נשמעות: {ceas} הוא צַ׳ס, הברה אחת.', ['gea-gio', 'che-chi', 'ghe-ghi'], [
    role('צ׳, והתנועה הבאה', 'כשאחרי {ce} או {ci} יש {a}, {o} או {u}.', 'בצל', ['[cea]pă', '[cio]ban', '[cio]rbă', '[ciu]percă']),
  ]),
  symbol('gea-gio', ['gea', 'giu', 'geo'], '{gea}, {giu}, {geo}', 'אותו דבר עם ג׳: {geantă} היא גַ׳נ-טְה.', ['cea-cio', 'ghe-ghi', 'che-chi'], [
    role('ג׳, והתנועה הבאה', 'כשאחרי {ge} או {gi} יש {a}, {o} או {u}.', 'תיק', ['[gea]ntă', '[gea]m', '[giu]vaier']),
  ]),
  symbol('j', ['j'], '{j}', 'ז׳, כמו ב״ז׳קט״. אף פעם לא ג׳ ולא י׳.', ['s-comma', 't-comma', 'ge-gi'], [
    role('ז׳', 'תמיד.', 'משחק', ['[j]oc', '[j]oi', 'a[j]utor']),
  ]),
  symbol('h', ['h'], '{h}', 'ה׳ עם קצת חיכוך, ובסוף מילה כמעט ח׳. אחרי {c} ו-{g} היא שותקת.', ['j', 's-comma', 'che-chi'], [
    role('ה׳', 'בכל מקום שאינו {ch} או {gh}.', 'בוא, קדימה', ['[h]ai', '[h]otel', 'za[h]ăr']),
  ]),
  symbol('stress-pairs', ['ó', 'í'], 'כתיב אחד, שתי מילים', 'ההטעמה לא כתובה, והיא יכולה להחליף מילה. בדפוס שתיהן {copii}.', ['h', 'j', 's-comma'], [
    role('הטעמה בהתחלה', '{cópii}: עותקים.', 'עותקים', ['c[ó]pii']),
    role('הטעמה בסוף', '{copíi}: ילדים.', 'ילדים', ['cop[í]i']),
  ]),
]

const WHISPER = 'לחישה של י׳, בלי תנועה'

const whispers = [
  symbol('i-labial', ['pi', 'bi', 'mi'], '{-pi, -bi, -mi} בסוף', 'השפתיים נסגרות, ובפתיחה יוצאת י׳ בלי קול. זה המקום הקל ביותר לשמוע אותה.', ['i-n', 'i-r', 'i-full'], [
    role(WHISPER, 'ברבים של מילים שנגמרות ב-{p}, {b} או {m}.', 'זאבים', ['lu[pi]', 'cor[bi]', 'po[mi]']),
  ]),
  symbol('i-n', ['ni'], '{-ni} בסוף', 'כמו נְי ב״קניון״, אבל בלי תנועה אחריה.', ['i-labial', 'i-r', 'i-full'], [
    role(WHISPER, 'ברבים וב״אתה״.', 'אדונים', ['dom[ni]', 'priete[ni]', 'a[ni]']),
  ]),
  symbol('i-r', ['ri', 'li'], '{-ri, -li} בסוף', 'ה-{r} מאבדת קול, ואחריה נשיפה. ב-{sari} היא אומרת ״אתה״.', ['i-n', 'i-labial', 'i-full'], [
    role(WHISPER, 'ברבים וב״אתה״.', 'אתה קופץ', ['sa[ri]', 'ma[ri]', 'trenu[ri]', 'șco[li]']),
  ]),
  symbol('i-c', ['ci'], '{-ci} בסוף', 'כאן לא צריך להתאמץ: {c} נשמעת צ׳, והלחישה נבלעת בה.', ['i-g', 'i-ts', 'i-sh'], [
    role('צ׳', 'ברבים וב״אתה״ של מילים עם {c}.', 'אתה עושה', ['fa[ci]', 'mi[ci]', 'cin[ci]']),
  ]),
  symbol('i-g', ['gi'], '{-gi} בסוף', '{g} נשמעת ג׳ עם גרש.', ['i-c', 'i-ts', 'i-sh'], [
    role('ג׳ עם גרש', 'ברבים וב״אתה״ של מילים עם {g}.', 'אתה הולך', ['mer[gi]', 'covri[gi]', 'lun[gi]']),
  ]),
  symbol('i-ts', ['ți', 'zi'], '{-ți, -zi} בסוף', 'לפני הלחישה {t} הופכת ל-{ț} ו-{d} ל-{z}: {frate, frați}, {stradă, străzi}.', ['i-c', 'i-sh', 'i-g'], [
    role('צ או ז, עם לחישה', 'ברבים וב״אתה״ של מילים עם {t} או {d}.', 'אחים', ['fra[ți]', 'căr[ți]', 'stră[zi]', 've[zi]']),
  ]),
  symbol('i-sh', ['și'], '{-și} בסוף', 'כמעט בלתי אפשרי לשמוע: {arcaș} ו-{arcași} נשמעות כמעט אותו דבר. המספר והפועל מגלים.', ['i-ts', 'i-c', 'i-g'], [
    role('שׁ, והלחישה כמעט נעלמת', 'ברבים וב״אתה״ של מילים עם {ș}.', 'קשתים', ['arca[și]', 'ie[și]', 'mo[și]']),
  ]),
  symbol('i-full', ['ii'], '{-ii} בסוף', 'שתי {i} הן כבר תנועה שלמה: {lupi} זאבים, {lupii} הזאבים.', ['i-labial', 'i-n', 'i-r'], [
    role('אִי מלאה', 'ברבים עם ״ה״. ב-{copiii} יש שלוש, כי אחת שייכת ל-{copii}.', 'הזאבים', ['lup[ii]', 'pom[ii]', 'arcaș[ii]', 'copi[ii]']),
  ]),
]

const endings = [
  symbol('the-ul', ['ul'], '{-ul}', 'ה״ה״ של רוב הזכרים והנייטרליים. בדיבור ה-{l} נופלת: {omu\'}.', ['the-le', 'the-a', 'the-ua'], [
    role('ה״ה״, אחרי עיצור', 'לזכר ולנייטרלי שנגמרים בעיצור.', 'האיש', ['om[ul]', 'scaun[ul]', 'tren[ul]']),
  ]),
  symbol('the-le', ['le'], '{-le}', 'שני תפקידים: ״ה״ לזכר שנגמר ב-{e}, ו״ה״ לרבים של נקבה ונייטרלי.', ['the-ul', 'the-a', 'of-the'], [
    role('ה״ה״ ביחיד', 'זכר שנגמר ב-{e}.', 'האח', ['frate[le]', 'câine[le]', 'lapte[le]']),
    role('ה״ה״ ברבים', 'נקבה ונייטרלי.', 'הכיסאות', ['scaune[le]', 'fete[le]', 'mese[le]']),
  ]),
  symbol('the-a', ['a'], '{-a}', 'ה״ה״ של הנקבה. {ă} הופכת ל-{a}, ואחרי {e} ה-{a} נוספת: {carte, cartea}.', ['the-ua', 'the-le', 'the-ul'], [
    role('ה״ה״ לנקבה', 'במקום {ă}, או אחרי {e}.', 'הבית', ['cas[a]', 'mas[a]', 'carte[a]']),
  ]),
  symbol('the-ua', ['ua'], '{-ua}', 'נקבה עם סוף מוטעם מקבלת {u} קטנה לפני ה-{a}.', ['the-a', 'the-ul', 'of-the'], [
    role('ה״ה״ אחרי תנועה מוטעמת', 'אחרי {ea}, {a} או {i} מוטעמות.', 'הקפה', ['cafea[ua]', 'halva[ua]', 'zi[ua]']),
  ]),
  symbol('of-the', ['ului', 'ei', 'lor'], '{-ului, -ei, -lor}', '״של ה״ ו״ל״ בסיומת אחת: {băiatului}, {fetei}, {copiilor}.', ['the-ul', 'the-le', 'the-ua'], [
    role('של ה, ל', '{-ului} לזכר ולנייטרלי, {-ei} לנקבה, {-lor} לרבים.', 'של הילד', ['băiat[ului]', 'fet[ei]', 'copii[lor]']),
  ]),
  symbol('root-e', ['e'], 'השורש זז ל-{e}', 'ברבים {a} ו-{ea} נסגרות ל-{e}, כי אחריהן באה {e} או {i}.', ['root-ar', 'root-o', 'the-a'], [
    role('{a} הופכת ל-{e}', '{masă} ואז {mese}.', 'שולחנות', ['m[e]se', 'f[e]te', 'm[e]re']),
    role('{ea} הופכת ל-{e}', '{seară} ואז {seri}.', 'ערבים', ['s[e]ri']),
  ]),
  symbol('root-ar', ['ăr'], 'השורש זז ל-{ă}', 'במילים רבות {a} ביחיד היא {ă} ברבים.', ['root-e', 'root-o', 'the-ul'], [
    role('{a} הופכת ל-{ă}', '{carte} ואז {cărți}.', 'ספרים', ['c[ăr]ți', 'p[ăr]ți', 'ț[ăr]i']),
  ]),
  symbol('root-o', ['o'], 'השורש זז ל-{o}', '{oa} נסגרת ל-{o} כשהסוף הופך ל-{i}. ובנייטרלי להפך: {telefon, telefoane}.', ['root-e', 'root-ar', 'the-a'], [
    role('{oa} הופכת ל-{o}', '{floare} ואז {flori}.', 'פרחים', ['fl[o]ri', 'n[o]pți', 'p[o]rți']),
  ]),
]

const groups = [
  {
    id: 'vowels',
    titleL1: 'תנועות מרכזיות וצמדי תנועות',
    descriptionL1: '{a}, {ă} ו-{â/î} הן 43% מכל התנועות ברומנית. שתיים מהן לא קיימות בעברית, והן מבדילות בין מילים.',
    symbols: vowels,
  },
  {
    id: 'consonants',
    titleL1: 'פסיק מתחת, ו-{c/g} רכה וקשה',
    descriptionL1: '{ș} ו-{ț}, {c} ו-{g} שמשתנות לפי השכנה, אותיות ששותקות, והטעמה שלא כתובה.',
    symbols: consonants,
  },
  {
    id: 'whispers',
    titleL1: '{i} לחושה בסוף מילה',
    descriptionL1: 'מהקל לקשה: קודם השפתיים ({lupi}), אחר כך קצה הלשון ({sari}), ובסוף {arcași}, שם כמעט לא שומעים.',
    symbols: whispers,
  },
  {
    id: 'endings',
    titleL1: 'ה״ה״ שבסוף, ושורש שזז',
    descriptionL1: '{-ul}, {-le}, {-a} ו-{-ua}, ״של״ שנדבק, ותנועות שמתחלפות ברבים.',
    symbols: endings,
  },
]

export const seedScriptSystem: ScriptSystem = {
  groups: groups.map(({ id, titleL1, descriptionL1 }, i) => ({
    id,
    titleL1,
    descriptionL1,
    order: i + 1,
    // The alphabet itself is known. What a reader has to know is the letters with marks and the pairs.
    ...((id === 'vowels' || id === 'consonants') && { isBasic: true }),
  })),
  symbols: groups
    .flatMap(({ id: groupId, symbols }) => symbols.map((source) => ({ ...source, groupId })))
    .map((source, index) => ({ ...source, order: index + 1 })),
  basicCardIds: ['seven-vowels', 'comma-and-soft'],
}

/** Every word that needs a clip, once. */
export const letterAudioWords: readonly string[] = [...spokenWords]

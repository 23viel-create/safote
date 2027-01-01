import type { ScriptSymbol, ScriptSystem, SymbolRole } from '../../../engine/types'
import { DOUBLING, soundOf } from '../sounds'
import { audioUrl, textSlug } from './audioPaths'

const plain = (word: string) => word.replace(/[[\]]/g, '')
const shown = (word: string) => word.replaceAll(DOUBLING, ' ')
export const letterAudioPath = (word: string) => `letters/${textSlug(shown(plain(word)))}`

/** Every word of the symbols as its source has it, for the recordings. */
const spokenWords = new Set<string>()

/**
 * `alsoFitIds` are spellings that would sound the same in the words, as `c` for `ch`, so they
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
    word: shown(source),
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

/** A double consonant is the same everywhere; only the letter differs. */
const DOUBLE = 'העיצור נמשך בערך פי שניים'

const doubles = [
  symbol('ll', ['ll'], '{ll} כפולה', 'הדגש שעברית איבדה: הלשון נשארת למעלה עוד רגע, והתנועה שלפניה מתקצרת קצת.', ['rr', 'nn', 'mm'], [
    role(DOUBLE, '{pala} היא את חפירה, {palla} היא כדור.', 'כדור', ['pa[ll]a', 'be[ll]o', 'po[ll]o']),
  ]),
  symbol('tt', ['tt'], '{tt} כפולה', 'עצירה שקטה לפני השחרור. השקט הוא הצליל.', ['pp', 'cc-hard', 'dd'], [
    role(DOUBLE, '{fato} הוא גורל, {fatto} הוא עשוי, עובדה.', 'עשוי, עובדה', ['fa[tt]o', 'no[tt]e', 'se[tt]e']),
  ]),
  symbol('rr', ['rr'], '{rr} כפולה', 'גלגול ארוך בקצה הלשון. {r} אחת היא הקשה בודדת.', ['ll', 'nn', 'dd'], [
    role(DOUBLE, '{caro} הוא יקר, {carro} הוא עגלה.', 'עגלה', ['ca[rr]o', 'bu[rr]o', 'te[rr]a']),
  ]),
  symbol('nn', ['nn'], '{nn} כפולה', 'נ׳ שנמשכת, כמו ב״דיברתי עם נועה״.', ['mm', 'll', 'rr'], [
    role(DOUBLE, '{nono} הוא תשיעי, {nonno} הוא סבא.', 'סבא', ['no[nn]o', 'do[nn]a', 'so[nn]o']),
  ]),
  symbol('ss', ['ss'], '{ss} כפולה', 'ס׳ ארוכה, ואף פעם לא ז׳. {s} אחת בין תנועות היא לרוב ז׳.', ['zz', 'ff', 'tt'], [
    role(DOUBLE, '{casa} הוא בית, {cassa} היא קופה.', 'קופה', ['ca[ss]a', 'ro[ss]o', 'ade[ss]o']),
  ]),
  symbol('pp', ['pp'], '{pp} כפולה', 'השפתיים נשארות סגורות עוד רגע.', ['bb', 'tt', 'cc-hard'], [
    role(DOUBLE, 'תמיד.', 'כובע', ['ca[pp]ello', 'a[pp]etito', 'tro[pp]o']),
  ]),
  symbol('cc-hard', ['cc'], '{cc} כפולה', 'שני צלילים לפי השכנה, ושניהם ארוכים: ק׳ או צ׳.', ['gg', 'tt', 'pp'], [
    role('ק׳ ארוכה', 'לפני {a}, {o}, {u} או {h}.', 'מכונית', ['ma[cc]hina', 'bo[cc]a', 'e[cc]o']),
    role('צ׳ ארוכה', 'לפני {e} או {i}.', 'קפוצ׳ינו', ['cappu[cc]ino', 'fa[cc]ia', 'a[cc]endere']),
  ]),
  symbol('gg', ['gg'], '{gg} כפולה', 'כמעט תמיד ג׳ עם גרש, ארוכה.', ['cc-hard', 'dd', 'zz'], [
    role('ג׳ ארוכה', 'לפני {e} או {i}.', 'היום', ['o[gg]i', 'via[gg]io', 'le[gg]ere']),
  ]),
  symbol('mm', ['mm'], '{mm} כפולה', 'שפתיים סגורות וזמזום.', ['nn', 'll', 'bb'], [
    role(DOUBLE, 'תמיד.', 'אימא', ['ma[mm]a', 'co[mm]esso', 'inso[mm]a']),
  ]),
  symbol('bb', ['bb'], '{bb} כפולה', 'ב׳ דגושה ממש, עם עצירה.', ['pp', 'dd', 'gg'], [
    role(DOUBLE, 'תמיד.', 'אבא', ['ba[bb]o', 'a[bb]iamo', 'va[bb]è']),
  ]),
  symbol('dd', ['dd'], '{dd} כפולה', 'הלשון ננעלת על השיניים, ואז משחררת.', ['tt', 'bb', 'gg'], [
    role(DOUBLE, 'תמיד.', 'קר', ['fre[dd]o', 'a[dd]io']),
  ]),
  symbol('ff', ['ff'], '{ff} כפולה', 'אוויר שנמשך.', ['ss', 'pp', 'tt'], [
    role(DOUBLE, 'תמיד.', 'קפה', ['ca[ff]è', 'u[ff]icio', 'so[ff]iare']),
  ]),
  symbol('zz', ['z', 'zz'], '{z}', 'שני צלילים, ואין דרך לדעת מהכתיב: צ רגילה, או דז. בין תנועות היא תמיד ארוכה, גם כשכותבים אחת.', ['ss', 'gg', 'sc-soft'], [
    role('צ', 'ברוב המילים.', 'תודה', ['gra[z]ie', 'sta[z]ione', 'pi[zz]a']),
    role('דז', 'בהרבה מילים שמתחילות ב-{z}, וב-{mezzo}.', 'תיק גב', ['[z]aino', '[z]ero', 'me[zz]o']),
  ]),
]

const letterPairs = [
  symbol('c-soft', ['ci', 'ce'], '{ci}, {ce}', 'צ׳. לפני {a}, {o}, {u} ה-{i} רק מרככת ולא נשמעת: {ciao}.', ['ch', 'g-soft', 'sc-soft'], [
    role('צ׳', '{c} לפני {e} או {i}.', 'היי', ['[ci]ao', '[ce]na', '[ci]nema']),
  ]),
  symbol('ch', ['ch'], '{ch}', 'המלכודת מספר אחת למי שקורא אנגלית: תמיד ק׳, אף פעם לא צ׳.', ['c-soft', 'gh', 'sc-hard'], [
    role('ק׳', 'תמיד, ורק לפני {e} או {i}.', 'מפתח', ['[ch]iave', 'an[ch]e', '[ch]iesa']),
  ]),
  symbol('g-soft', ['gi', 'ge'], '{gi}, {ge}', 'ג׳ כמו ב״ג׳ירף״. גם כאן ה-{i} שותקת לפני תנועה: {giorno}.', ['gh', 'c-soft', 'gli'], [
    role('ג׳ עם גרש', '{g} לפני {e} או {i}.', 'יום', ['[gi]orno', '[ge]lato', '[gi]allo']),
  ]),
  symbol('gh', ['gh'], '{gh}', 'ג׳ רגילה, כמו ב״גיל״. ה-{h} שומרת על {g} קשה.', ['g-soft', 'ch', 'gn'], [
    role('ג׳ רגילה', 'רק לפני {e} או {i}.', 'קרח', ['[gh]iaccio', 'spa[gh]etti', 'lun[gh]e']),
  ]),
  symbol('gli', ['gli'], '{gli}', 'לא גל׳! הלשון שטוחה על החך: לְי, ותמיד ארוכה בין תנועות.', ['gn', 'g-soft', 'gh'], [
    role('לְי רכה', 'לפני תנועה, וגם {gli} לבדה.', 'בן', ['fi[gli]o', 'fami[gli]a', 'mo[gli]e']),
  ]),
  symbol('gn', ['gn'], '{gn}', 'נְי אחת, כמו ב״קניון״. ה-{g} לא נשמעת, והצליל ארוך.', ['gli', 'gh', 'sc-soft'], [
    role('נְי', 'תמיד.', 'שירותים', ['ba[gn]o', '[gn]occhi', 'si[gn]ora']),
  ]),
  symbol('sc-soft', ['sci', 'sce'], '{sci}, {sce}', 'שׁ׳, ותמיד ארוכה בין תנועות.', ['sc-hard', 'c-soft', 'zz'], [
    role('שׁ׳', '{sc} לפני {e} או {i}.', 'דג', ['pe[sce]', 'u[sci]re', '[sci]arpa']),
  ]),
  symbol('sc-hard', ['sc', 'sch'], '{sc}, {sch}', 'סק. לפני {e} ו-{i} צריך {h} כדי להישאר קשה: {maschera}.', ['sc-soft', 'ch', 'c-soft'], [
    role('סק', 'לפני {a}, {o}, {u} או {h}.', 'נעל', ['[sc]arpa', '[sc]uola', 'ma[sch]era']),
  ]),
]

const LAST_L1 = 'בסוף מילה. זה המקום היחיד שבו חייבים לכתוב סימן.'

const movingStress = [
  symbol('a-grave', ['à'], '{à} בסוף', 'הסימן אומר: ההטעמה כאן, על התנועה האחרונה.', ['o-grave', 'e-grave', 'i-grave'], [
    role('הטעמה בסוף', LAST_L1, 'עיר', ['citt[à]', 'universit[à]', 'met[à]']),
  ]),
  symbol('e-grave', ['è'], '{è} בסוף', '{e} פתוחה, הלסת יורדת. לבדה היא ״הוא, היא״ של {essere}.', ['a-grave', 'i-grave', 'o-grave'], [
    role('הטעמה בסוף, תנועה פתוחה', LAST_L1, 'קפה', ['caff[è]', 'cio[è]', 't[è]'], ['e-acute']),
  ]),
  symbol('e-acute', ['é'], '{é} בסוף', '{e} סגורה. המקום היחיד שבו הסימן נוטה לצד השני, כמעט רק במילים עם {ché}.', ['i-grave', 'a-grave', 'u-grave'], [
    role('הטעמה בסוף, תנועה סגורה', LAST_L1, 'למה, כי', ['perch[é]', 'ventitr[é]', 'n[é]'], ['e-grave']),
  ]),
  symbol('i-grave', ['ì'], '{ì} בסוף', 'חמישה ימים נגמרים ככה, וגם ״כן״.', ['e-acute', 'u-grave', 'a-grave'], [
    role('הטעמה בסוף', LAST_L1, 'יום שני', ['luned[ì]', 'cos[ì]', 'venerd[ì]']),
  ]),
  symbol('o-grave', ['ò'], '{ò} בסוף', 'גם בעתיד: {andrò}, אלך.', ['a-grave', 'u-grave', 'e-grave'], [
    role('הטעמה בסוף', LAST_L1, 'אבל', ['per[ò]', 'andr[ò]', 'pu[ò]']),
  ]),
  symbol('u-grave', ['ù'], '{ù} בסוף', 'מעט מילים, ושכיחות מאוד.', ['o-grave', 'i-grave', 'e-acute'], [
    role('הטעמה בסוף', LAST_L1, 'יותר', ['pi[ù]', 'giovent[ù]', 'virt[ù]']),
  ]),
  symbol('ending-ico', ['ico', 'ica'], 'סוף {-ico, -ica}', 'הטעמה שלישית מהסוף: {mùsica}. ישראלים מושכים לסוף, וכאן קופצים להתחלה.', ['ending-ere', 'ending-ono', 'stress-pairs'], [
    role('ההטעמה לפני הסיומת', 'כמעט תמיד. היוצאים מן הכלל: {amìco}, {nemìco}.', 'מוזיקה', ['mùs[ica]', 'pràt[ico]', 'mèd[ico]']),
  ]),
  symbol('ending-ere', ['ere'], 'סוף {-ere}', 'אצל רוב הפעלים ההטעמה על השורש: {scrìvere}. אצל מעטים על הסוף: {vedére}.', ['ending-ico', 'ending-ono', 'stress-pairs'], [
    role('הטעמה על השורש', 'ברוב הפעלים.', 'לכתוב', ['scrìv[ere]', 'prènd[ere]', 'chièd[ere]']),
    role('הטעמה על הסיומת', 'במעט פעלים שכיחים מאוד.', 'לראות', ['ved[ére]', 'sap[ére]', 'av[ére]']),
  ]),
  symbol('ending-ono', ['ono', 'ano'], 'סוף {-ono, -ano}', '״הם״ בהווה: ההטעמה נשארת על השורש, ואחריה שתי הברות קלות.', ['ending-ere', 'ending-ico', 'stress-pairs'], [
    role('הטעמה על השורש', 'בפועל של ״הם״.', 'הם כותבים', ['scrìv[ono]', 'pàrl[ano]', 'àbit[ano]']),
  ]),
  symbol('stress-pairs', ['ó', 'ì', 'è', 'à'], 'כתיב אחד, שתי מילים', 'בדפוס שתיהן נראות אותו דבר. רק ההקשר וההטעמה מבדילים, ולכן מקשיבים.', ['ending-ere', 'ending-ico', 'ending-ono'], [
    role('הטעמה באמצע', '{ancóra}: עוד. {subìto}: שסבלו. {leggère}: קלות. {capitàno}: קפטן.', 'עוד', ['anc[ó]ra', 'sub[ì]to', 'legg[è]re', 'capit[à]no']),
    role('הטעמה בהתחלה', '{àncora}: עוגן. {sùbito}: מיד. {lèggere}: לקרוא. {càpitano}: קורים.', 'עוגן', ['[à]ncora', 's[ù]bito', 'l[è]ggere', 'c[à]pitano'], ['a-grave', 'e-grave', 'u-grave']),
  ]),
]

const linking = [
  symbol('lo-gli', ['lo', 'gli'], '{lo} ו-{gli}', 'העברית מכירה רק ה׳ אחת. כאן התחלת המילה בוחרת.', ['elision', 'de-', 'ne-'], [
    role('{lo} במקום {il}', 'לפני {z}, {gn}, {ps}, או {s} ועוד עיצור.', 'תיק הגב', ['[lo] zaino', '[lo] gnocco', '[lo] psicologo', '[lo] studente']),
    role('{gli} במקום {i}', 'ברבים של כל אלה, וגם לפני תנועה.', 'הסטודנטים', ['[gli] studenti', '[gli] amici', '[gli] zaini']),
  ]),
  symbol('elision', ["l'", "c'", "dell'"], 'הגרש', 'התנועה נופלת והמילים נדבקות, בלי עצירה ביניהן. הא׳ העברית באמצע היא הטעות.', ['lo-gli', 'de-', 'ne-'], [
    role('מחבר לתנועה הבאה', 'לפני מילה שמתחילה בתנועה או ב-{h}.', 'החבר', ["[l']amico", "[c']è", "[dell']arte"]),
  ]),
  symbol('de-', ['del', 'dello', 'della'], '{di} הופך ל-{de}', '״של״ ו-״ה״ מתמזגות, וה-{l} נכפלת: {de} ו-{lla}.', ['ne-', 'lo-gli', 'elision'], [
    role('של ה', 'תמיד כשיש תווית אחרי {di}.', 'של הבית', ['[della] casa', '[dello] zaino', '[del] bar']),
  ]),
  symbol('ne-', ['nel', 'nello', 'nella'], '{in} הופך ל-{ne}', '״ב״ ו-״ה״: {nella}, לא {in la}.', ['de-', 'lo-gli', 'elision'], [
    role('בתוך ה', 'תמיד כשיש תווית אחרי {in}.', 'בתיק', ['[nella] borsa', '[nello] zaino', '[nel] frigo']),
  ]),
  symbol('joined-doubling', ['a', 'è', 'fa', 'va', 'ho', 'tre'], 'הכפלה בין מילים', 'להאזנה בלבד. מפירנצה ודרומה, מילה קצרה מאריכה את העיצור שאחריה. בצפון כמעט לא עושים את זה.', ['elision', 'lo-gli', 'de-'], [
    role('מאריכה את העיצור הבא', 'אחרי מילים קצרות כמו {a, è, fa, va, ho, tre}.', 'הביתה', ['[a]+casa', '[è]+bello', '[va]+bene', '[fa]+caldo', '[ho]+fame', '[tre]+caffè']),
  ]),
]

const groups = [
  {
    id: 'doubles',
    titleL1: 'עיצורים כפולים: הדגש שחזר',
    descriptionL1: 'שלושה עשר עיצורים ארוכים. האוזן מבדילה לפי אורך העיצור. לרוב גם התנועה שלפניו מתקצרת קצת.',
    symbols: doubles,
  },
  {
    id: 'letter-pairs',
    titleL1: 'צירופי אותיות מטעים',
    descriptionL1: 'שמונה צירופים שנקראים אחרת מאנגלית. {sci}, {gli} ו-{gn} תמיד ארוכים בין תנועות.',
    symbols: letterPairs,
  },
  {
    id: 'moving-stress',
    titleL1: 'הטעמה נודדת',
    descriptionL1: 'בערך 80% לפני האחרונה, 18% שלישית מהסוף ו-2% בסוף. רק את האחרונות מסמנים בכתב.',
    symbols: movingStress,
  },
  {
    id: 'linking',
    titleL1: 'חיבורים בין מילים',
    descriptionL1: 'תוויות שמשתנות, מילות יחס שמתמזגות, והכפלה שרק שומעים.',
    symbols: linking,
  },
]

export const seedScriptSystem: ScriptSystem = {
  groups: groups.map(({ id, titleL1, descriptionL1 }, i) => ({
    id,
    titleL1,
    descriptionL1,
    order: i + 1,
    // The alphabet itself is known. What a reader has to know is the pairs of letters and the stress.
    ...((id === 'letter-pairs' || id === 'moving-stress') && { isBasic: true }),
  })),
  symbols: groups
    .flatMap(({ id: groupId, symbols }) => symbols.map((source) => ({ ...source, groupId })))
    .map((source, index) => ({ ...source, order: index + 1 })),
  basicCardIds: ['seven-letter-pairs'],
}

/** Every word that needs a clip, once. */
export const letterAudioWords: readonly string[] = [...spokenWords]

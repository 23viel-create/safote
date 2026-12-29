import type { ScriptSymbol, ScriptSystem, SymbolRole } from '../../../engine/types'
import { audioUrl, textSlug } from './audioPaths'

const plain = (word: string) => word.replace(/[[\]]/g, '')
export const letterAudioPath = (word: string) => `letters/${textSlug(plain(word))}`

/**
 * `alsoFitIds` are spellings that would sound the same in the words, as `eau` for `au`, so they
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

/** Letters without a sound could stand for each other in any word. */
const SILENT = ['s', 't', 'd', 'p', 'x', 'anchor-d', 'anchor-t', 'inner', 'e', 'h', 'h-aspire']

const englishTraps = [
  symbol('u', ['u'], 'אִוּ', 'אין צליל כזה בעברית. אומרים ״אִי״, משאירים את הלשון, ומעגלים את השפתיים.', ['ou', 'ui', 'eu'], [
    role('אִי בשפתיים עגולות', 'תמיד, חוץ מצירופים כמו {ou} ו-{eu}.', 'רחוב', ['r[u]e', 't[u]', 'l[u]ne']),
  ]),
  symbol('ch', ['ch'], 'שׁ', 'שׁ׳ רגילה. צ׳ היא הרגל מאנגלית, לא מעברית.', ['j', 'c', 'c-cedilla'], [
    role('כמו שׁ', 'כמעט תמיד.', 'חתול', ['[ch]at', '[ch]aise', 'diman[ch]e']),
  ]),
  symbol('j', ['j'], 'ז׳', 'ז׳ רכה כמו בז׳קט, בלי ד׳ לפניה. {j} עם ד׳ היא הרגל מאנגלית.', ['ch', 'c', 'gn'], [
    role('כמו ז׳', 'תמיד.', 'יום', ['[j]our', '[j]e', '[j]ambon'], ['g']),
  ]),
  symbol('r', ['r'], 'ר׳', 'היתרון שלכם: ר׳ עברית היא כבר הצליל הצרפתי. רק בסוף הברה צריך לרכך, כמעט לנשוף.', ['g', 'h', 'gn'], [
    role('ר׳ עברית רגילה', 'לפני תנועה.', 'אדום', ['[r]ouge', '[r]ue', 'Pa[r]is']),
    role('ר׳ רכה, כמעט נשיפה', 'בסוף הברה או מילה.', 'שלום', ['bonjou[r]', 'po[r]te', 'me[r]ci']),
  ]),
  symbol('c', ['c'], 'סֶה', 'כמו באנגלית: ק׳ או ס׳, לפי התנועה שאחריה.', ['ch', 'g', 'j'], [
    role('כמו ק׳', 'לפני {a}, {o}, {u}, לפני עיצור ובסוף מילה.', 'קפה', ['[c]afé', 'sa[c]', '[c]ombien'], ['qu']),
    role('כמו ס׳', 'לפני {e}, {i} ו-{y}.', 'תודה', ['mer[c]i', '[c]inq', '[c]inéma'], ['c-cedilla', 's']),
  ]),
  symbol('c-cedilla', ['ç'], 'סֶה סֶדִי', 'הזנב אומר: ס׳, גם לפני {a}, {o} ו-{u}. בלעדיו זו הייתה ק׳.', ['c', 'ch', 'qu'], [
    role('כמו ס׳', 'רק לפני {a}, {o} ו-{u}.', 'ילד', ['gar[ç]on', '[ç]a', 'fran[ç]ais'], ['s']),
  ]),
  symbol('g', ['g'], 'ז׳ֶה', 'שני צלילים, ואף אחד מהם אינו ג׳ של ״ג׳ינס״.', ['ch', 'c', 'gn'], [
    role('כמו ג׳ רגילה', 'לפני {a}, {o}, {u} ולפני עיצור.', 'עוגה', ['[g]âteau', '[g]arçon', '[g]rand']),
    role('כמו ז׳', 'לפני {e}, {i} ו-{y}.', 'אנשים', ['[g]ens', 'man[g]er', 'rou[g]e'], ['j']),
  ]),
  symbol('qu', ['qu'], 'קוּ', 'ק׳ בלבד. ה-{u} לא נשמעת, ולא אומרים ״קְוּ״ כמו באנגלית.', ['g', 'ch', 'gn'], [
    role('כמו ק׳', 'תמיד.', 'מי', ['[qu]i', '[qu]and', '[qu]atre'], ['c']),
  ]),
  symbol('gn', ['gn'], 'נְי', 'צליל אחד, כמו נ׳ ו-י׳ יחד. לא ג׳ ואז נ׳.', ['g', 'cvn-on', 'qu'], [
    role('כמו ״נְיָ״', 'תמיד.', 'שמפניה', ['champa[gn]e', 'li[gn]e', 'campa[gn]e']),
  ]),
  symbol('h', ['h'], '{h} אילמת', '{h} אף פעם לא נשמעת, גם לא כמו ה׳. המילה מתנהגת כאילו היא פותחת בתנועה.', ['r', 'ch', 'gn'], [
    role('שקט, והמילה מתחברת', 'ברוב המילים: {l\'homme}, {les hôtels}.', 'האיש', ["l'[h]omme", "l'[h]ôtel", "l'[h]eure"], ['h-aspire']),
  ]),
  symbol('h-aspire', ['h'], '{h} חוסמת', 'גם היא לא נשמעת, אבל היא חוסמת: אין {l\'} ואין חיבור עם המילה הקודמת.', ['r', 'ch', 'gn'], [
    role('שקט, והמילה לא מתחברת', 'במילים שצריך לזכור, כמו {héros} ו-{haricot}.', 'הגיבור', ['le [h]éros', 'le [h]aricot', 'la [h]onte'], ['h']),
  ]),
]

const nasals = [
  symbol('an', ['an', 'en', 'am', 'em'], 'אָ~', 'פה פתוח, והאוויר יוצא גם באף. עוצרים לפני ה-{n}: הלשון לא עולה.', ['on', 'in', 'cvn-in'], [
    role('אָ~ פתוחה', 'כשאחרי ה-{n} או ה-{m} אין תנועה.', 'בתוך', ['d[an]s', '[en]fant', 't[em]ps']),
  ]),
  symbol('on', ['on', 'om'], 'אוֹ~', 'כמו ״אוֹ״ בשפתיים עגולות מאוד, דרך האף. בלי נ׳ בסוף.', ['an', 'in', 'cvn-on'], [
    role('אוֹ~ עגולה', 'כשאחרי ה-{n} או ה-{m} אין תנועה.', 'טוב', ['b[on]', 'mais[on]', 'n[om]bre']),
  ]),
  symbol('in', ['in', 'ain', 'ein', 'un'], 'אֶ~', 'כמו ״אֶ״ מחויכת, דרך האף. ארבעה כתיבים, וכמעט כל צרפתי אומר אותם אותו דבר.', ['an', 'on', 'cvn-in'], [
    role('אֶ~ מחויכת', 'כשאחרי ה-{n} אין תנועה.', 'יין', ['v[in]', 'p[ain]', 'pl[ein]', 'br[un]']),
  ]),
  symbol('cvn-on', ['onne', 'on'], '{bon} מול {bonne}', 'תנועה אחרי ה-{n}, או {nn}, מבטלת את האף. עכשיו כן שומעים נ׳.', ['on', 'cvn-in', 'an'], [
    role('אוֹן, עם נ׳ ברורה', 'כש-{n} כפולה או כשבאה אחריה תנועה.', 'טובה', ['b[onne]', 'pers[onne]', 'd[onne]']),
    role('אוֹ~, בלי נ׳', 'כש-{on} סוגרת את המילה.', 'סבון', ['sav[on]', 'ball[on]', 'cart[on]'], ['on']),
  ]),
  symbol('cvn-in', ['ine', 'in'], '{voisin} מול {voisine}', 'בזכר תנועת אף, בנקבה ״אִין״ רגילה. כך שומעים מי השכן ומי השכנה.', ['in', 'cvn-on', 'cvn-un'], [
    role('אִין, עם נ׳ ברורה', 'כשבאה תנועה אחרי ה-{n}.', 'שכנה', ['vois[ine]', 'cous[ine]', 'cuis[ine]']),
    role('אֶ~, בלי נ׳', 'כש-{in} סוגרת את המילה.', 'שכן', ['vois[in]', 'cous[in]', 'mat[in]'], ['in']),
  ]),
  symbol('cvn-un', ['une', 'un'], '{un} מול {une}', 'רק מהן שומעים אם המילה זכר או נקבה, ולכן כדאי לדייק בהן.', ['cvn-in', 'cvn-on', 'u'], [
    role('אִוּן, עם נ׳ ברורה', 'בנקבה, או כשבאה תנועה אחרי ה-{n}.', 'ירח', ['l[une]', 'br[une]', 'comm[une]']),
    role('אֶ~, בלי נ׳', 'בזכר, לפני עיצור.', 'יום שני', ['l[un]di', 'auc[un]', 'chac[un]'], ['in']),
  ]),
]

const vowelTeams = [
  symbol('ou', ['ou'], 'אוּ', '״אוּ״ עברית רגילה. שתי אותיות, צליל אחד.', ['u', 'eu', 'oi'], [
    role('כמו אוּ', 'תמיד.', 'אתם', ['v[ou]s', 'r[ou]ge', 't[ou]t']),
  ]),
  symbol('au', ['eau', 'au'], 'אוֹ', 'שלוש אותיות שאף אחת מהן אינה {o}, ויחד הן ״אוֹ״.', ['ou', 'eu', 'ai'], [
    role('כמו אוֹ', 'תמיד.', 'עוגה', ['gât[eau]', 'ch[au]d', '[eau]']),
  ]),
  symbol('ai', ['ai', 'ei'], 'אֶ', 'לא ״אַי״. שתי אותיות, תנועה אחת פתוחה.', ['e-acute', 'oi', 'eu'], [
    role('כמו אֶ פתוחה', 'ברוב המילים.', 'בית', ['m[ai]son', 'n[ei]ge', 'l[ai]t'], ['e-grave', 'e-acute']),
  ]),
  symbol('oi', ['oi'], 'וּאָה', 'לא ״אוֹי״. מתחילים ב״אוּ״ קצרה ונפתחים מיד ל״אָה״.', ['ou', 'ai', 'ui'], [
    role('כמו וּאָה', 'תמיד.', 'ערב', ['s[oi]r', 'tr[oi]s', 'v[oi]ture']),
  ]),
  symbol('eu', ['eu', 'œu'], 'אֶוּ', 'אין צליל כזה בעברית. אומרים ״אֶה״ ומעגלים שפתיים, בלי להזיז את הלשון.', ['u', 'ou', 'e-acute'], [
    role('סגורה, שפתיים צמודות', 'בסוף מילה, או לפני אות שותקת.', 'שניים', ['d[eu]x', 'p[eu]', 'bl[eu]']),
    role('פתוחה יותר', 'לפני עיצור שנשמע.', 'אחות', ['s[œu]r', 'h[eu]re', 'p[eu]r']),
  ]),
  symbol('e-acute', ['é'], 'אֶ סגורה', 'קרובה ל״אֵי״ של ספר, אבל קצרה ובלי י׳ בסוף.', ['eu', 'oi', 'u'], [
    role('אֶ סגורה ומחויכת', 'תמיד. גם {-er} ו-{-ez} בסוף מילה נשמעות כך.', 'קפה', ['caf[é]', '[é]cole', 'march[é]'], ['e-grave', 'ai']),
  ]),
  symbol('e-grave', ['è', 'ê'], 'אֶ פתוחה', 'כמו ״אֶ״ בעברית, בפה פתוח. ב-{ê} הגג מחליף {s} שנעלמה: {fête}, כמו {fest}.', ['eu', 'oi', 'u'], [
    role('אֶ פתוחה', 'תמיד.', 'אימא', ['m[è]re', 'f[ê]te', 'tr[è]s'], ['e-acute', 'ai']),
  ]),
  symbol('ui', ['ui'], 'וִּוי', 'מתחילים ב-{u} וגולשים מהר ל״אִי״. לא ״אוּאִי״: {lui} אינה {Louis}.', ['u', 'ou', 'oi'], [
    role('גלישה מ-{u} לאִי', 'תמיד, בהברה אחת.', 'לילה', ['n[ui]t', 'l[ui]', 's[ui]s']),
  ]),
]

const silentLetters = [
  symbol('s', ['s'], '{s} בסוף', 'רבים כמעט לא שומעים בסוף המילה. שומעים אותם במילה שלפניה: {le} מול {les}.', ['c', 'ch', 'r'], [
    role('שותקת', 'בסוף מילה.', 'שלושה', ['troi[s]', 'jamai[s]', 'dan[s]'], SILENT),
    role('חוזרת כמו ז׳', 'כשהמילה הבאה פותחת בתנועה.', 'החברים', ['le[s] amis', 'troi[s] enfants', 'vou[s] avez'], ['x']),
  ]),
  symbol('t', ['t'], '{t} בסוף', 'העין העברית רגילה לקרוא כל עיצור. כאן דווקא האחרון נעלם.', ['c', 'gn', 'r'], [
    role('שותקת', 'בסוף מילה.', 'לילה', ['nui[t]', 'to[t]', 'li[t]'], SILENT),
    role('חוזרת כמו ט׳', 'במילים אחדות, כשהמילה הבאה פותחת בתנועה.', 'זה כאן', ["c'es[t] ici", "peti[t] ami"], ['d']),
  ]),
  symbol('d', ['d'], '{d} בסוף', 'שותקת. בחיבור למילה הבאה היא נשמעת ט׳, לא ד׳.', ['c', 'gn', 'r'], [
    role('שותקת', 'בסוף מילה.', 'קר', ['froi[d]', 'pie[d]', 'nor[d]'], SILENT),
    role('חוזרת כמו ט׳', 'כשהמילה הבאה פותחת בתנועה.', 'איש דגול', ['gran[d] homme', 'quan[d] il'], ['t']),
  ]),
  symbol('p', ['p'], '{p} בסוף', 'שותקת כמעט תמיד. {coup} נשמעת בדיוק כמו {cou}, צוואר.', ['qu', 'gn', 'c'], [
    role('שותקת', 'בסוף מילה.', 'הרבה', ['beaucou[p]', 'tro[p]', 'siro[p]'], SILENT),
  ]),
  symbol('x', ['x'], '{x} בסוף', 'סימן רבים של מילים ב-{eau} ו-{eu}. לא קוראים אותה ״קס״.', ['c', 'ch', 'g'], [
    role('שותקת', 'בסוף מילה.', 'קול', ['voi[x]', 'pri[x]', 'chevau[x]'], SILENT),
    role('חוזרת כמו ז׳', 'כשהמילה הבאה פותחת בתנועה.', 'שני אירו', ['deu[x] euros', 'di[x] heures'], ['s']),
  ]),
  symbol('ent', ['ent'], '{-ent} של פועל', '{ils parlent} נשמע בדיוק כמו {il parle}. אותן אותיות בשם עצם הן דווקא תנועת אף: {moment}.', ['e-acute', 'an', 'aient'], [
    role('שותקת כולה', 'בסיומת של ״הם״ ו״הן״.', 'הם מדברים', ['ils parl[ent]', 'ils jou[ent]', 'ils mang[ent]'], SILENT),
    role('אָ~', 'בכל מילה שאינה פועל.', 'רגע', ['mom[ent]', 'v[ent]', 'arg[ent]'], ['an']),
  ]),
  symbol('aient', ['aient', 'ait', 'ais'], '{-ais}, {-ait}, {-aient}', 'שלוש סיומות של עבר נמשך, צליל אחד. חמש אותיות הן ״אֶ״.', ['ent', 'oi', 'an'], [
    role('כמו אֶ פתוחה', 'בסוף פועל בעבר נמשך.', 'הם דיברו', ['ils parl[aient]', 'il ét[ait]', "j'av[ais]"], ['ai', 'e-grave', 'e-acute']),
  ]),
  symbol('anchor-d', ['de', 'd'], '{grand} ← {grande}', 'האות השותקת היא עוגן: בנקבה היא חוזרת. לכן שומרים אותה בכתיב.', ['anchor-t', 'cvn-in', 'gn'], [
    role('ד׳ נשמעת', 'כשבאה אחריה {e}.', 'גדולה', ['gran[de]', 'chau[de]', 'froi[de]']),
    role('שותקת', 'בלי {e} אחריה.', 'חם', ['chau[d]', 'gran[d]', 'lour[d]'], SILENT),
  ]),
  symbol('anchor-t', ['te', 't'], '{petit} ← {petite}', 'בעברית הנקבה מוסיפה צליל בסוף. כאן היא מעירה עיצור שכבר היה כתוב.', ['anchor-d', 'cvn-in', 'gn'], [
    role('ט׳ נשמעת', 'כשבאה אחריה {e}.', 'קטנה', ['peti[te]', 'ver[te]', 'tou[te]']),
    role('שותקת', 'בלי {e} אחריה.', 'קטן', ['peti[t]', 'ver[t]', 'cour[t]'], SILENT),
  ]),
  symbol('inner', ['g', 'p'], 'שותקות באמצע', 'במילים אחדות נשארה אות מהלטינית. את אלה פשוט מכירים.', ['c', 'j', 'gn'], [
    role('שותקת', 'במילים בודדות, לפני אות שותקת נוספת.', 'אצבע', ['doi[g]t', 'vin[g]t', 'tem[p]s', 'com[p]te'], SILENT),
  ]),
  symbol('e', ['e'], '{e} נופלת', 'כלל שלושת העיצורים: ה-{e} נופלת, אלא אם בלעדיה ייווצרו שלושה עיצורים ברצף.', ['e-acute', 'eu', 'ai'], [
    role('נופלת', 'כשיש לפניה רק עיצור אחד.', 'שבת', ['sam[e]di', 'maint[e]nant', 'boulang[e]rie'], SILENT),
    role('נשמעת, קצרה', 'אחרי שני עיצורים.', 'יום שישי', ['vendr[e]di', 'appart[e]ment', 'mercr[e]di'], ['eu']),
  ]),
]

const groups = [
  {
    id: 'english-traps',
    titleL1: 'מלכודות אנגלית והיתרון העברי',
    descriptionL1: 'אותיות שהאנגלית לימדה אתכם לקרוא אחרת, ו-{r} אחת שאתם כבר אומרים נכון.',
    symbols: englishTraps,
  },
  {
    id: 'nasals',
    titleL1: 'שלוש תנועות אף, ומתי האף נסגר',
    descriptionL1: '{an}, {on} ו-{in}: עוצרים לפני ה-{n}. תנועה אחרי ה-{n} מחזירה את הנ׳.',
    symbols: nasals,
  },
  {
    id: 'vowel-teams',
    titleL1: 'צירופי תנועות',
    descriptionL1: 'שתיים או שלוש אותיות שהן צליל אחד: {ou}, {eau}, {ai}, {oi}, {eu} ו-{ui}.',
    symbols: vowelTeams,
  },
  {
    id: 'silent-letters',
    titleL1: 'אותיות שותקות ו-{e} נופלת',
    descriptionL1: 'מה כותבים ולא אומרים, למה זה עדיין כתוב, ומתי זה חוזר להישמע.',
    symbols: silentLetters,
  },
]

export const seedScriptSystem: ScriptSystem = {
  groups: groups.map(({ id, titleL1, descriptionL1 }, i) => ({
    id,
    titleL1,
    descriptionL1,
    order: i + 1,
    // The alphabet itself is known. What a speller has to know is which letters make a sound.
    ...(i >= 2 && { isBasic: true }),
  })),
  symbols: groups
    .flatMap(({ id: groupId, symbols }) => symbols.map((source) => ({ ...source, groupId })))
    .map((source, index) => ({ ...source, order: index + 1 })),
  basicCardIds: ['silent-letters'],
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

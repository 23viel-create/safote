import type { ScriptSymbol, ScriptSystem, SymbolRole } from '../../../engine/types'
import { audioUrl, textSlug } from './audioPaths'

const plain = (word: string) => word.replace(/[[\]]/g, '')
export const letterAudioPath = (word: string) => `letters/${textSlug(plain(word))}`

/**
 * `alsoFitIds` are spellings that would sound the same in the words, as `ng` for `nang`, so they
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

const rhythm = [
  symbol('malumay', ['a'], '{malumay}: בלי סימן', 'המצב הרגיל: ההטעמה לפני האחרונה, והתנועה בסוף קצרה ופתוחה. הפה העברי רוצה להטעים את הסוף.', ['mabilis', 'malumi', 'maragsa', 'o', 'e'], [
    role('הסוף קצר, וההטעמה לפניו', 'ברוב המילים.', 'שולחן', ['mes[a]', 'kutsar[a]', 'sily[a]']),
  ]),
  symbol('mabilis', ['á'], '{mabilis}: הסימן {á}', 'ההטעמה בסוף, בלי עצירה. {bukas} כזאת היא ״פתוח״, ולא ״מחר״.', ['malumay', 'malumi', 'maragsa'], [
    role('הטעמה בסוף', 'במילון מסומן. בדפוס רגיל אין סימן.', 'מנגו', ['mangg[á]', 'magand[á]', 'is[á]']),
  ]),
  symbol('malumi', ['à'], '{malumi}: הסימן {à}', 'הסימן מטעה: הוא לא אומר איפה ההטעמה, אלא שבסוף עוצרים בגרון. ההטעמה נשארת לפניו.', ['malumay', 'mabilis', 'maragsa'], [
    role('הטעמה לפני הסוף, ועצירה', 'כמו א׳ שנשמעת באמת.', 'ילד', ['bat[à]', 'pus[à]', 'bintan[à]']),
  ]),
  symbol('maragsa', ['â'], '{maragsa}: הסימן {â}', 'גם וגם: הטעמה בסוף ועצירה בגרון, כמו ״די!״ נחרץ.', ['malumay', 'mabilis', 'malumi'], [
    role('הטעמה בסוף, ועצירה', 'הסימן נראה כמו כובע.', 'אין', ['wal[â]', 'isd[â]', 'bas[â]']),
  ]),
  symbol('e', ['e'], 'אֶ', 'כמו סגול בעברית. במילים מהירות {e} ו-{i} מתקרבות, ואין מילים רבות שנבדלות בהן.', ['i', 'o', 'u'], [
    role('אֶ קצרה', 'בעיקר במילים מספרדית ומאנגלית.', 'כסף', ['p[e]ra', 'm[e]sa', 'kap[e]']),
  ]),
  symbol('i', ['i'], 'אִי', 'חיוך קצר. לא ״אַיי״ כמו באנגלית.', ['e', 'o', 'u'], [
    role('אִי קצרה', 'תמיד אותו צליל.', 'זה', ['[i]to', 'l[i]bro', 'kan[i]n']),
  ]),
  symbol('o', ['o'], 'אוֹ', 'כמו חולם, בלי ו׳ בסוף. כשנוסף משהו אחריה היא הופכת ל-{u}: {luto}, {lutuin}.', ['u', 'e', 'i'], [
    role('אוֹ קצרה', 'לרוב בהברה האחרונה.', 'אדם', ['ta[o]', 'as[o]', 'ul[o]']),
  ]),
  symbol('u', ['u'], 'אוּ', 'כמו שורוק. {tubig} ו-{umaga}, אף פעם לא ״יוּ״.', ['o', 'i', 'e'], [
    role('אוּ קצרה', 'לרוב לא בהברה האחרונה.', 'מים', ['t[u]big', '[u]maga', 'g[u]lay']),
  ]),
]

const soundTraps = [
  symbol('ng', ['ng'], '{ng}, אות אחת', 'שרים ״סינג־אלונג״, נשארים על הסוף של ״סינג״ וזורקים את ההתחלה. בעברית הצליל קיים רק לפני ג׳ וק׳.', ['k', 'r', 'h', 't'], [
    role('בתחילת מילה', 'גב הלשון מאחור, הקצה למטה.', 'עכשיו', ['[ng]ayon', '[ng]ipin', '[ng]iti']),
    role('בסוף או באמצע', 'צליל אחד, בלי ג׳ אחריו.', 'כמה', ['ila[ng]', 'pale[ng]ke', 'sa[ng]a']),
  ]),
  symbol('p', ['p'], '{p}', 'בלי נשיפה של אוויר, וגם בסוף מילה פשוט סוגרים שפתיים. אין פ׳ רפה: {f} מוחלפת לרוב ב-{p}.', ['k', 't', 'h'], [
    role('פּ בלי נשיפה', 'גם במקום {f} במילים זרות.', 'שוק', ['[p]alengke', '[p]era', 'masara[p]']),
  ]),
  symbol('t', ['t'], '{t}', 'קצה הלשון על השיניים, בלי נשיפה. בסוף מילה הלשון נוגעת ולא משתחררת.', ['p', 'k', 'd-r'], [
    role('ט׳ בלי נשיפה', 'גם בסוף מילה.', 'מים', ['[t]ubig', 'baki[t]', 'apa[t]']),
  ]),
  symbol('k', ['k'], '{k}', 'ק׳ רגילה. לא הופכת לכ׳ רפה אחרי תנועה, כפי שקורה בעברית.', ['ng', 'p', 't'], [
    role('ק׳ בלי נשיפה', 'גם בין תנועות.', 'קפה', ['[k]ape', 'ba[k]it', 'mano[k]']),
  ]),
  symbol('r', ['r'], '{r}', 'הקשה אחת קצרה של קצה הלשון, כמו ד׳ מהירה. לא הר׳ הגרונית של עברית.', ['d-r', 'h', 'w', 'ng'], [
    role('הקשה אחת', 'תמיד.', 'שעה', ['o[r]as', 'a[r]aw', 'pe[r]a'], ['d-r']),
  ]),
  symbol('d-r', ['d', 'r'], '{d} שהופכת ל-{r}', 'בין שתי תנועות {d} מתרככת להקשה: {bayad}, ואז {bayaran}. לכן גם {din} ו-{rin}, {dito} ו-{rito}.', ['r', 't', 'p', 'k'], [
    role('ד׳', 'בתחילת מילה ובסופה.', 'תשלום', ['baya[d]', '[d]agat', 'kapati[d]']),
    role('ר׳ של הקשה', 'כשנוספה תנועה אחריה, או אחרי מילה שנגמרת בתנועה.', 'לשלם ל', ['baya[r]an', 'kabaya[r]an'], ['r']),
  ]),
  symbol('h', ['h'], '{h}', 'ה׳ נשמעת תמיד, גם באמצע. מי שבולע אותה אומר מילה אחרת.', ['ng', 'r', 'w', 'k'], [
    role('ה׳', 'תמיד.', 'בית', ['ba[h]ay', '[h]indi', 'la[h]at']),
  ]),
  symbol('w', ['w'], '{w}', 'ו׳ של שפתיים עגולות, כמו {w} באנגלית. לא ב׳.', ['h', 'r', 'd-r', 'p'], [
    role('ו׳ עגולה', 'לפני תנועה, ובסוף אחרי {a} או {i}.', 'יום', ['ara[w]', '[w]ala', '[w]alo']),
  ]),
]

const morphology = [
  symbol('mag', ['mag'], '{mag-}', 'תבנית של מי שעושה, כמו בניין פיעל: {magluto}. לפעמים היא היחידה, ולפעמים היא מחליפה משמעות: {bumili} קנה, {magbili} מכר.', ['nag', 'ma', 'na', 'um'], [
    role('עוד לא קרה', 'שם פועל, בקשה או עתיד.', 'לבשל', ['[mag]luto', '[mag]linis', '[mag]laba']),
  ]),
  symbol('nag', ['nag'], '{nag-}', 'אותה תבנית אחרי שהתחילה: {m} הופכת ל-{n}. זה כל ההבדל בין ״לבשל״ ל״בישל״.', ['mag', 'na', 'ma', 'ni'], [
    role('כבר התחיל', 'קרה, או קורה עם הברה כפולה.', 'בישל', ['[nag]luto', '[nag]linis', '[nag]laba']),
  ]),
  symbol('ma', ['ma'], '{ma-}', 'הופך שם לתואר: {sarap} טעם, {masarap} טעים. וגם תבנית של מצבים: {matulog} לישון.', ['na', 'mag', 'ka', 'nag'], [
    role('תואר: יש בו מזה', 'לפני שורש של תכונה.', 'טעים', ['[ma]sarap', '[ma]lamig', '[ma]bait']),
    role('מצב שנכנסים אליו', 'לישון, לשמוע, לפחד.', 'לישון', ['[ma]tulog', '[ma]kita']),
  ]),
  symbol('na', ['na'], '{na-}', 'קרה לי, בלי שהתכוונתי: {nakita} ראיתי, {na-late} איחרתי. כמו בניין נפעל.', ['ma', 'nag', 'ni', 'ka'], [
    role('קרה מעצמו, או הצליח', 'הצורה של {ma-} אחרי שהתחיל.', 'ישן', ['[na]tulog', '[na]kita', '[na]wala']),
  ]),
  symbol('um', ['um'], '{-um-}', 'נכנס אחרי העיצור הראשון, ולפני תנועה הוא בהתחלה. מי שעושה הוא במרכז.', ['in', 'mag', 'ni', 'an'], [
    role('אמצע המילה', 'שורש שמתחיל בעיצור.', 'אכל', ['k[um]ain', 'b[um]ili', 't[um]akbo']),
    role('תחילת המילה', 'שורש שמתחיל בתנועה.', 'שתה', ['[um]inom', '[um]alis', '[um]upo']),
  ]),
  symbol('in', ['in'], '{-in-}', 'הדבר במרכז, כמו ״את״ בעברית: {kinain ko ang tinapay}, אכלתי את הלחם.', ['um', 'ni', 'an', 'i-focus'], [
    role('באמצע: כבר נעשה', 'אחרי העיצור הראשון.', 'אכל את', ['k[in]ain', 'b[in]ili', 'b[in]asa']),
    role('בסוף: ייעשה', 'שם פועל ועתיד.', 'לאכול את', ['kain[in]', 'gamit[in]', 'sabih[in]']),
  ]),
  symbol('ni', ['ni'], '{ni-}', 'אותו {-in-}, הפוך, כדי שיהיה קל לומר: לפני {l}, {w}, {y} ולפעמים {n} ו-{h}.', ['in', 'na', 'mag', 'um'], [
    role('במקום {-in-}', 'השורש מתחיל ב-{l}, {w} או {y}.', 'בישל את', ['[ni]luto', '[ni]linis', '[ni]laba']),
  ]),
  symbol('redup', ['ka', 'lu', 'tu'], 'הברה כפולה', 'ההברה הראשונה של השורש פעמיים: זה לא נגמר. כמו ״הולך והולך״.', ['ma', 'na', 'ni', 'nag'], [
    role('עוד לא נגמר', 'עכשיו או בעתיד.', 'יאכל', ['[ka]kain', 'nag[lu]luto', 'na[tu]tulog']),
  ]),
  symbol('i-focus', ['i'], '{i-}', 'מה שעובר מיד ליד במרכז: נותנים, שמים, שולחים. גם באנגלית: {i-send}.', ['in', 'an', 'um', 'ni'], [
    role('הדבר שעובר', 'לפני השורש.', 'לתת את', ['[i]bigay', '[i]lagay', '[i]tapon']),
  ]),
  symbol('an', ['an'], '{-an}', 'מקום או מי שמקבל במרכז: {punasan} את השולחן, {tulungan} את סבתא. וגם שם של מקום: {tindahan}.', ['in', 'um', 'ang-linker', 'i-focus'], [
    role('על המקום או אל האדם', 'בסוף הפועל.', 'לנגב את', ['punas[an]', 'tulung[an]', 'tingn[an]']),
    role('המקום שבו', 'בסוף שם עצם.', 'חנות', ['tindah[an]', 'upu[an]', 'kain[an]']),
  ]),
]

const spelling = [
  symbol('ang-linker', ['ng', 'g', 'na'], 'הדבק: {-ng}, {-g}, {na}', 'בעברית התואר עומד ליד השם ודי. כאן חייב להיות ביניהם דבק, לשני הכיוונים.', ['nang', 'an', 'ma'], [
    role('{-ng}', 'אחרי תנועה.', 'בוקר טוב', ['maganda[ng] umaga', 'malaki[ng] bahay'], ['ng']),
    role('{-g}', 'אחרי {n}.', 'אוכל טעים', ['pagkain[g] masarap', 'kaibigan[g] mabait']),
    role('{na}', 'אחרי כל עיצור אחר, כמילה נפרדת.', 'אוכל טעים', ['masarap [na] pagkain', 'mainit [na] kape'], ['na']),
  ]),
  symbol('nang', ['nang', 'ng'], '{nang} ו-{ng}', 'אותו צליל בדיוק: נַנגֿ. כמו ״אם״ ו״עם״, רק המשמעות קובעת.', ['ang-linker', 'nag', 'na'], [
    role('איך או מתי', '{nang} לפני תיאור של הפעולה או של הזמן.', 'דיברה ברור', ['nagsalita [nang] malinaw', 'gumising [nang] maaga'], ['ng', 'ang-linker']),
    role('של, על ידי, או דבר לא מסוים', '{ng} לפני שם עצם.', 'הבית של המורה', ['bahay [ng] guro', 'uminom [ng] tubig'], ['ng', 'ang-linker']),
  ]),
  symbol('hyphen', ['-'], 'המקף', 'המקף נשמע: עוצרים לרגע בגרון ומתחילים מחדש, {nag-aral}. וגם לפני מילה זרה: {nag-order}.', ['ts', 'sy', 'dy'], [
    role('עצירה לפני תנועה', 'התוספת נגמרת בעיצור, והשורש מתחיל בתנועה.', 'אהבה', ['pag[-]ibig', 'mag[-]aral', 'nag[-]usap']),
    role('לפני שורש זר', 'כדי שיראו איפה המילה הזרה.', 'איחר', ['na[-]late', 'i[-]send', 'mag[-]chat']),
  ]),
  symbol('ts', ['ts'], '{ts}', 'צ׳, גם במילים שבספרדית כתובות {ch}. לא צ׳ של ״צבע״.', ['sy', 'dy', 'hyphen', 'k'], [
    role('צ׳', 'בעיקר במילים שבאו מבחוץ.', 'תה', ['[ts]aa', '[ts]inelas', 'ko[ts]e']),
  ]),
  symbol('sy', ['sy'], '{sy}', 'שׁ׳. {siya} המלאה היא שתי הברות, ובדיבור מהיר גם היא ״שָׁה״.', ['ts', 'dy', 'hyphen', 'h'], [
    role('שׁ׳', 'לפני תנועה.', 'סליחה', ['pasen[sy]a', 'probin[sy]a', 'esta[sy]on']),
  ]),
  symbol('dy', ['dy'], '{dy}', 'ג׳. במילים מאנגלית נשארת לעיתים {j}: {jeep}, ובכתיב מקומי {dyip}. האלפבית המודרני: 28 אותיות, עם {ng} ו-{ñ}.', ['ts', 'sy', 'hyphen', 't'], [
    role('ג׳', 'לפני תנועה.', 'עיתון', ['[dy]aryo', 'ra[dy]o', 'bi[dy]o']),
  ]),
]

const groups = [
  {
    id: 'rhythm-and-stop',
    titleL1: 'הטעמה, עצירה וחמש תנועות',
    descriptionL1: 'ארבע תבניות שמשנות מילה, וחמש תנועות קצרות בקצב אחיד. במילון יש סימנים, ובדפוס רגיל אין.',
    symbols: rhythm,
  },
  {
    id: 'sound-traps',
    titleL1: 'צלילים שהעברית מושכת הצידה',
    descriptionL1: '{ng} בתחילת מילה, {r} של הקשה, ועיצורים בלי נשיפה.',
    symbols: soundTraps,
  },
  {
    id: 'word-building',
    titleL1: 'שורש ותבנית',
    descriptionL1: 'כוח העל העברי: עשר תוספות שמסבירות אלפי מילים.',
    symbols: morphology,
  },
  {
    id: 'joining-and-spelling',
    titleL1: 'חיבורים וכתיב',
    descriptionL1: 'הדבק בין מילים, {ng} מול {nang}, והאלפבית המודרני של 28 אותיות, שקלט מילים מספרדית ומאנגלית.',
    symbols: spelling,
  },
]

export const seedScriptSystem: ScriptSystem = {
  groups: groups.map(({ id, titleL1, descriptionL1 }, i) => ({
    id,
    titleL1,
    descriptionL1,
    order: i + 1,
    // The alphabet itself is known. What has to be learnt is how it sounds here.
    ...(id === 'sound-traps' && { isBasic: true }),
  })),
  symbols: groups
    .flatMap(({ id: groupId, symbols }) => symbols.map((source) => ({ ...source, groupId })))
    .map((source, index) => ({ ...source, order: index + 1 })),
  basicCardIds: ['ng-sound'],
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

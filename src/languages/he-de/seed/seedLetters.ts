import type { ScriptSymbol, ScriptSystem, SymbolRole } from '../../../engine/types'
import { type Dialect, soundOf } from '../sounds'
import { audioUrl, textSlug } from './audioPaths'

const plain = (word: string) => word.replace(/[[\]·]/g, '')
export const letterAudioPath = (word: string, dialect: Dialect = 'de_de') =>
  `letters/${textSlug(plain(word))}${dialect === 'de_de' ? '' : `_${dialect}`}`

/** `[ch]`: the part that the word is about. Rivals would make another sound there. */
interface RoleSource {
  soundLabelL1: string
  whenL1: string
  exampleGlossL1: string
  words: readonly [string, ...string[]]
  rivals: readonly [string, string, string]
  dialect?: Dialect
}

const role = (
  soundLabelL1: string,
  whenL1: string,
  exampleGlossL1: string,
  words: RoleSource['words'],
  rivals: RoleSource['rivals'],
  dialect?: Dialect,
): RoleSource => ({ soundLabelL1, whenL1, exampleGlossL1, words, rivals, ...(dialect && { dialect }) })

const readRole = ({ words, dialect, rivals, ...labels }: RoleSource): SymbolRole => {
  const [example, ...moreWords] = words.map((word) => ({
    word,
    audioUrl: audioUrl(letterAudioPath(word, dialect)),
    rivals,
  }))
  return {
    ...labels,
    exampleWord: example!.word,
    ...(dialect && { exampleSoundL1: soundOf(plain(example!.word), dialect) }),
    audioUrl: example!.audioUrl,
    rivals,
    moreWords,
  }
}

type SymbolSource = Omit<ScriptSymbol, 'groupId' | 'order' | 'roles'> & { roles: RoleSource[] }

/** @param spellings The main one first, and then others that belong to it. */
const symbol = (
  id: string,
  spellings: readonly [string, ...string[]],
  nameL1: string,
  hebrewContrastL1: string,
  confusableWith: string[],
  roles: RoleSource[],
): SymbolSource => ({
  id,
  glyph: spellings[0],
  ...(spellings.length > 1 && {
    forms: spellings.slice(1).map((glyph) => ({ labelL1: 'עוד צורה', glyph })),
  }),
  nameL1,
  hebrewContrastL1,
  confusableWith,
  roles,
})

const roundedAndCh = [
  symbol('a-umlaut', ['ä'], 'אֶ עם נקודות', 'אֶ פתוחה, כמו ב״אֶמֶת״. שתי הנקודות הן {e} קטנה שטיפסה למעלה.', ['o-umlaut', 'u-umlaut', 'eu'], [
    role('אֶ', 'תמיד. לרוב ברבים של {a}.', 'תפוחים', ['[Ä]pfel', 'M[ä]nner', 'sp[ä]t'], ['a', 'ö', 'i']),
  ]),
  symbol('o-umlaut', ['ö'], 'אֶ בשפתיים עגולות', 'אמרו אֶ, והקפיאו את הלשון. עכשיו רק עגלו שפתיים, כמו לשרוק. אם הלשון זזה, יצא {o}.', ['u-umlaut', 'a-umlaut', 'double-vowel'], [
    role('אֶ עגולה', 'תמיד.', 'יפה', ['sch[ö]n', 'm[ö]chte', 'h[ö]ren', 'zw[ö]lf'], ['o', 'e', 'ü']),
  ]),
  symbol('u-umlaut', ['ü'], 'אִי בשפתיים עגולות', 'אמרו ״אִי״ ארוך, ובלי להפסיק עגלו שפתיים כמו לנשיקה. זה הכול. ״אוּ״ הופכת את {schwül}, לח, למילה אחרת.', ['o-umlaut', 'a-umlaut', 'ie'], [
    role('אִי עגולה', 'תמיד.', 'אמהות', ['M[ü]tter', 'T[ü]r', 'f[ü]nf', 'm[ü]de'], ['u', 'i', 'ö']),
  ]),
  symbol('ich-sound', ['ch'], 'הח׳ של {ich}', 'לחשו ״יְהִי״ בלי קול: האוויר משתפשף מקדימה, בחיוך. לא שׁ׳ ולא ח׳ מהגרון.', ['ach-sound', 'ending-ig', 'sch'], [
    role('ח׳ רכה', 'אחרי {i, e, ä, ö, ü}, ואחרי עיצור.', 'אני', ['i[ch]', 'mö[ch]te', 'Kü[ch]en', 'Mäd[ch]en'], ['sch', 'ck', 'g']),
  ]),
  symbol('ach-sound', ['ch'], 'הח׳ של {Bach}', 'הח׳ הישראלית, בדיוק. קיבלתם אותה במתנה. רק אחרי {a, o, u, au}.', ['ich-sound', 'ending-ig', 'sch'], [
    role('ח׳ מהגרון', 'אחרי {a, o, u, au}.', 'ספר', ['Bu[ch]', 'Ba[ch]', 'Ku[ch]en', 'au[ch]'], ['ck', 'sch', 'h']),
  ]),
  symbol('ending-ig', ['ig'], '{-ig} בסוף', 'כתוב {g}, ושומעים את הח׳ של {ich}. באוסטריה באמת ק׳. כשיש סיומת, ה-{g} חוזרת: {billige}.', ['ich-sound', 'ach-sound', 'final-g'], [
    role('אִיח׳', 'בסוף מילה.', '20', ['zwanz[ig]', 'bill[ig]', 'fert[ig]'], ['isch', 'ick', 'ieg']),
  ]),
]

const lengthAndEndings = [
  symbol('double-vowel', ['aa', 'ee', 'oo'], 'תנועה כפולה', 'החזיקו אותה פי שניים. בעברית אורך לא משנה דבר, וכאן {Staat} היא מדינה ו-{Stadt} היא עיר.', ['vowel-h', 'double-consonant', 'ie'], [
    role('אַ ארוכה', 'תמיד.', 'מדינה', ['St[aa]t', 'H[aa]r', 'ein p[aa]r'], ['a', 'ä', 'o']),
    role('אֶ או אוֹ ארוכה', 'תמיד.', 'תה', ['T[ee]', 'S[ee]', 'Kaff[ee]'], ['i', 'a', 'ü']),
  ]),
  symbol('vowel-h', ['h'], '{h} אחרי תנועה', 'שותקת לגמרי. היא שלט דרך: ״כאן ארוך״. {sehen} הוא ״זֶה-אֶן״, בלי ה׳ באמצע.', ['double-vowel', 'double-consonant', 'ie'], [
    role('רק מאריכה', 'אחרי תנועה.', 'לנסוע', ['fa[h]ren', 'se[h]en', 'wo[h]nen', 'U[h]r'], ['r', 'ch', 'n']),
  ]),
  symbol('double-consonant', ['tt', 'mm', 'll', 'nn'], 'עיצור כפול', 'לא נשמע כפול. הוא מקצר את התנועה שלפניו: {Mitte} חדה וקצרה, {Miete} נמשכת.', ['double-vowel', 'vowel-h', 'ss'], [
    role('התנועה לפניו קצרה', 'באמצע או בסוף מילה.', 'אמצע', ['Mi[tt]e', 'Hü[tt]e', 'bi[tt]e'], ['ß', 'ch', 'll']),
    role('גם כאן', 'עם כל עיצור.', 'לבוא', ['ko[mm]en', 'Zi[mm]er', 'i[mm]er'], ['h', 'll', 'nn']),
  ]),
  symbol('r-start', ['r'], '{r} לפני תנועה', 'ר׳ ישראלית, מהגרון. אל תתאמצו לגלגל ואל תעשו {r} אמריקאית.', ['r-end', 'r-melted', 'ach-sound'], [
    role('ר׳ מהגרון', 'לפני תנועה.', 'אדום', ['[r]ot', 'B[r]ot', 'F[r]au', 'hö[r]en'], ['l', 'w', 'h']),
  ]),
  symbol('r-end', ['er'], '{-er} בסוף', 'שתי אותיות שהן אַ קצרה ורפה. {Wasser} לא נגמר ב-ר׳: ״וָסַא״.', ['r-melted', 'r-start', 'ach-sound'], [
    role('אַ חלשה', 'בסוף מילה, בלי הטעמה.', 'אבא', ['Vat[er]', 'Wass[er]', 'bess[er]', 'Zimm[er]'], ['e', 'en', 'el']),
  ]),
  symbol('r-melted', ['r'], '{r} אחרי תנועה ארוכה', 'נמסה לאַ קטנה: {wir} הוא ״וִיאַ״, {hier} הוא ״הִיאַ״, {Uhr} הוא ״אוּאַ״.', ['r-end', 'r-start', 'vowel-h'], [
    role('אַ קטנה', 'בסוף הברה.', 'אנחנו', ['wi[r]', 'hie[r]', 'Tü[r]', 'me[hr]'], ['l', 'n', 't']),
  ]),
  symbol('sp', ['sp'], '{sp-} בהתחלה', 'שְׁפּ, כמו ב״שפכטל״. רק בתחילת מילה, או בתחילת חלק של מילה.', ['st', 'sch', 's-voiced'], [
    role('שְׁפּ', 'בתחילת מילה.', 'לדבר', ['[sp]rechen', '[sp]ät', '[Sp]iel'], ['st', 'schw', 'zw']),
  ]),
  symbol('st', ['st'], '{st-} בהתחלה', 'שְׁט, כמו ב״שטיח״. באמצע ובסוף היא סְט רגילה: {Fenster}.', ['sp', 'sch', 's-voiced'], [
    role('שְׁט', 'בתחילת מילה, או אחרי תחילית.', 'עיר', ['[St]adt', '[St]uhl', 'ver[st]ehen'], ['sp', 'z', 'sch']),
    role('סְט', 'באמצע ובסוף.', 'חלון', ['Fen[st]er', 'ge[st]ern', 'er[st]'], ['sch', 'z', 'ss']),
  ]),
  symbol('final-b', ['b'], '{b} בסוף', 'מתקשה ל-פּ׳: {ab} הוא ״אַפּ״. עם תנועה אחריה היא חוזרת להיות ב׳.', ['final-d', 'final-g', 'final-v'], [
    role('פּ׳', 'בסוף מילה או לפני עיצור.', 'חצי', ['hal[b]', 'a[b]', 'gel[b]'], ['d', 'g', 'm']),
  ]),
  symbol('final-d', ['d'], '{d} בסוף', 'נשמעת ט׳: {Hund} הוא ״הוּנְט״. איך יודעים לכתוב {d}? אומרים רבים: {Hunde}.', ['final-b', 'final-g', 'final-v'], [
    role('ט׳', 'בסוף מילה.', 'כלב', ['Hun[d]', 'Kin[d]', 'Gel[d]'], ['b', 'g', 'n']),
    role('ד׳ רגילה', 'לפני תנועה.', 'כלבים', ['Hun[d]e', 'Kin[d]er', '[d]anke'], ['b', 'g', 'n']),
  ]),
  symbol('final-g', ['g'], '{g} בסוף', 'נשמעת ק׳: {Tag} הוא ״טָאק״, {Zug} הוא ״צוּק״. ברבים {Tage}, עם ג׳.', ['final-b', 'final-d', 'ending-ig'], [
    role('ק׳', 'בסוף מילה.', 'יום', ['Ta[g]', 'Zu[g]', 'We[g]'], ['b', 'd', 'ch']),
    role('ג׳ רגילה', 'לפני תנועה. אף פעם לא ג׳ של ג׳ירפה.', 'ימים', ['Ta[g]e', '[g]ut', 'sa[g]en'], ['b', 'd', 'ch']),
  ]),
  symbol('final-v', ['v'], '{v} בסוף', 'פ׳ רפה, כמו בהתחלה: {brav} הוא ״בְּרָאף״. רק כשנוספת תנועה היא ב׳ רפה: {brave}.', ['final-b', 'final-d', 'v'], [
    role('פ׳ רפה', 'בסוף מילה.', 'ממושמע', ['bra[v]', 'akti[v]'], ['b', 'w', 'g']),
  ]),
]

const notEnglish = [
  symbol('z', ['z', 'tz'], '{z}', 'צ׳ של ״צבע״, תמיד. מי שאומר {Zimmer} עם ז׳ נשמע כמו תייר מלונדון.', ['s-voiced', 'ss', 'sch'], [
    role('צ׳', 'תמיד.', 'זמן', ['[Z]eit', '[z]wei', '[Z]immer', 'Kat[z]e'], ['s', 'sch', 't']),
  ]),
  symbol('v', ['v'], '{v}', 'פ׳ רפה, כמו {f}. רק במילים זרות היא ב׳ רפה: {Video}.', ['w', 'final-b', 'z'], [
    role('פ׳ רפה', 'במילים גרמניות.', 'אבא', ['[V]ater', '[v]ier', '[v]iel', '[v]on'], ['w', 'b', 'p']),
  ]),
  symbol('w', ['w'], '{w}', 'ב׳ רפה, עם שיניים על השפה. אף פעם לא {w} של {water}.', ['v', 'final-b', 'z'], [
    role('ב׳ רפה', 'תמיד.', 'מים', ['[W]asser', '[w]ir', '[w]o', 'et[w]as'], ['v', 'b', 'u']),
  ]),
  symbol('ei', ['ei', 'ai'], '{ei}', 'אַי. טריק: קוראים את האות השנייה בשמה באנגלית. {e-i} נגמרת ב-{i}, ולכן אַי.', ['ie', 'eu', 'a-umlaut'], [
    role('אַי', 'תמיד.', 'יין', ['W[ei]n', 'dr[ei]', 'kl[ei]n', '[Ei]'], ['ie', 'eu', 'e']),
  ]),
  symbol('ie', ['ie'], '{ie}', 'אִי ארוכה. {i-e} נגמרת ב-{e}, ובאנגלית שמה ״אִי״.', ['ei', 'u-umlaut', 'double-vowel'], [
    role('אִי ארוכה', 'תמיד.', 'וינה', ['W[ie]n', 'h[ie]r', 'L[ie]be', 's[ie]ben'], ['ei', 'e', 'ü']),
  ]),
  symbol('eu', ['eu', 'äu'], '{eu}, {äu}', 'אוֹי, כמו ״אוי ואבוי״. שתי הצורות נשמעות אותו דבר.', ['ei', 'ie', 'o-umlaut'], [
    role('אוֹי', 'תמיד.', 'היום', ['h[eu]te', 'n[eu]', 'Fr[eu]nd'], ['ei', 'au', 'ü']),
    role('אוֹי', 'ברבים של {au}.', 'בתים', ['H[äu]ser', 'B[äu]me'], ['ei', 'au', 'ä']),
  ]),
  symbol('s-voiced', ['s'], '{s} לפני תנועה', 'ז׳, כמו ב״זמן״. {Sonne} היא ״זוֹנֶה״, והיא שמש. באוסטריה ובשווייץ היא כמעט ס׳.', ['ss', 'sz', 'z'], [
    role('ז׳', 'לפני תנועה.', 'שמש', ['[S]onne', '[s]ieben', 'le[s]en', '[S]alz'], ['z', 'ß', 'sch']),
    role('ס׳', 'בסוף מילה.', 'בית', ['Hau[s]', 'da[s]', 'alle[s]'], ['z', 'sch', 't']),
  ]),
  symbol('sz', ['ß'], '{ß}', 'לא {B}! זו ס׳, והיא אומרת שהתנועה לפניה ארוכה. שווייץ ויתרה עליה וכותבת {ss}.', ['ss', 's-voiced', 'z'], [
    role('ס׳ אחרי ארוכה', 'אחרי תנועה ארוכה או {ei, au, eu}.', 'רחוב', ['Stra[ß]e', 'wei[ß]', 'gro[ß]', 'Fu[ß]'], ['s', 'ss', 'b']),
  ]),
  symbol('ss', ['ss'], '{ss}', 'ס׳ אחרי תנועה קצרה וחדה. {muss} קצרה, {Fuß} ארוכה.', ['sz', 's-voiced', 'double-consonant'], [
    role('ס׳ אחרי קצרה', 'אחרי תנועה קצרה.', 'מים', ['Wa[ss]er', 'mu[ss]', 'e[ss]en', 'Schlü[ss]el'], ['ß', 's', 'sch']),
  ]),
  symbol('sch', ['sch', 'tsch'], '{sch}', 'שׁ׳. שלוש אותיות, צליל אחד. ועם {t} לפניהן צ׳: {Deutsch}.', ['ich-sound', 'st', 'sp'], [
    role('שׁ׳', 'תמיד.', 'שולחן', ['Ti[sch]', '[Sch]ule', '[sch]on', 'Men[sch]'], ['ch', 'ss', 'z']),
    role('צ׳', 'כשכתוב {tsch}.', 'גרמנית', ['Deu[tsch]', '[tsch]üss'], ['sch', 'ch', 'z']),
  ]),
]

const partsAndStreet = [
  symbol('last-part', ['·'], 'החלק האחרון של מילה ארוכה', 'קוראים מהסוף: {Haupt·bahnhof} הוא סוג של {Bahnhof}. הנקודה היא עזר שלנו, ובדפוס אין אותה.', ['end-die', 'end-das', 'end-der'], [
    role('הדבר עצמו', 'תמיד אחרון, ונותן את המין.', 'חדר עבודה', ['Arbeits·[zimmer]', 'Wohn·[zimmer]'], ['tür', 'karte', 'tag']),
    role('הדבר עצמו', 'גם כאן.', 'התחנה המרכזית', ['Haupt·[bahnhof]', 'Kranken·[haus]', 'Kranken·versicherungs·[karte]'], ['zimmer', 'straße', 'tür']),
  ]),
  symbol('end-die', ['-ung', '-heit', '-keit', '-schaft', '-tät', '-ion'], 'סופים של {die}', 'שש סיומות, ואפס יוצאים מן הכלל ששווה לזכור. ראיתם אחת? {die}.', ['end-das', 'end-der', 'last-part'], [
    role('{die}', 'סוף המילה.', 'דירה', ['die Wohn[ung]', 'die Zeit[ung]', 'die Rechn[ung]'], ['chen', 'er', 'um']),
    role('{die}', 'סוף המילה.', 'חופש', ['die Frei[heit]', 'die Gesund[heit]'], ['chen', 'ling', 'er']),
    role('{die}', 'סוף המילה.', 'אוניברסיטה', ['die Universi[tät]', 'die Quali[tät]'], ['ment', 'um', 'chen']),
  ]),
  symbol('end-das', ['-chen', '-lein', '-um', '-ment'], 'סופים של {das}', '{-chen} מקטינה, וכל מה שקטן הוא {das}: גם ילדה, {das Mädchen}. {-ment} רק לרוב.', ['end-die', 'end-der', 'last-part'], [
    role('{das}', 'סוף המילה.', 'לחמנייה', ['das Bröt[chen]', 'das Mäd[chen]', 'das Häus[chen]'], ['ung', 'er', 'heit']),
    role('{das}', 'סוף המילה.', 'מוזיאון', ['das Muse[um]', 'das Zentr[um]', 'das Gymnasi[um]'], ['ung', 'or', 'ling']),
  ]),
  symbol('end-der', ['-ling', '-ismus', '-or'], 'סופים של {der}', 'נדירות יותר, ובטוחות. {-er} של בעל מקצוע גם היא {der}: {der Lehrer}. אבל {das Zimmer}, אז לא כל {-er}.', ['end-die', 'end-das', 'last-part'], [
    role('{der}', 'סוף המילה.', 'אביב', ['der Früh[ling]', 'der Schmetter[ling]'], ['ung', 'chen', 'um']),
    role('{der}', 'סוף המילה.', 'מנוע', ['der Mot[or]', 'der Dokt[or]'], ['ung', 'um', 'heit']),
  ]),
  symbol('street-hab', ['hab', 'is', 'nich'], 'סופים שנחתכים', 'כמו ״אנ׳לא״ שלנו. ה-{t} וה-{e} נופלות ברחוב, ובהודעות גם כותבים כך.', ['street-ne', 'street-aufm', 'street-haste'], [
    role('יש לי', '{habe}.', 'אין לי מושג', ['Ich [hab] keine Ahnung.', 'Ich [hab] Hunger.'], ['bin', 'is', 'war']),
    role('הוא, זה', '{ist}.', 'זה טוב', ['Das [is] gut.', 'Wo [is] er?'], ['bin', 'hab', 'nich']),
    role('לא', '{nicht}.', 'אני לא יודע', ['Weiß ich [nich].', 'Das geht [nich].'], ['is', 'hab', 'mal']),
  ]),
  symbol('street-ne', ['’ne', '’nen'], '{ein} מתכווצת', '{eine} היא {’ne}, {einen} היא {’nen}. בזכר ובסתמי גם {’n}. קטנות, וקל לפספס.', ['street-hab', 'street-aufm', 'street-haste'], [
    role('אחת', '{eine}.', 'יש לי רעיון', ['Ich hab [’ne] Idee.', 'Ich hab [’ne] Frage.'], ['’nen', 'mal', 'so']),
    role('אחד (את)', '{einen}.', 'רוצה קפה?', ['Willste [’nen] Kaffee?', 'Ich brauch [’nen] Stift.'], ['’ne', 'mal', 'auf’m']),
  ]),
  symbol('street-aufm', ['auf’m', 'mit’m'], 'מילת יחס שבולעת תווית', 'כמו {am} ו-{im}, רק שאת אלה לא כותבים במכתב: {auf dem} היא {auf’m}.', ['street-ne', 'street-hab', 'street-haste'], [
    role('על ה', '{auf dem}.', 'על השולחן', ['Das liegt [auf’m] Tisch.', 'Er sitzt [auf’m] Sofa.'], ['mit’m', 'im', 'zum']),
    role('עם ה, ב', '{mit dem}.', 'באוטובוס', ['Ich fahr [mit’m] Bus.', 'Komm [mit’m] Rad!'], ['auf’m', 'im', 'am']),
  ]),
  symbol('street-haste', ['haste', 'willste', 'kannste', 'biste'], '{du} נדבקת', '{hast du} היא {haste}. ה-{d} נבלעת, ונשאר ״טֶה״ קטן בסוף הפועל.', ['street-hab', 'street-ne', 'street-aufm'], [
    role('יש לך', '{hast du}.', 'יש לך זמן?', ['[Haste] Zeit?', '[Haste] Hunger?'], ['Biste', 'Willste', 'Hab']),
    role('אתה רוצה', '{willst du}.', 'רוצה לבוא?', ['[Willste] mitkommen?', '[Willste] was essen?'], ['Haste', 'Biste', 'Will']),
    role('אתה (הווה)', '{bist du}.', 'אתה מוכן?', ['[Biste] fertig?', '[Biste] müde?'], ['Haste', 'Kannste', 'Is']),
  ]),
]

const groups = [
  {
    id: 'rounded-vowels-and-ch',
    titleL1: 'נקודות למעלה, ושתי הח׳',
    descriptionL1: 'הלשון קפואה והשפתיים עובדות. והח׳ העברית, יחד עם אחות רכה שלה.',
    symbols: roundedAndCh,
    isBasic: true,
  },
  {
    id: 'length-r-and-endings',
    titleL1: 'ארוך, קצר וסוף מילה',
    descriptionL1: 'מה מאריך ומה מקצר, שתי {r}, {sp} ו-{st}, ואותיות שמתקשות בסוף.',
    symbols: lengthAndEndings,
    isBasic: true,
  },
  {
    id: 'not-english',
    titleL1: 'לא כמו באנגלית, ו-{ß}',
    descriptionL1: 'אותיות מוכרות עם צליל אחר. שווה לכוון את האוזן מחדש עכשיו, לפני שההרגל ננעל.',
    symbols: notEnglish,
  },
  {
    id: 'word-parts-and-street',
    titleL1: 'חלקי מילים, ודיבור רחוב',
    descriptionL1: 'מאיפה מתחילים מילה ארוכה, איזה סוף מגלה את המין, ומה הרחוב חותך.',
    symbols: partsAndStreet,
  },
]

const symbolSources = groups.flatMap(({ id: groupId, symbols }) =>
  symbols.map((source) => ({ ...source, groupId })),
)

export const seedScriptSystem: ScriptSystem = {
  groups: groups.map(({ id, titleL1, descriptionL1, isBasic }, i) => ({
    id,
    titleL1,
    descriptionL1,
    order: i + 1,
    ...(isBasic && { isBasic }),
  })),
  symbols: symbolSources.map((source, index) => ({
    ...source,
    roles: source.roles.map(readRole),
    order: index + 1,
  })),
  basicCardIds: ['six-sound-gates', 'english-letters'],
}

/** Every word that needs a clip, once for each country. */
export const letterAudioWords: readonly { word: string; dialect?: Dialect }[] = [
  ...new Map(
    symbolSources
      .flatMap(({ roles }) =>
        roles.flatMap(({ words, dialect }) =>
          words.map((word) => ({ word: plain(word), ...(dialect && { dialect }) })),
        ),
      )
      .map((item) => [letterAudioPath(item.word, 'dialect' in item ? item.dialect : undefined), item]),
  ).values(),
]

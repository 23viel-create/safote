import type { ScriptSymbol, ScriptSystem, SymbolRole } from '../../../engine/types'
import { type Dialect, soundOf } from '../sounds'
import { audioUrl, textSlug } from './audioPaths'

const plain = (word: string) => word.replace(/[[\]]/g, '')
export const letterAudioPath = (word: string, dialect: Dialect = 'pt_br') =>
  `letters/${textSlug(plain(word))}${dialect === 'pt_pt' ? '_pt' : ''}`

/** `[lh]`: the part that the word is about. Rivals would make another sound there. */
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

const nasals = [
  symbol('a-til', ['ã'], 'אַ באף', 'הניחו אצבע על גשר האף: הוא רוטט. שום נ׳ לא נשמעת בסוף.', ['o-til', 'ao', 'an-en'], [
    role('אַ דרך האף', 'בכל מקום שיש גל.', 'תפוח', ['maç[ã]', 'irm[ã]', 'manh[ã]'], ['a', 'á', 'o']),
  ]),
  symbol('o-til', ['õ'], 'אוֹ באף', 'שפתיים של אוֹ, ואוויר דרך האף. באה כמעט תמיד עם {e}.', ['a-til', 'oes', 'o-circ'], [
    role('אוֹ דרך האף', 'לפני {e}.', 'הוא שם', ['p[õ]e', 'liç[õ]es', 'bot[õ]es'], ['o', 'ó', 'ã']),
  ]),
  symbol('ao', ['ão'], '{ão}', 'מתחילים באַ, גולשים לאוּ, והכול דרך האף. הפה נשאר פתוח, ולא נסגר ל״פַּאוֹן״.', ['am', 'a-til', 'oes'], [
    role('אַאוּ דרך האף', 'לרוב בסוף מילה, ושם ההטעמה.', 'לחם', ['p[ão]', 'n[ão]', 'coraç[ão]'], ['au', 'ã', 'ou']),
  ]),
  symbol('ae', ['ãe'], '{ãe}', 'כמו ״אַי״ שלנו, דרך האף. בלי נ׳, ובלי לסגור את הפה.', ['ao', 'em', 'oes'], [
    role('אַי דרך האף', 'במילים מעטות ושכיחות.', 'אמא', ['m[ãe]', 'p[ãe]s', 'alem[ãe]s'], ['ai', 'ão', 'ã']),
  ]),
  symbol('oes', ['ões', 'õe'], '{ões}', 'הרבים של רוב המילים ב-{ão}: {avião}, {aviões}. ״אוֹי״ דרך האף.', ['ao', 'ae', 'o-til'], [
    role('אוֹיְס דרך האף', 'ברבים.', 'מטוסים', ['avi[ões]', 'milh[ões]', 'coraç[ões]'], ['ois', 'ãos', 'ães']),
  ]),
  symbol('am', ['am'], '{-am} בסוף', 'נשמעת בדיוק כמו {ão}, רק בלי הטעמה. זה כל ההבדל בין ״הוא״ ל״הם״.', ['ao', 'em', 'a-til'], [
    role('אַאוּ דרך האף, חלשה', 'בסוף פועל: הם.', 'הם מדברים', ['fal[am]', 'mor[am]', 'compr[am]'], ['a', 'ou', 'em']),
  ]),
  symbol('em', ['em', 'ém'], '{-em} בסוף', '״אֵיי״ דרך האף. השפתיים לא נסגרות ל-מ׳, גם לא ברמז.', ['am', 'im-um', 'ae'], [
    role('אֵי דרך האף', 'בסוף מילה. הסימן הוא רק להטעמה.', 'גם', ['tamb[ém]', 'b[em]', 'hom[em]'], ['ei', 'am', 'im']),
  ]),
  symbol('im-um', ['im', 'um'], '{im}, {um} בסוף', 'בעברית ״אים״ נגמרת בשפתיים סגורות. כאן הן פתוחות, והאוויר יוצא מהאף.', ['em', 'om', 'am'], [
    role('אִי דרך האף', 'בסוף מילה.', 'כן', ['s[im]', 'ass[im]', 'jard[im]'], ['i', 'em', 'um']),
    role('אוּ דרך האף', 'בסוף מילה.', 'אחד', ['[um]', 'alg[um]', 'com[um]'], ['u', 'om', 'im']),
  ]),
  symbol('om', ['om'], '{om} בסוף', '{bom} היא לא ״בּוֹם״. עוצרים באוויר, לפני שהשפתיים נפגשות.', ['im-um', 'o-circ', 'o-til'], [
    role('אוֹ דרך האף', 'בסוף מילה.', 'טוב', ['b[om]', 's[om]', 'c[om]'], ['ó', 'um', 'am']),
  ]),
  symbol('an-en', ['an', 'en'], '{an}, {en} באמצע', 'לפני עיצור, {n} לא נאמרת בקצה הלשון. היא רק מסמנת: עכשיו דרך האף.', ['a-til', 'em', 'om'], [
    role('אַ דרך האף', 'לפני עיצור.', 'אני שר', ['c[an]to', 'b[an]co', 'qu[an]do'], ['a', 'o', 'en']),
    role('אֶ דרך האף', 'לפני עיצור.', 'אנשים', ['g[en]te', 'qu[en]te', 't[em]po'], ['e', 'i', 'an']),
  ]),
]

const vowelsAndConsonants = [
  symbol('e-acute', ['é'], 'אֶ פתוחה', 'הלסת יורדת, כמו ״אֶה?״ מופתע. לעברית יש אֶ אחת, באמצע הדרך.', ['e-circ', 'e-plain', 'o-acute'], [
    role('אֶ פתוחה ומוטעמת', 'תמיד.', 'קפה', ['caf[é]', 'p[é]', 'at[é]'], ['ê', 'i', 'ei']),
  ]),
  symbol('e-circ', ['ê'], 'אֶ סגורה', 'הלסת כמעט סגורה וחיוך קל. קרובה לצירה של ״בֵּית״, בלי ה-י׳.', ['e-acute', 'e-plain', 'o-circ'], [
    role('אֶ סגורה ומוטעמת', 'תמיד.', 'אתה, את', ['voc[ê]', 'm[ê]s', 'beb[ê]'], ['é', 'i', 'a']),
  ]),
  symbol('o-acute', ['ó'], 'אוֹ פתוחה', 'הלסת יורדת, כמו לפני רופא שיניים. {avó}, סבתא, פותחת את הפה.', ['o-circ', 'o-plain', 'e-acute'], [
    role('אוֹ פתוחה ומוטעמת', 'תמיד.', 'סבתא', ['av[ó]', 's[ó]', 'p[ó]'], ['ô', 'u', 'ou']),
  ]),
  symbol('o-circ', ['ô'], 'אוֹ סגורה', 'שפתיים עגולות, כמו לפני נשיקה. {avô}, סבא.', ['o-acute', 'o-plain', 'e-circ'], [
    role('אוֹ סגורה ומוטעמת', 'תמיד.', 'סבא', ['av[ô]', 'al[ô]', 'metr[ô]'], ['ó', 'u', 'a']),
  ]),
  symbol('e-plain', ['e'], '{e} בלי סימן', 'הכתיב לא מגלה: ״הוא״ סגורה, ״היא״ פתוחה. בסוף מילה זו בכלל אִי.', ['e-acute', 'e-circ', 'o-plain'], [
    role('סגורה', 'הרבה פעמים בזכר.', 'הוא', ['[e]le', 'd[e]le', 'm[e]sa'], ['i', 'a', 'o']),
    role('פתוחה', 'הרבה פעמים בנקבה.', 'היא', ['[e]la', 'd[e]la', 'f[e]sta'], ['i', 'a', 'o']),
    role('אִי חלשה', 'בסוף מילה, בלי הטעמה.', 'לילה', ['noit[e]', 'leit[e]', 'nom[e]'], ['a', 'o', 'é']),
  ]),
  symbol('o-plain', ['o'], '{o} בלי סימן', 'זכר יחיד סגורה, וכל השאר פתוחות: {novo}, אבל {nova, novos, novas}. בסוף מילה זו אוּ.', ['o-acute', 'o-circ', 'e-plain'], [
    role('סגורה', 'בזכר יחיד.', 'חדש', ['n[o]vo', 'j[o]go', '[o]vo'], ['u', 'a', 'e']),
    role('פתוחה', 'בנקבה, וגם ברבים.', 'חדשים', ['n[o]vos', 'n[o]va', 'j[o]gos'], ['u', 'a', 'e']),
    role('אוּ חלשה', 'בסוף מילה, בלי הטעמה.', 'חבר', ['amig[o]', 'livr[o]', 'gat[o]'], ['a', 'e', 'ó']),
  ]),
  symbol('rr', ['rr', 'r'], '{rr}, ו-{r} בהתחלה', 'היתרון שלכם: ח׳ עברית, רכה וקצרה. דוברי ספרדית מתגלגלים כאן, ואתם כבר בבית.', ['r-tap', 'lh', 'ch'], [
    role('כמו ח׳', 'כשכתוב {rr}.', 'מכונית', ['ca[rr]o', 'te[rr]a', 'gue[rr]a'], ['r', 'l', 'd']),
    role('כמו ח׳', 'גם {r} אחת, בתחילת מילה.', 'רחוב', ['[r]ua', '[R]io', '[r]eal'], ['l', 'd', 'g']),
  ]),
  symbol('r-tap', ['r'], '{r} בין תנועות', 'הקשה אחת של קצה הלשון, כמו ד׳ מהירה. ר׳ ישראלית כאן נשמעת כמו {rr} ומחליפה מילה.', ['rr', 'l-final', 'd-soft'], [
    role('הקשה אחת', 'בין תנועות, ואחרי עיצור.', 'יקר', ['ca[r]o', 'ago[r]a', 'p[r]aia'], ['rr', 'l', 'd']),
  ]),
  symbol('t-soft', ['t'], '{t} לפני אִי', 'צ׳ של ״צ׳יפס״. גם כשכתוב {e}, כי בסוף מילה {e} היא אִי.', ['d-soft', 'ch', 'c-cedilha'], [
    role('צ׳', 'לפני {i}, ולפני {e} בסוף מילה.', 'אנשים', ['gen[t]e', 'noi[t]e', '[t]io'], ['d', 's', 'ch']),
    role('ט׳ רגילה', 'לפני כל תנועה אחרת.', 'הכול', ['[t]udo', '[t]áxi', 'fes[t]a'], ['d', 'c', 'p']),
  ]),
  symbol('d-soft', ['d'], '{d} לפני אִי', 'דְז׳, כמו ״ג׳ינס״. {dia} היא ״דְזִ׳יאָה״.', ['t-soft', 'r-tap', 'c-cedilha'], [
    role('דְז׳', 'לפני {i}, ולפני {e} בסוף מילה.', 'יום', ['[d]ia', 'on[d]e', 'ci[d]ade'], ['t', 'z', 'ch']),
    role('ד׳ רגילה', 'לפני כל תנועה אחרת.', 'שתיים', ['[d]uas', '[d]ona', 'na[d]a'], ['t', 'g', 'r']),
  ]),
  symbol('l-final', ['l'], '{l} בסוף הברה', 'הלשון לא נוגעת למעלה: {w} של אנגלית. {Brasil} נגמרת כמו ״זִיוּ״.', ['lh', 'r-tap', 'rr'], [
    role('כמו {w}', 'בסוף מילה או לפני עיצור.', 'ברזיל', ['Brasi[l]', 'so[l]', 'a[l]to'], ['r', 's', 'm']),
  ]),
  symbol('lh', ['lh'], '{lh}', 'לְי, כמו ב״מִילְיוֹן״. בספרדית זה {ll}.', ['nh', 'l-final', 'ch'], [
    role('לְי', 'תמיד.', 'בן', ['fi[lh]o', 'mu[lh]er', 'traba[lh]o'], ['nh', 'l', 'ch']),
  ]),
  symbol('nh', ['nh'], '{nh}', 'נְי, כמו ב״קַנְיוֹן״. בברזיל הלשון כמעט לא נוגעת, והכול באף.', ['lh', 'ch', 'an-en'], [
    role('נְי', 'תמיד.', 'מחר', ['ama[nh]ã', 'vi[nh]o', 'di[nh]eiro'], ['lh', 'n', 'ch']),
  ]),
  symbol('c-cedilha', ['ç'], '{ç}', 'ס׳ תמיד. הזנב אומר: לא ק׳, למרות ה-{a} או ה-{o} שאחריה.', ['ch', 't-soft', 'nh'], [
    role('ס׳', 'רק לפני {a}, {o}, {u}.', 'אני עושה', ['fa[ç]o', 'pre[ç]o', 'cabe[ç]a'], ['c', 'ch', 'z']),
  ]),
  symbol('ch', ['ch'], '{ch}', 'שׁ׳, אף פעם לא צ׳. מי שמגיע מספרדית או מאנגלית טועה כאן תמיד.', ['c-cedilha', 'lh', 'x-sh'], [
    role('שׁ׳', 'תמיד.', 'מפתח', ['[ch]ave', '[ch]uva', 'ca[ch]orro'], ['ç', 'lh', 't']),
  ]),
]

const soundsOfX = [
  symbol('x-sh', ['x'], '{x} כמו שׁ׳', 'ברירת המחדל. בתחילת מילה, ואחרי {ei}, {ai} ו-{en}.', ['ch', 'x-z', 'x-s'], [
    role('שׁ׳', 'בתחילת מילה, אחרי {i}, וברוב המילים.', 'דג', ['pei[x]e', '[x]ícara', 'cai[x]a', 'pu[x]ar'], ['z', 'ss', 'j']),
  ]),
  symbol('x-z', ['ex', 'x'], '{x} כמו ז׳', 'כלל בטוח: מילה שמתחילה ב-{ex} ואחריה תנועה.', ['x-s', 'x-ks', 'x-sh'], [
    role('ז׳', '{ex} לפני תנועה.', 'דוגמה', ['e[x]emplo', 'e[x]ame', 'e[x]ato'], ['ch', 'ss', 'j']),
  ]),
  symbol('x-s', ['xc', 'x'], '{x} כמו ס׳', 'לפני עיצור זה כלל. בין תנועות אלה מילים שכיחות מעט, ולומדים אותן בעל פה.', ['x-z', 'x-sh', 'c-cedilha'], [
    role('ס׳', 'לפני עיצור.', 'טקסט', ['te[x]to', 'e[xc]elente', 'se[x]ta'], ['ch', 'z', 'r']),
    role('ס׳, לזכור בעל פה', '{próximo}, {máximo}, {trouxe}.', 'הבא', ['pró[x]imo', 'má[x]imo', 'trou[x]e'], ['ch', 'z', 'j']),
  ]),
  symbol('x-ks', ['xi', 'x'], '{x} כמו קס', 'במילים בין-לאומיות, כמו באנגלית. אם אתם מכירים אותה מלועזית, זה כנראה זה.', ['x-s', 'x-z', 'x-sh'], [
    role('קס', 'במילים בין-לאומיות.', 'מונית', ['tá[x]i', 'fi[x]o', 'comple[x]o'], ['ch', 'z', 'ss']),
  ]),
]

const streetAndPortugal = [
  symbol('street-to', ['tô', 'tá', 'tão', 'tava'], '{estar} ברחוב', '{es-} נופלת: {estou} הוא {tô}, {está} הוא {tá}. כמו ״אניצ׳ך״, רק שכאן כולם כותבים כך בהודעות.', ['street-ce', 'street-pra', 'street-bora'], [
    role('אני (עכשיו)', '{estou}.', 'אני מגיע!', ['[Tô] chegando!', '[Tô] com fome.'], ['Tá', 'Tão', 'Cê']),
    role('הוא, היא (עכשיו)', '{está}.', 'קר', ['[Tá] frio.', 'Ela [tá] em casa.'], ['tô', 'tão', 'tava']),
    role('הם (עכשיו)', '{estão}. {tava} היא {estava}.', 'הם עייפים', ['Eles [tão] cansados.', 'Eles [tão] aqui.'], ['tá', 'tô', 'tava']),
  ]),
  symbol('street-ce', ['cê'], '{você} ברחוב', '{você} איבדה את ההתחלה. רק לפני פועל: אחרי {com} ו-{pra} היא נשארת שלמה.', ['street-to', 'street-pra', 'street-bora'], [
    role('אתה, את', 'לפני פועל.', 'אתה הולך?', ['[Cê] vai?', '[Cê] quer água?', '[Cê] viu?'], ['Tá', 'Né', 'Pra']),
  ]),
  symbol('street-pra', ['pra', 'pro'], '{para} ברחוב', '{para a} הוא {pra}, ו-{para o} הוא {pro}. את {para} המלאה כמעט לא שומעים בשיחה.', ['street-to', 'street-ce', 'street-bora'], [
    role('אל ה, בשביל ה (נקבה)', '{para a}.', 'אני הולך הביתה', ['Vou [pra] casa.', 'Vou [pra] praia.'], ['pro', 'na', 'da']),
    role('אל ה, בשביל ה (זכר)', '{para o}.', 'אני הולך לעבודה', ['Vou [pro] trabalho.', 'Vou [pro] hotel.'], ['pra', 'do', 'no']),
  ]),
  symbol('street-bora', ['bora', 'né', 'cadê', 'num'], 'מילים שהתכווצו', 'ארבע שהן כבר מילים לכל דבר: יאללה, נכון?, איפה ה...?, לא.', ['street-to', 'street-ce', 'street-pra'], [
    role('יאללה', '{vamos embora}.', 'יאללה לאכול?', ['[Bora] comer?', '[Bora] pra casa!'], ['Cadê', 'Tá', 'Né']),
    role('נכון?', '{não é}, בסוף משפט.', 'טוב, נכון?', ['É bom, [né]?', 'Tá frio, [né]?'], ['tá', 'cê', 'só']),
    role('איפה ה...?', '{onde está}, בלי פועל.', 'איפה המפתח?', ['[Cadê] a chave?', '[Cadê] o João?'], ['Bora', 'Tá', 'Cê']),
    role('לא', '{não} לפני פועל. זו לא {num} של ״באיזה״.', 'לא יודע', ['[Num] sei.', '[Num] quero.'], ['Já', 'Só', 'Eu']),
  ]),
  symbol('pt-vowels', ['(e)'], 'פורטוגל בולעת תנועות', 'כמו ״צְרִיכים״ שלנו, אבל בכל מילה: {e} חלשה נעלמת ו-{o} חלשה היא אוּ. מבינים, לא מחקים.', ['pt-sh', 'pt-enclisis', 'e-plain'], [
    role('כמעט לא נשמעת', 'בפורטוגל, בלי הטעמה.', 'קטן', ['p[e]queno', 't[e]lefone', 'p[e]ssoa'], ['a', 'i', 'o'], 'pt_pt'),
  ]),
  symbol('pt-sh', ['-s'], '{s} של פורטוגל', 'שׁ׳ בסוף מילה ולפני עיצור. לכן פורטוגל נשמעת לפעמים כמו רוסית.', ['pt-vowels', 'pt-enclisis', 'ch'], [
    role('שׁ׳', 'בפורטוגל, בסוף מילה או לפני עיצור.', 'שניים', ['doi[s]', 'trê[s]', 'pa[s]ta'], ['r', 'l', 'm'], 'pt_pt'),
  ]),
  symbol('pt-enclisis', ['-me'], 'הכינוי אחרי הפועל', '״תן לי״: גם בעברית ״לי״ אחרי הפועל. פורטוגל כמונו, וברזיל הפוך: {me dá}.', ['pt-vowels', 'pt-sh', 'street-to'], [
    role('לי, אותי', 'בפורטוגל, אחרי הפועל עם מקף.', 'תן לי', ['Dá[-me] água.', 'Chamo[-me] Rui.', 'Diga[-me].'], ['-lhe', '-te', '-nos'], 'pt_pt'),
  ]),
]

const groups = [
  {
    id: 'nasal-vowels',
    titleL1: 'תנועות דרך האף',
    descriptionL1: 'חמש תנועות וארבעה צירופים שעוברים באף. {m} ו-{n} בסוף הן הוראה, לא צליל.',
    symbols: nasals,
    isBasic: true,
  },
  {
    id: 'vowels-and-consonants',
    titleL1: 'פתוח, סגור ועיצורי מפתח',
    descriptionL1: 'סבא וסבתא נבדלים בלסת אחת. ואחר כך העיצורים שבהם העברית נותנת יתרון.',
    symbols: vowelsAndConsonants,
    isBasic: true,
  },
  {
    id: 'sounds-of-x',
    titleL1: 'ארבעת הצלילים של {x}',
    descriptionL1: 'שׁ׳, ז׳, ס׳ וקס. שני כללים מכסים את רוב המילים, והשאר בעל פה.',
    symbols: soundsOfX,
  },
  {
    id: 'street-and-portugal',
    titleL1: 'הרחוב הברזילאי, וגשר לפורטוגל',
    descriptionL1: 'איך {estou} נעשה {tô}, ולמה בליסבון שומעים רק חצי מהתנועות.',
    symbols: streetAndPortugal,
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
  basicCardIds: ['nasal-vowels', 'open-and-closed'],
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

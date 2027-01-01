import { type ExchangeSource, type PatternSource, drill, imitate } from './patternSourceTypes'
import { advancedPatterns } from './patternSourcesAdvanced'

/** Thirteen social exchanges: what to say, and what would sound too direct. */
export const exchangeSources: readonly ExchangeSource[] = [
  {
    id: 'call-vorrei',
    call: 'Buongiorno, mi dica.', callL1: 'בוקר טוב, מה תרצה?',
    reply: 'Buongiorno, vorrei un caffè, per favore.', replyL1: 'בוקר טוב, הייתי רוצה קפה, בבקשה',
    noteL1: '{voglio un caffè} נשמע כמו ילד שדורש. {vorrei} או {prendo}, ולפני הכול {buongiorno}.',
  },
  {
    id: 'call-quanto-costa',
    call: 'Scusi, quanto costa?', callL1: 'סליחה, כמה זה עולה?',
    reply: 'Cinque euro e cinquanta.', replyL1: '5,50 אירו',
    noteL1: '{euro} לא משתנה ברבים: {un euro, cinque euro}. הסנטים באים אחרי {e}.',
  },
  {
    id: 'call-che-ore-sono',
    call: 'Scusa, che ore sono?', callL1: 'סליחה, מה השעה?',
    reply: 'Sono le due e mezza.', replyL1: 'שתיים וחצי',
    noteL1: '{scusa} לחבר, {scusi} לאדם זר. ועונים ברבים: {sono le}. רק אחת היא {è l\'una}.',
  },
  {
    id: 'call-bagno',
    call: 'Salve, mi scusi, posso chiederLe dov\'è il bagno?', callL1: 'שלום, סליחה, אפשר לשאול איפה השירותים?',
    reply: 'Certo, in fondo a destra.', replyL1: 'בטח, בסוף מימין',
    noteL1: 'ישראלי היה שואל ישר ״איפה השירותים?״. כאן קודם {salve}, אחר כך {mi scusi}, ורק אז השאלה. לא {ciao} לאדם זר.',
  },
  {
    id: 'call-grazie-prego',
    call: 'Grazie mille!', callL1: 'תודה רבה!',
    reply: 'Prego!', replyL1: 'בבקשה!',
    noteL1: '{prego} עונה לתודה, מזמין להיכנס, נותן תור ומגיש. הוא אף פעם לא מבקש. לבקש זה {per favore}.',
  },
  {
    id: 'call-come-stai',
    call: 'Ehi, come stai?', callL1: 'היי, מה שלומך?',
    reply: 'Bene, e tu?', replyL1: 'טוב, ומה איתך?',
    noteL1: 'לחבר {come stai?}, לאדם זר {come sta?}. התשובה תמיד מחזירה שאלה.',
  },
  {
    id: 'call-mi-passi',
    tier: 2,
    call: 'Scusi, mi dà il sale?', callL1: 'סליחה, אפשר את המלח?',
    reply: 'Certo, ecco a Lei.', replyL1: 'בוודאי, הנה',
    noteL1: 'עם {Lei} הפועל הוא של ״היא״, גם כשפונים לגבר. לחבר: {scusa, mi dai il sale?}',
  },
  {
    id: 'call-in-bocca-al-lupo',
    tier: 2,
    call: 'Domani ho l\'esame.', callL1: 'מחר יש לי מבחן',
    reply: 'In bocca al lupo!', replyL1: 'בהצלחה!',
    noteL1: 'מי שקיבל את הברכה עונה {crepi!} או {viva il lupo!} לא {grazie}: יש מי שיגיד שזה מביא מזל רע.',
  },
  {
    id: 'call-ma-dai',
    tier: 2,
    call: 'Ho vinto un viaggio a Parigi!', callL1: 'זכיתי בטיול לפריז!',
    reply: 'Ma dai! Sul serio?!', replyL1: 'לא נכון! ברצינות?!',
    noteL1: 'כמו ״די נו!״ בעברית: {dai} יכולה לזרז, לבקש ולהתפעל. כאן היא התפעלות.',
  },
  {
    id: 'call-figurati',
    tier: 3,
    call: 'Scusa il ritardo!', callL1: 'סליחה על האיחור!',
    reply: 'Ma figurati!', replyL1: 'שטויות, הכול בסדר!',
    noteL1: 'עונה גם לתודה וגם לסליחה. לאדם זר: {si figuri!}',
  },
  {
    id: 'call-crepi',
    tier: 3,
    call: 'Allora, in bocca al lupo!', callL1: 'אז בהצלחה!',
    reply: 'Crepi!', replyL1: 'תודה! (שימות הזאב)',
    noteL1: 'תשובה קבועה, כמו ״אמן״. מי שחס על הזאב עונה {viva il lupo!}',
  },
  {
    id: 'call-si-accomodi',
    tier: 3,
    call: 'Permesso? Posso entrare?', callL1: 'סליחה, אפשר להיכנס?',
    reply: 'Prego, si accomodi.', replyL1: 'בבקשה, תיכנס ושב',
    noteL1: '{permesso} נאמר על הסף גם כשהדלת פתוחה. {si accomodi} הוא גם ״תיכנס״ וגם ״שב״.',
  },
  {
    id: 'call-ha-senso',
    tier: 3,
    call: 'Prima mangiamo e poi ne parliamo?', callL1: 'קודם נאכל ואז נדבר על זה?',
    reply: 'Sì, ha senso.', replyL1: 'כן, הגיוני',
    noteL1: '״עושה שכל״ הוא {ha senso}. {fa senso} אומר שזה מגעיל אתכם.',
  },
]

const firstPatterns: readonly PatternSource[] = [
  {
    id: 'numbers-prices',
    frame: '[Cinque] euro e [cinquanta].',
    contrastTipL1: 'עשרות ויחידות הן מילה אחת, בלי ״ו״: {ventidue}. לפני {uno} ו-{otto} נופלת תנועה: {ventuno, ventotto}.',
    intro: { chunks: ['Sono', 'ventidue', 'euro e', 'cinquanta.'], slotIndices: [1, 3], meaningL1: 'זה 22,50 אירו' },
    drills: [
      drill('21 אירו', 'Sono ___ euro.', ['ventuno', 'venti uno', 'undici'], 'ventuno'),
      drill('13 אירו', 'Sono ___ euro.', ['trenta', 'tre', 'tredici'], 'tredici'),
      drill('70 אירו', 'Sono ___ euro.', ['sessanta', 'settanta', 'sette'], 'settanta'),
      drill('28 אירו', 'Sono ___ euro.', ['ventotto', 'ventiotto', 'diciotto'], 'ventotto'),
      drill('14,50', '___ euro e ___.', ['quaranta', 'quindici', 'quattordici', 'cinquanta'], 'quattordici', 'cinquanta'),
    ],
    imitations: [
      imitate('Sono sessantadue euro e ottanta.', 'כמה זה עולה?', ['62,80', '72,80']),
      imitate('Il biglietto costa quaranta euro.', 'כמה עולה הכרטיס?', ['14', '40'], 1),
    ],
  },
  {
    id: 'telling-time',
    frame: '[Sono le / È l\'] X [e / meno] Y',
    contrastTipL1: '{sono le} לכל השעות, {è l\'una} רק לאחת. {alle} הוא ״ב״: {alle tre}, בשלוש.',
    intro: { chunks: ['Sono le', 'otto', 'meno un quarto.'], slotIndices: [0, 2], meaningL1: 'השעה 07:45, רבע לשמונה' },
    drills: [
      drill('01:00', '___ una.', ["È l'", 'Sono le', 'È le'], "È l'"),
      drill('02:30', 'Sono le due ___.', ['meno un quarto', 'e mezza', 'e un quarto'], 'e mezza'),
      drill('בשלוש', 'Vado dal dentista ___ tre.', ['a', 'alle', 'sono le'], 'alle'),
      drill('06:15', 'Sono le ___ ___.', ['sette', 'sei', 'e un quarto', 'meno un quarto'], 'sei', 'e un quarto'),
      drill('בשבע', 'La cena è ___ ___.', ['alle', 'le', 'sette', 'sei'], 'alle', 'sette'),
    ],
    imitations: [
      imitate('Il treno parte alle undici e dieci.', 'מתי הרכבת יוצאת?', ['11:10', '10:11']),
      imitate('Sono le nove meno cinque.', 'מה השעה?', ['09:05', '08:55'], 1),
    ],
  },
  {
    id: 'seven-articles',
    frame: '[il / lo / l\' / la / i / gli / le] + שם',
    contrastTipL1: 'זכר: {il}. לפני {z}, {gn}, {ps} או {s} ועיצור: {lo}. לפני תנועה: {l\'}. ברבים {i} או {gli}. נקבה: {la}, וברבים {le}.',
    intro: { chunks: ['Gli', 'studenti hanno', 'lo', 'zaino nero.'], slotIndices: [0, 2], meaningL1: 'לסטודנטים יש תיק גב שחור' },
    drills: [
      drill('התיק כבד', '___ zaino è pesante.', ['Il', 'Lo', "L'"], 'Lo'),
      drill('החברים מאחרים', '___ amici sono in ritardo.', ['I', 'Gli', 'Le'], 'Gli'),
      drill('הרכבת יוצאת', '___ treno parte.', ['Il', 'Lo', 'La'], 'Il'),
      drill('המים קרים', '___ acqua è fredda.', ['La', 'Gli', "L'"], "L'"),
      drill('המפתחות והכסף', '___ chiavi e ___ soldi.', ['Gli', 'Le', 'i', 'gli'], 'Le', 'i'),
    ],
    imitations: [
      imitate('Lo scontrino è sul tavolo.', 'מה על השולחן?', ['הקבלה', 'התיק']),
      imitate('Gli amici di Sara sono simpatici.', 'על מי מדברים?', ['על שרה', 'על החברים של שרה'], 1),
    ],
  },
  {
    id: 'there-is',
    frame: '[C\'è / Ci sono] + דבר',
    contrastTipL1: '״יש״ אחד בעברית, שניים באיטלקית: {c\'è} לדבר אחד, {ci sono} לכמה.',
    intro: { chunks: ["C'è", 'un bar qui vicino?'], slotIndices: [0], meaningL1: 'יש פה בר קרוב?' },
    drills: [
      drill('יש חתול על הכיסא', '___ un gatto sulla sedia.', ["C'è", 'Ci sono', 'È'], "C'è"),
      drill('יש שני כיסאות', '___ due sedie.', ["C'è", 'Ci sono', 'Sono'], 'Ci sono'),
      drill('אין בעיה', 'Non ___ problema.', ['ci sono', 'ha', "c'è"], "c'è"),
      drill('יש הרבה אנשים', '___ tante persone.', ['Ha', 'Ci sono', "C'è"], 'Ci sono'),
      drill('יש מקום, אבל אין כיסאות', '___ posto, ma non ___ sedie.', ["C'è", 'Ci sono', 'ci sono', "c'è"], "C'è", 'ci sono'),
    ],
    imitations: [
      imitate("C'è uno sconto per studenti?", 'מה שואלים?', ['אם יש הנחה', 'אם יש כרטיס']),
      imitate('Ci sono due treni per Roma.', 'כמה רכבות יש?', ['אחת', 'שתיים'], 1),
    ],
  },
  {
    id: 'inside-nella-nello',
    frame: 'X è [nel / nella / nello / nell\'] Y',
    contrastTipL1: '״ב״ ו״ה״ לא עומדות לבד: {in} הופך ל-{ne}, ומתחבר. {nella borsa}, {nello zaino}, {nel frigo}.',
    intro: { chunks: ['Le chiavi sono', 'nella', 'borsa.'], slotIndices: [1], meaningL1: 'המפתחות בתיק' },
    drills: [
      drill('שמתי את הטלפון בתיק הגב', 'Ho messo il telefono ___ zaino.', ['nel', 'nello', 'in lo'], 'nello'),
      drill('החלב במקרר', 'Il latte è ___ frigo.', ['nel', 'nello', 'in il'], 'nel'),
      drill('המפתחות בתיק', 'Le chiavi sono ___ borsa.', ['in la', 'nel', 'nella'], 'nella'),
      drill('במים', "Il cane è ___ acqua.", ['nella', "nell'", 'nel'], "nell'"),
      drill('הכרטיס בתיק, לא במכונית', 'Il biglietto è ___ zaino, non ___ macchina.', ['nello', 'nel', 'nella', 'nell\''], 'nello', 'nella'),
    ],
    imitations: [
      imitate('Ho messo il telefono nello zaino.', 'איפה הטלפון?', ['בתיק הגב', 'על השולחן']),
      imitate('I soldi sono nella borsa della nonna.', 'איפה הכסף?', ['אצל אימא', 'בתיק של סבתא'], 1),
    ],
  },
  {
    id: 'of-and-on',
    frame: 'X [del / della / dello / dell\'] Y · X [sul / sulla / sull\'] Y',
    contrastTipL1: '{di} הופך ל-{de}: {della}. {su} נשאר: {sulla}. לפני תנועה הכול מתקצר: {sull\'arte}.',
    intro: { chunks: ['Un libro', "sull'", 'arte.'], slotIndices: [1], meaningL1: 'ספר על אומנות' },
    drills: [
      drill('הדלת של החדר', 'La porta ___ camera.', ['di la', 'della', 'del'], 'della'),
      drill('השם של הבר', 'Il nome ___ bar.', ['del', 'dello', 'di il'], 'del'),
      drill('הספר על השולחן', 'Il libro è ___ tavolo.', ['su il', 'sulla', 'sul'], 'sul'),
      drill('המחיר של תיק הגב', 'Il prezzo ___ zaino.', ['del', 'dello', "dell'"], 'dello'),
      drill('הכוס של הסבתא על הכיסא', 'La tazza ___ nonna è ___ sedia.', ['della', 'del', 'sulla', 'sul'], 'della', 'sulla'),
    ],
    imitations: [
      imitate("Compro un libro sull'arte.", 'איזה ספר?', ['על אומנות', 'על חיות']),
      imitate('Il gatto della vicina dorme sul tavolo.', 'של מי החתול?', ['שלי', 'של השכנה'], 1),
    ],
  },
  {
    id: 'going-to-people',
    frame: 'Vado [dal / dalla / dagli] + אדם',
    contrastTipL1: 'אל מקום: {al bar}. אל אדם: {dal dentista}. בעברית ״אל הרופא״, באיטלקית מילולית ״מהרופא״.',
    intro: { chunks: ['Vado', 'dal', 'dentista alle tre.'], slotIndices: [1], meaningL1: 'אני הולך לרופא שיניים בשלוש' },
    drills: [
      drill('אני הולך לרופא', 'Vado ___ dottore.', ['al', 'dal', 'nel'], 'dal'),
      drill('אני הולך לים', 'Vado ___ mare.', ['al', 'dal', 'sul'], 'al'),
      drill('אצל החברים של אחי', '___ amici di mio fratello.', ['Dai', 'Agli', 'Dagli'], 'Dagli'),
      drill('אצל סבתא', 'Stasera mangio ___ nonna.', ['dalla', 'alla', 'nella'], 'dalla'),
      drill('מהמשרד אני הולך לרופא השיניים', "Esco ___ ufficio e vado ___ dentista.", ["dall'", 'al', 'dal', "all'"], "dall'", 'dal'),
    ],
    imitations: [
      imitate('Domenica andiamo dagli amici di mio fratello.', 'לאן הולכים?', ['אל חברים', 'אל האח']),
      imitate('Torno adesso dalla stazione.', 'מאיפה היא חוזרת?', ['מהבית', 'מהתחנה'], 1),
    ],
  },
]

/** What can be used on the first day comes first. */
export const teachingOrder: readonly string[] = [
  'call-vorrei', 'call-grazie-prego', 'call-quanto-costa', 'numbers-prices', 'call-come-stai', 'there-is',
  'seven-articles', 'telling-time', 'call-che-ore-sono', 'call-bagno',
  'inside-nella-nello', 'of-and-on', 'going-to-people',
  'home-and-family', 'liking', 'needing-missing', 'call-mi-passi', 'how-many-ne', 'there-ci', 'i-have-it',
  'combined-pronouns', 'some-of-it', 'manage-farcela', 'leaving-time', 'call-in-bocca-al-lupo',
  'essere-or-avere', 'i-ate-it', 'ran-two-ways', 'background-event', 'liked-it', 'call-ma-dai',
  'formal-lei', 'coping', 'i-think-di', 'hope-that', 'important-that', 'sorry-that', 'i-guess',
  'not-at-all', 'call-figurati', 'call-crepi', 'call-si-accomodi', 'call-ha-senso', 'doubling-by-ear',
]

export const patternSources: readonly PatternSource[] = [...firstPatterns, ...advancedPatterns]

export const patternIntroPath = (id: string) => `patterns/${id}_intro`
export const patternImitationPath = (id: string, index: number) => `patterns/${id}_eit-${index + 1}`
export const callPath = (id: string) => `patterns/${id}_call`
export const replyPath = (id: string) => `patterns/${id}_reply`

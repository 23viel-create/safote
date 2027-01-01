import { type ExchangeSource, type PatternSource, drill, imitate } from './patternSourceTypes'
import { advancedPatterns } from './patternSourcesAdvanced'

/** Twelve social exchanges: what to say, and what would sound too direct. */
export const exchangeSources: readonly ExchangeSource[] = [
  {
    id: 'call-cafe',
    call: 'Bună ziua, ce doriți?', callL1: 'שלום, מה תרצו?',
    reply: 'Aș dori o cafea, vă rog.', replyL1: 'הייתי רוצה קפה, בבקשה',
    noteL1: '{dă-mi o cafea} נשמע כמו פקודה. {aș dori} או {îmi dați}, ובסוף {vă rog}.',
  },
  {
    id: 'call-how-much',
    call: 'Scuzați-mă, cât costă?', callL1: 'סליחה, כמה זה עולה?',
    reply: 'Douăzeci și cinci de lei.', replyL1: '25 ליי',
    noteL1: 'מ-20 ומעלה נכנס {de} לפני הדבר: {cinci lei}, אבל {douăzeci de lei}.',
  },
  {
    id: 'call-what-time',
    call: 'Scuze, cât e ceasul?', callL1: 'סליחה, מה השעה?',
    reply: 'E opt și jumătate.', replyL1: 'שמונה וחצי',
    noteL1: '{și} מוסיפה דקות, {fără} גורעת: {opt fără zece} היא 07:50.',
  },
  {
    id: 'call-how-are-you',
    call: 'Bună, ce faci?', callL1: 'היי, מה שלומך?',
    reply: 'Bine, mulțumesc. Tu?', replyL1: 'טוב, תודה. ואת?',
    noteL1: '{ce faci} מילולית ״מה אתה עושה״. זו שאלת שלום, ומחזירים אותה.',
  },
  {
    id: 'call-thanks',
    call: 'Mulțumesc mult!', callL1: 'תודה רבה!',
    reply: 'Cu plăcere!', replyL1: 'בבקשה!',
    noteL1: 'כשמבקשים אומרים {vă rog}. כשעונים לתודה: {cu plăcere} או {pentru puțin}.',
  },
  {
    id: 'call-stranger',
    call: 'Scuzați-mă, vă pot întreba ceva?', callL1: 'סליחה, אפשר לשאול אותך משהו?',
    reply: 'Da, sigur. Spuneți!', replyL1: 'כן, בטח. בבקשה!',
    noteL1: 'לא מתחילים ב״איפה התחנה?״. קודם {scuzați-mă}, אחר כך רשות לשאול, ורק אז השאלה.',
  },
  {
    id: 'call-enjoy-meal',
    call: 'Poftă bună!', callL1: 'בתיאבון!',
    reply: 'Mulțumesc, asemenea!', replyL1: 'תודה, גם לך!',
    noteL1: '{asemenea} מחזירה כל ברכה: גם {o zi bună} וגם {sărbători fericite}.',
  },
  {
    id: 'call-tired',
    tier: 3,
    call: 'Domnule Marin, sunteți obosit?', callL1: 'אדון מרין, אתה עייף?',
    reply: 'Nu, mulțumesc. Dumneavoastră?', replyL1: 'לא, תודה. ואתה?',
    noteL1: 'הפועל ברבים, אבל התואר ביחיד: לגבר {obosit}, לאישה {obosită}. {obosiți} הוא רק לכמה אנשים.',
  },
  {
    id: 'call-elder',
    tier: 3,
    call: 'Dumneata ce faci, bunico?', callL1: 'מה שלומך, סבתא?',
    replyIsWoman: true,
    reply: 'Bine, puiule. Mai stai puțintel!', replyL1: 'טוב, מותק. תישאר עוד קצת!',
    noteL1: '{dumneata} הוא כבוד עם חום. הפועל הוא של {tu}: {ce faci}, לא {ce faceți}.',
  },
  {
    id: 'call-first-name',
    tier: 3,
    call: 'Ne putem tutui?', callL1: 'אפשר לדבר בלי רשמיות?',
    replyIsWoman: true,
    reply: 'Sigur, spune-mi Ana.', replyL1: 'בטח, קרא לי אנה',
    noteL1: 'המבוגר או הלקוח מציע. עד אז נשארים ב-{dumneavoastră}.',
  },
  {
    id: 'call-hostess',
    tier: 3,
    call: 'Vrei o cafeluță?', callL1: 'רוצה קפה?',
    reply: 'Cu plăcere, dacă nu te deranjez.', replyL1: 'בשמחה, אם אני לא מפריע',
    noteL1: '״לא״ יבש נשמע כמו דחייה. מסרבים כך: {mulțumesc, altă dată}.',
  },
  {
    id: 'call-really',
    tier: 3,
    call: 'Filmul=Filmu\' începe la șapte.', callL1: 'הסרט מתחיל בשבע',
    reply: 'Pe bune? Păi, hai!', replyL1: 'באמת? אז קדימה!',
    noteL1: '{pe bune?} הוא פליאה בין חברים. בפגישה רשמית אומרים {serios?} או {chiar?}',
  },
]

const firstPatterns: readonly PatternSource[] = [
  {
    id: 'numbers-prices',
    frame: 'Costă X [lei / de lei]',
    contrastTipL1: 'עד 19: {nouăsprezece lei}. מ-20 נכנס {de}: {douăzeci de lei}. {-sprezece} הוא עשרה, {-zeci} עשרות.',
    intro: { chunks: ['Costă', 'patruzeci', 'de lei.'], slotIndices: [1, 2], meaningL1: 'זה עולה 40 ליי' },
    drills: [
      drill('14 ליי', 'Costă ___ lei.', ['patruzeci', 'paisprezece', 'patru'], 'paisprezece'),
      drill('60 ליי', 'Costă ___ de lei.', ['șase', 'șaisprezece', 'șaizeci'], 'șaizeci'),
      drill('30 ליי', 'Costă treizeci ___.', ['lei', 'de lei', 'leu'], 'de lei'),
      drill('שני כרטיסים', '___ bilete, vă rog.', ['Doi', 'Două', 'Un'], 'Două'),
      drill('5 ליי', 'Costă cinci ___.', ['lei', 'de lei', 'leu'], 'lei'),
    ],
    imitations: [
      imitate('Biletul costă șaisprezece lei.', 'כמה עולה הכרטיס?', ['16', '60']),
      imitate('Costă patruzeci de lei.', 'כמה זה עולה?', ['14', '40'], 1),
    ],
  },
  {
    id: 'telling-time',
    frame: 'E X [și / fără] Y',
    contrastTipL1: '{la} הוא ״ב״: {la opt}. {și un sfert}: ורבע. {fără un sfert}: רבע ל.',
    intro: { chunks: ['E opt', 'fără', 'zece.'], slotIndices: [1], meaningL1: 'השעה עשרה לשמונה' },
    drills: [
      drill('07:30', 'E șapte ___ jumătate.', ['fără', 'și', 'la'], 'și'),
      drill('08:45', 'E nouă ___ un sfert.', ['și', 'la', 'fără'], 'fără'),
      drill('בשמונה', 'Trenul pleacă ___ opt.', ['la', 'în', 'pe'], 'la'),
      drill('שתיים', 'E ora ___.', ['doi', 'două', 'a doua'], 'două'),
      drill('בתשע ועשרה', 'Filmul începe ___ nouă ___ zece.', ['la', 'e', 'și', 'fără'], 'la', 'și'),
    ],
    imitations: [
      imitate('Trenul pleacă la opt și zece.', 'מתי הרכבת יוצאת?', ['08:10', '10:08']),
      imitate('E șase fără cinci.', 'מה השעה?', ['06:05', '05:55'], 1),
    ],
  },
  {
    id: 'one-becomes-the',
    frame: '[un / o] X ← X + [-ul / -a / -le]',
    contrastTipL1: 'ה״ה״ נדבקת לסוף: {o cafea}, {cafeaua}. {un om}, {omul}. {un câine}, {câinele}.',
    intro: { chunks: ['Vreau o cafea.', 'Cafeaua', 'e bună.'], slotIndices: [1], meaningL1: 'אני רוצה קפה. הקפה טוב.' },
    drills: [
      drill('ראיתי איש. האיש טוב', 'Văd un om. ___ e bun.', ['Om', 'Omul', 'Un om'], 'Omul'),
      drill('בית. הבית גדול', 'O casă. ___ e mare.', ['Casă', 'Case', 'Casa'], 'Casa'),
      drill('כלב. הכלב קטן', 'Un câine. ___ e mic.', ['Câinele', 'Câinea', 'Câine'], 'Câinele'),
      drill('קפה. הקפה חם', 'O cafea. ___ e caldă.', ['Cafea', 'Cafeaua', 'Cafele'], 'Cafeaua'),
      drill('ספר. הספר על השולחן', 'O carte. ___ e pe ___.', ['Cartea', 'Carte', 'masă', 'masa'], 'Cartea', 'masă'),
    ],
    imitations: [
      imitate('Cafeaua e pe masă.', 'איפה הקפה?', ['על השולחן', 'בתיק']),
      imitate('Omul=Omu\' e bun.', 'על מי מדברים?', ['על ילד', 'על האיש'], 1),
    ],
  },
  {
    id: 'in-the-park',
    frame: '[în / la / pe] + X בלי ה״ה״',
    contrastTipL1: 'אחרי מילת יחס ה״ה״ נופלת: {în parc}, לא {în parcul}. היא חוזרת כשיש תיאור: {în parcul mare}. ועם {cu} היא נשארת: {cu trenul}.',
    intro: { chunks: ['Sunt în', 'parc.'], slotIndices: [1], meaningL1: 'אני בפארק' },
    drills: [
      drill('אני בפארק', 'Sunt în ___.', ['parcul', 'parc', 'parcuri'], 'parc'),
      drill('אני בפארק הגדול', 'Sunt în ___ mare.', ['parc', 'parcul', 'parcului'], 'parcul'),
      drill('אני נוסע ברכבת', 'Merg cu ___.', ['trenul', 'tren', 'trenuri'], 'trenul'),
      drill('המפתח בתיק', 'Cheia e în ___.', ['geanta', 'geantă', 'genți'], 'geantă'),
      drill('נוסעים במכונית לתחנה', 'Merg cu ___ la ___.', ['mașină', 'mașina', 'gară', 'gara'], 'mașina', 'gară'),
    ],
    imitations: [
      imitate('Merg cu trenul la București.', 'איך היא נוסעת?', ['ברכבת', 'במכונית']),
      imitate('Copiii sunt în parc.', 'איפה הילדים?', ['בבית', 'בפארק'], 1),
    ],
  },
  {
    id: 'neuter-pairs',
    frame: 'un X bun ↔ două X-e bune',
    contrastTipL1: 'ביחיד כמו זכר, ברבים כמו נקבה. בעברית ״שולחן, שולחנות״ רק נראה כך. כאן גם התואר והמספר מתחלפים.',
    intro: { chunks: ['Un scaun bun,', 'două scaune', 'bune.'], slotIndices: [1, 2], meaningL1: 'כיסא טוב, שני כיסאות טובים' },
    drills: [
      drill('שני כיסאות טובים', 'două scaune ___', ['buni', 'bune', 'bun'], 'bune'),
      drill('שני טלפונים', '___ telefoane', ['doi', 'două', 'un'], 'două'),
      drill('שתי רכבות מהירות', 'două ___ rapide', ['treni', 'trene', 'trenuri'], 'trenuri'),
      drill('עיר גדולה', '___ oraș mare', ['o', 'un', 'două'], 'un'),
      drill('שני מלונות חדשים', '___ hoteluri ___', ['două', 'doi', 'noi', 'nou'], 'două', 'noi'),
    ],
    imitations: [
      imitate('Am două telefoane scumpe.', 'כמה טלפונים יש לה?', ['שניים', 'אחד']),
      imitate('Scaunele mele sunt vechi.', 'מה ישן?', ['השולחן', 'הכיסאות'], 1),
    ],
  },
  {
    id: 'i-have',
    frame: '[Am / Ai / Are / Avem] + דבר',
    contrastTipL1: '״יש לי״ הוא פועל אחד: {am}. ״אין לי״: {n-am}. הכינוי מיותר.',
    intro: { chunks: ['Am', 'doi frați.'], slotIndices: [0], meaningL1: 'יש לי שני אחים' },
    drills: [
      drill('יש לי שאלה', '___ o întrebare.', ['Are', 'Am', 'Sunt'], 'Am'),
      drill('לאנה יש שני ילדים', 'Ana ___ doi copii.', ['am', 'are', 'este'], 'are'),
      drill('יש לך זמן?', '___ timp?', ['Ai', 'Am', 'Ești'], 'Ai'),
      drill('יש לנו אורחים', '___ musafiri.', ['Aveți', 'Suntem', 'Avem'], 'Avem'),
      drill('אין לי כסף, יש לו', '___ bani, dar el ___.', ['N-am', 'Nu sunt', 'are', 'este'], 'N-am', 'are'),
    ],
    imitations: [
      imitate('Avem o masă liberă.', 'מה יש להם?', ['שולחן פנוי', 'כיסא פנוי']),
      imitate('Ana are doi frați.', 'כמה אחים יש לאנה?', ['שלושה', 'שניים'], 1),
    ],
  },
]

/** What can be used on the first day comes first. */
export const teachingOrder: readonly string[] = [
  'call-cafe', 'call-thanks', 'call-how-are-you', 'numbers-prices', 'call-how-much', 'i-have', 'one-becomes-the',
  'telling-time', 'call-what-time', 'call-stranger', 'in-the-park', 'neuter-pairs', 'call-enjoy-meal',
  'plural-roots', 'i-want-to', 'flip-a-to-e', 'flip-e-to-a', 'irregular-sa', 'i-must', 'spoken-future', 'cold-to-me', 'i-like',
  'past-tense', 'i-realized', 'nobody-nothing', 'lets-go',
  'of-the-boy', 'to-the-girl', 'of-names', 'calling-people', 'no-pe-for-things', 'pe-for-people', 'pe-with-description',
  'i-saw-her', 'film-that', 'short-forms', 'give-it-to-you', 'call-tired', 'polite-adjective', 'call-elder', 'call-first-name', 'polite-request',
  'call-hostess', 'his-book', 'friendly-false', 'call-really', 'fast-speech',
]

export const patternSources: readonly PatternSource[] = [...firstPatterns, ...advancedPatterns]

export const patternIntroPath = (id: string) => `patterns/${id}_intro`
export const patternImitationPath = (id: string, index: number) => `patterns/${id}_eit-${index + 1}`
export const callPath = (id: string) => `patterns/${id}_call`
export const replyPath = (id: string) => `patterns/${id}_reply`

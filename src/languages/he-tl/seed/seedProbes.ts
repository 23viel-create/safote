import type { LanguagePack, ProbePassage } from '../../../engine/types'
import { verifyLexicalCoverage } from '../../../engine/verifier'
import type { SemanticProbeItem } from '../../types'
import { audioUrl } from './audioPaths'
import { knownLemmas } from './wordForms'

type ProbeSource = Pick<ProbePassage, 'id' | 'title' | 'paragraphs' | 'comprehensionQuestions'>

const question = (id: string, prompt: string, modelAnswer: string, ...concepts: string[]) => ({
  id,
  prompt,
  expectedConcepts: [concepts],
  modelAnswer,
})

/** Stories for measuring only, as ordinary print has them. They must never appear in practice. */
export const probeSources: readonly ProbeSource[] = [
  {
    id: 'probe-bakery',
    title: 'Ang tinapay sa pinto',
    paragraphs: [
      'Nagtatrabaho si Rico sa panaderya. Gabi ang trabaho niya, at umaga siya natutulog. Hindi niya kilala ang mga kapitbahay niya.',
      'Isang umaga, may nakita siyang papel sa pinto. "Salamat sa amoy ng tinapay," sabi ng papel. "Masaya akong gumigising araw-araw."',
      'Walang pangalan ang papel. Kinabukasan, naglagay si Rico ng mainit na tinapay sa bawat pinto. Ngayon, kilala na siya ng lahat.',
    ],
    comprehensionQuestions: [
      question('probe-bakery-1', 'מתי ריקו עובד?', 'Gabi.', 'gabi', 'לילה', 'בלילה', 'בלילות'),
      question('probe-bakery-2', 'מה ריקו שם ליד כל דלת?', 'Mainit na tinapay.', 'tinapay', 'לחם', 'לחם חם'),
    ],
  },
  {
    id: 'probe-wrong-bus',
    title: 'Ibang bus',
    paragraphs: [
      'Gusto ni Lina na makita ang dagat. Sumakay siya ng bus nang maaga at nakatulog siya agad. Pagkatapos ng tatlong oras, gumising siya. Malamig, at may bundok sa bintana.',
      '"Nasaan po ang dagat?" tanong niya sa drayber. "Ibang bus po iyon," sagot niya.',
      'Bumaba si Lina at naglakad. Sa itaas ng bundok, nakita niya ang dagat sa malayo. Mas maganda pa ito mula roon.',
    ],
    comprehensionQuestions: [
      question('probe-wrong-bus-1', 'לאן לינה רצתה להגיע?', 'Sa dagat.', 'dagat', 'ים', 'לים', 'חוף'),
      question('probe-wrong-bus-2', 'לאן היא הגיעה?', 'Sa bundok.', 'bundok', 'הר', 'להר', 'הרים', 'להרים'),
    ],
  },
  {
    id: 'probe-old-chair',
    title: 'Ang lumang upuan',
    paragraphs: [
      'May lumang upuan sa harap ng bahay ni Lolo. Sira na ito, pero ayaw niyang bumili ng bago. "Bakit po?" tanong ng apo niya.',
      '"Dito ko hinintay ang lola mo," sagot niya. "Tatlong oras akong naghintay. Akala ko, hindi siya darating."',
      '"Bakit po siya natagalan?" Tumawa si Lolo. "Nasa kabilang kanto siya. Naghihintay din siya sa akin."',
    ],
    comprehensionQuestions: [
      question('probe-old-chair-1', 'למי סבא חיכה על הכיסא?', 'Kay Lola.', 'lola', 'סבתא', 'לסבתא', 'אשתו', 'לאשתו'),
      question('probe-old-chair-2', 'למה היא לא הגיעה?', 'Naghihintay siya sa kabilang kanto.', 'kanto', 'חיכתה לו', 'חיכתה', 'פינה', 'במקום אחר', 'חיכתה במקום אחר'),
    ],
  },
  {
    id: 'probe-hospital-dog',
    title: 'Ang aso sa ospital',
    paragraphs: [
      'Tuwing hapon, nakaupo ang isang aso sa harap ng ospital. Kahit umuulan, naroon siya. Akala ng mga tao, wala siyang bahay.',
      'Binigyan nila siya ng pagkain at tubig araw-araw. Tumaba ang aso.',
      'Isang gabi, lumabas ang isang nars. "Bruno! Uwi na tayo," sabi niya. "Kaya pala ayaw mong kumain sa bahay!"',
    ],
    comprehensionQuestions: [
      question('probe-hospital-dog-1', 'מה אנשים חשבו על הכלב?', 'Akala nila, wala siyang bahay.', 'walang bahay', 'אין לו בית', 'בלי בית', 'עזוב', 'משוטט', 'רעב'),
      question('probe-hospital-dog-2', 'למה הכלב לא רצה לאכול בבית?', 'Kumakain na siya sa ospital.', 'pagkain', 'האכילו אותו', 'אכל בבית החולים', 'שבע', 'נתנו לו אוכל', 'אנשים נתנו לו אוכל'),
    ],
  },
  {
    id: 'probe-class-clock',
    title: 'Ang orasan sa klase',
    paragraphs: [
      'Mabilis ng sampung minuto ang orasan sa klase. Binago ito ng mga estudyante para makauwi nang maaga. Walang sinabi ang guro.',
      'Sa huling araw, humingi sila ng tawad. "Binago po namin ang orasan," sabi nila.',
      'Ngumiti ang guro. "Alam ko. Kaya sampung minuto rin kayong maagang pumapasok tuwing umaga."',
    ],
    comprehensionQuestions: [
      question('probe-class-clock-1', 'למה התלמידים שינו את השעון?', 'Para makauwi nang maaga.', 'maaga', 'לצאת מוקדם', 'לחזור מוקדם', 'ללכת הביתה', 'לסיים מוקדם', 'מוקדם'),
      question('probe-class-clock-2', 'למה זה לא עזר להם?', 'Maaga rin silang pumapasok.', 'pumapasok', 'באו מוקדם', 'הגיעו מוקדם', 'התחילו מוקדם', 'נכנסו מוקדם'),
    ],
  },
  {
    id: 'probe-big-fish',
    title: 'Ang malaking isda ni Pedro',
    paragraphs: [
      'Umuwi si Pedro na may malaking isda. "Ako ang humuli nito!" sabi niya sa asawa niya. Masaya sila at kumain.',
      'Pagkatapos, nakita ng asawa niya ang isang papel sa bulsa niya. "Palengke, dalawandaang piso," sabi ng papel. Walang sinabi ang asawa niya.',
      'Kinabukasan, may sulat sa mesa: "Mahal, humuli ka ulit ng isda. Pero mas mura naman."',
    ],
    comprehensionQuestions: [
      question('probe-big-fish-1', 'מאיפה הדג באמת?', 'Sa palengke.', 'palengke', 'שוק', 'מהשוק', 'קנה אותו', 'קנה'),
      question('probe-big-fish-2', 'איך אשתו גילתה?', 'Nakita niya ang papel sa bulsa.', 'papel', 'קבלה', 'פתק', 'נייר', 'דף', 'בכיס'),
    ],
  },
  {
    id: 'probe-window-light',
    title: 'Ang ilaw sa bintana',
    paragraphs: [
      'Gabi-gabi, may ilaw sa bintana ng kapitbahay. Nag-aaral si Carlo nang matagal, at kasama niya ang ilaw na iyon. Pumasa siya sa pagsusulit.',
      'Pumunta siya sa kapitbahay para magpasalamat. Isang matandang babae ang nagbukas ng pinto.',
      '"Nakita ko ang ilaw mo gabi-gabi," sabi niya. "Kaya hindi ko pinatay ang ilaw ko."',
    ],
    comprehensionQuestions: [
      question('probe-window-light-1', 'מה קרלו עשה בלילות?', 'Nag-aaral siya.', 'nag-aaral', 'למד', 'לומד', 'למד למבחן'),
      question('probe-window-light-2', 'למה האישה השאירה את האור דולק?', 'Nakita niya ang ilaw ni Carlo.', 'ilaw', 'ראתה את האור שלו', 'בשבילו', 'האור שלו', 'כדי שלא יהיה לבד'),
    ],
  },
  {
    id: 'probe-one-shoe',
    title: 'Isang sapatos',
    paragraphs: [
      'Tumakbo si Nilo para sumakay ng tren. Nahulog ang isang sapatos niya sa labas, at umalis na ang tren.',
      'Kinuha niya agad ang isa pang sapatos at itinapon din ito sa labas. "Bakit mo itinapon?" tanong ng katabi niya.',
      '"Hindi ko magagamit ang isang sapatos," sagot ni Nilo. "Pero kung may makakita ng dalawa, may bagong sapatos na siya."',
    ],
    comprehensionQuestions: [
      question('probe-one-shoe-1', 'מה נפל לנילו?', 'Isang sapatos.', 'sapatos', 'נעל', 'נעל אחת'),
      question('probe-one-shoe-2', 'למה הוא זרק גם את השנייה?', 'Para may makakita ng dalawa.', 'dalawa', 'שמישהו ימצא', 'ימצא שתיים', 'שיהיה זוג', 'למי שימצא', 'זוג'),
    ],
  },
]

export const buildSeedProbePassages = (pack: LanguagePack): ProbePassage[] =>
  probeSources.map((source) => {
    const text = source.paragraphs.join('\n')
    return {
      ...source,
      unitCount: pack.tokenize(text).length,
      verifiedCoverage: verifyLexicalCoverage(text, knownLemmas, pack, 'fluency').coverageRatio,
    }
  })

type ProbeWord = readonly [id: string, text: string]

const contrast = (
  contrastId: string,
  categories: readonly [string, string],
  first: readonly ProbeWord[],
  second: readonly ProbeWord[],
) =>
  [first, second].flatMap((words, answer) =>
    words.map(([id, text]) => ({ id, contrastId, text, categories, answer: answer as 0 | 1 })),
  )

/** Common words judged on three contrasts. None of them is practiced anywhere. */
export const semanticProbeSources = [
  ...contrast(
    'living',
    ['חי', 'לא חי'],
    [['horse', 'kabayo'], ['bird', 'ibon'], ['goat', 'kambing'], ['snake', 'ahas'], ['ant', 'langgam']],
    [['hammer', 'martilyo'], ['pencil', 'lapis'], ['stone', 'bato'], ['candle', 'kandila'], ['pillow', 'unan']],
  ),
  ...contrast(
    'size',
    ['גדול מאדם', 'קטן מאדם'],
    [['ship', 'barko'], ['church', 'simbahan'], ['forest', 'gubat'], ['tower', 'tore'], ['airplane', 'eroplano']],
    [['ring', 'singsing'], ['needle', 'karayom'], ['nail', 'pako'], ['button', 'butones'], ['fingernail', 'kuko']],
  ),
  ...contrast(
    'feeling',
    ['נעים', 'לא נעים'],
    [['joy', 'tuwa'], ['hug', 'yakap'], ['kiss', 'halik'], ['peace', 'kapayapaan'], ['relief', 'ginhawa']],
    [['sorrow', 'lungkot'], ['danger', 'panganib'], ['wound', 'sugat'], ['punishment', 'parusa'], ['nightmare', 'bangungot']],
  ),
]

export const probeWordPath = (id: string) => `probe/${id}`

export const seedSemanticProbeItems: readonly SemanticProbeItem[] = semanticProbeSources.map(
  (item) => ({ ...item, audioUrl: audioUrl(probeWordPath(item.id)) }),
)

export const seedDiagnosticUnitIds: readonly string[] = [
  'salamat', 'opo', 'bahay', 'tubig', 'kape', 'umaga', 'kumain', 'maganda',
]

export const seedSpellingCheckUnitIds: readonly string[] = [
  'ngayon', 'mangga', 'kaibigan', 'palengke', 'siyempre', 'kutsara', 'kuwarto', 'tinapay', 'pagkain',
  'singkuwenta', 'mabait', 'nakita', 'magkano', 'trabaho',
]

export const seedSpeakingChecksL1: readonly string[] = [
  'ספרו מי אתם, איפה אתם גרים ובמה אתם עובדים.',
  'היכנסו לחנות: ברכו, שאלו כמה זה עולה, התמקחו קצת, ותודו.',
  'ספרו מה אכלתם ומה עשיתם אתמול, ומה תעשו מחר.',
  'חבר מזמין אתכם ואתם לא יכולים. סרבו בעדינות, בלי לומר ״לא״.',
]

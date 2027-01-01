import type { LanguagePack, ProbePassage } from '../../../engine/types'
import { verifyLexicalCoverage } from '../../../engine/verifier'
import type { SemanticProbeItem } from '../../types'
import { audioUrl } from './audioPaths'
import { knownLemmas } from './wordForms'

type ProbeSource = Pick<ProbePassage, 'id' | 'title' | 'paragraphs' | 'comprehensionQuestions'>

/** Stories for measuring only, as ordinary print has them. They must never appear in practice. */
export const probeSources: readonly ProbeSource[] = [
  {
    id: 'probe-old-radio',
    title: 'Radioul bunicului',
    paragraphs: [
      'Bunicul are un radio foarte vechi. Nu mai merge de zece ani, dar în fiecare duminică bunicul îl șterge cu grijă și îl pune lângă geam.',
      '"De ce nu cumperi unul nou?", îl întreabă nepotul. "Pentru că ăsta știe toate cântecele mele", răspunde bunicul.',
      'De ziua lui, nepotul duce radioul la un mecanic. Seara, bunicul apasă pe buton și aude muzică. Stă o clipă, apoi zice încet: "E prea tare. Oprește-l, te rog."',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-old-radio-1',
        prompt: 'מתי הרדיו הפסיק לעבוד?',
        expectedConcepts: [['zece', 'עשר', 'לפני עשר שנים', '10', 'כבר עשר שנים']],
        modelAnswer: 'Acum zece ani.',
      },
      {
        id: 'probe-old-radio-2',
        prompt: 'מה עשה הנכד ביום ההולדת?',
        expectedConcepts: [['mecanic', 'תיקן', 'תיקן את הרדיו', 'לקח את הרדיו למכונאי', 'מכונאי', 'לתיקון']],
        modelAnswer: 'A dus radioul la un mecanic.',
      },
    ],
  },
  {
    id: 'probe-empty-seat',
    title: 'Locul gol',
    paragraphs: [
      'În autobuzul de la șapte, Irina stă mereu pe același loc. Lângă ea stă un domn cu pălărie. Nu vorbesc niciodată, dar își zâmbesc.',
      'Într-o zi domnul nu vine. Nici a doua zi. Irina pune geanta pe locul lui și spune tuturor că e ocupat.',
      'După două săptămâni domnul se întoarce, cu un picior în ghips. Vede geanta și înțelege. "Mulțumesc", spune el. A fost primul lor cuvânt.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-empty-seat-1',
        prompt: 'איפה הם נפגשים כל בוקר?',
        expectedConcepts: [['autobuz', 'אוטובוס', 'באוטובוס']],
        modelAnswer: 'În autobuz.',
      },
      {
        id: 'probe-empty-seat-2',
        prompt: 'למה האדון לא בא?',
        expectedConcepts: [['picior', 'ghips', 'שבר רגל', 'רגל', 'הרגל', 'גבס', 'הייתה לו רגל שבורה']],
        modelAnswer: 'Avea un picior în ghips.',
      },
    ],
  },
  {
    id: 'probe-wrong-cake',
    title: 'Tortul greșit',
    paragraphs: [
      'Vlad a comandat un tort pentru șefa lui. La cofetărie era multă lume, iar vânzătoarea vorbea la telefon.',
      'La birou, toți colegii s-au strâns în jurul mesei. Vlad a deschis cutia. Pe tort scria: "La mulți ani, Azorel!" Azorel era, probabil, un câine.',
      'Șefa a tăcut o clipă, apoi a început să râdă. De atunci, la fiecare ședință, colegii îl întreabă pe Vlad ce mai face Azorel.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-wrong-cake-1',
        prompt: 'מה היה כתוב על העוגה?',
        expectedConcepts: [['azorel', 'שם של כלב', 'אזורל', 'שם אחר', 'מזל טוב לכלב', 'שם הכלב', 'כלב']],
        modelAnswer: '"La mulți ani, Azorel!"',
      },
      {
        id: 'probe-wrong-cake-2',
        prompt: 'איך הבוסית הגיבה?',
        expectedConcepts: [['râs', 'râdă', 'צחקה', 'היא צחקה', 'התחילה לצחוק']],
        modelAnswer: 'A început să râdă.',
      },
    ],
  },
  {
    id: 'probe-lighthouse',
    title: 'Farul',
    paragraphs: [
      'Pe malul mării, lângă Constanța, e un far mic. Paznicul lui, domnul Tudor, aprinde lumina în fiecare seară, deși vapoarele nu mai trec pe acolo.',
      '"De ce o aprindeți?", l-am întrebat. Domnul Tudor mi-a arătat o casă albă de pe deal. "Acolo stă fata mea. Când vede lumina, știe că sunt bine."',
      'În seara aceea am urcat pe deal. La fereastra casei albe era și acolo o lampă aprinsă.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-lighthouse-1',
        prompt: 'למה הוא מדליק את האור?',
        expectedConcepts: [['fata', 'הבת', 'בשביל הבת', 'שהבת תדע', 'שהבת תדע שהוא בסדר', 'בשביל הבת שלו']],
        modelAnswer: 'Ca fata lui să știe că e bine.',
      },
      {
        id: 'probe-lighthouse-2',
        prompt: 'מה היה בחלון של הבית הלבן?',
        expectedConcepts: [['lampă', 'מנורה', 'מנורה דולקת', 'אור', 'מנורה דלוקה']],
        modelAnswer: 'O lampă aprinsă.',
      },
    ],
  },
  {
    id: 'probe-bad-singer',
    title: 'Corul satului',
    paragraphs: [
      'În corul satului cântă treizeci de oameni, iar Costel cântă cel mai tare și cel mai fals. Nimeni nu îndrăznește să-i spună.',
      'Înainte de concursul de la oraș, dirijorul are o idee. "Costele, tu ții steagul. E cel mai important lucru." Costel e foarte mândru.',
      'Corul a câștigat locul întâi. În autobuz, toți au cântat în gura mare, și Costel cel mai tare. Nimeni nu s-a supărat.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-bad-singer-1',
        prompt: 'מה הבעיה עם קוסטל?',
        expectedConcepts: [['fals', 'מזייף', 'שר מזויף', 'שר לא יפה', 'שר רע', 'הוא מזייף', 'שר חזק']],
        modelAnswer: 'Cântă fals.',
      },
      {
        id: 'probe-bad-singer-2',
        prompt: 'מה המנצח ביקש ממנו לעשות?',
        expectedConcepts: [['steag', 'להחזיק את הדגל', 'דגל', 'להחזיק דגל']],
        modelAnswer: 'Să țină steagul.',
      },
    ],
  },
  {
    id: 'probe-two-letters',
    title: 'Două scrisori',
    paragraphs: [
      'Poștașul nou a încurcat două scrisori. Doamna Stan a primit o scrisoare de dragoste, iar doamna Preda o factură de gaz.',
      'Doamna Stan a citit scrisoarea de trei ori. Apoi a văzut numele de pe plic și a roșit. A bătut la ușa vecinei.',
      '"Cred că e a dumneavoastră", a spus ea. Doamna Preda a zâmbit. "Păstrați-o. Soțul meu îmi scrie în fiecare lună. Factura, însă, v-o dau înapoi cu plăcere."',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-two-letters-1',
        prompt: 'מה קיבלה גברת סטן בטעות?',
        expectedConcepts: [['dragoste', 'מכתב אהבה', 'מכתב', 'מכתב אהבה של השכנה']],
        modelAnswer: 'O scrisoare de dragoste.',
      },
      {
        id: 'probe-two-letters-2',
        prompt: 'מי כתב את המכתב?',
        expectedConcepts: [['soțul', 'בעלה', 'הבעל', 'הבעל של השכנה', 'בעלה של גברת פרדה']],
        modelAnswer: 'Soțul doamnei Preda.',
      },
    ],
  },
  {
    id: 'probe-snow-day',
    title: 'Zăpadă la Brașov',
    paragraphs: [
      'Azi-noapte a nins la Brașov. Dimineața, mașinile erau albe, iar școlile erau închise. Domnul Lazăr, profesor de matematică, a ieșit cu lopata.',
      'În fața blocului, elevii lui făceau un om de zăpadă. "Domnule profesor, ne lipsește un nas!", au strigat ei.',
      'Domnul Lazăr a intrat în casă și s-a întors cu un morcov și cu ochelarii lui vechi. Omul de zăpadă semăna acum cu cineva. Toți știau cu cine, dar nimeni n-a zis nimic.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-snow-day-1',
        prompt: 'למה בתי הספר היו סגורים?',
        expectedConcepts: [['nins', 'zăpadă', 'שלג', 'ירד שלג', 'בגלל השלג']],
        modelAnswer: 'Pentru că a nins.',
      },
      {
        id: 'probe-snow-day-2',
        prompt: 'מה המורה הביא לילדים?',
        expectedConcepts: [['morcov', 'ochelari', 'גזר', 'משקפיים', 'גזר ומשקפיים']],
        modelAnswer: 'Un morcov și ochelarii lui vechi.',
      },
    ],
  },
  {
    id: 'probe-lost-dog',
    title: 'Câinele de la gară',
    paragraphs: [
      'La gara din Sinaia trăiește un câine maro. Turiștii cred că e pierdut și îi dau de mâncare. Unii vor chiar să-l ia acasă.',
      'Dar câinele nu e pierdut. Stăpâna lui vinde bilete la ghișeul trei. El o așteaptă toată ziua pe peron și se face că e trist.',
      'Seara, după ultimul tren, cei doi pleacă împreună. Ea duce umbrela, iar el, foarte mulțumit, duce punga cu sandvișuri.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-lost-dog-1',
        prompt: 'איפה עובדת הבעלים של הכלב?',
        expectedConcepts: [['gară', 'bilete', 'ghișeu', 'בתחנה', 'בתחנת הרכבת', 'בקופה', 'מוכרת כרטיסים', 'תחנת רכבת']],
        modelAnswer: 'La gară, la ghișeul trei.',
      },
      {
        id: 'probe-lost-dog-2',
        prompt: 'למה התיירים נותנים לו אוכל?',
        expectedConcepts: [['pierdut', 'הם חושבים שהוא אבוד', 'אבוד', 'חושבים שהוא אבוד', 'שהוא הלך לאיבוד', 'עצוב']],
        modelAnswer: 'Cred că e pierdut.',
      },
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
    [['horse', 'cal'], ['mouse', 'șoarece'], ['bird', 'pasăre'], ['sheep', 'oaie'], ['bear', 'urs']],
    [['spoon', 'lingură'], ['wardrobe', 'dulap'], ['pencil', 'creion'], ['wall', 'zid'], ['hammer', 'ciocan']],
  ),
  ...contrast(
    'size',
    ['גדול מאדם', 'קטן מאדם'],
    [['ship', 'corabie'], ['forest', 'pădure'], ['castle', 'castel'], ['mountain', 'munte'], ['bridge', 'pod']],
    [['ring', 'inel'], ['needle', 'ac'], ['strawberry', 'căpșună'], ['button', 'nasture'], ['ant', 'furnică']],
  ),
  ...contrast(
    'feeling',
    ['נעים', 'לא נעים'],
    [['joy', 'bucurie'], ['peace', 'pace'], ['caress', 'mângâiere'], ['hug', 'îmbrățișare'], ['smile', 'zâmbet']],
    [['grief', 'tristețe'], ['danger', 'pericol'], ['pain', 'durere'], ['anger', 'furie'], ['wound', 'rană']],
  ),
]

export const probeWordPath = (id: string) => `probe/${id}`

export const seedSemanticProbeItems: readonly SemanticProbeItem[] = semanticProbeSources.map(
  (item) => ({ ...item, audioUrl: audioUrl(probeWordPath(item.id)) }),
)

export const seedDiagnosticUnitIds: readonly string[] = [
  'buna', 'multumesc', 'o-cafea', 'o-casa', 'apa', 'astazi', 'un-tren', 'paine',
]

export const seedSpellingCheckUnitIds: readonly string[] = [
  'paine', 'branza', 'o-masina', 'sambata', 'o-cheie', 'o-geanta', 'un-oras', 'multumesc',
  'maine', 'un-prieten', 'o-usa', 'o-ciorba', 'o-strada', 'un-baiat',
]

export const seedSpeakingChecksL1: readonly string[] = [
  'ספרו מי אתם, איפה אתם גרים ובמה אתם עובדים.',
  'היכנסו לבית קפה: ברכו, הזמינו בנימוס, שאלו כמה זה עולה, ובסוף היפרדו.',
  'ספרו מה עשיתם אתמול, מהבוקר עד הערב, ומה תעשו מחר.',
  'אתם בפגישה עם אדם מבוגר שאתם לא מכירים. דברו איתו ב-Dumneavoastră: הציגו את עצמכם, שאלו לשלומו ובקשו עזרה.',
]

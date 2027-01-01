import type { LanguagePack, ProbePassage } from '../../../engine/types'
import { verifyLexicalCoverage } from '../../../engine/verifier'
import type { SemanticProbeItem } from '../../types'
import { audioUrl } from './audioPaths'
import { knownLemmas } from './wordForms'

type ProbeSource = Pick<ProbePassage, 'id' | 'title' | 'paragraphs' | 'comprehensionQuestions'>

/** Stories for measuring only, as ordinary print has them. They must never appear in practice. */
export const probeSources: readonly ProbeSource[] = [
  {
    id: 'probe-green-bench',
    title: 'La panchina verde',
    paragraphs: [
      'Nel parco vicino a casa mia c\'è una panchina verde. Ogni pomeriggio, alle cinque, il signor Aldo si siede lì e legge il giornale. Accanto a lui lascia sempre un posto vuoto.',
      'Un giorno gli ho chiesto perché. "Mia moglie lavora all\'ospedale", mi ha detto. "Finisce alle sei, ed è sempre stanca. Gli altri posti sono occupati, a quell\'ora."',
      'Alle sei è arrivata una signora con i capelli grigi. Si è seduta e si è tolta le scarpe. Aldo le ha dato metà del giornale: la parte con le parole crociate.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-green-bench-1',
        prompt: 'בשביל מי אלדו שומר מקום?',
        expectedConcepts: [['moglie', 'אשתו', 'אישה שלו', 'האישה שלו', 'לאשתו', 'בשביל אשתו']],
        modelAnswer: 'Per sua moglie.',
      },
      {
        id: 'probe-green-bench-2',
        prompt: 'איפה היא עובדת?',
        expectedConcepts: [['ospedale', 'בית חולים', 'בבית חולים', 'בבית החולים']],
        modelAnswer: "All'ospedale.",
      },
    ],
  },
  {
    id: 'probe-lost-glasses',
    title: 'Gli occhiali del nonno',
    paragraphs: [
      'Il nonno non trova gli occhiali. Li cerca in cucina, sotto il letto e perfino nel frigo. Senza occhiali non vede niente, e quindi cercarli è molto difficile.',
      'Chiama mia madre, e mia madre chiama me. Arriviamo tutti e due in dieci minuti. Apriamo i cassetti, spostiamo il divano, guardiamo in giardino.',
      'Dopo un\'ora il nonno si siede, stanco, e si passa una mano tra i capelli. Poi ride. Gli occhiali erano lì, sulla sua testa.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-lost-glasses-1',
        prompt: 'מה סבא מחפש?',
        expectedConcepts: [['occhiali', 'משקפיים', 'את המשקפיים', 'המשקפיים', 'משקפיו']],
        modelAnswer: 'Gli occhiali.',
      },
      {
        id: 'probe-lost-glasses-2',
        prompt: 'איפה הם היו?',
        expectedConcepts: [['testa', 'ראש', 'על הראש', 'על הראש שלו', 'בראש']],
        modelAnswer: 'Sulla sua testa.',
      },
    ],
  },
  {
    id: 'probe-wrong-wedding',
    title: 'Il matrimonio sbagliato',
    paragraphs: [
      'Paolo era in ritardo per il matrimonio di un collega. È entrato in chiesa di corsa e si è seduto nell\'ultima fila. La sposa era bellissima, ma Paolo non la conosceva.',
      'Dopo la cerimonia è andato al ristorante con gli altri. Ha mangiato bene, ha ballato e ha parlato con tutti. Solo alla fine ha visto il nome dello sposo sulla torta: non era il suo collega.',
      'Oggi Paolo racconta sempre questa storia. La racconta con sua moglie, che quel giorno era seduta accanto a lui.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-wrong-wedding-1',
        prompt: 'איך פאולו גילה שהוא בחתונה הלא נכונה?',
        expectedConcepts: [['torta', 'nome', 'עוגה', 'על העוגה', 'השם על העוגה', 'שם החתן', 'השם']],
        modelAnswer: 'Ha visto il nome dello sposo sulla torta.',
      },
      {
        id: 'probe-wrong-wedding-2',
        prompt: 'את מי הוא הכיר שם?',
        expectedConcepts: [['moglie', 'אשתו', 'את אשתו', 'האישה שלו', 'אישה שלו']],
        modelAnswer: 'Sua moglie.',
      },
    ],
  },
  {
    id: 'probe-night-baker',
    title: 'Il fornaio della notte',
    paragraphs: [
      'Nella nostra via il fornaio comincia a lavorare alle tre di notte. Alle quattro tutta la strada profuma di pane caldo, ma a quell\'ora dormono tutti.',
      'Quasi tutti. Irene è infermiera e torna a casa alle quattro e mezza. Il fornaio la vede dalla finestra, apre la porta e le dà un panino. Non parlano mai: sono troppo stanchi.',
      'A dicembre Irene ha cambiato orario. Adesso lavora di giorno. Però mette la sveglia alle quattro, scende in pigiama e compra il pane.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-night-baker-1',
        prompt: 'במה אירנה עובדת?',
        expectedConcepts: [['infermiera', 'אחות', 'היא אחות', 'אחות בבית חולים']],
        modelAnswer: 'È infermiera.',
      },
      {
        id: 'probe-night-baker-2',
        prompt: 'למה היא קמה עכשיו בארבע?',
        expectedConcepts: [['pane', 'fornaio', 'לחם', 'לקנות לחם', 'בשביל הלחם', 'האופה', 'לראות את האופה', 'לפגוש את האופה']],
        modelAnswer: 'Per comprare il pane.',
      },
    ],
  },
  {
    id: 'probe-silent-clock',
    title: "L'orologio della piazza",
    paragraphs: [
      'L\'orologio della piazza era fermo da vent\'anni. Segnava sempre le sette e dieci. I turisti ridevano, ma gli abitanti del paese non ci facevano più caso.',
      'L\'anno scorso il sindaco lo ha fatto riparare. Che disastro! Tutti arrivavano in ritardo. "Prima era facile", diceva il barbiere. "Aprivo quando mi svegliavo."',
      'Dopo un mese, una notte, qualcuno è salito sulla torre. La mattina dopo l\'orologio segnava le sette e dieci. Il sindaco lo ha guardato, ha sorriso e ha ordinato un altro caffè.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-silent-clock-1',
        prompt: 'מה הייתה הבעיה בשעון?',
        expectedConcepts: [['fermo', 'עצר', 'לא עבד', 'היה עצור', 'תקוע', 'עמד', 'לא זז', 'מקולקל']],
        modelAnswer: 'Era fermo da vent\'anni.',
      },
      {
        id: 'probe-silent-clock-2',
        prompt: 'מה קרה אחרי שתיקנו אותו?',
        expectedConcepts: [['ritardo', 'איחרו', 'כולם איחרו', 'אנשים איחרו', 'מאחרים', 'עצרו אותו', 'מישהו עצר אותו', 'קלקלו אותו']],
        modelAnswer: 'Tutti arrivavano in ritardo.',
      },
    ],
  },
  {
    id: 'probe-two-umbrellas',
    title: 'Due ombrelli',
    paragraphs: [
      'Piove, e Silvia aspetta l\'autobus senza ombrello. Accanto a lei un ragazzo ne ha due: uno blu e uno giallo, molto piccolo.',
      '"Ne vuole uno?", le chiede, e le dà quello blu. Silvia lo ringrazia. Il ragazzo apre l\'ombrello giallo e si bagna tutta la schiena.',
      '"Perché ha un ombrello da bambino?", chiede Silvia. "È di mia figlia", risponde lui. "Oggi è a scuola, e al ritorno vuole sempre usare il mio. Dice che sotto quello grande piove di meno."',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-two-umbrellas-1',
        prompt: 'של מי המטרייה הצהובה?',
        expectedConcepts: [['figlia', 'הבת', 'הבת שלו', 'של הבת', 'של הבת שלו', 'בתו', 'ילדה']],
        modelAnswer: 'Di sua figlia.',
      },
      {
        id: 'probe-two-umbrellas-2',
        prompt: 'מה הבחור נתן לסילביה?',
        expectedConcepts: [['ombrello', 'blu', 'מטרייה', 'מטריה', 'את המטרייה הכחולה', 'מטרייה כחולה']],
        modelAnswer: "L'ombrello blu.",
      },
    ],
  },
  {
    id: 'probe-third-floor-piano',
    title: 'Il pianoforte',
    paragraphs: [
      'Il nuovo inquilino del terzo piano suona il pianoforte, ma solo la stessa canzone, e sempre male. La signora del secondo piano non ne può più.',
      'Una sera sale le scale e bussa. Apre un uomo di settant\'anni, con gli occhiali sul naso. "Mi scusi", dice subito. "Era la canzone preferita di mia moglie. Sto imparando."',
      'La signora resta in silenzio. Poi entra, si siede e mette le mani sui tasti. Per trent\'anni è stata insegnante di musica. Adesso nel palazzo la canzone si sente ogni sera, e va molto meglio.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-third-floor-piano-1',
        prompt: 'למה הוא מנגן תמיד את אותו שיר?',
        expectedConcepts: [['moglie', 'preferita', 'אשתו', 'אשתו אהבה', 'השיר של אשתו', 'האהוב על אשתו', 'בשביל אשתו']],
        modelAnswer: 'Era la canzone preferita di sua moglie.',
      },
      {
        id: 'probe-third-floor-piano-2',
        prompt: 'במה עבדה השכנה?',
        expectedConcepts: [['insegnante', 'musica', 'מורה', 'מורה למוזיקה', 'לימדה מוזיקה', 'לימדה']],
        modelAnswer: 'Era insegnante di musica.',
      },
    ],
  },
  {
    id: 'probe-suitcase',
    title: 'La valigia blu',
    paragraphs: [
      'All\'aeroporto di Palermo la mia valigia è arrivata per ultima. Era blu, era pesante, e dentro c\'erano dodici barattoli di marmellata.',
      'Ma io non avevo messo nessuna marmellata. Ho cercato un nome e ho trovato un biglietto: "Per Carla, così non dimentichi casa. La mamma." E un numero di telefono.',
      'Ho chiamato Carla. Lei aveva la mia valigia, con le mie camicie e i miei libri. Ci siamo incontrati in un bar. Lei mi ha regalato un barattolo, e io non ho ancora finito di ringraziare sua madre.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-suitcase-1',
        prompt: 'מה היה במזוודה?',
        expectedConcepts: [['marmellata', 'ריבה', 'צנצנות ריבה', 'צנצנות', 'ריבות']],
        modelAnswer: 'Dodici barattoli di marmellata.',
      },
      {
        id: 'probe-suitcase-2',
        prompt: 'איך הוא מצא את קרלה?',
        expectedConcepts: [['biglietto', 'numero', 'telefono', 'פתק', 'מספר טלפון', 'טלפון', 'היה מספר', 'התקשר']],
        modelAnswer: 'Ha trovato un biglietto con un numero di telefono.',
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
    [['horse', 'cavallo'], ['mouse', 'topo'], ['bird', 'uccello'], ['sheep', 'pecora'], ['bear', 'orso']],
    [['spoon', 'cucchiaio'], ['wardrobe', 'armadio'], ['pencil', 'matita'], ['wall', 'muro'], ['hammer', 'martello']],
  ),
  ...contrast(
    'size',
    ['גדול מאדם', 'קטן מאדם'],
    [['ship', 'nave'], ['forest', 'bosco'], ['castle', 'castello'], ['mountain', 'montagna'], ['bridge', 'ponte']],
    [['ring', 'anello'], ['needle', 'ago'], ['strawberry', 'fragola'], ['nail', 'chiodo'], ['ant', 'formica']],
  ),
  ...contrast(
    'feeling',
    ['נעים', 'לא נעים'],
    [['joy', 'gioia'], ['peace', 'pace'], ['caress', 'carezza'], ['hug', 'abbraccio'], ['smile', 'sorriso']],
    [['grief', 'tristezza'], ['danger', 'pericolo'], ['pain', 'dolore'], ['anger', 'rabbia'], ['wound', 'ferita']],
  ),
]

export const probeWordPath = (id: string) => `probe/${id}`

export const seedSemanticProbeItems: readonly SemanticProbeItem[] = semanticProbeSources.map(
  (item) => ({ ...item, audioUrl: audioUrl(probeWordPath(item.id)) }),
)

export const seedDiagnosticUnitIds: readonly string[] = [
  'ciao', 'grazie', 'il-caffe', 'la-casa', 'l-acqua', 'oggi', 'il-lavoro', 'il-pane',
]

export const seedSpellingCheckUnitIds: readonly string[] = [
  'il-cappuccino', 'l-acqua', 'la-famiglia', 'il-bagno', 'la-chiave', 'il-formaggio', 'il-letto', 'perche',
  'il-pesce', 'lo-scontrino', 'la-mattina', 'quattordici', 'il-biglietto', 'la-nonna',
]

export const seedSpeakingChecksL1: readonly string[] = [
  'ספרו מי אתם, איפה אתם גרים ובמה אתם עובדים.',
  'היכנסו לבר: ברכו, הזמינו בנימוס, שאלו כמה זה עולה, ובסוף היפרדו.',
  'ספרו מה עשיתם אתמול, מהבוקר עד הערב, ומה היה מסביב.',
  'דברו עם פקידת המלון בצורה רשמית: משהו בחדר לא עובד. הסבירו, בקשו פתרון והודו לה.',
]

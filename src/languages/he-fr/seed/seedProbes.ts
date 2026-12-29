import type { LanguagePack, ProbePassage } from '../../../engine/types'
import { verifyLexicalCoverage } from '../../../engine/verifier'
import type { SemanticProbeItem } from '../../types'
import { audioUrl } from './audioPaths'
import { keepSigns } from './silent'
import { knownLemmas } from './wordForms'

type ProbeSource = Pick<ProbePassage, 'id' | 'title' | 'paragraphs' | 'comprehensionQuestions'>

/** Stories for measuring only, as ordinary print has them. They must never appear in practice. */
export const probeSources: readonly ProbeSource[] = [
  {
    id: 'probe-red-umbrella',
    title: 'Le parapluie rouge',
    paragraphs: [
      "Chaque matin, un homme attend le bus devant la mairie. Il a toujours un parapluie rouge, même quand il fait beau. Les gens du quartier l'appellent monsieur Pluie.",
      "Un jour, une petite fille lui demande : « Pourquoi vous avez un parapluie ? Il y a du soleil ! » L'homme sourit. « C'est pour ma femme. Elle ne voit pas bien. »",
      'Le bus arrive. Une vieille dame descend. Elle regarde autour de la place, elle trouve le parapluie rouge et elle lève la main.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-red-umbrella-1',
        prompt: 'איזה צבע המטרייה של האיש?',
        expectedConcepts: [['rouge', 'אדום', 'אדומה', 'מטרייה אדומה']],
        modelAnswer: 'Son parapluie est rouge.',
      },
      {
        id: 'probe-red-umbrella-2',
        prompt: 'למה הוא מחזיק מטרייה גם כשיש שמש?',
        expectedConcepts: [
          ['femme', 'אשתו', 'לאשתו', 'בשביל אשתו', 'האישה', 'שאשתו'],
          ['voit', 'trouve', 'רואה', 'תמצא', 'לא רואה טוב', 'שתמצא אותו', 'למצוא', 'לזהות', 'תזהה', 'תראה'],
        ],
        modelAnswer: 'Sa femme ne voit pas bien, et elle trouve le parapluie rouge.',
      },
    ],
  },
  {
    id: 'probe-spaghetti',
    title: 'Le chien du restaurant',
    paragraphs: [
      "Dans notre rue, il y a un petit restaurant italien. Le chien du patron dort toujours devant la porte. Il s'appelle Spaghetti.",
      "Hier, Spaghetti n'était plus là. Le patron a fermé le restaurant et tout le quartier a cherché le chien : au parc, à l'école, derrière l'église.",
      "À huit heures du soir, une femme a téléphoné. C'était la patronne du restaurant chinois, deux rues plus loin. « Votre chien est ici, a dit la femme. Il a déjà mangé deux fois. »",
    ],
    comprehensionQuestions: [
      {
        id: 'probe-spaghetti-1',
        prompt: 'מה קרה אתמול?',
        expectedConcepts: [['chien', 'cherché', 'הכלב', 'כלב', 'נעלם', 'הלך לאיבוד', 'חיפשו', 'הכלב נעלם', 'ברח', 'אבד']],
        modelAnswer: "Le chien n'était plus devant la porte.",
      },
      {
        id: 'probe-spaghetti-2',
        prompt: 'איפה מצאו אותו?',
        expectedConcepts: [['chinois', 'סיני', 'הסיני', 'במסעדה', 'מסעדה סינית', 'במסעדה סינית', 'במסעדה הסינית', 'סינית']],
        modelAnswer: 'Il était au restaurant chinois.',
      },
    ],
  },
  {
    id: 'probe-wrong-train',
    title: 'Le mauvais train',
    paragraphs: [
      "Paul allait à Nice pour un mariage. Il était en retard, il a couru et il est monté dans le premier train. Après une heure, il a regardé par la fenêtre. Il neigeait.",
      "« Ce train va où ? » a demandé Paul. « À Grenoble, monsieur », a répondu sa voisine. À Nice, il ne neige jamais.",
      "Paul a téléphoné à son frère. « Je ne peux pas venir », a dit Paul. Son frère a ri. « Ce n'est pas grave. Le mariage, c'est samedi prochain. »",
    ],
    comprehensionQuestions: [
      {
        id: 'probe-wrong-train-1',
        prompt: 'איך פול הבין שהוא ברכבת הלא נכונה?',
        expectedConcepts: [['neige', 'neigeait', 'שלג', 'ירד שלג', 'היה שלג', 'השלג']],
        modelAnswer: 'Il neigeait.',
      },
      {
        id: 'probe-wrong-train-2',
        prompt: 'למה הוא לא באמת איחר?',
        expectedConcepts: [['samedi', 'prochain', 'שבת', 'בשבת', 'בשבת הבאה', 'שבוע הבא', 'בשבוע הבא']],
        modelAnswer: 'Le mariage est samedi prochain.',
      },
    ],
  },
  {
    id: 'probe-green-pull',
    title: 'Le pull vert',
    paragraphs: [
      "Ma grand-mère m'a donné un pull vert. Il était trop grand et il n'était pas très beau. J'ai dit merci, et j'ai mis le pull dans une boîte.",
      "L'hiver dernier, il faisait très froid et je n'avais plus rien de propre. J'ai donc mis le pull vert pour aller au travail.",
      "Dans le métro, une jeune femme m'a regardé et elle a ri. Elle avait le même pull. « Votre grand-mère habite aussi rue Victor-Hugo ? » a demandé la femme. Aujourd'hui, nos grands-mères sont toujours voisines. Et nous, on est mariés.",
    ],
    comprehensionQuestions: [
      {
        id: 'probe-green-pull-1',
        prompt: 'למה הוא לבש בסוף את הסוודר?',
        expectedConcepts: [['froid', 'propre', 'קר', 'נקי', 'היה קר', 'לא היה לו משהו נקי', 'בגדים נקיים']],
        modelAnswer: "Il faisait froid et il n'avait plus rien de propre.",
      },
      {
        id: 'probe-green-pull-2',
        prompt: 'מה הוא והאישה במטרו גילו שמשותף להם?',
        expectedConcepts: [
          ['pull', 'même', 'סוודר', 'אותו סוודר', 'הסוודר', 'סבתות', 'סבתא', 'הסבתות', 'שכנות', 'הסבתות שכנות'],
        ],
        modelAnswer: 'Ils avaient le même pull, et leurs grands-mères sont voisines.',
      },
    ],
  },
  {
    id: 'probe-beach-library',
    title: 'Des livres sur la plage',
    paragraphs: [
      "Quand la petite école du village a fermé, personne ne savait quoi faire des livres. Claire, l'ancienne maîtresse, a acheté une vieille voiture bleue et elle a mis tous les livres dedans.",
      "Depuis, chaque été, elle va sur la plage avec sa voiture. On prend un livre, on lit au soleil, et on rapporte le livre le soir. C'est gratuit.",
      "L'année dernière, un livre n'est pas revenu. Mais au mois de janvier, Claire a reçu un grand paquet du Canada. Dedans, il y avait son livre, et vingt autres.",
    ],
    comprehensionQuestions: [
      {
        id: 'probe-beach-library-1',
        prompt: 'איפה קלייר שמה את הספרים של בית הספר?',
        expectedConcepts: [['voiture', 'מכונית', 'במכונית', 'באוטו', 'אוטו', 'ברכב', 'במכונית כחולה', 'רכב']],
        modelAnswer: 'Elle a mis les livres dans une vieille voiture.',
      },
      {
        id: 'probe-beach-library-2',
        prompt: 'מה היה בחבילה מקנדה?',
        expectedConcepts: [
          ['livre', 'livres', 'ספר', 'ספרים', 'הספר', 'עשרים ספרים', 'הספר שלה'],
          ['vingt', 'autres', '20', 'עשרים', 'עוד', 'אחרים', 'נוספים', 'עוד עשרים'],
        ],
        modelAnswer: 'Il y avait son livre et vingt autres livres.',
      },
    ],
  },
  {
    id: 'probe-tart-contest',
    title: 'La meilleure tarte',
    paragraphs: [
      "Tous les ans, au mois de septembre, notre village cherche la meilleure tarte aux pommes. Depuis dix ans, c'est toujours madame Petit qui gagne.",
      "Cette année, un jeune homme est arrivé avec une tarte un peu noire. Tout le monde a souri. Puis le maire a goûté, et il n'a rien dit pendant une minute. Il a pris un deuxième morceau.",
      "Le jeune homme a gagné. Madame Petit a demandé : « Qui vous a appris à faire cette tarte ? » « C'est vous, madame, a répondu l'homme. J'ai travaillé dans votre cuisine, il y a quinze ans. »",
    ],
    comprehensionQuestions: [
      {
        id: 'probe-tart-contest-1',
        prompt: 'מה עשה ראש הכפר אחרי שטעם את העוגה?',
        expectedConcepts: [
          ['deuxième', 'morceau', 'עוד', 'שנייה', 'עוד חתיכה', 'חתיכה', 'חתיכה שנייה', 'לקח עוד', 'שתק', 'לא אמר כלום'],
        ],
        modelAnswer: "Il n'a rien dit, et il a pris un deuxième morceau.",
      },
      {
        id: 'probe-tart-contest-2',
        prompt: 'ממי הצעיר למד לאפות?',
        expectedConcepts: [['petit', 'madame', 'ממנה', 'פטי', 'גברת פטי', 'מגברת פטי', 'מהמנצחת', 'מהזוכה הקודמת']],
        modelAnswer: 'Il a appris avec madame Petit.',
      },
    ],
  },
  {
    id: 'probe-lost-phone',
    title: 'Le téléphone dans le taxi',
    paragraphs: [
      "Hier soir, j'ai oublié mon téléphone dans un taxi. J'ai appelé mon numéro, et une vieille dame a répondu. Elle ne comprenait pas bien, mais elle était très gentille.",
      "« Votre mère a appelé trois fois, a dit la dame. J'ai parlé avec elle. Elle pense que vous travaillez trop. Moi aussi, d'ailleurs. »",
      "Ce matin, je suis allé chercher mon téléphone chez elle. Ma mère était déjà dans la cuisine. Elles buvaient un thé ensemble.",
    ],
    comprehensionQuestions: [
      {
        id: 'probe-lost-phone-1',
        prompt: 'מה האימא חושבת עליו?',
        expectedConcepts: [['travaille', 'travaillez', 'trop', 'עובד', 'עובד יותר מדי', 'עובד קשה', 'שהוא עובד יותר מדי']],
        modelAnswer: "Elle pense qu'il travaille trop.",
      },
      {
        id: 'probe-lost-phone-2',
        prompt: 'את מי הוא מצא בבוקר אצל האישה?',
        expectedConcepts: [['mère', 'אימא', 'אמא', 'אימא שלו', 'אמא שלו', 'את אימא שלו', 'את אמא שלו']],
        modelAnswer: 'Sa mère était déjà là.',
      },
    ],
  },
  {
    id: 'probe-old-student',
    title: "L'élève de quatre-vingts ans",
    paragraphs: [
      "Lundi matin, un nouvel élève est entré dans la classe. Il avait quatre-vingts ans, un cahier neuf et un sac d'enfant sur le dos.",
      "« Je m'appelle André, a dit le monsieur. Quand j'étais petit, il fallait travailler dans les champs. Je veux que vous m'appreniez à lire. »",
      "Les enfants ont d'abord ri, puis ils ont commencé à aider André. À la fin de l'année, il a lu une lettre devant toute la classe. C'était une lettre de sa femme. Elle avait écrit cette lettre soixante ans avant.",
    ],
    comprehensionQuestions: [
      {
        id: 'probe-old-student-1',
        prompt: 'למה אנדרה לא למד לקרוא כשהיה ילד?',
        expectedConcepts: [['travailler', 'champs', 'עבד', 'לעבוד', 'בשדות', 'בשדה', 'היה צריך לעבוד', 'שדות', 'עבודה']],
        modelAnswer: 'Il travaillait dans les champs.',
      },
      {
        id: 'probe-old-student-2',
        prompt: 'מה הוא קרא בסוף השנה, וממי?',
        expectedConcepts: [
          ['lettre', 'מכתב', 'את המכתב'],
          ['femme', 'אשתו', 'מאשתו', 'של אשתו', 'האישה שלו'],
        ],
        modelAnswer: 'Il a lu une lettre de sa femme.',
      },
    ],
  },
]

export const buildSeedProbePassages = (pack: LanguagePack): ProbePassage[] =>
  probeSources.map((source) => {
    const text = source.paragraphs.join('\n')
    return {
      ...source,
      paragraphs: source.paragraphs.map(keepSigns),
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
    [['horse', 'cheval'], ['cow', 'vache'], ['mouse', 'souris'], ['fish', 'poisson'], ['bear', 'ours']],
    [['spoon', 'cuillère'], ['wardrobe', 'armoire'], ['pencil', 'crayon'], ['wall', 'mur'], ['shoe', 'chaussure']],
  ),
  ...contrast(
    'size',
    ['גדול מאדם', 'קטן מאדם'],
    [['mountain', 'montagne'], ['boat', 'bateau'], ['bridge', 'pont'], ['forest', 'forêt'], ['castle', 'château']],
    [['ring', 'bague'], ['needle', 'aiguille'], ['strawberry', 'fraise'], ['nail', 'clou'], ['ant', 'fourmi']],
  ),
  ...contrast(
    'feeling',
    ['נעים', 'לא נעים'],
    [['love', 'amour'], ['happiness', 'bonheur'], ['caress', 'caresse'], ['hug', 'câlin'], ['joy', 'joie']],
    [['pain', 'douleur'], ['war', 'guerre'], ['sick', 'malade'], ['anger', 'colère'], ['wound', 'blessure']],
  ),
]

export const probeWordPath = (id: string) => `probe/${id}`

export const seedSemanticProbeItems: readonly SemanticProbeItem[] = semanticProbeSources.map(
  (item) => ({ ...item, audioUrl: audioUrl(probeWordPath(item.id)) }),
)

export const seedDiagnosticUnitIds: readonly string[] = [
  'bonjour', 'merci', 'le-cafe', 'la-maison', 'l-eau', 'aujourd-hui', 'travailler', 'le-pain',
]

export const seedSpellingCheckUnitIds: readonly string[] = [
  'beaucoup', 'l-eau', 'la-voiture', 'le-gateau', 'trois', 'deux', 'le-temps', 'petit', 'grand',
  'la-nuit', 'l-oiseau', 'le-roi', 'la-soeur', 'le-doigt',
]

export const seedSpeakingChecksL1: readonly string[] = [
  'ספרו מי אתם, איפה אתם גרים ובמה אתם עובדים.',
  'היכנסו לבית קפה: ברכו, הזמינו, בקשו שינוי קטן, ובסוף את החשבון.',
  'ספרו מה עשיתם אתמול, מהבוקר עד הערב, ומה היה מסביב.',
  'בקשו בעדינות משכן להנמיך את המוזיקה, הסבירו למה, והציעו פתרון.',
]

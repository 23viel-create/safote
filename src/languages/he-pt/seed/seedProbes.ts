import type { LanguagePack, ProbePassage } from '../../../engine/types'
import { verifyLexicalCoverage } from '../../../engine/verifier'
import type { SemanticProbeItem } from '../../types'
import { audioUrl } from './audioPaths'
import { knownLemmas } from './wordForms'

type ProbeSource = Pick<ProbePassage, 'id' | 'title' | 'paragraphs' | 'comprehensionQuestions'>

/** Stories for measuring only, as ordinary print has them. They must never appear in practice. */
export const probeSources: readonly ProbeSource[] = [
  {
    id: 'probe-blue-window',
    title: 'A janela azul',
    paragraphs: [
      'Dona Marta mora no quinto andar. Todos os dias, às quatro da tarde, ela abre a janela azul e espera.',
      'Na rua, um rapaz passa de bicicleta e levanta a mão. Dona Marta também levanta a mão. Eles nunca se falaram.',
      'Ontem o rapaz não passou. Hoje ele parou na frente do prédio com uma perna machucada e um ramo de flores. "Desculpe o atraso", gritou ele. "Quem é a senhora?"',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-blue-window-1',
        prompt: 'למה דונה מרטה פותחת את החלון כל יום?',
        expectedConcepts: [['rapaz', 'bicicleta', 'לראות את הבחור', 'בחור', 'נער', 'אופניים', 'לנופף', 'לחכות לבחור', 'לחכות לנער', 'רוכב']],
        modelAnswer: 'Para ver o rapaz da bicicleta.',
      },
      {
        id: 'probe-blue-window-2',
        prompt: 'למה הבחור לא עבר אתמול?',
        expectedConcepts: [['perna', 'machucada', 'רגל', 'נפצע', 'רגל פצועה', 'כאבה לו הרגל', 'פציעה', 'נפגע ברגל']],
        modelAnswer: 'Porque machucou a perna.',
      },
    ],
  },
  {
    id: 'probe-wrong-coat',
    title: 'O casaco errado',
    paragraphs: [
      'No restaurante, Sérgio pegou o casaco e saiu com pressa. Na rua, colocou a mão no bolso e encontrou uma chave que não era dele.',
      'No outro bolso havia um bilhete: "Não esqueça: hoje ela faz quarenta anos." Sérgio voltou correndo.',
      'Um homem procurava o casaco embaixo das mesas. "O bilhete!", disse ele. "Que horas são?" Eram onze e meia da noite. A loja de flores já estava fechada, mas a cozinha do restaurante ainda tinha um bolo.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-wrong-coat-1',
        prompt: 'איך סרז׳יו הבין שזה לא המעיל שלו?',
        expectedConcepts: [['chave', 'bilhete', 'מפתח', 'מפתח זר', 'מפתח לא שלו', 'פתק', 'מצא מפתח', 'לפי המפתח']],
        modelAnswer: 'Encontrou uma chave que não era dele.',
      },
      {
        id: 'probe-wrong-coat-2',
        prompt: 'מה האיש כמעט שכח?',
        expectedConcepts: [['aniversário', 'quarenta', 'יום הולדת', 'יום ההולדת', 'יום הולדת ארבעים', 'שהיא בת ארבעים', 'את יום ההולדת שלה']],
        modelAnswer: 'O aniversário dela.',
      },
    ],
  },
  {
    id: 'probe-grandfather-radio',
    title: 'O rádio do avô',
    paragraphs: [
      'O rádio do meu avô tinha cinquenta anos e só pegava uma estação. Meu avô não se importava: ele gostava daquela.',
      'No Natal, a família comprou um rádio moderno para ele. Meu avô agradeceu, colocou o rádio novo na sala e continuou na cozinha com o velho.',
      'Um dia a estação acabou. Ficou só o barulho. Meu avô ouviu o barulho por uma semana. Depois meu primo, que estuda música, começou a ler as notícias para ele, todas as manhãs, com voz de rádio.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-grandfather-radio-1',
        prompt: 'מה המשפחה קנתה לסבא?',
        expectedConcepts: [['rádio', 'רדיו', 'רדיו חדש', 'רדיו מודרני']],
        modelAnswer: 'Um rádio moderno.',
      },
      {
        id: 'probe-grandfather-radio-2',
        prompt: 'מה בן הדוד עושה כל בוקר?',
        expectedConcepts: [['notícias', 'lê', 'חדשות', 'מקריא חדשות', 'קורא חדשות', 'קורא לו חדשות', 'מקריא']],
        modelAnswer: 'Lê as notícias para o avô.',
      },
    ],
  },
  {
    id: 'probe-elevator',
    title: 'Quatro pessoas no elevador',
    paragraphs: [
      'O elevador parou entre o sexto e o sétimo andar. Dentro dele estavam uma médica, um menino, um homem de gravata e uma senhora com um pacote de laranjas.',
      '"Tenho uma reunião muito importante", disse o homem, e olhou o relógio três vezes. A senhora deu uma laranja a cada um.',
      'Quando a porta abriu, duas horas depois, ninguém saiu logo. O menino estava terminando de contar uma história, e o homem de gravata queria saber o fim.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-elevator-1',
        prompt: 'מה הגברת נתנה לכולם?',
        expectedConcepts: [['laranja', 'תפוז', 'תפוזים']],
        modelAnswer: 'Uma laranja.',
      },
      {
        id: 'probe-elevator-2',
        prompt: 'למה האיש עם העניבה לא מיהר לצאת?',
        expectedConcepts: [['história', 'fim', 'סיפור', 'סוף הסיפור', 'לשמוע את הסוף', 'לדעת את הסוף', 'הילד סיפר סיפור']],
        modelAnswer: 'Queria saber o fim da história.',
      },
    ],
  },
  {
    id: 'probe-fishermans-soup',
    title: 'A placa do restaurante',
    paragraphs: [
      'Seu Antônio tinha um restaurante pequeno perto do porto. Na porta havia uma placa: "Amanhã a comida é de graça."',
      'Os turistas riam, tiravam fotos e voltavam no dia seguinte. A placa dizia a mesma coisa. Então eles ficavam para almoçar, e pagavam.',
      'Um dia uma menina entrou e disse: "Eu vim ontem, e ontem o amanhã era hoje." Seu Antônio pensou muito. Desde então, a menina almoça lá todas as terças, sem pagar.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-fishermans-soup-1',
        prompt: 'מה היה כתוב בשלט?',
        expectedConcepts: [['graça', 'amanhã', 'חינם', 'מחר האוכל חינם', 'מחר חינם', 'אוכל בחינם מחר', 'בחינם']],
        modelAnswer: 'Amanhã a comida é de graça.',
      },
      {
        id: 'probe-fishermans-soup-2',
        prompt: 'למה הילדה לא משלמת?',
        expectedConcepts: [['ontem', 'hoje', 'חכמה', 'צדקה', 'היא באה אתמול', 'אתמול המחר היה היום', 'הייתה חכמה', 'ענתה בחוכמה', 'מחר של אתמול הוא היום']],
        modelAnswer: 'Porque o amanhã de ontem é hoje.',
      },
    ],
  },
  {
    id: 'probe-the-letter',
    title: 'Uma carta sem nome',
    paragraphs: [
      'Durante trinta anos, Lúcia trabalhou no correio. Ela conhecia todas as ruas da cidade e quase todos os nomes.',
      'Na última semana antes da aposentadoria, chegou uma carta sem endereço. No envelope estava escrito apenas: "Para a pessoa que sempre sorri."',
      'Os colegas procuraram durante três dias. Depois um deles colocou a carta na mesa de Lúcia. Dentro havia trinta assinaturas, uma de cada rua.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-the-letter-1',
        prompt: 'איפה לוסיה עבדה?',
        expectedConcepts: [['correio', 'דואר', 'בדואר']],
        modelAnswer: 'No correio.',
      },
      {
        id: 'probe-the-letter-2',
        prompt: 'למי היה המכתב?',
        expectedConcepts: [['Lúcia', 'ela', 'לוסיה', 'ללוסיה', 'לה', 'אליה', 'בשבילה']],
        modelAnswer: 'Era para Lúcia.',
      },
    ],
  },
  {
    id: 'probe-football',
    title: 'O pior jogador',
    paragraphs: [
      'Nosso time perdeu todos os jogos do ano. O pior jogador era eu. O treinador nunca reclamava: ele me deixava no banco e pedia para eu contar piadas.',
      'No último jogo faltou um jogador, e eu entrei. Aos oitenta minutos, a bola bateu na minha cabeça e entrou no gol.',
      'Perdemos por cinco a um. Mesmo assim, meus amigos me carregaram pela rua, e uma senhora perguntou se a gente tinha ganhado o campeonato.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-football-1',
        prompt: 'מה המאמן ביקש ממנו לעשות על הספסל?',
        expectedConcepts: [['piadas', 'בדיחות', 'לספר בדיחות']],
        modelAnswer: 'Contar piadas.',
      },
      {
        id: 'probe-football-2',
        prompt: 'איך הוא הבקיע?',
        expectedConcepts: [['cabeça', 'bola', 'בראש', 'הכדור פגע בראש', 'עם הראש', 'במקרה', 'בטעות', 'נגיחה']],
        modelAnswer: 'A bola bateu na cabeça dele.',
      },
    ],
  },
  {
    id: 'probe-night-bus',
    title: 'O último ônibus',
    paragraphs: [
      'Paulo dirige o último ônibus da noite. À uma e meia da manhã quase ninguém sobe, só uma estudante que dorme sempre no mesmo lugar.',
      'Paulo sabe onde ela desce. Dois minutos antes, ele aumenta a música, devagar, até ela acordar. Ela nunca percebeu.',
      'Em dezembro a estudante terminou o curso. Na última viagem ela não dormiu. Quando desceu, deixou no banco um disco e um papel: "Obrigada pela música."',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-night-bus-1',
        prompt: 'איך פאולו מעיר את הסטודנטית?',
        expectedConcepts: [['música', 'מוזיקה', 'מגביר את המוזיקה', 'מגביר מוזיקה', 'במוזיקה']],
        modelAnswer: 'Aumenta a música devagar.',
      },
      {
        id: 'probe-night-bus-2',
        prompt: 'איך יודעים שהיא שמה לב?',
        expectedConcepts: [['papel', 'obrigada', 'disco', 'פתק', 'השאירה פתק', 'הודתה לו', 'תודה על המוזיקה', 'תקליט', 'דיסק', 'השאירה תקליט']],
        modelAnswer: 'Deixou um papel: "Obrigada pela música."',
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
    [['horse', 'cavalo'], ['mouse', 'rato'], ['bird', 'pássaro'], ['sheep', 'ovelha'], ['bear', 'urso']],
    [['spoon', 'colher'], ['wardrobe', 'armário'], ['pencil', 'lápis'], ['wall', 'parede'], ['hammer', 'martelo']],
  ),
  ...contrast(
    'size',
    ['גדול מאדם', 'קטן מאדם'],
    [['ship', 'navio'], ['forest', 'floresta'], ['castle', 'castelo'], ['church', 'igreja'], ['tower', 'torre']],
    [['ring', 'anel'], ['needle', 'agulha'], ['strawberry', 'morango'], ['nail', 'prego'], ['ant', 'formiga']],
  ),
  ...contrast(
    'feeling',
    ['נעים', 'לא נעים'],
    [['joy', 'alegria'], ['peace', 'paz'], ['caress', 'carinho'], ['hug', 'abraço'], ['luck', 'sorte']],
    [['grief', 'tristeza'], ['danger', 'perigo'], ['fear', 'medo'], ['anger', 'raiva'], ['wound', 'ferida']],
  ),
]

export const probeWordPath = (id: string) => `probe/${id}`

export const seedSemanticProbeItems: readonly SemanticProbeItem[] = semanticProbeSources.map(
  (item) => ({ ...item, audioUrl: audioUrl(probeWordPath(item.id)) }),
)

export const seedDiagnosticUnitIds: readonly string[] = [
  'oi', 'obrigado', 'o-cafe', 'a-casa', 'a-agua', 'hoje', 'o-trabalho', 'o-pao',
]

export const seedSpellingCheckUnitIds: readonly string[] = [
  'o-pao', 'a-chave', 'a-mulher', 'o-dinheiro', 'amanha', 'o-peixe', 'o-carro', 'pequeno', 'o-exemplo',
  'tres', 'nao', 'o-filho', 'a-caixa', 'o-onibus',
]

export const seedSpeakingChecksL1: readonly string[] = [
  'ספרו מי אתם, איפה אתם גרים ובמה אתם עובדים.',
  'היכנסו לבית קפה: ברכו, הזמינו, שאלו כמה זה עולה, ובסוף בקשו את החשבון.',
  'ספרו מה עשיתם אתמול, מהבוקר עד הערב, ומה היה מסביב.',
  'חבר מזמין אתכם הערב, ואתם לא יכולים. סרבו כמו בברזיל: בחום, עם סיבה ועם הצעה ליום אחר.',
]

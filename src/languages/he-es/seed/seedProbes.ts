import type { LanguagePack, ProbePassage } from '../../../engine/types'
import { verifyLexicalCoverage } from '../../../engine/verifier'
import type { SemanticProbeItem } from '../../types'
import { audioUrl } from './audioPaths'
import { knownLemmas } from './wordForms'

type ProbeSource = Pick<ProbePassage, 'id' | 'title' | 'paragraphs' | 'comprehensionQuestions'>

/** Stories for measuring only, as ordinary print has them. They must never appear in practice. */
export const probeSources: readonly ProbeSource[] = [
  {
    id: 'probe-yellow-door',
    title: 'La puerta amarilla',
    paragraphs: [
      'Todas las casas de mi calle son blancas, pero la casa de Teresa tiene una puerta amarilla. La gente siempre le pregunta por qué.',
      'Un día se lo pregunté yo también. Teresa sonrió. "Mi marido era cartero", me dijo. "Trabajaba muchas horas y volvía de noche, muy cansado. Dos veces entró en la casa de los vecinos."',
      'Ese verano, Teresa compró pintura amarilla. Su marido ya no trabaja, pero todos los años ella pinta la puerta otra vez.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-yellow-door-1',
        prompt: 'במה עבד הבעל של תרזה?',
        expectedConcepts: [['cartero', 'דוור', 'דואר', 'בדואר', 'חילק דואר']],
        modelAnswer: 'Era cartero.',
      },
      {
        id: 'probe-yellow-door-2',
        prompt: 'למה תרזה צבעה את הדלת בצהוב?',
        expectedConcepts: [['vecinos', 'noche', 'cansado', 'שכנים', 'נכנס לשכנים', 'שיזהה', 'שימצא את הבית', 'טעה בבית', 'לא יתבלבל', 'התבלבל', 'נכנס לבית הלא נכון', 'לזהות את הבית']],
        modelAnswer: 'Su marido entraba en la casa de los vecinos por la noche.',
      },
    ],
  },
  {
    id: 'probe-lost-keys',
    title: 'Las llaves del abuelo',
    paragraphs: [
      'Mi abuelo perdió las llaves de su casa. Las buscó en el jardín, en la cocina y debajo de la cama. No estaban en ninguna parte.',
      'Llamó a mi madre, y mi madre me llamó a mí. Fuimos los dos a ayudarlo. Buscamos toda la tarde. A las siete teníamos hambre, y el abuelo abrió la nevera.',
      'Allí estaban las llaves, al lado del queso. "Ah, claro", dijo el abuelo. "Las puse aquí para no perderlas."',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-lost-keys-1',
        prompt: 'מה סבא חיפש?',
        expectedConcepts: [['llaves', 'מפתחות', 'המפתחות', 'את המפתחות', 'מפתח']],
        modelAnswer: 'Las llaves de su casa.',
      },
      {
        id: 'probe-lost-keys-2',
        prompt: 'איפה הם היו?',
        expectedConcepts: [['nevera', 'queso', 'מקרר', 'במקרר', 'ליד הגבינה', 'גבינה']],
        modelAnswer: 'En la nevera, al lado del queso.',
      },
    ],
  },
  {
    id: 'probe-wrong-train',
    title: 'El tren equivocado',
    paragraphs: [
      'Julio iba a una entrevista de trabajo en Valencia. Llegó tarde a la estación, corrió y subió al primer tren que vio.',
      'Después de una hora miró por la ventana. Había montañas, y él esperaba ver el mar. "Perdone, ¿este tren va a Valencia?", preguntó. "No, va a Granada", contestó la mujer de al lado.',
      'Julio le contó todo. La mujer lo escuchó y luego sacó una tarjeta. "Tengo un hotel en Granada", dijo, "y busco a alguien que sepa reírse de sus problemas."',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-wrong-train-1',
        prompt: 'איך חוליו הבין שהוא ברכבת הלא נכונה?',
        expectedConcepts: [['montañas', 'mar', 'הרים', 'ראה הרים', 'לא ראה ים', 'הים']],
        modelAnswer: 'Vio montañas, y esperaba ver el mar.',
      },
      {
        id: 'probe-wrong-train-2',
        prompt: 'מה האישה מציעה לו?',
        expectedConcepts: [['trabajo', 'hotel', 'עבודה', 'מלון', 'עבודה במלון', 'לעבוד במלון', 'לעבוד אצלה']],
        modelAnswer: 'Un trabajo en su hotel.',
      },
    ],
  },
  {
    id: 'probe-piano',
    title: 'El piano del tercer piso',
    paragraphs: [
      'En nuestro edificio había un piano en el tercer piso. Nadie sabía de quién era. Estaba en el pasillo, cubierto con una manta vieja.',
      'Una mañana, una niña nueva se sentó y empezó a tocar. Los vecinos abrieron sus puertas, uno por uno. Algunos llevaron sillas, otros llevaron té.',
      'Desde entonces, los viernes hay música en el tercer piso. El ascensor se rompió hace meses, pero nadie ha llamado para repararlo: así todos pasan por allí.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-piano-1',
        prompt: 'מה עשתה הילדה החדשה?',
        expectedConcepts: [['tocar', 'piano', 'ניגנה', 'ניגנה בפסנתר', 'פסנתר', 'התחילה לנגן']],
        modelAnswer: 'Se sentó y empezó a tocar el piano.',
      },
      {
        id: 'probe-piano-2',
        prompt: 'למה אף אחד לא מתקן את המעלית?',
        expectedConcepts: [['pasan', 'así', 'כולם עוברים שם', 'שיעברו שם', 'עוברים בקומה השלישית', 'כדי לעבור ליד הפסנתר', 'כדי שכולם יעברו', 'לשמוע מוזיקה', 'עוברים']],
        modelAnswer: 'Así todos pasan por el tercer piso.',
      },
    ],
  },
  {
    id: 'probe-soup',
    title: 'La sopa secreta',
    paragraphs: [
      'El restaurante de doña Carmen es famoso por una sopa. La gente viene de otras ciudades para probarla, y todos le piden la receta. Ella nunca la da.',
      'El mes pasado vino un periodista. Comió dos platos y le ofreció mucho dinero. Carmen dijo que no con la cabeza.',
      'Cuando el periodista se fue, su nieto le preguntó: "Abuela, ¿por qué no se la vendes?" Carmen miró hacia la puerta y habló muy bajo: "Porque la compro en el supermercado."',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-soup-1',
        prompt: 'מה העיתונאי רצה?',
        expectedConcepts: [['receta', 'מתכון', 'את המתכון', 'מתכון המרק', 'לקנות את המתכון']],
        modelAnswer: 'La receta de la sopa.',
      },
      {
        id: 'probe-soup-2',
        prompt: 'מה הסוד של כרמן?',
        expectedConcepts: [['supermercado', 'compra', 'compro', 'סופר', 'קונה', 'סופרמרקט', 'קונה בסופר', 'קונה אותו', 'קנוי']],
        modelAnswer: 'Compra la sopa en el supermercado.',
      },
    ],
  },
  {
    id: 'probe-library-book',
    title: 'Un libro con treinta años de retraso',
    paragraphs: [
      'Ayer entró en la biblioteca un hombre con un libro viejo. "Lo saqué cuando era estudiante", explicó. "Lo encontré la semana pasada, en una caja. ¿Cuánto tengo que pagar?"',
      'La bibliotecaria hizo la cuenta: más de tres mil euros. El hombre se puso blanco. Ella abrió el libro y encontró una carta entre las páginas.',
      'Era una carta de amor, y nadie la había leído. La bibliotecaria la leyó dos veces. "No tiene que pagar nada", dijo por fin. "La carta era para mí."',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-library-book-1',
        prompt: 'למה האיש היה צריך לשלם?',
        expectedConcepts: [['retraso', 'años', 'libro', 'איחור', 'איחר', 'לא החזיר', 'שלושים שנה', 'לא החזיר את הספר', 'ספר באיחור']],
        modelAnswer: 'Devolvió el libro con treinta años de retraso.',
      },
      {
        id: 'probe-library-book-2',
        prompt: 'מה הספרנית מצאה בספר?',
        expectedConcepts: [['carta', 'מכתב', 'מכתב אהבה', 'מכתב בשבילה']],
        modelAnswer: 'Una carta de amor para ella.',
      },
    ],
  },
  {
    id: 'probe-photographer',
    title: 'La mujer de la foto',
    paragraphs: [
      'Marcos es fotógrafo. Hace diez años sacó una foto de una mujer desconocida que reía bajo la lluvia. La foto ganó un premio y está en un museo.',
      'El martes, Marcos estaba en el museo cuando vio a la misma mujer. Miraba la foto en silencio. Él se acercó y le contó quién era.',
      '"¿Sabe por qué me reía?", le preguntó ella. "Había perdido el trabajo, el autobús y los zapatos, todo el mismo día. Y entonces un hombre me sacó una foto."',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-photographer-1',
        prompt: 'איפה מרקוס פגש את האישה שוב?',
        expectedConcepts: [['museo', 'מוזיאון', 'במוזיאון']],
        modelAnswer: 'En el museo.',
      },
      {
        id: 'probe-photographer-2',
        prompt: 'איזה יום היה לה כשצולמה?',
        expectedConcepts: [['perdido', 'trabajo', 'zapatos', 'autobús', 'יום רע', 'רע', 'נורא', 'איבדה', 'איבדה את העבודה', 'גרוע', 'קשה', 'פוטרה']],
        modelAnswer: 'Un día muy malo: había perdido el trabajo, el autobús y los zapatos.',
      },
    ],
  },
  {
    id: 'probe-night-shift',
    title: 'El turno de noche',
    paragraphs: [
      'Rosa trabaja de noche en un hospital. Cuando sale, a las siete de la mañana, la ciudad se despierta y ella tiene sueño.',
      'En la parada siempre hay un chico que va a la escuela. No hablan, pero cada día el chico le dice "buenos días", y Rosa contesta "buenas noches". Es su broma.',
      'Un lunes, el chico no apareció. El martes tampoco. El miércoles, Rosa lo vio en el hospital, con una pierna rota. Eran las once de la noche. "Buenos días", le dijo Rosa.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-night-shift-1',
        prompt: 'למה רוסה עונה ״לילה טוב״ בבוקר?',
        expectedConcepts: [['noche', 'sueño', 'trabaja de noche', 'עובדת בלילה', 'הולכת לישון', 'משמרת לילה', 'חוזרת מהעבודה', 'לישון', 'עייפה']],
        modelAnswer: 'Trabaja de noche y va a dormir por la mañana.',
      },
      {
        id: 'probe-night-shift-2',
        prompt: 'למה הנער לא היה בתחנה?',
        expectedConcepts: [['pierna', 'hospital', 'רגל', 'רגל שבורה', 'שבר רגל', 'שבר את הרגל', 'בית חולים', 'היה בבית חולים']],
        modelAnswer: 'Tenía una pierna rota.',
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
    [['horse', 'caballo'], ['mouse', 'ratón'], ['bird', 'pájaro'], ['sheep', 'oveja'], ['bear', 'oso']],
    [['spoon', 'cuchara'], ['wardrobe', 'armario'], ['pencil', 'lápiz'], ['wall', 'pared'], ['hammer', 'martillo']],
  ),
  ...contrast(
    'size',
    ['גדול מאדם', 'קטן מאדם'],
    [['ship', 'barco'], ['forest', 'bosque'], ['castle', 'castillo'], ['church', 'iglesia'], ['tower', 'torre']],
    [['ring', 'anillo'], ['needle', 'aguja'], ['strawberry', 'fresa'], ['nail', 'clavo'], ['ant', 'hormiga']],
  ),
  ...contrast(
    'feeling',
    ['נעים', 'לא נעים'],
    [['joy', 'alegría'], ['peace', 'paz'], ['caress', 'caricia'], ['hug', 'abrazo'], ['kindness', 'cariño']],
    [['grief', 'tristeza'], ['danger', 'peligro'], ['fear', 'miedo'], ['anger', 'rabia'], ['wound', 'herida']],
  ),
]

export const probeWordPath = (id: string) => `probe/${id}`

export const seedSemanticProbeItems: readonly SemanticProbeItem[] = semanticProbeSources.map(
  (item) => ({ ...item, audioUrl: audioUrl(probeWordPath(item.id)) }),
)

export const seedDiagnosticUnitIds: readonly string[] = [
  'hola', 'gracias', 'el-cafe', 'la-casa', 'el-agua', 'hoy', 'el-trabajo', 'el-pan',
]

export const seedSpellingCheckUnitIds: readonly string[] = [
  'el-perro', 'el-agua', 'la-mujer', 'el-bano', 'aqui', 'la-llave', 'el-hijo', 'pequeno', 'la-calle',
  'manana', 'veintidos', 'frio', 'el-arbol', 'la-nariz',
]

export const seedSpeakingChecksL1: readonly string[] = [
  'ספרו מי אתם, איפה אתם גרים ובמה אתם עובדים.',
  'היכנסו לבית קפה: ברכו, הזמינו, שאלו כמה זה עולה, ובסוף בקשו את החשבון.',
  'ספרו מה עשיתם אתמול, מהבוקר עד הערב, ומה היה מסביב.',
  'בקשו בעדינות משכן להנמיך את המוזיקה, הסבירו למה, והציעו פתרון.',
]

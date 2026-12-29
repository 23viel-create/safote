import type { ComprehensionQuestion } from '../../../engine/types'
import type { Dialect } from '../sounds'
import { advancedPassages } from './passageSourcesAdvanced'

export interface PassageSource {
  id: string
  fromStage: number
  title: string
  speakerId: string
  /** Where it takes place, if the learner is meant to get used to another way of speaking. */
  dialect?: Dialect
  /** One phrase in a line: `text | meaning`. `‿` joins words that are said in one breath. */
  text: string
  shadowingSentenceIndices: number[]
  speakingPromptL1: string
  speakingCues: string[]
  comprehensionQuestions: ComprehensionQuestion[]
}

export const passageSources: readonly PassageSource[] = [
  {
    id: 'corner-cafe',
    fromStage: 1,
    title: 'El café de la esquina',
    speakerId: 'es-co-f',
    text: `
Me llamo Clara | קוראים לי קלרה
y vivo‿en Bogotá. | ואני גרה בבוגוטה.
Todos los días | כל יום
tomo‿un café | אני שותה קפה
en la‿esquina de mi casa. | בפינה ליד הבית שלי.
El café‿es pequeño, | בית הקפה קטן,
pero‿es muy bueno. | אבל הוא טוב מאוד.
"Buenos días, señora Clara", | ״בוקר טוב, גברת קלרה״,
dice‿el camarero. | אומר המלצר.
"¿Un café con leche‿y pan?" | ״קפה עם חלב ולחם?״
"Sí, por favor. | ״כן, בבקשה.
Y‿un vaso de‿agua." | וכוס מים.״
Hoy la mesa de la ventana | היום השולחן שליד החלון
no‿está libre. | לא פנוי.
Hay‿un perro‿en mi silla. | יש כלב על הכיסא שלי.
Es‿un perro grande‿y tranquilo. | זה כלב גדול ורגוע.
"¿De quién‿es‿el perro?" | ״של מי הכלב?״
"No sé, señora. | ״אני לא יודע, גברתי.
Viene todas las mañanas. | הוא בא כל בוקר.
Mira la calle, | הוא מסתכל על הרחוב,
come‿un poco de pan | אוכל קצת לחם
y se va‿a las nueve." | והולך בתשע.״
Yo miro‿al perro. | אני מסתכלת על הכלב.
El perro me mira‿a mí. | הכלב מסתכל עליי.
"Bueno, hay dos sillas", digo. | ״טוב, יש שני כיסאות״, אני אומרת.
Me siento con‿el perro | אני מתיישבת עם הכלב
y tomo mi café. | ושותה את הקפה שלי.
A las nueve‿en punto, | בתשע בדיוק
el perro baja de la silla | הכלב יורד מהכיסא
y sale‿a la calle. | ויוצא לרחוב.
Camina sin prisa, | הוא הולך בלי למהר,
como‿un señor‿importante. | כמו אדון חשוב.
El camarero limpia la mesa. | המלצר מנקה את השולחן.
"¡Hasta mañana!", | ״להתראות מחר!״,
dice‿el camarero. | אומר המלצר.
"¿Y‿el café del perro?", pregunto. | ״והקפה של הכלב?״, אני שואלת.
"El perro no paga, señora. | ״הכלב לא משלם, גברתי.
Es‿un buen cliente, | הוא לקוח טוב,
nunca habla de política." | הוא אף פעם לא מדבר על פוליטיקה.״`,
    shadowingSentenceIndices: [1, 6, 7, 10],
    speakingPromptL1: 'ספרו על מקום קבוע שלכם בשכונה: מתי אתם שם, מה אתם מזמינים ומי עוד בא.',
    speakingCues: ['el café', 'todos los días', 'la mesa', 'la ventana', 'hay'],
    comprehensionQuestions: [
      {
        id: 'corner-cafe-1',
        prompt: 'מי יושב על הכיסא של קלרה?',
        expectedConcepts: [['perro', 'כלב', 'הכלב', 'כלב גדול']],
        modelAnswer: 'Un perro grande y tranquilo.',
      },
      {
        id: 'corner-cafe-2',
        prompt: 'מה קורה בתשע?',
        expectedConcepts: [['se va', 'sale', 'baja', 'הולך', 'יוצא', 'הכלב הולך', 'הכלב יוצא', 'יורד', 'עוזב']],
        modelAnswer: 'El perro se va.',
      },
    ],
  },
  {
    id: 'market-numbers',
    fromStage: 2,
    title: 'Los números del mercado',
    speakerId: 'es-mx-m',
    text: `
Es sábado, | יום שבת,
son las‿ocho y media de la mañana | שמונה וחצי בבוקר
y‿estoy en‿el mercado con mi‿hija. | ואני בשוק עם הבת שלי.
Lucía tiene‿ocho‿años | לוסיה בת שמונה
y le gustan los números. | והיא אוהבת מספרים.
"¿Cuánto cuesta‿el queso?", pregunta. | ״כמה עולה הגבינה?״, היא שואלת.
"Sesenta y cinco pesos, | ״שישים וחמישה פסו,
mi reina." | מלכה שלי.״
"¿Sesenta‿o setenta?" | ״שישים או שבעים?״
"Sesenta. Como seis, no como siete." | ״שישים. כמו שש, לא כמו שבע.״
Lucía‿escribe‿el número‿en‿un papel. | לוסיה כותבת את המספר על דף.
Después compramos pan: | אחר כך אנחנו קונים לחם:
veintidós pesos. | עשרים ושניים פסו.
Compramos dos kilos de tomates: | אנחנו קונים שני קילו עגבניות:
cuarenta‿y cuatro pesos. | ארבעים וארבעה פסו.
Y café, claro. | וקפה, ברור.
"Este café‿es de mi pueblo, | ״הקפה הזה מהכפר שלי,
muy bueno", dice la señora. | טוב מאוד״, אומרת הגברת.
"Son ciento veinte." | ״זה מאה ועשרים.״
Lucía mira‿el papel | לוסיה מסתכלת על הדף
y cuenta con los dedos. | וסופרת על האצבעות.
"Papá, sesenta‿y cinco, | ״אבא, שישים וחמש,
veintidós, cuarenta‿y cuatro | עשרים ושתיים, ארבעים וארבע
y ciento veinte… | ומאה ועשרים...
¡Son doscientos cincuenta‿y‿uno!" | זה מאתיים חמישים ואחת!״
La señora cuenta también. | גם הגברת סופרת.
"Es verdad. La niña‿es muy lista." | ״נכון. הילדה חכמה מאוד.״
Yo busco‿el dinero. | אני מחפש את הכסף.
Tengo doscientos pesos | יש לי מאתיים פסו
y‿un problema. | ובעיה.
"Papá, faltan cincuenta‿y‿uno", | ״אבא, חסרים חמישים ואחת״,
dice Lucía. | אומרת לוסיה.
La señora ríe. | הגברת צוחקת.
"¿Cuántos‿años tienes, niña?" | ״בת כמה את, ילדה?״
"Ocho. ¿Y‿usted?" | ״שמונה. ואת?״
"Setenta‿y dos." | ״שבעים ושתיים.״
"Mañana me pagas, no pasa nada." | ״מחר תשלם לי, לא קרה כלום.״
"No, señora", dice mi‿hija. | ״לא, גברתי״, אומרת הבת שלי.
"Mañana‿es domingo. | ״מחר יום ראשון.
Papá paga‿el lunes, a las‿ocho." | אבא משלם ביום שני, בשמונה.״`,
    shadowingSentenceIndices: [2, 5, 9, 16],
    speakingPromptL1: 'ספרו על קנייה אחת השבוע: מה קניתם, כמה זה עלה, ואם היה יקר או זול.',
    speakingCues: ['el mercado', 'cuánto cuesta', 'pesos', 'pan', 'barato'],
    comprehensionQuestions: [
      {
        id: 'market-numbers-1',
        prompt: 'כמה עולה הגבינה?',
        expectedConcepts: [['sesenta y cinco', '65', 'שישים וחמש', 'שישים וחמישה', 'שישים וחמישה פסו']],
        modelAnswer: 'Sesenta y cinco pesos.',
      },
      {
        id: 'market-numbers-2',
        prompt: 'מה הבעיה של אבא בסוף?',
        expectedConcepts: [['faltan', 'dinero', 'חסר', 'חסרים', 'כסף', 'אין לו מספיק כסף', 'חסר לו כסף', 'חסרים לו 51', 'חמישים ואחת', '51']],
        modelAnswer: 'Le faltan cincuenta y un pesos.',
      },
    ],
  },
  {
    id: 'neighbors-guitar',
    fromStage: 3,
    title: 'La guitarra del vecino',
    speakerId: 'es-co-m',
    text: `
Mi vecino se llama‿Enrique | לשכן שלי קוראים אנריקה
y tiene‿una guitarra. | ויש לו גיטרה.
Toca todas las noches, | הוא מנגן כל לילה,
de diez‿a‿once. | מעשר עד אחת עשרה.
Toca siempre la misma canción, | הוא תמיד מנגן את אותו שיר,
y la toca muy mal. | ומנגן אותו רע מאוד.
Yo trabajo temprano. | אני עובד מוקדם.
Me levanto‿a las cinco y media. | אני קם בחמש וחצי.
Por‿eso, un día subo‿a su casa. | לכן יום אחד אני עולה לבית שלו.
"Hola, Enrique. | ״היי, אנריקה.
¿Puedes tocar más temprano?" | אתה יכול לנגן מוקדם יותר?״
"Ay, perdón", dice. | ״אוי, סליחה״, הוא אומר.
"Es que‿estoy aprendiendo. | ״פשוט אני לומד.
La canción‿es para mi‿abuela. | השיר בשביל סבתא שלי.
Cumple noventa‿años‿el viernes." | היא בת תשעים ביום שישי.״
¿Y qué le digo yo‿ahora? | ומה אני אומר לו עכשיו?
"Bueno", digo, "pero‿el‿acorde‿es‿otro." | ״טוב״, אני אומר, ״אבל האקורד אחר.״
Enrique me mira. | אנריקה מסתכל עליי.
"¿Tú tocas?" | ״אתה מנגן?״
"Tocaba. Hace‿años." | ״ניגנתי. לפני שנים.״
Me da la guitarra. | הוא נותן לי את הגיטרה.
Mis dedos buscan las notas | האצבעות שלי מחפשות את התווים
y poco‿a poco las‿encuentran. | ולאט לאט מוצאות אותם.
No toco muy bien, | אני לא מנגן טוב מאוד,
pero‿Enrique‿está contento. | אבל אנריקה מרוצה.
El viernes vamos los dos | ביום שישי שנינו הולכים
a casa de su‿abuela. | לבית של סבתא שלו.
Hay‿un pastel con noventa velas, | יש עוגה עם תשעים נרות,
hay‿hijos, primos‿y vecinos. | יש ילדים, בני דודים ושכנים.
Enrique canta‿y yo toco. | אנריקה שר ואני מנגן.
La‿abuela‿escucha con los‿ojos cerrados. | סבתא מקשיבה בעיניים עצומות.
"Qué bonito", dice‿al final. | ״כמה יפה״, היא אומרת בסוף.
"Pero Enrique, mi‿amor, | ״אבל אנריקה, יקירי,
mi canción favorita‿es‿otra." | השיר האהוב עליי הוא אחר.״
Ahora tocamos los dos, | עכשיו שנינו מנגנים,
todas las noches, | כל לילה,
de‿ocho‿a nueve. | משמונה עד תשע.`,
    shadowingSentenceIndices: [2, 7, 10, 18],
    speakingPromptL1: 'ספרו על שכן שלכם: איך קוראים לו, מה הוא עושה, ומה מפריע או נחמד.',
    speakingCues: ['mi vecino', 'todas las noches', 'temprano', 'la canción', 'pero'],
    comprehensionQuestions: [
      {
        id: 'neighbors-guitar-1',
        prompt: 'בשביל מי אנריקה לומד את השיר?',
        expectedConcepts: [['abuela', 'סבתא', 'סבתא שלו', 'בשביל סבתא', 'לסבתא']],
        modelAnswer: 'Para su abuela.',
      },
      {
        id: 'neighbors-guitar-2',
        prompt: 'מה סבתא אומרת בסוף?',
        expectedConcepts: [['otra', 'favorita', 'שיר אחר', 'אחר', 'זה לא השיר', 'השיר האהוב עליה הוא אחר', 'לא השיר הנכון']],
        modelAnswer: 'Su canción favorita es otra.',
      },
    ],
  },
  {
    id: 'who-called',
    fromStage: 4,
    title: '¿Quién llamó?',
    speakerId: 'es-mx-f',
    text: `
Llego‿a casa‿a las siete. | אני מגיעה הביתה בשבע.
Mi‿hermano‿está‿en‿el sofá. | אחי על הספה.
"Llamó", dice. | ״התקשר״, הוא אומר.
"¿Quién llamó?" | ״מי התקשר?״
"No sé. Llamó‿a las cuatro." | ״לא יודע. התקשר בארבע.״
"¿Hablaste con‿él‿o con‿ella?" | ״דיברת איתו או איתה?״
"Con‿ella, creo. | ״איתה, אני חושב.
Hablaba muy rápido. | היא דיברה מהר מאוד.
Preguntó si trabajas mañana." | שאלה אם את עובדת מחר.״
"¿Y qué le dijiste?" | ״ומה אמרת לה?״
"Le dije que sí. | ״אמרתי לה שכן.
Después preguntó si tienes coche." | אחר כך שאלה אם יש לך מכונית.״
"¡Pero no tengo coche!" | ״אבל אין לי מכונית!״
"Ah. Le dije que sí también." | ״אה. גם על זה אמרתי לה כן.״
Me siento‿a su lado. | אני מתיישבת לידו.
"Piensa bien, Diego. | ״תחשוב טוב, דייגו.
¿Dejó‿un número? | היא השאירה מספר?
¿Dijo su nombre?" | אמרה את השם שלה?״
"Dijo‿un nombre. Marta. O María. | ״אמרה שם. מרטה. או מריה.
Escribí‿el número‿aquí." | כתבתי את המספר כאן.״
Miro‿el papel con cuidado. | אני מסתכלת על הדף בזהירות.
Hay‿un tres, un siete | יש שלוש, שבע
y‿una mancha de café. | וכתם קפה.
En‿ese momento suena‿el teléfono. | באותו רגע הטלפון מצלצל.
"¿Hola? Sí, soy yo. | ״הלו? כן, זו אני.
Sí, trabajo mañana. | כן, אני עובדת מחר.
No, no tengo coche… | לא, אין לי מכונית...
¿Cómo? ¿Ustedes tienen‿uno?" | איך? לכם יש אחת?״
Diego me mira. | דייגו מסתכל עליי.
"¿Quién‿era?" | ״מי זה היה?״
"La‿oficina. Mañana vienen por mí | ״המשרד. מחר באים לקחת אותי
a las‿ocho menos cuarto. | ברבע לשמונה.
Compraron‿un coche nuevo | הם קנו מכונית חדשה
y quieren que lo conduzca yo." | והם רוצים שאני אנהג בה.״
Diego se ríe mucho. | דייגו צוחק הרבה.
"Entonces ya tienes coche." | ״אז כבר יש לך מכונית.״
"No‿es mío. Es del trabajo." | ״היא לא שלי. היא של העבודה.״
"¿Ves?", dice Diego. | ״את רואה?״, אומר דייגו.
"Les dije que sí, y‿era que sí." | ״אמרתי להם כן, והיה כן.״`,
    shadowingSentenceIndices: [3, 5, 9, 16],
    speakingPromptL1: 'ספרו על שיחת טלפון אחת מהשבוע: מי התקשר, מה שאל ומה עניתם.',
    speakingCues: ['llamó', 'preguntó', 'le dije', 'mañana', 'el teléfono'],
    comprehensionQuestions: [
      {
        id: 'who-called-1',
        prompt: 'למה אי אפשר לקרוא את המספר?',
        expectedConcepts: [['mancha', 'café', 'כתם', 'קפה', 'כתם קפה', 'כתם של קפה', 'בגלל הקפה']],
        modelAnswer: 'Hay una mancha de café en el papel.',
      },
      {
        id: 'who-called-2',
        prompt: 'מי התקשר, ומה רצו ממנה?',
        expectedConcepts: [
          ['oficina', 'משרד', 'המשרד', 'מהמשרד', 'העבודה', 'מהעבודה'],
          ['conduzca', 'coche', 'לנהוג', 'שתנהג', 'מכונית', 'במכונית', 'רכב', 'תנהג'],
        ],
        modelAnswer: 'La oficina. Quieren que conduzca el coche nuevo.',
      },
    ],
  },
  {
    id: 'party-at-anas',
    fromStage: 5,
    title: 'La fiesta es en casa de Ana',
    speakerId: 'es-co-m',
    text: `
La fiesta‿es‿en casa de‿Ana, | המסיבה בבית של אנה,
pero‿Ana no‿está‿en casa. | אבל אנה לא בבית.
Son las nueve de la noche | תשע בלילה
y todos‿estamos‿en la puerta. | וכולנו ליד הדלת.
Ana‿es mi mejor‿amiga. | אנה היא החברה הכי טובה שלי.
Es médica, es de Cali | היא רופאה, היא מקאלי
y‿es muy puntual. | והיא דייקנית מאוד.
Por‿eso‿estoy preocupado. | לכן אני מודאג.
"Está‿en‿el hospital", dice Pedro. | ״היא בבית החולים״, אומר פדרו.
"¿Está‿enferma?" | ״היא חולה?״
"No, está trabajando. | ״לא, היא עובדת.
Es médica, ¿no?" | היא רופאה, לא?״
La comida‿está‿en mis manos | האוכל בידיים שלי
y‿ya‿está fría. | וכבר קר.
El limón‿es verde, | הלימון ירוק,
las bananas‿están verdes, | הבננות לא בשלות,
y Pedro‿está‿aburrido. | ופדרו משועמם.
"Pedro no‿está‿aburrido. | ״פדרו לא משועמם.
Pedro‿es‿aburrido", | פדרו הוא משעמם״,
dice su novia, y todos reímos. | אומרת החברה שלו, וכולנו צוחקים.
A las nueve‿y veinte llega‿Ana. | בתשע ועשרים אנה מגיעה.
Está cansada, pero‿está contenta. | היא עייפה, אבל מרוצה.
"¿Qué hacen‿en la calle? | ״מה אתם עושים ברחוב?
La puerta‿está‿abierta. | הדלת פתוחה.
Siempre‿está‿abierta." | היא תמיד פתוחה.״
Pedro abre la puerta. | פדרו פותח את הדלת.
Es verdad. Está‿abierta. | נכון. היא פתוחה.
Entramos‿en silencio. | אנחנו נכנסים בשקט.
La casa‿es pequeña‿y bonita. | הבית קטן ויפה.
En la mesa‿hay‿una nota: | על השולחן יש פתק:
"La sopa‿está caliente. | ״המרק חם.
El vino‿es de mi padre. | היין של אבא שלי.
El baño‿está‿al fondo. | השירותים בסוף.
Los platos‿están‿en la cocina. | הצלחות במטבח.
Estoy‿en camino. Entren." | אני בדרך. תיכנסו.״
"¿Quién‿es‿el más listo?", pregunta‿Ana. | ״מי הכי חכם פה?״, שואלת אנה.
Nadie contesta. | אף אחד לא עונה.`,
    shadowingSentenceIndices: [0, 3, 12, 16],
    speakingPromptL1: 'תארו חבר טוב: מי הוא, מאיפה הוא, איך הוא בדרך כלל ואיך הוא היום.',
    speakingCues: ['es', 'está', 'mi mejor amiga', 'cansada', 'la fiesta'],
    comprehensionQuestions: [
      {
        id: 'party-at-anas-1',
        prompt: 'איפה אנה, ולמה?',
        expectedConcepts: [['hospital', 'trabajando', 'médica', 'בית חולים', 'בבית החולים', 'בבית חולים', 'עובדת', 'בעבודה', 'רופאה']],
        modelAnswer: 'Está en el hospital, trabajando.',
      },
      {
        id: 'party-at-anas-2',
        prompt: 'למה הם יכלו להיכנס כל הזמן?',
        expectedConcepts: [['abierta', 'פתוחה', 'הדלת פתוחה', 'הדלת הייתה פתוחה', 'פתוח']],
        modelAnswer: 'La puerta estaba abierta.',
      },
    ],
  },
  ...advancedPassages,
]

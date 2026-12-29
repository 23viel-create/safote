import type { PassageSource } from './passageSources'

/** Passages for stages 6 to 10. One is told in Buenos Aires and one in Madrid. */
export const advancedPassages: readonly PassageSource[] = [
  {
    id: 'sunday-buenos-aires',
    fromStage: 6,
    title: 'Un domingo en Buenos Aires',
    speakerId: 'es-ar-f',
    dialect: 'rioplatense',
    text: `
Los domingos me despierto tarde, | בימי ראשון אני מתעוררת מאוחר,
porque los sábados me duermo‿a las tres. | כי בשבתות אני נרדמת בשלוש.
Suena‿el teléfono. Es Martín. | הטלפון מצלצל. זה מרטין.
"Che, Sofi, ¿estás despierta? | ״תגידי, סופי, את ערה?
¿Querés venir‿a comer‿un‿asado?" | רוצה לבוא לאכול אסאדו?״
"¿Ahora? Me duele la cabeza." | ״עכשיו? כואב לי הראש.״
"Dale, vení. Te‿hacemos‿un café. | ״יאללה, בואי. נעשה לך קפה.
Mi viejo ya‿está con‿el fuego. | אבא שלי כבר ליד האש.
¿Vos sabés cómo se pone | את יודעת איך הוא נהיה
cuando falta gente?" | כשחסרים אנשים?״
Me gustan los‿asados de su papá, | אני אוהבת את האסאדו של אבא שלו,
así que me levanto, | אז אני קמה,
me pongo los zapatos | נועלת נעליים
y me voy‿a la calle. | ויוצאת לרחוב.
Llueve‿un poco. | יורד קצת גשם.
A mí me‿encanta la lluvia, | אני מאוד אוהבת גשם,
pero‿al fuego no le gusta nada. | אבל האש ממש לא.
Cuando llego, | כשאני מגיעה,
hay diez personas‿en la cocina | יש עשרה אנשים במטבח
y‿el papá de Martín‿está solo‿en‿el patio, | ואבא של מרטין לבד בחצר,
con‿un paraguas‿amarillo. | עם מטרייה צהובה.
"¿Viste? No se va", dice Martín. | ״את רואה? הוא לא זז״, אומר מרטין.
"Se queda‿ahí hasta que llueva fuego." | ״הוא נשאר שם עד שתרד אש מהשמיים.״
Yo salgo‿al patio con mi café. | אני יוצאת לחצר עם הקפה שלי.
"¿Le‿ayudo?", le digo. | ״לעזור לך?״, אני אומרת לו.
"Vos tené‿el paraguas‿acá", dice‿él. | ״את תחזיקי את המטרייה כאן״, הוא אומר.
"No, más‿acá. Sobre la carne. | ״לא, יותר לכאן. מעל הבשר.
Vos y yo no somos‿importantes." | את ואני לא חשובים.״
A las cuatro comemos todos, | בארבע כולם אוכלים,
y la carne‿está‿increíble. | והבשר מדהים.
Yo tengo‿el pelo mojado | השיער שלי רטוב
y ya no me duele la cabeza. | וכבר לא כואב לי הראש.
"¿Venís‿el domingo que viene?", pregunta‿el viejo. | ״את באה ביום ראשון הבא?״, שואל האבא.
"¡Dale!", digo, "pero traigo‿otro paraguas." | ״יאללה!״, אני אומרת, ״אבל אני מביאה עוד מטרייה.״`,
    shadowingSentenceIndices: [3, 6, 8, 13],
    speakingPromptL1: 'ספרו על יום חופש שלכם: מתי אתם קמים, מה אתם אוהבים לעשות ועם מי. דברו בספרדית הניטרלית שלכם.',
    speakingCues: ['me levanto', 'me gusta', 'me encanta', 'los domingos', 'me voy'],
    comprehensionQuestions: [
      {
        id: 'sunday-buenos-aires-1',
        prompt: 'למה האבא עומד לבד בחצר?',
        expectedConcepts: [['fuego', 'carne', 'asado', 'אש', 'בשר', 'אסאדו', 'האש', 'הבשר', 'מכין בשר', 'שומר על האש']],
        modelAnswer: 'Está con el fuego y la carne, y llueve.',
      },
      {
        id: 'sunday-buenos-aires-2',
        prompt: 'על מה היא צריכה להחזיק את המטרייה?',
        expectedConcepts: [['carne', 'בשר', 'הבשר', 'על הבשר', 'מעל הבשר']],
        modelAnswer: 'Sobre la carne.',
      },
    ],
  },
  {
    id: 'a-gift-for-grandma',
    fromStage: 7,
    title: 'Un regalo para la abuela',
    speakerId: 'es-mx-m',
    text: `
Compré‿un regalo para mi‿abuela | קניתי מתנה לסבתא שלי
por cuatrocientos pesos: | בארבע מאות פסו:
un reloj de cocina‿azul. | שעון מטבח כחול.
Ella vive‿en Oaxaca | היא גרה באוחאקה
y yo vivo‿en la capital, | ואני גר בעיר הבירה,
así que fui‿a la‿estación para mandarlo. | אז הלכתי לתחנה כדי לשלוח אותו.
"¿Para dónde va?", preguntó la señora. | ״לאן זה?״, שאלה הגברת.
"Para‿Oaxaca." | ״לאוחאקה.״
"¿Por‿avión‿o por carretera?" | ״במטוס או בכביש?״
"Por carretera, que‿es más barato." | ״בכביש, זה זול יותר.״
"¿Y para cuándo lo necesita?" | ״ומתי צריך את זה?״
"Para‿el domingo. Es su cumpleaños." | ״עד יום ראשון. זה יום ההולדת שלה.״
"Uy, por la lluvia‿está cerrada la carretera. | ״אוי, בגלל הגשם הכביש סגור.
Para‿el domingo no llega." | עד יום ראשון זה לא יגיע.״
Me quedé pensando‿un momento. | נשארתי לחשוב רגע.
Por‿un lado, tenía mucho trabajo. | מצד אחד, הייתה לי הרבה עבודה.
Por‿otro, mi‿abuela solo cumple | מצד שני, סבתא שלי חוגגת
ochenta‿una vez. | שמונים רק פעם אחת.
"¿A qué‿hora sale‿el bus?", pregunté. | ״באיזו שעה יוצא האוטובוס?״, שאלתי.
"¡Pero si‿está cerrada la carretera!" | ״אבל הכביש סגור!״
"¿Y no‿hay‿otro camino?" | ״ואין דרך אחרת?״
"Por la costa. Son catorce‿horas." | ״דרך החוף. זה ארבע עשרה שעות.״
Pasé por pueblos muy pequeños, | עברתי בכפרים קטנים מאוד,
dormí poco | ישנתי מעט
y hablé por teléfono con mi jefe, | ודיברתי בטלפון עם הבוס שלי,
que no‿estaba contento. | שלא היה מרוצה.
El domingo‿a las‿ocho | ביום ראשון בשמונה
llegué con‿el reloj‿en la mano. | הגעתי עם השעון ביד.
Mi‿abuela me miró‿a mí, | סבתא שלי הסתכלה עליי,
luego‿al reloj. | ואז על השעון.
"Gracias por venir, mi‿hijo", dijo. | ״תודה שבאת, ילד שלי״, אמרה.
"El reloj‿es para la cocina, ¿no? | ״השעון בשביל המטבח, לא?
Pues va cinco minutos tarde. | אז הוא מאחר בחמש דקות.
Como tú." | כמוך.״`,
    shadowingSentenceIndices: [2, 5, 10, 14],
    speakingPromptL1: 'ספרו על מתנה שקניתם או קיבלתם: בשביל מי, כמה עלתה, ואיך היא הגיעה.',
    speakingCues: ['un regalo para', 'por', 'para el domingo', 'el bus', 'gracias por'],
    comprehensionQuestions: [
      {
        id: 'a-gift-for-grandma-1',
        prompt: 'למה הכביש סגור?',
        expectedConcepts: [['lluvia', 'גשם', 'הגשם', 'בגלל הגשם', 'בגלל גשם']],
        modelAnswer: 'Por la lluvia.',
      },
      {
        id: 'a-gift-for-grandma-2',
        prompt: 'איך הוא הגיע לסבתא?',
        expectedConcepts: [['costa', 'bus', 'חוף', 'דרך החוף', 'אוטובוס', 'באוטובוס', 'החוף']],
        modelAnswer: 'En bus, por la costa.',
      },
    ],
  },
  {
    id: 'the-night-of-the-storm',
    fromStage: 8,
    title: 'La noche de la tormenta',
    speakerId: 'es-mx-f',
    text: `
Era‿una noche de‿agosto y hacía calor. | היה ליל אוגוסט והיה חם.
Yo tenía nueve‿años | הייתי בת תשע
y dormía‿en la casa de mis tíos, | וישנתי בבית של הדודים שלי,
cerca del mar. | ליד הים.
Mientras‿afuera llovía, | בזמן שבחוץ ירד גשם,
mi tío leía‿el periódico | דוד שלי קרא עיתון
y mi tía‿escuchaba la radio. | ודודה שלי הקשיבה לרדיו.
De repente se fue la luz. | פתאום כבה האור.
Todo quedó‿en silencio. | הכול השתתק.
"No pasa nada", dijo mi tío, | ״לא קרה כלום״, אמר דוד שלי,
y se levantó para buscar‿una vela. | וקם לחפש נר.
Entonces‿alguien tocó la puerta. | ואז מישהו דפק בדלת.
Tres veces. | שלוש פעמים.
Nadie‿iba nunca‿a‿esa casa por la noche. | אף אחד לא היה מגיע לבית הזה בלילה.
Mi tía‿abrió. | דודה שלי פתחה.
Había‿un‿hombre mojado, | עמד שם איש רטוב,
con‿una caja‿en las manos. | עם קופסה בידיים.
"Perdón", dijo. "Vivo‿al‿otro lado del puente. | ״סליחה״, אמר. ״אני גר בצד השני של הגשר.
No puedo volver, | אני לא יכול לחזור,
y‿ellos tienen frío." | וקר להם.״
En la caja‿había cuatro gatos pequeños. | בקופסה היו ארבעה חתולים קטנים.
El‿hombre se quedó dos días. | האיש נשאר יומיים.
Por la mañana‿ayudaba‿a mi tío | בבקרים היה עוזר לדוד שלי
con‿el techo, | עם הגג,
y por la tarde me contaba historias. | ואחר הצהריים היה מספר לי סיפורים.
Al tercer día salió‿el sol | ביום השלישי יצאה השמש
y‿él se fue con su caja. | והוא הלך עם הקופסה שלו.
Esa noche‿encontré‿algo‿en mi cama. | באותו לילה מצאתי משהו במיטה שלי.
Era pequeño‿y gris, y dormía. | הוא היה קטן ואפור, וישן.
"El señor contó mal", dije. | ״האדון ספר לא נכון״, אמרתי.
Mi tía sonrió. | דודה שלי חייכה.
"No, mi‿amor. Ese‿hombre | ״לא, אהובה. האיש הזה
sabía contar muy bien." | ידע לספור מצוין.״`,
    shadowingSentenceIndices: [2, 3, 6, 16],
    speakingPromptL1: 'ספרו על לילה אחד שזכור לכם: מה היה מסביב, ומה קרה פתאום.',
    speakingCues: ['era una noche', 'llovía', 'de repente', 'mientras', 'encontré'],
    comprehensionQuestions: [
      {
        id: 'the-night-of-the-storm-1',
        prompt: 'מה היה בקופסה של האיש?',
        expectedConcepts: [['gatos', 'חתולים', 'ארבעה חתולים', 'חתולים קטנים', 'גורי חתולים', 'גורים']],
        modelAnswer: 'Cuatro gatos pequeños.',
      },
      {
        id: 'the-night-of-the-storm-2',
        prompt: 'מה הדודה מבינה בסוף?',
        expectedConcepts: [['sabía contar', 'regalo', 'gato', 'בכוונה', 'השאיר חתול', 'מתנה', 'השאיר לה חתול', 'לא טעה', 'שהאיש השאיר את החתול בכוונה', 'הוא ידע לספור']],
        modelAnswer: 'El hombre dejó un gato para la niña.',
      },
    ],
  },
  {
    id: 'first-day-in-madrid',
    fromStage: 9,
    title: 'Primer día en Madrid',
    speakerId: 'es-es-m',
    dialect: 'castilian',
    text: `
Yael llega de‿Israel un lunes. | יעל מגיעה מישראל ביום שני.
Aprendió‿español con‿una‿amiga‿argentina, | היא למדה ספרדית עם חברה ארגנטינאית,
así que‿en Madrid todo le suena raro. | אז במדריד הכול נשמע לה מוזר.
Entra‿en‿un bar, a‿una hora tranquila. | היא נכנסת לבר, בשעה שקטה.
"Hola, guapa. ¿Qué te pongo?", dice‿el camarero. | ״היי, יפה. מה לתת לך?״, אומר המלצר.
"Hola. ¿Me trae‿un cafecito, por favor?" | ״היי. אפשר בבקשה קפה?״
"¿Un cafecito? ¡Hombre, un café‿entero!" | ״קפה קטן? מה פתאום, קפה שלם!״
Yael ríe. | יעל צוחקת.
Dos chicos‿hablan‿en la barra, muy rápido. | שני בחורים מדברים בבר, מהר מאוד.
"¿Vosotros‿habéis visto‿el partido?" | ״ראיתם את המשחק?״
"¡Qué va! Tenía que trabajar. ¿Quedamos‿el jueves?" | ״מה פתאום! הייתי צריך לעבוד. נקבע ליום חמישי?״
"Vale. A las diez‿en mi casa, | ״בסדר. בעשר בבית שלי,
que cocina mi madre." | אמא שלי מבשלת.״
Yael mira su reloj. | יעל מסתכלת בשעון.
¿A las diez de la noche? ¿Para cenar? | בעשר בלילה? לארוחת ערב?
"Perdona", le pregunta‿a‿uno, | ״סליחה״, היא שואלת אחד מהם,
"¿aquí todos cenan tan tarde?" | ״כאן כולם אוכלים כל כך מאוחר?״
"¿Tarde? A las diez‿es pronto. | ״מאוחר? עשר זה מוקדם.
¿De dónde‿eres? Hablas como‿una‿argentina." | מאיפה את? את מדברת כמו ארגנטינאית.״
"De‿Israel." | ״מישראל.״
"¿Y cuánto tiempo te quedas?" | ״וכמה זמן את נשארת?״
"Seis meses, para‿estudiar." | ״חצי שנה, כדי ללמוד.״
"¡Qué guay! Oye, pues ven‿el jueves. | ״מגניב! תשמעי, אז בואי ביום חמישי.
Mi madre siempre cocina para veinte." | אמא שלי תמיד מבשלת לעשרים.״
Yael piensa‿en decir "qué pena, se me complica". | יעל חושבת לומר ״חבל, מסתבך לי״.
Pero‿aquí la gente habla claro. | אבל כאן אנשים מדברים ישר.
Es casi como‿estar‿en casa. | זה כמעט כמו להיות בבית.
"Vale", dice‿al final. "¿Qué llevo?" | ״בסדר״, היא אומרת בסוף. ״מה להביא?״
"Hambre", dice‿el chico. "Mucha‿hambre." | ״רעב״, אומר הבחור. ״הרבה רעב.״`,
    shadowingSentenceIndices: [1, 5, 11, 14],
    speakingPromptL1: 'ספרו על מקום שבו דיברו אחרת ממה שהתרגלתם: מה הפתיע אתכם ומה אמרתם. דברו בספרדית הניטרלית שלכם.',
    speakingCues: ['al final', 'como en casa', 'tarde', 'la gente', 'rápido'],
    comprehensionQuestions: [
      {
        id: 'first-day-in-madrid-1',
        prompt: 'מה מפתיע את יעל בשעה שקבעו?',
        expectedConcepts: [['tarde', 'diez', 'מאוחר', 'עשר', 'בעשר', 'מאוחר מדי', 'ארוחת ערב מאוחרת', 'עשר בלילה', 'אוכלים מאוחר']],
        modelAnswer: 'Cenan muy tarde, a las diez.',
      },
      {
        id: 'first-day-in-madrid-2',
        prompt: 'מה הבחור מבקש שתביא?',
        expectedConcepts: [['hambre', 'רעב', 'שתבוא רעבה', 'להיות רעבה', 'הרבה רעב', 'רעבה']],
        modelAnswer: 'Mucha hambre.',
      },
    ],
  },
  {
    id: 'an-apartment-with-a-balcony',
    fromStage: 10,
    title: 'Un departamento con balcón',
    speakerId: 'es-co-f',
    text: `
Busco‿un departamento que tenga balcón, | אני מחפשת דירה עם מרפסת,
que‿esté cerca del trabajo | שתהיה קרובה לעבודה
y que no cueste más de mil‿euros. | ושלא תעלה יותר מאלף אירו.
Mi‿amiga Julia dice que no‿existe. | החברה שלי חוליה אומרת שאין דבר כזה.
"Cuando lo‿encuentres, avísame. | ״כשתמצאי, תודיעי לי.
Quiero que me lo‿enseñes." | אני רוצה שתראי לי אותה.״
El martes me llama‿un señor. | ביום שלישי מתקשר אליי אדון אחד.
"Tengo‿uno que tiene balcón", dice. | ״יש לי אחת עם מרפסת״, הוא אומר.
"Es pequeño, pero quizás le guste. | ״היא קטנה, אבל אולי תמצא חן בעינייך.
Venga‿antes de que lo vea‿otra persona." | תבואי לפני שמישהו אחר יראה אותה.״
Subo cinco pisos sin‿ascensor. | אני עולה חמש קומות בלי מעלית.
El señor me‿abre la puerta. | האדון פותח לי את הדלת.
"No se preocupe por las cajas, | ״אל תדאגי בגלל הקופסאות,
son de mi‿hija." | הן של הבת שלי.״
La cocina‿es muy pequeña | המטבח קטן מאוד
y‿el baño‿está‿en‿el pasillo. | והשירותים במסדרון.
Pero‿el balcón… | אבל המרפסת...
Desde‿el balcón se ve toda la ciudad. | מהמרפסת רואים את כל העיר.
"Si yo tuviera treinta‿años", | ״אילו הייתי בן שלושים״,
dice‿el señor, | אומר האדון,
"no lo‿alquilaría nunca. | ״לא הייתי משכיר אותה אף פעם.
Aquí pedí matrimonio, | כאן הצעתי נישואים,
aquí‿aprendió‿a caminar mi‿hija." | כאן הבת שלי למדה ללכת.״
"¿Y por qué se va?" | ״ולמה אתה עוזב?״
"Porque son cinco pisos, señorita. | ״כי זה חמש קומות, גברתי.
Mi corazón ya no quiere que los suba." | הלב שלי כבר לא רוצה שאעלה אותן.״
Miro la ciudad. Él también. | אני מסתכלת על העיר. גם הוא.
"Lo tomo", le digo, | ״אני לוקחת״, אני אומרת לו,
"pero con‿una condición: | ״אבל בתנאי אחד:
quiero que venga‿a tomar café | אני רוצה שתבוא לשתות קפה
cuando pueda." | כשתוכל.״
El señor sonríe. | האדון מחייך.
"¿Cinco pisos por‿un café? | ״חמש קומות בשביל קפה?
Ojalá‿haya también pastel." | הלוואי שתהיה גם עוגה.״`,
    shadowingSentenceIndices: [2, 5, 7, 18],
    speakingPromptL1: 'תארו את הדירה שהייתם רוצים: איפה שתהיה, מה שיהיה בה, ומה לא חייב.',
    speakingCues: ['busco', 'que tenga', 'quiero que', 'el balcón', 'cerca de'],
    comprehensionQuestions: [
      {
        id: 'an-apartment-with-a-balcony-1',
        prompt: 'למה האדון עוזב את הדירה?',
        expectedConcepts: [['pisos', 'corazón', 'קומות', 'חמש קומות', 'הלב', 'לב', 'מדרגות', 'קשה לו לעלות', 'אין מעלית', 'בריאות']],
        modelAnswer: 'Son cinco pisos, y su corazón ya no quiere subirlos.',
      },
      {
        id: 'an-apartment-with-a-balcony-2',
        prompt: 'באיזה תנאי היא לוקחת אותה?',
        expectedConcepts: [['café', 'venga', 'קפה', 'שיבוא לשתות קפה', 'שיבוא לקפה', 'שיבוא', 'שיבקר']],
        modelAnswer: 'Que él venga a tomar café.',
      },
    ],
  },
]

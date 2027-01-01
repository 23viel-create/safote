import type { PassageSource } from './passageSources'

export const advancedPassages: readonly PassageSource[] = [
  {
    id: 'strike-in-milan',
    fromStage: 7,
    title: "Ce l'ho fatta!",
    speakerId: 'it-f2',
    text: `
Venerdì, Milano, ore otto. | יום שישי, מילנו, שמונה בבוקר.
Alle dieci ho un colloquio di lavoro | בעשר יש לי ריאיון עבודה
dall'altra parte della città. | בצד השני של העיר.
Ci vogliono quaranta minuti | צריך ארבעים דקות
con la metro. | במטרו.
Me ne vado di casa presto, | אני יוצאת מהבית מוקדם,
così sto tranquilla. | כדי להיות רגועה.
Alla stazione c'è un foglio: | בתחנה יש דף:
"Oggi sciopero". | ״היום שביתה״.
Ma dai! | נו, באמת!
Chiamo un taxi. | אני מזמינה מונית.
"Quanto ci mette?" | ״כמה זמן ייקח לך?״
"Con lo sciopero? | ״עם השביתה?
Ci metto un'ora, signora, | ייקח לי שעה, גברתי,
forse due." | אולי שעתיים.״
Allora vado a piedi. | אז אני הולכת ברגל.
Cammino, corro, cammino. | הולכת, רצה, הולכת.
Dopo mezz'ora | אחרי חצי שעה
mi si rompe una scarpa. | נקרעת לי נעל.
Non ce la faccio più! | אני לא יכולה יותר!
Mi siedo davanti a un negozio | אני מתיישבת מול חנות
e quasi piango. | וכמעט בוכה.
Dal negozio esce un signore anziano. | מהחנות יוצא אדון מבוגר.
"Signorina, tutto bene?" | ״גברת, הכול בסדר?״
Gli racconto tutto. | אני מספרת לו הכול.
"Non se la prenda", dice. | ״אל תיקחי ללב״, הוא אומר.
"Mia figlia ha il suo numero." | ״לבת שלי יש אותה מידה כמוך.״
Torna con un paio di scarpe rosse | הוא חוזר עם זוג נעליים אדומות
e una vecchia bicicletta. | ואופניים ישנים.
"Me le riporta quando può." | ״תחזירי לי אותן כשתוכלי.״
Arrivo alle dieci meno due minuti, | אני מגיעה שתי דקות לפני עשר,
con i capelli in aria | עם השיער באוויר
e le scarpe rosse. | והנעליים האדומות.
Ce l'ho fatta! | הצלחתי!
Nella sala d'attesa | בחדר ההמתנה
non c'è nessuno. | אין אף אחד.
"Gli altri sono rimasti a casa | ״האחרים נשארו בבית
per lo sciopero", | בגלל השביתה״,
mi spiega la direttrice. | מסבירה לי המנהלת.
"Lei invece come se la cava | ״ואת, איך את מסתדרת
con i problemi?" | עם בעיות?״
Guardo le scarpe. | אני מסתכלת על הנעליים.
"Me la cavo", dico. | ״אני מסתדרת״, אני אומרת.`,
    shadowingSentenceIndices: [2, 9, 13, 22],
    speakingPromptL1: 'ספרו על יום שבו הכול השתבש בדרך: כמה זמן זה לקח, ואיך הצלחתם בסוף.',
    speakingCues: ['ci vogliono', 'ci metto', 'non ce la faccio', "ce l'ho fatta", 'me la cavo'],
  },
  {
    id: 'grandma-ran',
    fromStage: 8,
    title: 'Quando la nonna correva',
    speakerId: 'it-m1',
    text: `
Quando ero piccolo | כשהייתי קטן
andavo ogni estate dalla nonna Rosa. | נסעתי כל קיץ לסבתא רוזה.
Abitava in un paese sul mare | היא גרה בכפר ליד הים
e faceva il pane in casa. | ואפתה לחם בבית.
Era piccola, aveva i capelli bianchi | היא הייתה קטנה, היה לה שיער לבן
e camminava piano. | והיא הלכה לאט.
Così pensavo io. | ככה חשבתי.
Una sera, mentre mangiavamo, | ערב אחד, בזמן שאכלנו,
è arrivato il vicino. | הגיע השכן.
"Rosa, le tue galline | ״רוזה, התרנגולות שלך
sono uscite!" | יצאו!״
La nonna si è alzata | סבתא קמה
ed è corsa in strada. | ורצה לרחוב.
Io sono rimasto con la bocca aperta. | אני נשארתי עם פה פעור.
Correva come una ragazza. | היא רצה כמו נערה.
In cinque minuti | תוך חמש דקות
ha preso tutte le galline. | היא תפסה את כל התרנגולות.
Poi è tornata, si è seduta | אחר כך היא חזרה, התיישבה
e ha finito la minestra. | וסיימה את המרק.
"Nonna, ma tu corri!" | ״סבתא, את רצה!״
Lei ha riso. | היא צחקה.
Ha aperto un cassetto | היא פתחה מגירה
e ha preso una vecchia foto. | ולקחה תמונה ישנה.
C'era una ragazza magra | הייתה שם נערה רזה
con un numero sulla maglia. | עם מספר על החולצה.
"Ho corso per dieci anni", ha detto. | ״רצתי במשך עשר שנים״, היא אמרה.
"Ho vinto a Roma e a Parigi. | ״ניצחתי ברומא ובפריז.
Poi ho conosciuto il nonno." | ואז הכרתי את סבא.״
"E hai smesso per lui?" | ״והפסקת בשבילו?״
"Ma no! | ״מה פתאום!
Ho smesso perché lui | הפסקתי כי הוא
correva più veloce di me. | רץ מהר יותר ממני.
Non mi piace perdere." | אני לא אוהבת להפסיד.״
Il giorno dopo siamo andati | למחרת הלכנו
insieme alla spiaggia. | יחד לחוף.
Faceva caldo | היה חם
e non c'era nessuno. | ולא היה אף אחד.
"Fino alla barca", ha detto la nonna. | ״עד הסירה״, אמרה סבתא.
Sono partito subito, | יצאתי מיד,
ho corso con tutte le mie forze | רצתי בכל הכוח
e sono arrivato secondo. | והגעתי שני.
Lei era già seduta | היא כבר ישבה
e mangiava una pesca. | ואכלה אפרסק.`,
    shadowingSentenceIndices: [0, 4, 7, 20],
    speakingPromptL1: 'ספרו על קיץ מהילדות: מה הייתם עושים תמיד, ומה קרה פעם אחת.',
    speakingCues: ['quando ero piccolo', 'andavo', 'mentre', 'è arrivato', 'ho corso'],
  },
  {
    id: 'hotel-room-twelve',
    fromStage: 9,
    title: 'La camera numero dodici',
    speakerId: 'it-f1',
    text: `
"Buonasera, mi dica." | ״ערב טוב, איך אפשר לעזור?״
"Buonasera. Ho prenotato una camera | ״ערב טוב. הזמנתי חדר
a nome Levi." | על שם לוי.״
"Certo, signor Levi. | ״בוודאי, מר לוי.
Mi dà un documento, per favore?" | תוכל לתת לי תעודה, בבקשה?״
"Prego." | ״בבקשה.״
"La ringrazio. | ״תודה לך.
Lei è nella camera numero dodici. | אתה בחדר מספר שתים עשרה.
Ecco la chiave." | הנה המפתח.״
Il signor Levi sale, | מר לוי עולה,
apre la porta | פותח את הדלת
e torna giù subito. | ויורד מיד בחזרה.
"Scusi, signora. | ״סליחה, גברתי.
Nella mia camera | בחדר שלי
c'è già una persona." | יש כבר מישהו.״
"Non è possibile!" | ״זה לא ייתכן!״
"Dorme nel mio letto." | ״הוא ישן במיטה שלי.״
"Mi dispiace moltissimo. | ״אני מצטערת מאוד.
Si accomodi, prego. | שב, בבקשה.
Le porto un bicchiere di vino | אביא לך כוס יין
mentre controllo." | בזמן שאני בודקת.״
La signora guarda il computer, | הגברת מסתכלת במחשב,
poi le chiavi, | אחר כך במפתחות,
poi sale le scale. | ואז עולה במדרגות.
Dopo un minuto | אחרי דקה
si sente la sua voce: | שומעים את הקול שלה:
"Papà! Ancora?" | ״אבא! שוב?״
Scende un signore anziano | יורד אדון מבוגר
in pigiama. | בפיג׳מה.
"Buonasera", dice tranquillo. | ״ערב טוב״, הוא אומר ברוגע.
"Lei è il signor Levi? | ״אתה מר לוי?
Il letto è comodo, mi creda. | המיטה נוחה, תאמין לי.
L'ho provato io." | בדקתי אותה בעצמי.״
"Papà ha aperto questo albergo | ״אבא פתח את המלון הזה
cinquant'anni fa", spiega lei. | לפני חמישים שנה״, היא מסבירה.
"Ogni sera prova un letto. | ״כל ערב הוא בודק מיטה.
Mi scusi tanto." | אני כל כך מצטערת.״
"Si figuri", risponde il signor Levi. | ״אין על מה״, עונה מר לוי.
"E domani quale camera prova?" | ״ואיזה חדר הוא בודק מחר?״
"La quindici", dice il vecchio. | ״חמש עשרה״, אומר הזקן.
"Ma Lei resti quanto vuole. | ״אבל אתה, תישאר כמה שתרצה.
E la colazione domani | וארוחת הבוקר מחר
la offro io." | על חשבוני.״`,
    shadowingSentenceIndices: [6, 10, 13, 21],
    speakingPromptL1: 'שחקו כניסה למלון: ברכו, תנו שם, והסבירו בנימוס שיש בעיה בחדר.',
    speakingCues: ['buonasera', 'mi scusi', 'la camera', 'vorrei', 'la ringrazio'],
  },
  {
    id: 'dinner-in-rome',
    fromStage: 11,
    title: 'La cena dei parenti',
    speakerId: 'it-m2',
    text: `
"Allora, domenica vieni a cena?", | ״אז מה, אתה בא לארוחת ערב ביום ראשון?״,
mi chiede Giulia. | שואלת אותי ג׳וליה.
"Magari! Chi c'è?" | ״הלוואי! מי יהיה?״
"Mah, solo i parenti." | ״אה, רק קרובי המשפחה.״
Io vengo da Haifa, | אני מחיפה,
vivo a Roma da tre mesi, | גר ברומא שלושה חודשים,
e penso che i parenti | וחושב ש״פארנטי״
siano mamma e papà. | זה אימא ואבא.
Insomma, quattro persone. | בקיצור, ארבעה אנשים.
Compro una bella torta | אני קונה עוגה יפה
per quattro. | לארבעה.
Domenica suono alla porta. | ביום ראשון אני מצלצל בדלת.
"Permesso?" | ״אפשר?״
Nel salone ci sono | בסלון יש
ventotto persone. | עשרים ושמונה אנשים.
Zii, cugini, nonne, | דודים, בני דודים, סבתות,
un prete e due cani. | כומר ושני כלבים.
Boh, forse ho sbagliato casa. | לא יודע, אולי טעיתי בבית.
"Dai, entra!", grida Giulia. | ״נו, תיכנס!״, צועקת ג׳וליה.
Guardo la mia torta. | אני מסתכל על העוגה שלי.
Non è mica grande. | היא ממש לא גדולה.
"Scusa", le dico piano, | ״סליחה״, אני אומר לה בשקט,
"mi sa che non basta." | ״נראה לי שזה לא יספיק.״
"Figurati! | ״שטויות!
Ognuno ha portato qualcosa." | כל אחד הביא משהו.״
È vero. | זה נכון.
Sul tavolo ci sono undici torte. | על השולחן יש אחת עשרה עוגות.
Una zia mi dà un piatto di pasta. | דודה אחת נותנת לי צלחת פסטה.
"Mangia, che sei magro." | ״תאכל, אתה רזה.״
Dopo la pasta arriva il pesce. | אחרי הפסטה מגיע הדג.
Dopo il pesce arriva la carne. | אחרי הדג מגיע הבשר.
"Non ce la faccio più", dico. | ״אני לא יכול יותר״, אני אומר.
"Ma dai, hai mangiato pochissimo!" | ״בחייך, אכלת ממש מעט!״
A mezzanotte la nonna più vecchia | בחצות הסבתא הכי זקנה
taglia la mia torta | חותכת את העוגה שלי
in ventotto pezzi. | לעשרים ושמונה חתיכות.
Sono piccoli come un'unghia. | הן קטנות כמו ציפורן.
"È la più buona", dice. | ״היא הכי טובה״, היא אומרת.
"Le altre, cioè, | ״האחרות, כלומר,
sono troppo grandi. | גדולות מדי.
Qui nessuno ha più fame." | כאן אף אחד כבר לא רעב.״
Vabbè, ho imparato la parola. | טוב, למדתי את המילה.
La prossima volta | בפעם הבאה
porto il caffè. | אני מביא קפה.`,
    shadowingSentenceIndices: [0, 10, 14, 23],
    speakingPromptL1: 'ספרו על ארוחה משפחתית גדולה: מי בא, מה הביאו, ומה הרגשתם. השתמשו ב-{allora}, {insomma} ו-{dai}.',
    speakingCues: ['allora', 'i parenti', 'insomma', 'figurati', 'mi sa che'],
  },
]

import { advancedPassages } from './passageSourcesAdvanced'

export interface PassageSource {
  id: string
  fromStage: number
  title: string
  speakerId: string
  /** One phrase in a line: `text | meaning`. */
  text: string
  shadowingSentenceIndices: number[]
  speakingPromptL1: string
  speakingCues: string[]
}

export const passageSources: readonly PassageSource[] = [
  {
    id: 'corner-bar',
    fromStage: 1,
    title: 'Il bar sotto casa',
    speakerId: 'it-f1',
    text: `
Mi chiamo Chiara | קוראים לי קיארה
e abito a Torino. | ואני גרה בטורינו.
Ogni mattina | כל בוקר
vado al bar sotto casa. | אני הולכת לבר שמתחת לבית.
Il bar è piccolo, | הבר קטן,
ma il caffè è buono. | אבל הקפה טוב.
"Buongiorno, signora Chiara", | ״בוקר טוב, גברת קיארה״,
dice il barista. | אומר הבריסטה.
"Il solito?" | ״כרגיל?״
"Sì, grazie. | ״כן, תודה.
Un cappuccino e un cornetto." | קפוצ׳ינו וקרואסון.״
Oggi al mio tavolo | היום ליד השולחן שלי
c'è un gatto. | יש חתול.
È un gatto nero e grasso. | זה חתול שחור ושמן.
Dorme sulla mia sedia. | הוא ישן על הכיסא שלי.
"Di chi è questo gatto?" | ״של מי החתול הזה?״
"Non lo so, signora. | ״אני לא יודע, גברתי.
Arriva ogni giorno alle otto, | הוא מגיע כל יום בשמונה,
dorme un'ora | ישן שעה
e poi va via." | ואז הולך.״
Io guardo il gatto. | אני מסתכלת על החתול.
Il gatto apre un occhio, | החתול פוקח עין אחת,
guarda il mio cornetto | מסתכל על הקרואסון שלי
e chiude l'occhio. | ועוצם את העין.
"Va bene", dico. | ״בסדר״, אני אומרת.
"Ci sono due sedie." | ״יש שני כיסאות.״
Mangio il cornetto | אני אוכלת את הקרואסון
e bevo il cappuccino. | ושותה את הקפוצ׳ינו.
Il gatto dorme. | החתול ישן.
Alle nove il gatto si alza, | בתשע החתול קם,
beve il latte dal mio piatto | שותה את החלב מהצלחת שלי
ed esce piano piano, | ויוצא לאט לאט,
come un vecchio signore. | כמו אדון זקן.
"Quanto pago?", chiedo. | ״כמה אני משלמת?״, אני שואלת.
"Tre euro, signora." | ״שלושה אירו, גברתי.״
"E il gatto?" | ״והחתול?״
"Il gatto non paga mai. | ״החתול אף פעם לא משלם.
Però non parla di calcio, | אבל הוא לא מדבר על כדורגל,
e per me è il cliente migliore." | ובשבילי הוא הלקוח הכי טוב.״
"Allora a domani", dico. | ״אז להתראות מחר״, אני אומרת.
"A domani, signora. | ״להתראות מחר, גברתי.
E domani venga alle sette: | ומחר תבואי בשבע:
la sedia è libera." | הכיסא פנוי.״`,
    shadowingSentenceIndices: [2, 8, 12, 25],
    speakingPromptL1: 'ספרו על מקום קבוע שלכם בשכונה: מתי אתם שם, מה אתם מזמינים ומי עוד בא.',
    speakingCues: ['il bar', 'ogni mattina', 'un caffè', 'il tavolo', "c'è"],
  },
  {
    id: 'market-prices',
    fromStage: 2,
    title: 'Tre pesche al mercato',
    speakerId: 'it-m2',
    text: `
È sabato mattina, sono le nove. | שבת בבוקר, השעה תשע.
Al mercato ci sono tante persone. | בשוק יש הרבה אנשים.
Mia nonna ha una borsa grande | לסבתא שלי יש תיק גדול
e venti euro. | ועשרים אירו.
"Buongiorno, Gino! | ״בוקר טוב, ג׳ינו!
Quanto costano le pesche?" | כמה עולים האפרסקים?״
"Tre euro al chilo, signora." | ״שלושה אירו לקילו, גברתי.״
"Tre euro? Ieri costavano due!" | ״שלושה אירו? אתמול הם עלו שניים!״
"Ieri era venerdì", dice Gino. | ״אתמול היה יום שישי״, אומר ג׳ינו.
"Oggi è sabato." | ״היום שבת.״
La nonna prende una pesca, | סבתא לוקחת אפרסק,
la guarda, la tocca. | מסתכלת עליו, נוגעת בו.
"È troppo dura. | ״הוא קשה מדי.
Questa invece è troppo morbida." | וזה דווקא רך מדי.״
"Signora, sono pesche, non scarpe!" | ״גברתי, אלה אפרסקים, לא נעליים!״
Dietro di noi aspettano | מאחורינו מחכים
dodici persone. | שנים עשר אנשים.
Io guardo l'orologio. | אני מסתכל על השעון.
Sono le nove e un quarto. | השעה תשע ורבע.
"Nonna, andiamo", dico piano. | ״סבתא, בואי נלך״, אני אומר בשקט.
"Un momento", risponde lei. | ״רגע אחד״, היא עונה.
"Gino, facciamo due e cinquanta?" | ״ג׳ינו, סוגרים על שניים וחמישים?״
Gino guarda le persone, | ג׳ינו מסתכל על האנשים,
poi guarda la nonna. | ואז מסתכל על סבתא.
"Va bene, due e cinquanta. | ״בסדר, שניים וחמישים.
Quanti chili?" | כמה קילו?״
"Chili? No, no. | ״קילו? לא, לא.
Ne prendo tre." | אני לוקחת שלושה.״
"Tre chili?" | ״שלושה קילו?״
"Tre pesche. | ״שלושה אפרסקים.
Una per me, | אחד בשבילי,
una per mio nipote | אחד בשביל הנכד שלי
e una per te, Gino. | ואחד בשבילך, ג׳ינו.
Sei troppo magro." | אתה רזה מדי.״
Tutti ridono, anche Gino. | כולם צוחקים, גם ג׳ינו.
"Signora, oggi non paga", dice. | ״גברתי, היום את לא משלמת״, הוא אומר.
La nonna mette le pesche nella borsa | סבתא שמה את האפרסקים בתיק
e mi guarda. | ומסתכלת עליי.
"Hai visto?", dice per strada. | ״ראית?״, היא אומרת ברחוב.
"Mai pagare il primo prezzo." | ״אף פעם לא משלמים את המחיר הראשון.״`,
    shadowingSentenceIndices: [0, 7, 18, 27],
    speakingPromptL1: 'שחקו קנייה בשוק: שאלו כמה זה עולה, התמקחו קצת ואמרו כמה אתם לוקחים.',
    speakingCues: ['quanto costano', 'euro', 'ne prendo', 'va bene', 'grazie'],
  },
  {
    id: 'wrong-backpack',
    fromStage: 3,
    title: 'Lo zaino sbagliato',
    speakerId: 'it-f2',
    text: `
Gli studenti della mia classe | התלמידים בכיתה שלי
hanno tutti lo stesso zaino: | לכולם יש אותו תיק גב:
nero, grande, con una tasca davanti. | שחור, גדול, עם כיס מקדימה.
Lunedì, alle due, | ביום שני, בשתיים,
prendo lo zaino | אני לוקחת את התיק
e vado alla stazione. | והולכת לתחנה.
Il treno per casa | הרכבת הביתה
parte alle due e mezza. | יוצאת בשתיים וחצי.
Sul treno cerco il telefono. | ברכבת אני מחפשת את הטלפון.
Il telefono non c'è. | הטלפון לא שם.
Nello zaino ci sono | בתיק יש
gli occhiali di un'altra persona, | משקפיים של מישהו אחר,
le chiavi di un'altra casa | מפתחות של בית אחר
e un panino con il tonno. | וכריך טונה.
Io non mangio il tonno! | אני לא אוכלת טונה!
In quel momento | ברגע הזה
lo zaino comincia a suonare. | התיק מתחיל לצלצל.
Nella tasca c'è un altro telefono. | בכיס יש טלפון אחר.
"Pronto?" | ״הלו?״
"Ciao! Chi sei?" | ״היי! מי את?״
"Sono Marta. E tu?" | ״אני מרתה. ואתה?״
"Sono Luca, di inglese. | ״אני לוקה, מאנגלית.
Ho il tuo zaino. | התיק שלך אצלי.
Chiamo dal tuo telefono." | אני מתקשר מהטלפון שלך.״
"E io ho il tuo. Dove sei?" | ״ושלך אצלי. איפה אתה?״
"Sul treno per Pisa. | ״ברכבת לפיזה.
E tu?" | ואת?״
"Anch'io!" | ״גם אני!״
Mi alzo e guardo. | אני קמה ומסתכלת.
In fondo al vagone | בקצה הקרון
c'è un ragazzo in piedi | עומד בחור
con il telefono in mano. | עם הטלפון ביד.
È il mio telefono. | זה הטלפון שלי.
Ridiamo tutti e due. | שנינו צוחקים.
"Scusa", dice Luca, | ״סליחה״, אומר לוקה,
"ma avevo fame. | ״אבל הייתי רעב.
Nel tuo zaino c'era una mela..." | בתיק שלך היה תפוח...״
"E nel tuo c'è un panino", dico. | ״ובשלך יש כריך״, אני אומרת.
"Lo so. Il tonno non mi piace. | ״אני יודע. אני לא אוהב טונה.
Lo prepara sempre mia madre." | אימא שלי תמיד מכינה אותו.״
Il panino | את הכריך
lo mangia il cane di Luca. | אוכל הכלב של לוקה.`,
    shadowingSentenceIndices: [1, 4, 19, 26],
    speakingPromptL1: 'ספרו מה יש בתיק שלכם עכשיו, ומה קורה אם מישהו לוקח אותו בטעות.',
    speakingCues: ['lo zaino', 'il telefono', 'le chiavi', "c'è", 'nella tasca'],
  },
  {
    id: 'dentist-at-three',
    fromStage: 4,
    title: 'Dal dentista alle tre',
    speakerId: 'it-m1',
    text: `
Il mercoledì esco dall'ufficio alle due. | בימי רביעי אני יוצא מהמשרד בשתיים.
Oggi però non vado a casa: | אבל היום אני לא הולך הביתה:
alle tre vado dal dentista. | בשלוש אני הולך לרופא השיניים.
Lo studio è nella piazza della chiesa, | המרפאה בכיכר הכנסייה,
al terzo piano, | בקומה השלישית,
sopra il negozio dei dolci. | מעל חנות הממתקים.
Nella sala d'attesa | בחדר ההמתנה
c'è una bambina con la nonna. | יש ילדה עם סבתא.
"Hai paura?", mi chiede la bambina. | ״אתה מפחד?״, שואלת אותי הילדה.
"Io? No! Un po'." | ״אני? לא! קצת.״
"Io no", dice. | ״אני לא״, היא אומרת.
"La nonna mi compra un gelato | ״סבתא קונה לי גלידה
dopo la visita." | אחרי הביקור.״
Guardo i giornali sul tavolo. | אני מסתכל בעיתונים שעל השולחן.
Sono dell'anno scorso. | הם מהשנה שעברה.
Dalla porta arriva un rumore. | מהדלת מגיע רעש.
Zzzzz. | זזזזז.
Metto il telefono nello zaino, | אני שם את הטלפון בתיק,
poi lo prendo dallo zaino, | ואז מוציא אותו מהתיק,
poi lo metto di nuovo dentro. | ואז שם אותו שוב בפנים.
"Signor Ferri?", chiama il dentista. | ״מר פרי?״, קורא רופא השיניים.
Entro, mi siedo, apro la bocca. | אני נכנס, מתיישב, פותח את הפה.
Il dentista guarda i denti | רופא השיניים מסתכל על השיניים
per due minuti. | שתי דקות.
"Tutto bene", dice. | ״הכול בסדר״, הוא אומר.
"Ci vediamo tra un anno." | ״נתראה בעוד שנה.״
"Tutto qui?" | ״זה הכול?״
"Tutto qui." | ״זה הכול.״
E il rumore di prima? | והרעש מקודם?
"Ah, quello è della macchina del caffè", | ״אה, זה של מכונת הקפה״,
ride il dentista. | צוחק רופא השיניים.
"Ne vuole uno?" | ״אתה רוצה אחד?״
Esco sulla piazza | אני יוצא אל הכיכר
e respiro. | ונושם.
Davanti al negozio | מול החנות
vedo la bambina con il gelato. | אני רואה את הילדה עם הגלידה.
Mi guarda le mani. | היא מסתכלת לי על הידיים.
"E il tuo gelato dov'è?" | ״ואיפה הגלידה שלך?״
Ha ragione. | היא צודקת.
Entro nel negozio | אני נכנס לחנות
e ne prendo uno al limone. | ולוקח אחת בטעם לימון.`,
    shadowingSentenceIndices: [0, 4, 12, 27],
    speakingPromptL1: 'תארו לאן אתם הולכים ביום רגיל: מאיפה יוצאים, לאן, ומה יש שם.',
    speakingCues: ['vado dal', 'alle tre', "esco dall'ufficio", 'nella piazza', 'al bar'],
  },
  {
    id: 'i-miss-the-noise',
    fromStage: 5,
    title: 'Mi manca il rumore',
    speakerId: 'it-f1',
    text: `
Da un mese vivo in campagna. | כבר חודש אני גרה בכפר.
Mi piace la casa, | אני אוהבת את הבית,
mi piacciono gli alberi | אני אוהבת את העצים
e mi piace il silenzio. | ואני אוהבת את השקט.
Anzi, no. | בעצם, לא.
Il silenzio non mi piace per niente. | את השקט אני לא אוהבת בכלל.
La notte non dormo. | בלילה אני לא ישנה.
A Napoli, sotto la mia finestra, | בנאפולי, מתחת לחלון שלי,
passavano le macchine, | עברו מכוניות,
i motorini, | קטנועים,
le persone che cantavano. | אנשים ששרו.
Qui non passa nessuno. | כאן לא עובר אף אחד.
Telefono a mio fratello. | אני מתקשרת לאח שלי.
"Mi manchi", gli dico. | ״אני מתגעגעת אליך״, אני אומרת לו.
"E mi manca il rumore." | ״ואני מתגעגעת לרעש.״
"Ti manca il rumore? | ״את מתגעגעת לרעש?
Dieci anni a dire | עשר שנים אמרת
che Napoli è troppo forte!" | שנאפולי רועשת מדי!״
"Lo so. | ״אני יודעת.
Mi serve un favore." | אני צריכה טובה.״
Il giorno dopo | למחרת
arriva un messaggio di Enzo. | מגיעה הודעה מאנצו.
È una registrazione, dura un'ora. | זו הקלטה, היא נמשכת שעה.
La sera spengo la luce | בערב אני מכבה את האור
e ascolto. | ומקשיבה.
Una moto. Un cane. | אופנוע. כלב.
Due signore che parlano | שתי נשים שמדברות
dal balcone. | מהמרפסת.
Un uomo che grida: | איש שצועק:
"Mi servono le chiavi! | ״אני צריך את המפתחות!
Buttale giù!" | תזרקי אותן למטה!״
Mi piacciono queste voci. | אני אוהבת את הקולות האלה.
Chiudo gli occhi. | אני עוצמת עיניים.
Dopo cinque minuti dormo. | אחרי חמש דקות אני ישנה.
La mattina, al bar del paese, | בבוקר, בבר של הכפר,
la vicina mi guarda male. | השכנה מסתכלת עליי עקום.
"Signora, mi scusi, | ״גברתי, סליחה,
ma ieri notte da casa sua | אבל אתמול בלילה מהבית שלך
veniva un rumore terribile. | בא רעש נורא.
Moto, grida, cani!" | אופנועים, צעקות, כלבים!״
"Mi dispiace tanto", dico. | ״אני ממש מצטערת״, אני אומרת.
"Le serve qualcosa | ״את צריכה משהו
per dormire? | כדי לישון?
Ho una registrazione bellissima." | יש לי הקלטה נהדרת.״`,
    shadowingSentenceIndices: [1, 3, 8, 23],
    speakingPromptL1: 'ספרו מה אתם אוהבים במקום שאתם גרים בו, מה לא, ולמה אתם מתגעגעים.',
    speakingCues: ['mi piace', 'mi piacciono', 'mi manca', 'mi serve', 'il rumore'],
  },
  {
    id: 'four-coffees',
    fromStage: 6,
    title: 'Ne prendo quattro',
    speakerId: 'it-m2',
    text: `
Sara beve troppo caffè. | שרה שותה יותר מדי קפה.
"Quanti ne prendi al giorno?", | ״כמה את שותה ביום?״,
le chiede il dottore. | שואל אותה הרופא.
"Ne prendo quattro. | ״אני שותה ארבעה.
A volte cinque." | לפעמים חמישה.״
"Da domani ne prendi uno. | ״ממחר את שותה אחד.
Ce la fai?" | תעמדי בזה?״
"Certo che ce la faccio!" | ״ברור שאעמוד בזה!״
Martedì mattina siamo al bar. | ביום שלישי בבוקר אנחנו בבר.
Ci andiamo sempre insieme | אנחנו תמיד הולכים לשם יחד
prima del lavoro. | לפני העבודה.
"Un caffè per me", dico. | ״קפה בשבילי״, אני אומר.
"E tu, Sara?" | ״ואת, שרה?״
"Per me niente. | ״לי כלום.
Il mio lo prendo alle undici." | את שלי אשתה באחת עשרה.״
Arriva il mio caffè. | מגיע הקפה שלי.
Sara lo guarda. | שרה מסתכלת עליו.
"Me lo fai sentire?" | ״תן לי להריח אותו?״
Glielo do. | אני נותן לה אותו.
Lei chiude gli occhi | היא עוצמת עיניים
e respira. | ונושמת.
"Che buono", dice piano. | ״איזה טוב״, היא אומרת בשקט.
"Me ne dai un po'?" | ״תן לי ממנו קצת?״
"No. Il dottore..." | ״לא. הרופא...״
"Il dottore non c'è!" | ״הרופא לא פה!״
"Sara, non ci credo. | ״שרה, אני לא מאמין.
Sono passate due ore!" | עברו שעתיים!״
Ne parliamo ancora in ufficio. | אנחנו מדברים על זה עוד במשרד.
Alle undici Sara si alza | באחת עשרה שרה קמה
e corre al bar. | ורצה לבר.
Torna dopo dieci minuti, | היא חוזרת אחרי עשר דקות,
felice. | מאושרת.
"L'hai preso?" | ״שתית אותו?״
"Sì. Uno. Solo uno." | ״כן. אחד. רק אחד.״
In mano ha un bicchiere enorme. | ביד יש לה כוס ענקית.
"Sara, ma quello quanto è grande?" | ״שרה, אבל כמה גדול זה?״
"Il dottore ha detto un caffè", | ״הרופא אמר קפה אחד״,
risponde lei. | היא עונה.
"Del bicchiere | ״על הכוס
non ne ha parlato." | הוא לא דיבר.״
Il giorno dopo | למחרת
al bar c'è il dottore. | נמצא בבר הרופא.
Sul tavolo | על השולחן
ha tre tazze vuote. | יש לו שלושה ספלים ריקים.
Sara le conta ad alta voce. | שרה סופרת אותם בקול רם.
"Una, due, tre... | ״אחת, שתיים, שלוש...
Dottore, ne vuole un'altra?" | דוקטור, אתה רוצה עוד אחת?״`,
    shadowingSentenceIndices: [0, 8, 12, 19],
    speakingPromptL1: 'ספרו על הרגל שלכם: כמה אתם שותים או אוכלים ביום, לאן אתם הולכים, והאם הייתם מצליחים להפסיק.',
    speakingCues: ['ne prendo', 'ci vado', 'ce la faccio', 'me lo', 'al giorno'],
  },
  ...advancedPassages,
]

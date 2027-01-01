import type { Dialect } from '../sounds'
import { advancedPassages } from './passageSourcesAdvanced'

export interface PassageSource {
  id: string
  fromStage: number
  title: string
  speakerId: string
  /** Where it takes place, if the learner is meant to get used to another way of speaking. */
  dialect?: Dialect
  /** One phrase in a line: `text | meaning`. For `=` see `spokenText.ts`. */
  text: string
  shadowingSentenceIndices: number[]
  speakingPromptL1: string
  speakingCues: string[]
}

export const passageSources: readonly PassageSource[] = [
  {
    id: 'the-chair-at-the-window',
    fromStage: 1,
    title: 'Der Stuhl am Fenster',
    speakerId: 'de-f',
    text: `
Ich heiße Mia | קוראים לי מיה
und ich wohne in Berlin. | ואני גרה בברלין.
Jeden Morgen um acht | כל בוקר בשמונה
gehe ich in das kleine Café | אני הולכת לבית הקפה הקטן
in meiner Straße. | ברחוב שלי.
Der Kaffee ist gut, | הקפה טוב,
und das Brot ist frisch. | והלחם טרי.
Ich habe dort einen Stuhl. | יש לי שם כיסא.
Er steht am Fenster. | הוא עומד ליד החלון.
Aber heute ist alles anders. | אבל היום הכול אחרת.
Auf dem Stuhl sitzt eine Katze. | על הכיסא יושבת חתולה.
Sie ist groß und grau, | היא גדולה ואפורה,
und sie schläft. | והיא ישנה.
"Guten Morgen", sage ich. | ״בוקר טוב״, אני אומרת.
"Das ist mein Stuhl." | ״זה הכיסא שלי.״
Die Katze macht ein Auge auf | החתולה פוקחת עין אחת
und macht es wieder zu. | ועוצמת אותה שוב.
Herr Klein bringt den Kaffee. | מר קליין מביא את הקפה.
"Ist das Ihre Katze?", frage ich. | ״זו החתולה שלך?״, אני שואלת.
"Nein", sagt er. | ״לא״, הוא אומר.
"Sie kommt jeden Tag um sieben. | ״היא באה כל יום בשבע.
Das ist ihr Stuhl." | זה הכיסא שלה.״
"Und um acht?" | ״ובשמונה?״
"Um acht geht sie nach Hause." | ״בשמונה היא הולכת הביתה.״
Es ist fünf vor acht. | השעה חמישה לשמונה.
Ich trinke den Kaffee im Stehen | אני שותה את הקפה בעמידה
und warte. | ומחכה.
Um acht steht die Katze auf. | בשמונה החתולה קמה.
Sie geht langsam zur Tür | היא הולכת לאט לדלת
und sieht mich an. | ומסתכלת עליי.
Dann ist sie weg. | ואז היא איננה.
Der Stuhl ist noch warm. | הכיסא עדיין חם.
Jetzt verstehe ich: | עכשיו אני מבינה:
Ich habe keinen Stuhl. | אין לי כיסא.
Wir haben einen Stuhl. | יש לנו כיסא.
Morgen bringe ich Milch mit. | מחר אני אביא חלב.`,
    shadowingSentenceIndices: [0, 1, 3, 5],
    speakingPromptL1: 'ספרו על הבוקר שלכם: מתי אתם קמים, מה אתם שותים ואוכלים ואת מי אתם פוגשים.',
    speakingCues: ['jeden Morgen', 'um acht', 'ich trinke', 'der Kaffee', 'das Brot'],
  },
  {
    id: 'seven-parcels',
    fromStage: 2,
    title: 'Sieben Pakete',
    speakerId: 'de-m',
    text: `
Ich arbeite heute zu Hause. | אני עובד היום מהבית.
Um neun klingelt es. | בתשע מצלצלים.
An der Tür steht der Mann von der Post. | בדלת עומד האיש מהדואר.
"Guten Tag! | ״שלום!
Ein Paket für Frau Weber. | חבילה לגברת ובר.
Sie ist nicht da." | היא לא בבית.״
"Kein Problem", sage ich. | ״אין בעיה״, אני אומר.
Das Paket ist klein. | החבילה קטנה.
Um zehn klingelt es wieder. | בעשר מצלצלים שוב.
"Ein Paket für Herrn Klein!" | ״חבילה למר קליין!״
Das Paket ist groß. | החבילה גדולה.
Um elf kommen zwei Pakete, | באחת עשרה מגיעות שתי חבילות,
um zwölf kommen drei. | בשתים עשרה מגיעות שלוש.
Jetzt sind sieben Pakete | עכשיו שבע חבילות
in meiner Wohnung. | בדירה שלי.
Auf dem Tisch ist kein Platz mehr. | על השולחן אין יותר מקום.
Ich esse mein Brot im Bad. | אני אוכל את הלחם שלי באמבטיה.
Am Abend klingelt es sieben Mal. | בערב מצלצלים שבע פעמים.
Frau Weber bringt Kuchen. | גברת ובר מביאה עוגה.
Herr Klein bringt Wein. | מר קליין מביא יין.
Der Wein ist sehr gut. | היין טוב מאוד.
Ein Mädchen bringt einen Apfel. | ילדה מביאה תפוח.
"Danke!", sagen alle. | ״תודה!״, כולם אומרים.
Jetzt sind sieben Nachbarn | עכשיו שבעה שכנים
in meiner Wohnung. | בדירה שלי.
Wir haben nur vier Stühle, | יש לנו רק ארבעה כיסאות,
aber der Abend ist schön. | אבל הערב יפה.
Um elf gehen alle nach Hause. | באחת עשרה כולם הולכים הביתה.
Die Wohnung ist wieder groß und still. | הדירה שוב גדולה ושקטה.
Auf dem Tisch liegt ein Schlüssel. | על השולחן מונח מפתח.
Das ist nicht mein Schlüssel. | הוא לא המפתח שלי.
Da klingelt es. | ואז מצלצלים.
Ich mache die Tür auf | אני פותח את הדלת
und sage: | ואומר:
"Guten Abend! | ״ערב טוב!
Ein Schlüssel für Sie?" | מפתח בשבילכם?״`,
    shadowingSentenceIndices: [0, 1, 5, 7],
    speakingPromptL1: 'ספרו על השכנים שלכם: מי גר לידכם, מה אתם יודעים עליהם ומתי אתם נפגשים.',
    speakingCues: ['mein Nachbar', 'es klingelt', 'das Paket', 'Guten Abend', 'kein Problem'],
  },
  {
    id: 'half-past-seven',
    fromStage: 3,
    title: 'Halb acht',
    speakerId: 'de-m',
    text: `
Noam lernt seit drei Monaten Deutsch. | נועם לומד גרמנית כבר שלושה חודשים.
Er kann schon bis tausend zählen. | הוא כבר יודע לספור עד אלף.
Am Montag schreibt Lena: | ביום שני לנה כותבת:
"Kino am Freitag? | ״קולנוע ביום שישי?
Der Film beginnt um halb acht." | הסרט מתחיל בשבע וחצי.״
"Gerne!", schreibt Noam. | ״בשמחה!״, נועם כותב.
Er mag Lena sehr. | הוא מאוד מחבב את לנה.
Halb acht, denkt er, | ״חצי שמונה״, הוא חושב,
das ist acht Uhr dreißig. | זה שמונה ושלושים.
Am Freitag kauft er Blumen | ביום שישי הוא קונה פרחים
für fünfundzwanzig Euro. | בעשרים וחמישה אירו.
Um Viertel nach acht | בשמונה ורבע
steht er vor dem Kino. | הוא עומד מול הקולנוע.
Er ist fünfzehn Minuten zu früh | הוא הקדים ברבע שעה
und sehr stolz. | וגאה מאוד.
Aber wo ist Lena? | אבל איפה לנה?
Er wartet zehn Minuten, | הוא מחכה עשר דקות,
zwanzig Minuten, | עשרים דקות,
eine Stunde. | שעה.
Es wird dunkel und kalt. | נהיה חשוך וקר.
Die Blumen sind müde. | הפרחים עייפים.
Noam ist auch müde. | גם נועם עייף.
Um halb zehn kommen viele Leute | בתשע וחצי יוצאים הרבה אנשים
aus dem Kino. | מהקולנוע.
Da ist Lena! | הנה לנה!
Sie ist nicht allein. | היא לא לבד.
Neben ihr geht ein alter Mann. | לידה הולך איש זקן.
"Noam! Wo warst du? | ״נועם! איפה היית?
Der Film war toll. | הסרט היה נהדר.
Das ist mein Opa. | זה סבא שלי.
Er hatte deine Karte." | הכרטיס שלך היה אצלו.״
Der Opa sieht die Blumen an. | הסבא מסתכל על הפרחים.
"Um halb acht!", sagt er | ״בשבע וחצי!״, הוא אומר
und lacht. | וצוחק.
"Junger Mann, | ״בחור צעיר,
das ist sieben Uhr dreißig. | זה שבע ושלושים.
Halb acht ist noch nicht acht." | חצי שמונה זה עוד לא שמונה.״
Dann nimmt er die Blumen. | ואז הוא לוקח את הפרחים.
"Danke. Sehr nett von Ihnen." | ״תודה. יפה מאוד מצדך.״`,
    shadowingSentenceIndices: [3, 8, 11, 15],
    speakingPromptL1: 'קבעו עם חבר ללכת לסרט: באיזה יום, באיזו שעה, איפה נפגשים וכמה עולה כרטיס.',
    speakingCues: ['am Freitag', 'um halb acht', 'der Film beginnt', 'zwölf Euro', 'vor dem Kino'],
  },
  {
    id: 'the-long-word',
    fromStage: 4,
    title: 'Das lange Wort',
    speakerId: 'de-f',
    text: `
Herr Cohen hat um neun einen Termin | למר כהן יש תור בתשע
im Bürgeramt. | במשרד השירות לאזרח.
Er ist um halb neun da. | הוא שם בשמונה וחצי.
In seiner Tasche ist alles: | בתיק שלו יש הכול:
Papiere, Fotos, ein Apfel. | ניירות, תמונות, תפוח.
"Guten Tag, Herr Cohen. | ״שלום, מר כהן.
Haben Sie Ihre Krankenversicherungskarte dabei?", | הבאת את כרטיס קופת החולים שלך?״,
fragt die Frau am Schreibtisch. | שואלת האישה ליד שולחן הכתיבה.
Herr Cohen hört das Wort. | מר כהן שומע את המילה.
Es ist sehr lang. | היא ארוכה מאוד.
Es hört nicht auf. | היא לא נגמרת.
"Entschuldigung", sagt er. | ״סליחה״, הוא אומר.
"Können Sie das bitte | ״את יכולה בבקשה
langsam sagen?" | לומר את זה לאט?״
"Kranken", sagt die Frau. | ״חולים״, אומרת האישה.
"Ich bin nicht krank", sagt er. | ״אני לא חולה״, הוא אומר.
"Versicherungs." | ״ביטוח.״
"Aha." | ״אהה.״
"Karte!" | ״כרטיס!״
"Eine Karte! | ״כרטיס!
Ja, natürlich habe ich eine Karte." | כן, בטח שיש לי כרטיס.״
Er sucht in der Tasche. | הוא מחפש בתיק.
Er findet die Fotos. | הוא מוצא את התמונות.
Er findet den Apfel. | הוא מוצא את התפוח.
Dann legt er eine Fahrkarte | ואז הוא מניח כרטיס נסיעה
auf den Tisch. | על השולחן.
Die Frau lacht nicht. | האישה לא צוחקת.
Nur ihre Augen lachen. | רק העיניים שלה צוחקות.
"Das ist auch eine Karte", sagt sie. | ״גם זה כרטיס״, היא אומרת.
"Aber mit der fahren Sie Bus." | ״אבל עם זה נוסעים באוטובוס.״
Jetzt findet er die richtige Karte. | עכשיו הוא מוצא את הכרטיס הנכון.
Alles ist gut. | הכול בסדר.
An der Tür fragt Herr Cohen: | ליד הדלת מר כהן שואל:
"Haben Sie noch so ein Wort?" | ״יש לך עוד מילה כזאת?״
Sie denkt kurz nach. | היא חושבת רגע.
"Feierabend", sagt sie. | ״פַייר-אַבֶּנט״, היא אומרת.
"Das ist das schönste Wort hier. | ״זו המילה הכי יפה כאן.
Es kommt jeden Tag um vier." | היא מגיעה כל יום בארבע.״`,
    shadowingSentenceIndices: [1, 9, 11, 25],
    speakingPromptL1: 'אתם במשרד. אמרו שלום, הסבירו מה אתם צריכים, ובקשו לחזור על משהו לאט.',
    speakingCues: ['Guten Tag', 'ich habe einen Termin', 'Entschuldigung', 'langsam', 'die Karte'],
  },
  ...advancedPassages,
]

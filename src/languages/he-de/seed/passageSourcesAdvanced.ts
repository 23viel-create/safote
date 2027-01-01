import type { PassageSource } from './passageSources'

/** Stories of tiers 2 and 3. One is told in Vienna and one in Zurich. */
export const advancedPassages: readonly PassageSource[] = [
  {
    id: 'open-or-closed-window',
    fromStage: 6,
    title: 'Auf oder zu?',
    speakerId: 'de-f',
    text: `
Jana und Ben wohnen zusammen | יאנה ובן גרים יחד
in einer kleinen Wohnung. | בדירה קטנה.
Jana ist es immer zu warm. | ליאנה תמיד חם מדי.
Ben ist es immer zu kalt. | לבן תמיד קר מדי.
Jeden Morgen macht Jana | כל בוקר יאנה
das Küchenfenster auf. | פותחת את חלון המטבח.
Fünf Minuten später | חמש דקות אחר כך
macht Ben es wieder zu. | בן סוגר אותו שוב.
"Mach doch mal auf!", ruft sie. | ״נו, תפתח כבר!״, היא קוראת.
"Ich habe=hab keine Lust auf Eis | ״אין לי חשק לקרח
im Kaffee!", ruft er. | בקפה!״, הוא קורא.
Am Freitag hängt ein Zettel | ביום שישי תלוי פתק
am Fenster: | על החלון:
"Bitte nicht aufmachen! Ben." | ״נא לא לפתוח! בן.״
Am Samstag hängt dort | בשבת תלוי שם
ein zweiter Zettel: | פתק שני:
"Bitte nicht zumachen! Jana." | ״נא לא לסגור! יאנה.״
Am Sonntag kommt Bens Mutter | ביום ראשון אמא של בן באה
zum Frühstück. | לארוחת בוקר.
Sie liest die beiden Zettel. | היא קוראת את שני הפתקים.
"Das ist=is ja interessant", sagt sie. | ״זה דווקא מעניין״, היא אומרת.
Dann holt sie einen Stift | ואז היא מביאה עט
und schreibt etwas dazu. | ומוסיפה משהו.
"So, Kinder, ich muss los. | ״טוב, ילדים, אני חייבת ללכת.
Der Kuchen ist im Ofen. | העוגה בתנור.
Ihr müsst ihn in zehn Minuten | אתם חייבים להוציא אותה
rausnehmen." | בעוד עשר דקות.״
Ben und Jana lesen den dritten Zettel: | בן ויאנה קוראים את הפתק השלישי:
"Setzt euch ruhig mal zusammen | ״תשבו לכם רגע יחד
und redet. Mama." | ותדברו. אמא.״
Sie setzen sich und reden. | הם מתיישבים ומדברים.
Sie reden eine Stunde lang. | הם מדברים שעה שלמה.
Dann ist die Küche voll Rauch. | ואז המטבח מלא עשן.
Ben springt auf | בן קופץ
und reißt das Fenster auf. | ופותח את החלון לרווחה.
"Endlich!", sagt Jana. | ״סוף סוף!״, אומרת יאנה.`,
    shadowingSentenceIndices: [1, 3, 5, 10],
    speakingPromptL1: 'בקשו משותף לדירה לפתוח חלון, לסגור דלת ולסדר את המטבח. פעם ברכות, ופעם אחרי שנמאס לכם.',
    speakingCues: ['mach doch mal', 'auf', 'zu', 'Kannst du mal', 'aufräumen'],
  },
  {
    id: 'cake-in-vienna',
    fromStage: 7,
    title: 'Ein kleiner Brauner',
    speakerId: 'at-m',
    dialect: 'de_at',
    text: `
Gestern war ich zum ersten Mal | אתמול הייתי בפעם הראשונה
in einem Wiener Kaffeehaus. | בבית קפה וינאי.
"Grüß Gott, der Herr", | ״שלום, אדוני״,
hat der alte Kellner gesagt. | אמר המלצר הזקן.
Ich habe geantwortet: | עניתי:
"Guten Tag! Einen Kaffee, bitte." | ״שלום! קפה, בבקשה.״
Der Kellner hat mich | המלצר הסתכל עליי
lange angesehen. | ארוכות.
"Kaffee haben wir nicht", | ״קפה אין לנו״,
hat er ganz ruhig gesagt. | הוא אמר ברוגע גמור.
"Wir haben eine Melange, | ״יש לנו מלאנז׳,
einen kleinen Braunen, | בראונר קטן,
einen großen Braunen, | בראונר גדול,
einen Verlängerten | אספרסו ארוך
und einen Einspänner." | ואיינשפנר.״
Ich habe kein Wort verstanden. | לא הבנתי מילה.
Ich war noch ganz neu in Wien. | הייתי עוד חדש לגמרי בווינה.
Neben mir hat eine alte Dame gesessen. | לידי ישבה גברת זקנה.
"Nehmen Sie den kleinen Braunen", | ״קח את הבראונר הקטן״,
hat sie leise gesagt. | היא אמרה בשקט.
"Und dazu einen Apfelstrudel." | ״ועם זה אפפלשטרודל.״
Der Kaffee war sehr klein, | הקפה היה קטן מאוד,
und neben der Tasse | וליד הספל
war ein Glas Wasser. | הייתה כוס מים.
Ich wollte schnell trinken | רציתי לשתות מהר
und wieder gehen. | וללכת.
"Aber nein!", hat die Dame gesagt. | ״מה פתאום!״, אמרה הגברת.
"Sie haben einen Tisch gekauft, | ״קנית שולחן,
keinen Kaffee. | לא קפה.
Ich bin seit heute Früh um neun hier." | אני כאן מתשע בבוקר.״
Es war halb vier. | השעה הייתה שלוש וחצי.
Wir haben zwei Stunden geredet. | דיברנו שעתיים.
Dann habe ich bezahlt | אחר כך שילמתי
und zum Kellner gesagt: | ואמרתי למלצר:
"Auf Wiedersehen!" | ״להתראות!״
Er hat zum ersten Mal gelacht. | הוא צחק בפעם הראשונה.
"Servus. | ״סרווס.
Morgen ist Ihr Tisch wieder frei." | מחר השולחן שלך שוב פנוי.״`,
    shadowingSentenceIndices: [0, 6, 11, 16],
    speakingPromptL1: 'ספרו על בית קפה או מסעדה שהייתם בהם: מה הזמנתם, מי ישב לידכם ומה קרה.',
    speakingCues: ['gestern war ich', 'ich habe bestellt', 'der Kellner', 'zwei Stunden', 'dann habe ich bezahlt'],
  },
  {
    id: 'the-blue-bicycle',
    fromStage: 8,
    title: 'Das blaue Fahrrad',
    speakerId: 'de-m',
    text: `
Letzte Woche hat jemand | בשבוע שעבר מישהו
mein neues blaues Fahrrad genommen. | לקח את האופניים הכחולים החדשים שלי.
Ich hatte es vor der Bäckerei | השארתי אותם מול המאפייה
stehen gelassen, | עומדים,
nur für zwei Minuten. | רק לשתי דקות.
Ich war sehr traurig. | הייתי עצוב מאוד.
Zu Fuß bin ich nach Hause gegangen. | הלכתי הביתה ברגל.
Am Abend habe ich einen Zettel | בערב תליתי פתק
an die Tür der Bäckerei gehängt: | על דלת המאפייה:
"Wer hat mein blaues Fahrrad gesehen? | ״מי ראה את האופניים הכחולים שלי?
Bitte anrufen!" | נא להתקשר!״
Niemand hat angerufen. | אף אחד לא התקשר.
Am nächsten Morgen | למחרת בבוקר
stand das Fahrrad wieder da. | האופניים עמדו שם שוב.
Es war sauber, | הם היו נקיים,
und das kaputte Licht | והפנס המקולקל
hat wieder funktioniert. | שוב עבד.
In dem kleinen Korb | בסל הקטן
lag ein Brief: | היה מכתב:
"Entschuldigung! | ״סליחה!
Meine Frau hat in der Nacht | אשתי ילדה בלילה
ein Kind bekommen. | תינוק.
Ich hatte kein Auto, | לא הייתה לי מכונית,
und es gab keinen Bus mehr. | וכבר לא היה אוטובוס.
Ich musste sofort | הייתי חייב מיד
ins Krankenhaus fahren. | לנסוע לבית החולים.
Jetzt bin ich Vater | עכשיו אני אבא
von einem gesunden Mädchen." | של ילדה בריאה.״
Unter dem Brief | מתחת למכתב
stand eine Telefonnummer. | היה מספר טלפון.
Ich habe den Brief zweimal gelesen. | קראתי את המכתב פעמיים.
Ich war nicht mehr böse. | כבר לא כעסתי.
Ich habe ein kleines Geschenk gekauft | קניתי מתנה קטנה
und den Mann angerufen. | והתקשרתי לאיש.
"Wie heißt denn das Kind?", | ״ואיך קוראים לילדה?״,
habe ich gefragt. | שאלתי.
Er hat kurz gewartet. | הוא חיכה רגע.
"Rada", hat er dann gesagt. | ״ראדה״, הוא אמר אז.
"Aber bitte sagen Sie | ״אבל בבקשה אל תגיד
meiner Frau nicht, warum." | לאשתי למה.״`,
    shadowingSentenceIndices: [0, 7, 11, 12],
    speakingPromptL1: 'ספרו על משהו שאיבדתם או שכחתם: מה זה היה, איפה חיפשתם ואיך זה נגמר.',
    speakingCues: ['letzte Woche', 'ich habe ... gesucht', 'ich war traurig', 'ich hatte', 'am nächsten Morgen'],
  },
  {
    id: 'two-minutes-in-zurich',
    fromStage: 9,
    title: 'Zwei Minuten',
    speakerId: 'ch-f',
    dialect: 'de_ch',
    text: `
Herr Keller nimmt jeden Morgen | מר קלר נוסע כל בוקר
das Tram um sieben Uhr zwei. | בחשמלית של שבע ושתי דקות.
Er weiss, dass es pünktlich kommt. | הוא יודע שהיא מגיעה בזמן.
In Zürich kommt es immer pünktlich. | בציריך היא תמיד מגיעה בזמן.
Aber heute ist es sieben Uhr vier, | אבל היום השעה שבע וארבע דקות,
und die Strasse ist leer. | והרחוב ריק.
Die Leute werden nervös. | האנשים נעשים עצבניים.
Eine Frau telefoniert, | אישה אחת מדברת בטלפון,
weil sie zu spät ins Büro kommt. | כי היא מאחרת למשרד.
Ein Mann fragt, | איש אחד שואל
ob vielleicht Krieg ist. | אם אולי יש מלחמה.
"Grüezi miteinander", | ״שלום לכולם״,
sagt ein junger Tourist. | אומר תייר צעיר.
"Ist etwas passiert?" | ״קרה משהו?״
"Das Tram hat zwei Minuten Verspätung", | ״החשמלית מאחרת בשתי דקות״,
sagt Herr Keller ernst. | אומר מר קלר ברצינות.
Der Tourist lacht laut. | התייר צוחק בקול.
"Zwei Minuten! | ״שתי דקות!
Bei uns in Haifa | אצלנו בחיפה
kommt der Bus, wenn er kommt." | האוטובוס בא כשהוא בא.״
Niemand sagt etwas. | אף אחד לא אומר כלום.
Alle sehen auf die Uhr. | כולם מסתכלים בשעון.
Dann fragt die Frau am Telefon: | ואז האישה בטלפון שואלת:
"Und was machen Sie, | ״ומה אתם עושים
wenn Sie warten?" | כשאתם מחכים?״
"Wir reden", sagt er. | ״מדברים״, הוא אומר.
"Haben Sie Kinder?" | ״יש לך ילדים?״
Als das Tram endlich kommt, | כשהחשמלית סוף סוף מגיעה,
weiss Herr Keller, | מר קלר יודע
dass die Frau drei Söhne hat | שלאישה יש שלושה בנים
und im gleichen Haus wohnt wie er. | ושהיא גרה באותו בניין כמוהו.
Seit elf Jahren. | כבר אחת עשרה שנה.
"Merci vielmal", | ״תודה רבה״,
sagt er zum Touristen. | הוא אומר לתייר.
Am nächsten Morgen | למחרת בבוקר
nimmt er das Velo, | הוא לוקח את האופניים,
weil die Frau auch Velo fährt. | כי גם האישה רוכבת על אופניים.`,
    shadowingSentenceIndices: [1, 3, 5, 14],
    speakingPromptL1: 'ספרו איך אתם מגיעים לעבודה או ללימודים, מה קורה כשמאחרים, ולמה.',
    speakingCues: ['jeden Morgen', 'weil ich', 'der Bus kommt', 'zu spät', 'wenn ich warte'],
  },
  {
    id: 'first-day-at-the-office',
    fromStage: 10,
    title: 'Mahlzeit!',
    speakerId: 'de-f',
    text: `
An ihrem ersten Tag im neuen Büro | ביום הראשון שלה במשרד החדש
will Tal alles richtig machen. | טל רוצה לעשות הכול נכון.
Um halb zwölf geht sie zur Toilette. | באחת עשרה וחצי היא הולכת לשירותים.
Auf dem Flur kommt ihr | במסדרון בא מולה
der Chef entgegen. | הבוס.
"Mahlzeit!", sagt er. | ״בתיאבון!״, הוא אומר.
Tal wird rot. | טל מסמיקה.
Woher weiß er denn, | מאיפה הוא יודע
dass sie gerade | שהיא בדיוק
ein Brötchen gegessen hat? | אכלה לחמנייה?
"Danke, es war lecker", | ״תודה, היה טעים״,
antwortet sie. | היא עונה.
Der Chef sieht sie komisch an. | הבוס מסתכל עליה מוזר.
In der Sitzung fragt er, | בישיבה הוא שואל
ob der Plan bis Freitag fertig ist. | אם התוכנית תהיה מוכנה עד יום שישי.
Tal findet den Plan furchtbar. | בעיני טל התוכנית נוראית.
Zu Hause in Tel Aviv | בבית בתל אביב
hätte sie gesagt: "Das ist Quatsch." | היא הייתה אומרת: ״זה שטויות.״
Aber sie sagt: | אבל היא אומרת:
"Da bin ich mir nicht ganz sicher. | ״בזה אני לא לגמרי בטוחה.
Ich sehe das etwas anders." | אני רואה את זה קצת אחרת.״
Plötzlich ist es still. | פתאום נהיה שקט.
Dann sagt der Chef: | ואז הבוס אומר:
"Endlich sagt das mal jemand! | ״סוף סוף מישהו אומר את זה!
Der Plan ist ja wirklich furchtbar." | הרי התוכנית באמת נוראית.״
Um fünf steht er | בחמש הוא עומד
an ihrem Schreibtisch. | ליד שולחן הכתיבה שלה.
"Wollen wir uns nicht duzen? | ״אולי נעבור ל״אתה״?
Ich bin Martin." | אני מרטין.״
"Gerne. Ich bin Tal." | ״בשמחה. אני טל.״
"Eine Frage noch, Tal. | ״עוד שאלה אחת, טל.
Was war denn heute Mittag | מה היה היום בצהריים
so lecker auf der Toilette?" | כל כך טעים בשירותים?״
Tal denkt kurz nach. | טל חושבת רגע.
"Schönen Feierabend, Martin", | ״ערב נעים, מרטין״,
sagt sie. | היא אומרת.`,
    shadowingSentenceIndices: [3, 10, 11, 16],
    speakingPromptL1: 'אתם בישיבה, ומציעים תוכנית שלא נראית לכם. אמרו מה טוב בה, מה לא, והציעו משהו אחר, בלי דוגרי.',
    speakingCues: ['Das stimmt, aber', 'Ich sehe das etwas anders', 'nicht ganz sicher', 'Könnten wir', 'vielleicht'],
  },
  {
    id: 'the-goose-in-the-town-hall',
    fromStage: 12,
    title: 'Die Gans im Rathaus',
    speakerId: 'de-m',
    text: `
Am Dienstagmorgen | ביום שלישי בבוקר
ging eine Gans ins Rathaus | נכנסה אווזה לבניין העירייה
von Neustadt. | של נוישטאט.
Die Tür stand offen, | הדלת הייתה פתוחה,
weil es sehr warm war. | כי היה חם מאוד.
Die Gans lief an den Wartenden vorbei, | האווזה עברה על פני הממתינים,
ohne eine Nummer zu ziehen, | בלי לקחת מספר,
und blieb vor Zimmer zwölf stehen. | ונעצרה מול חדר שתים עשרה.
Dort arbeitete Herr Vogel, | שם עבד מר פוגל,
der seit dreißig Jahren | שכבר שלושים שנה
jeden Antrag ablehnte. | דחה כל בקשה.
"Haben Sie einen Termin?", | ״יש לך תור?״,
fragte er, ohne aufzusehen. | הוא שאל, בלי להרים את העיניים.
Die Gans sagte nichts. | האווזה לא אמרה דבר.
Sie setzte sich auf seine Papiere | היא התיישבה על הניירות שלו
und schlief ein. | ונרדמה.
Man holte Brot, Wasser und einen Tierarzt, | הביאו לחם, מים ווטרינר,
aber sie blieb sitzen. | אבל היא נשארה לשבת.
Draußen warteten vierzig Menschen. | בחוץ חיכו ארבעים איש.
Niemand wusste, | איש לא ידע
was man tun sollte. | מה צריך לעשות.
Die Polizei kam und ging wieder. | המשטרה באה והלכה.
Der Bürgermeister machte ein Foto. | ראש העיר צילם תמונה.
Am Nachmittag fand Herr Vogel | אחר הצהריים מר פוגל מצא
ein Ei auf dem Antrag | ביצה על הבקשה
einer alten Bäuerin. | של איכרה זקנה.
Sie wollte seit zwei Jahren | היא רצתה כבר שנתיים
einen kleinen Teich | בריכה קטנה
für ihre Tiere bauen. | לבעלי החיים שלה.
Herr Vogel las den Antrag | מר פוגל קרא את הבקשה
zum ersten Mal bis zum Ende. | בפעם הראשונה עד הסוף.
Dann nahm er einen Stift | אחר כך הוא לקח עט
und schrieb: "Genehmigt." | וכתב: ״מאושר.״
Seit diesem Tag | מאז אותו יום
bringen viele Leute | אנשים רבים מביאים
ihre Tiere mit ins Rathaus. | את בעלי החיים שלהם לעירייה.
Es hilft leider nicht. | לצערם זה לא עוזר.
Man braucht wohl ein Ei. | כנראה צריך ביצה.`,
    shadowingSentenceIndices: [1, 5, 11, 14],
    speakingPromptL1: 'ספרו ידיעה מוזרה ששמעתם, כמו לחברים: מה קרה, איפה, ומה היה הסוף.',
    speakingCues: ['am Dienstag', 'es war sehr warm', 'die Polizei ist gekommen', 'niemand wusste', 'am Ende'],
  },
]

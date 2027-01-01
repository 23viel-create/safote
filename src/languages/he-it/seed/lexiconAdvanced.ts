/** Rows of tiers 2 and 3, written as `lexiconSources.ts` describes. */
export const tier2Rows = `
ventuno | number | 21, עשרים ואחת | {venti} מאבד {i} לפני תנועה. | Ho ventuno anni. | פחות מחמישים/יותר מחמישים | 0
ventotto | number | 28, עשרים ושמונה | {venti} ו-{otto}: רק {i} אחת נעלמת. | Il ventotto maggio. | פחות מחמישים/יותר מחמישים | 0
trenta | number | 30, שלושים | {-enta}. {tredici} הוא 13. | Trenta minuti in treno. | פחות מחמישים/יותר מחמישים | 0
quaranta | number | 40, ארבעים | היחיד עם {-anta} בין {-enta}. 14 הוא {quattordici}. | Costa quaranta euro. | פחות מחמישים/יותר מחמישים | 0
cinquanta | number | 50, חמישים | גם כאן {-anta}. | Costa cinquanta euro. | פחות מארבעים/יותר מארבעים | 1
sessanta | number | 60, שישים | {ss}, כמו {sei}. עם {tt} זה 70. | Sono sessanta euro. | פחות מחמישים/יותר מחמישים | 1
settanta | number | 70, שבעים | {tt}, כמו {sette}. | Ci sono settanta posti. | פחות מחמישים/יותר מחמישים | 1
ottanta | number | 80, שמונים | כמו {otto}. | Sono ottanta chilometri. | פחות מחמישים/יותר מחמישים | 1
novanta | number | 90, תשעים | {v} אחת. | La partita dura novanta minuti. | פחות מחמישים/יותר מחמישים | 1
cento | number | 100, מאה | בלי ״אחת״: {cento euro}, לא {un cento}. | Costa cento euro. | פחות מאלף/יותר מאלף | 0
mille | number | 1,000, אלף | ברבים משתנה, ועם {l} אחת: {duemila}. | Mille grazie! | פחות ממאה/יותר ממאה | 1
al | preposition | ל, אל ה, ב (מקום) | {a} ו-{il}. בלי התמזגות זו לא איטלקית. | Andiamo al mare. | יעד/מוצא | 0
alla | preposition | אל ה (נקבה) | {a} ו-{la}, עם {ll} ארוכה. | Vado alla stazione. | יעד/מוצא | 0
dal | preposition | מה, אצל ה | גם מוצא וגם ״אל אדם״: {dal dentista}. | Torno dal lavoro. | יעד/מוצא | 1
dalla | preposition | מה, אצל ה (נקבה) | {vado dalla nonna}: אל סבתא הביתה. | Esco dalla metro. | יעד/מוצא | 1
del | preposition | של ה | {di} הופך ל-{de}: {del}, לא {dil}. | Il nome del bar. | שייכות/זמן | 0
della | preposition | של ה (נקבה) | {de} ו-{lla}. | La porta della camera. | שייכות/זמן | 0
nel | preposition | בתוך ה | {in} הופך ל-{ne}: {nel}, לא {inil}. | Il latte è nel frigo. | בפנים/בחוץ | 0
nella | preposition | בתוך ה (נקבה) | {nella borsa}: בתוך התיק. | Le chiavi sono nella borsa. | בפנים/בחוץ | 0
sul | preposition | על ה | {su} ו-{il}. | Il libro è sul tavolo. | מעל/מתחת | 0
sulla | preposition | על ה (נקבה) | {ll} ארוכה. | La tazza è sulla sedia. | מעל/מתחת | 0
nello | preposition | בתוך ה (כשהתווית היא ״לו״) | כמו {lo}: {nello zaino}. | Il telefono è nello zaino. | בפנים/בחוץ | 0
dello | preposition | של ה (כשהתווית היא ״לו״) | {dello studente}: של הסטודנט. | Il prezzo dello zaino. | שייכות/זמן | 0
dagli | preposition | אצל ה, מה (רבים) | {dagli amici}: אצל החברים. | Ceno dagli amici. | אנשים/דברים | 0
sugli | preposition | על ה (רבים) | {su} ו-{gli}. | I libri sono sugli scaffali. | מעל/מתחת | 0
all'aeroporto | preposition | לשדה התעופה, בשדה התעופה | לפני תנועה נשאר רק {ll}: {all'}. | Ci vediamo all'aeroporto. | מטוסים/רכבות | 0
dell'arte | preposition | של האומנות | {dell'} לפני תנועה. הכול נשמע מילה אחת. | La storia dell'arte. | שייכות/זמן | 0
a casa | preposition | הביתה, בבית | בלי תווית, גם ״אל״ וגם ״ב״. ברומא ישמיעו {c} ארוכה. | Torno a casa. | יעד/מוצא | 0
in ufficio | preposition | במשרד, למשרד | גם כאן בלי תווית: {in ufficio, in banca}. | Oggi lavoro in ufficio. | עבודה/חופשה | 0
mi piace | reverse_verb | מוצא חן בעיניי, אני אוהב (דבר אחד) | הדבר הוא הנושא: ״הקפה נעים לי״. | Mi piace il caffè. | אהבה/צורך | 0
mi piacciono | reverse_verb | מוצאים חן בעיניי, אני אוהב (כמה דברים) | {cci} ארוכה. הדברים ברבים, ולכן גם הפועל. | Mi piacciono i dolci. | אהבה/צורך | 0
mi serve | reverse_verb | אני צריך (דבר אחד) | ״משמש לי״. יותר טבעי מ-{ho bisogno di}. | Mi serve una penna. | אהבה/צורך | 1
mi servono | reverse_verb | אני צריך (כמה דברים) | {sèrvono}: ההטעמה בהתחלה. | Mi servono cinque euro. | אהבה/צורך | 1
mi manchi | reverse_verb | אני מתגעגע אליך | הפוך מעברית: ״אתה חסר לי״. | Mi manchi tanto. | געגוע/כעס | 0
mi manca | reverse_verb | אני מתגעגע (אליו, אליה); חסר לי | גם לאדם וגם לדבר: {mi manca il sale}. | Mi manca la mia famiglia. | געגוע/כעס | 0
mi sembra | reverse_verb | נראה לי | {mi sembra di sì}: נראה לי שכן. | Mi sembra una buona idea. | דעה/פקודה | 0
ci | clitic | שם, לשם; אותנו | מחליף מקום: {ci vado} הוא ״אני הולך לשם״. | Ci vado domani. | מקום/כמות | 0
ne | clitic | מזה, מהם; על זה | מחליף כמות. בלעדיו המשפט צולע: {ne prendo due}. | Ne prendo due. | מקום/כמות | 1
ci penso io | clitic | אני אטפל בזה | מילה במילה: ״אחשוב על זה אני״. | Tranquillo, ci penso io. | עזרה/סירוב | 0
ce l'ho | clitic | יש לי (את זה) | {ho} לבד לא עונה על ״יש לך?״. אומרים {ce l'ho}, צֶ׳ה לוֹ. | Il biglietto? Ce l'ho. | יש/אין | 0
me lo | clitic | לי את זה | {mi} הופך ל-{me} לפני {lo}. | Me lo dici dopo? | לי/לו | 0
glielo | clitic | לו את זה, לה את זה | מילה אחת לארבעה צירופים: לו, לה, לך ברשמי, להם. | Glielo do domani. | לי/לו | 1
me ne | clitic | לי מזה | {me ne dai uno?}: תן לי אחד מהם. | Me ne dai un'altra? | לי/לו | 0
farcela | pronominal | להצליח, לעמוד בזה | {fare} עם {ce la} קבועים. {ce la faccio}: אני מצליח. | Voglio farcela da solo. | הצלחה/כישלון | 0
ce l'ho fatta | pronominal | הצלחתי! | {la} ולכן {fatta}, גם כשגבר מדבר. | Ce l'ho fatta, finalmente! | הצלחה/כישלון | 0
andarsene | pronominal | להסתלק, לעזוב | {me ne vado}: אני הולך מפה. חזק מ-{vado via}. | È ora di andarsene. | להישאר/לעזוב | 1
ci vuole | pronominal | צריך, לוקח (זמן) | באופן כללי, לכולם: {ci vuole un'ora}. | Ci vuole pazienza. | צורך/רצון | 0
ci metto | pronominal | לוקח לי (זמן) | אישי: כמה אני צריך. {ci metto dieci minuti}. | Ci metto cinque minuti. | זמן/כסף | 0
sono andato | auxiliary | הלכתי, נסעתי (גבר) | תנועה עם {essere}, והסוף מתאים לדובר. אישה: {andata}. | Sono andato a Milano. | עבר/עתיד | 0
sono arrivata | auxiliary | הגעתי (אישה) | גבר: {arrivato}. | Sono arrivata tardi. | עבר/עתיד | 0
ho mangiato | auxiliary | אכלתי | רוב הפעלים עם {avere}, והסוף לא משתנה. | Ho mangiato bene. | עבר/עתיד | 0
ho camminato | auxiliary | הלכתי ברגל | תנועה בלי יעד, ולכן {avere}. | Ho camminato tanto. | עבר/עתיד | 0
ero | auxiliary | הייתי | רקע ומצב. {ero stanco}: הייתי עייף. | Ero a casa. | עבר/עתיד | 0
mentre | auxiliary | בזמן ש | אחריו תמיד הרקע: {mentre mangiavo}. | Mentre dormivo, è arrivato. | זמן/סיבה | 0
stanco | | עייף | {sono stanco}: פועל חובה, גם אם בעברית אין. | Sono molto stanco. | גוף/מזג אוויר | 0
il dentista | gender_flip | רופא שיניים | {-ista} לזכר ולנקבה. רק התווית משתנה. | Vado dal dentista. | אדם/מקום | 0
il problema | gender_flip | בעיה | נגמר ב-{a} ובכל זאת זכר. ככה כל {-ma} מיוונית. | Non c'è problema. | קושי/פתרון | 0
la canzone | gender_flip | שיר | נקבה. {la canzone è bella}. | Mi piace questa canzone. | לשמוע/לאכול | 0
l'ombrello | article | מטרייה | {ll} ארוכה. נשכח בכל רכבת. | L'ombrello è sul treno. | גשם/שמש | 0
la finestra | gender_flip | חלון | נקבה, ובעברית זכר. | Apri la finestra. | בית/גוף | 0
la spiaggia | sound_spelling | חוף ים | {ggia} היא ג׳ה ארוכה. | La spiaggia è vuota. | ים/הר | 0
lo sciopero | article | שביתה | {lo} לפני {sc}. {sciòpero}. מילה שימושית מאוד בתחנה. | Oggi c'è lo sciopero. | עבודה/משחק | 0
lo sconto | article | הנחה | {sc} לפני {o} היא סק. | C'è lo sconto? | מחיר/שעה | 0
`
export const tier3Rows = `
i parenti | false_friend | קרובי משפחה | לא הורים! הורים הם {i genitori}. | I parenti arrivano a Natale. | דודים/הורים | 0
la macchina fotografica | false_friend | מצלמה | {la camera} היא חדר. | Ho perso la macchina fotografica. | חדר/מכשיר | 1
morbido | false_friend | רך | לא ״מורבידי״. {mòrbido} הוא לחם טרי או כרית. | Il pane è morbido. | רך/קשה | 0
sensibile | false_friend | רגיש | ״הגיוני״ הוא {sensato}. {sensìbile}. | È un bambino sensibile. | רגש/היגיון | 0
la libreria | false_friend | חנות ספרים; ארון ספרים | לא ספרייה! ספרייה היא {la biblioteca}. | Compro un libro in libreria. | לקנות/להשאיל | 0
la biblioteca | false_friend | ספרייה | כאן שואלים ספרים, לא קונים. | Studio in biblioteca. | לקנות/להשאיל | 1
il burro | false_friend | חמאה | {rr} ארוכה. חמור הוא {l'asino}. | Pane, burro e marmellata. | אוכל/חיה | 0
attualmente | false_friend | כרגע, בימים אלה | ״בעצם״ הוא {in realtà}. | Attualmente vivo a Milano. | עכשיו/בעצם | 0
in realtà | false_friend | בעצם, למעשה | מתקן רושם. לא {attualmente}. | In realtà non mi piace. | עכשיו/בעצם | 1
annoiato | false_friend | משועמם | ״עצבני״ הוא {arrabbiato}. | Sono annoiato. | שעמום/כעס | 0
arrabbiato | doppie | כועס | גם {rr} וגם {bb}. {pasta all'arrabbiata} היא חריפה. | Perché sei arrabbiato? | שעמום/כעס | 1
il rumore | false_friend | רעש | לא שמועה. שמועה היא {una voce}. | Che rumore! | רעש/שמועה | 0
ha senso | false_friend | זה הגיוני | אזהרה: {fa senso} הוא ״זה מגעיל״. בעברית ״עושה שכל״, וכאן {ha}. | Sì, ha senso. | הגיוני/מגעיל | 0
fa senso | false_friend | זה מגעיל, זה מעביר צמרמורת | מי שמתרגם ״עושה שכל״ אומר בטעות את זה. | Quel film mi fa senso. | הגיוני/מגעיל | 1
i genitori | false_friend | הורים | אימא ואבא. {i parenti} הם כל הדודים. | I miei genitori vivono qui. | דודים/הורים | 1
permesso | formal | אפשר? סליחה (כשעוברים או נכנסים) | אומרים בכניסה לבית, גם כשהזמינו אתכם. | Permesso? Posso entrare? | להיכנס/לשלם | 0
pronto | formal | הלו? (בטלפון) | מילה במילה ״מוכן״. רק בטלפון. | Pronto, chi parla? | טלפון/מכתב | 0
si accomodi | formal | בבקשה, שב; תיכנס (רשמי) | {accòmodi}. לחבר: {accomodati}. | Prego, si accomodi. | להזמין/לגרש | 0
mi dica | formal | כן, בבקשה? איך אפשר לעזור? | ככה פונה אליכם מוכר. לא פקודה. | Buongiorno, mi dica. | מוכר/לקוח | 0
la ringrazio | formal | אני מודה לך (רשמי) | {La} היא ״אותך״ בנימוס, גם לגבר. | La ringrazio, dottore. | תודה/סליחה | 0
in bocca al lupo | formal | בהצלחה! | ״בפה של הזאב״. לא עונים תודה. עונים {crepi!} או {viva il lupo!} | In bocca al lupo per l'esame! | לאחל/להתנצל | 0
crepi | formal | (התשובה ל״בהצלחה״) שימות הזאב! | מי שאוהב חיות עונה {viva il lupo!} | In bocca al lupo! Crepi! | לאחל/להתנצל | 0
allora | discourse | אז, ובכן | פותח כמעט כל משפט, וקונה זמן. {ll} ארוכה. | Allora, andiamo? | לפתוח/לסיים | 0
cioè | discourse | כלומר | {cioè}: צ׳וֹ-אֶה, בסוף. | Cioè, non vieni? | להסביר/לפקוד | 0
boh | discourse | אין לי מושג | הברה אחת ומשיכת כתפיים. רק עם חברים. | Boh, non lo so. | יודע/לא יודע | 1
dai | discourse | נו, בחייך; יאללה | {ma dai!} הוא גם ״לא נכון! באמת?״. | Dai, andiamo! | לזרז/לעצור | 0
magari | discourse | הלוואי; אולי | לבד ובקריאה: הלוואי! באמצע משפט: אולי. | Vieni al mare? Magari! | תקווה/פחד | 0
insomma | discourse | בקיצור; ככה-ככה | תשובה ל״מה שלומך?״: לא משהו. {mm} ארוכה. | Come stai? Insomma. | נהדר/ככה ככה | 1
vabbè | discourse | טוב, בסדר, לא נורא | {va bene} שהתקצר. ויתור קל. | Vabbè, non importa. | ויתור/ויכוח | 0
mica | discourse | בכלל לא, הרי לא | מחזק את ה-{non}: {non è mica facile}. | Non è mica vero! | שלילה/חיוב | 0
figurati | discourse | שטויות, אין על מה | {figùrati}. רשמי: {si figuri}. | Grazie! Ma figurati! | לענות לתודה/לבקש | 0
si figuri | formal | אין בעד מה (רשמי) | אותו דבר כמו {figurati}, לאדם זר. | Si figuri, signora. | לענות לתודה/לבקש | 0
ecco | discourse | הנה | {cc} ארוכה. כשמגישים, וגם כשמבינים. | Ecco il conto. | להגיש/לקחת | 0
comunque | discourse | בכל מקרה | סוגר נושא וחוזר לעיקר. | Comunque, ci vediamo domani. | לחזור לעניין/לשאול | 0
mi sa che | discourse | נראה לי ש | מדובר מאוד, ואחריו פועל רגיל, בלי {congiuntivo}. | Mi sa che piove. | השערה/ידיעה | 0
sia | verb_mood | שיהיה, שתהיה | מ-{essere}, אחרי {penso che, spero che}. | Penso che sia tardi. | תקווה/עבר | 0
abbia | verb_mood | שיהיה לו, שתהיה לה | מ-{avere}. {bb} ארוכה. | Credo che abbia ragione. | השערה/ידיעה | 0
venga | verb_mood | שיבוא, שתבוא | מ-{venire}. | È importante che tu venga. | לבוא/ללכת | 0
possa | verb_mood | שיוכל, שתוכל | מ-{potere}. {ss} ארוכה. | Spero che possa venire. | יכולת/חובה | 0
faccia | verb_mood | שיעשה, שתעשה | מ-{fare}. גם ״פנים״: {la faccia}. | Voglio che lo faccia lui. | לעשות/לומר | 0
vada | verb_mood | שילך, שתלך | מ-{andare}. {vada pure} הוא ״בבקשה, לך״. | È meglio che vada. | לבוא/ללכת | 1
cavarsela | pronominal | להסתדר, להיחלץ | {me la cavo}: אני מסתדר. | In italiano me la cavo. | הצלחה/כישלון | 0
prendersela | pronominal | להיעלב, לקחת קשה | {non te la prendere}: אל תיקח ללב. | Non te la prendere! | להיעלב/לשמוח | 0
volerci | pronominal | להידרש, לקחת זמן | {ci vuole} לאחד, {ci vogliono} לכמה. | Può volerci un'ora. | זמן/מקום | 0
metterci | pronominal | להשקיע זמן, לקחת (לי) | {quanto ci metti?}: כמה זמן ייקח לך? | Posso metterci dieci minuti. | זמן/מקום | 0
`

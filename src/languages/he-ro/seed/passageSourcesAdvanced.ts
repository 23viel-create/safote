import type { PassageSource } from './passageSources'

export const advancedPassages: readonly PassageSource[] = [
  {
    id: 'dan-runs',
    fromStage: 6,
    title: 'Dan vrea să alerge',
    speakerId: 'ro-m1',
    text: `
Dan vrea să alerge. | דן רוצה לרוץ.
E luni și e un plan bun. | יום שני, וזאת תוכנית טובה.
"De azi alerg | ״מהיום אני רץ
în fiecare dimineață", spune el. | בכל בוקר״, הוא אומר.
"Foarte bine", spune Maria. | ״מצוין״, אומרת מריה.
"Vrei să bei o cafea înainte?" | ״רוצה לשתות קפה קודם?״
Dan bea o cafea. | דן שותה קפה.
Apoi trebuie să caute pantofii. | אחר כך הוא צריך לחפש את הנעליים.
Pantofii sunt sub pat. | הנעליים מתחת למיטה.
Sub pat e și pisica, | מתחת למיטה נמצאת גם החתולה,
și pisica nu vrea să iasă. | והחתולה לא רוצה לצאת.
"Poate să stea acolo", spune Dan. | ״היא יכולה להישאר שם״, אומר דן.
"Alerg mâine." | ״אני ארוץ מחר.״
Marți plouă. | ביום שלישי יורד גשם.
Miercuri Dan trebuie | ביום רביעי דן צריך
să meargă la dentist. | ללכת לרופא שיניים.
Joi vine mama lui. | ביום חמישי באה אימא שלו.
Ea vrea să gătească, | היא רוצה לבשל,
iar Dan trebuie să mănânce. | ודן צריך לאכול.
Vineri pisica doarme | ביום שישי החתולה ישנה
din nou pe pantofi. | שוב על הנעליים.
"O să alerg sâmbătă", spune el. | ״אני ארוץ בשבת״, הוא אומר.
Sâmbătă dimineața Dan e gata. | בשבת בבוקר דן מוכן.
Are pantofi, are apă, are muzică. | יש לו נעליים, יש לו מים, יש לו מוזיקה.
Deschide ușa | הוא פותח את הדלת
și pisica fuge afară! | והחתולה בורחת החוצה!
"Maria! Pisica!" | ״מריה! החתולה!״
Dan aleargă după ea | דן רץ אחריה
pe stradă, prin parc, | ברחוב, דרך הפארק,
pe lângă piață | ליד השוק
și din nou pe stradă. | ושוב ברחוב.
După o oră | אחרי שעה
se întoarce cu pisica în brațe. | הוא חוזר עם החתולה בידיים.
Nu poate să vorbească. | הוא לא מסוגל לדבר.
"Bravo!", spune Maria. | ״כל הכבוד!״, אומרת מריה.
"Cinci kilometri." | ״חמישה קילומטרים.״
"De unde știi?" | ״איך את יודעת?״
"Ceasul tău știe tot." | ״השעון שלך יודע הכול.״
Dan se uită la pisică. | דן מסתכל על החתולה.
Pisica se uită la ușă. | החתולה מסתכלת על הדלת.
"Mâine", spune Dan, | ״מחר״, אומר דן,
"o să alergăm împreună." | ״אנחנו נרוץ יחד.״`,
    shadowingSentenceIndices: [0, 6, 13, 27],
    speakingPromptL1: 'ספרו על תוכנית שלכם לשבוע הבא: מה אתם רוצים לעשות, ומה אתם צריכים.',
    speakingCues: ['Vreau să', 'Trebuie să', 'O să', 'mâine', 'în fiecare zi'],
  },
  {
    id: 'pizza-on-the-stairs',
    fromStage: 7,
    title: 'O pizza pe scări',
    speakerId: 'ro-f1',
    text: `
Aseară am venit acasă la zece. | אתמול בערב חזרתי הביתה בעשר.
Mi-era foame, mi-era somn | הייתי רעבה, הייתי עייפה
și ploua. | וירד גשם.
Am căutat cheile în geantă. | חיפשתי את המפתחות בתיק.
Nimic. | כלום.
Atunci mi-am dat seama | אז הבנתי
că am uitat cheile la birou. | ששכחתי את המפתחות במשרד.
Am sunat la vecina mea. | צלצלתי לשכנה שלי.
N-a răspuns nimeni. | אף אחד לא ענה.
Am sunat la fratele meu. | צלצלתי לאח שלי.
El nu răspunde niciodată | הוא אף פעם לא עונה
după ora nouă. | אחרי השעה תשע.
Am stat pe scări. Mi-era frig. | ישבתי על המדרגות. היה לי קר.
După zece minute | אחרי עשר דקות
a venit un băiat cu o pizza. | בא בחור עם פיצה.
"Ați comandat o pizza?" | ״הזמנת פיצה?״
"Nu", am spus, | ״לא״, אמרתי,
"dar mi-e foarte foame." | ״אבל אני מאוד רעבה.״
"Nu deschide nimeni la trei", | ״אף אחד לא פותח בשלוש״,
a spus el. | הוא אמר.
La trei locuiește vecina mea. | בשלוש גרה השכנה שלי.
Am plătit eu pizza | אני שילמתי על הפיצה
și am mâncat-o pe scări. | ואכלתי אותה על המדרגות.
Băiatul a stat cu mine | הבחור ישב איתי
și a mâncat și el o bucată. | ואכל גם הוא חתיכה.
La unsprezece a ieșit vecina, | באחת עשרה יצאה השכנה,
cu ochii mici de somn. | עם עיניים קטנות משינה.
"N-ați văzut un băiat cu o pizza?", | ״לא ראיתם בחור עם פיצה?״,
a întrebat ea. | היא שאלה.
Noi n-am spus nimic. | אנחנו לא אמרנו כלום.
Cutia goală era lângă mine. | הקופסה הריקה הייתה לידי.
Vecina a văzut cutia. | השכנה ראתה את הקופסה.
"Am adormit", a spus ea. | ״נרדמתי״, היא אמרה.
"A fost bună?" | ״היא הייתה טובה?״
"Foarte bună", am spus eu. | ״טובה מאוד״, אמרתי.
Atunci ea a râs | אז היא צחקה
și a deschis ușa mare. | ופתחה את הדלת לרווחה.
Avea ciorbă caldă | הייתה לה צ׳ורבה חמה
și cheia mea de rezervă. | והמפתח הרזרבי שלי.
"Mi-ai dat-o acum un an", a zis ea. | ״נתת לי אותו לפני שנה״, היא אמרה.
"Ai uitat?" | ״שכחת?״`,
    shadowingSentenceIndices: [0, 4, 6, 15],
    speakingPromptL1: 'ספרו על ערב שבו משהו השתבש: מה שכחתם, למי צלצלתם ואיך זה נגמר.',
    speakingCues: ['Aseară', 'am uitat', 'mi-e foame', 'nimeni', 'mi-am dat seama'],
  },
  {
    id: 'grandma-in-haifa',
    fromStage: 9,
    title: 'Mai mănâncă puțin!',
    speakerId: 'ro-m1',
    text: `
Bunica mea e din Iași | סבתא שלי מיאשי
și locuiește la Haifa | והיא גרה בחיפה
de cincizeci de ani. | כבר חמישים שנה.
În fiecare vineri merg la ea. | בכל יום שישי אני הולך אליה.
Vinerea trecută | ביום שישי שעבר
am venit cu prietena mea, Noa. | באתי עם החברה שלי, נועה.
"Intră, puiule, intră!", | ״היכנס, מותק, היכנס!״,
a spus bunica. | אמרה סבתא.
"Și dumneata, domnișoară, intră. | ״וגם את, עלמה, היכנסי.
Dumneata ce faci?" | מה שלומך?״
Noa învață românește | נועה לומדת רומנית
de trei luni. | שלושה חודשים.
"Bine, mulțumesc. | ״טוב, תודה.
Dumneavoastră ce faceți?", | מה שלומך, גברתי?״,
a spus ea încet. | היא אמרה בשקט.
Bunica a pus pe masă o ciorbiță, | סבתא שמה על השולחן צ׳ורבה,
pâine caldă | לחם חם
și un păhărel de vin. | וכוסית יין.
"Poftă bună! Mai mănâncă puțin!" | ״בתיאבון! תאכלי עוד קצת!״
Noa a mâncat. | נועה אכלה.
"Încă puțin!" | ״עוד קצת!״
Noa a mai mâncat. | נועה אכלה עוד.
"Acum o cafeluță | ״עכשיו קפה קטן
și o prăjitură." | ועוגה.״
Noa nu mai putea. | נועה כבר לא יכלה.
"Bunico, ajunge", am spus eu. | ״סבתא, מספיק״, אמרתי.
"N-a mâncat nimic!", | ״היא לא אכלה כלום!״,
a spus bunica. | אמרה סבתא.
Atunci Noa a zis, foarte politicos: | אז נועה אמרה, בנימוס רב:
"Ciorba e foarte bună. | ״הצ׳ורבה טובה מאוד.
E fără prezervative?" | היא בלי קונדומים?״
S-a făcut liniște. | נהיה שקט.
Bunica s-a uitat la mine, | סבתא הסתכלה עליי,
eu m-am uitat la pâine. | אני הסתכלתי על הלחם.
"Fără conservanți", am spus eu. | ״בלי חומרים משמרים״, אמרתי.
"Noa vrea să spună: | ״נועה רוצה להגיד:
fără conservanți." | בלי חומרים משמרים.״
Bunica a râs mult, foarte mult. | סבתא צחקה הרבה, הרבה מאוד.
"Draga mea", a zis ea, | ״יקירתי״, היא אמרה,
"de azi ne putem tutui. | ״מהיום אפשר לדבר בלי גינונים.
Te pup, puiule. | נשיקות, מותק.
Și mai ia o bucată!" | וקחי עוד חתיכה!״`,
    shadowingSentenceIndices: [1, 3, 8, 21],
    speakingPromptL1: 'ספרו על ביקור אצל סבא, סבתא או דודה: מה מגישים, מה אומרים, ואיך אומרים ״די״.',
    speakingCues: ['bunica', 'Dumneata ce faci?', 'o cafeluță', 'Poftă bună!', 'Mulțumesc'],
  },
  {
    id: 'strict-director',
    fromStage: 10,
    title: 'Directoarea severă',
    speakerId: 'ro-m1',
    text: `
Luni am avut prima mea ședință | ביום שני הייתה לי הישיבה הראשונה
la firma nouă. | בחברה החדשה.
Pe directoare n-o cunoșteam. | את המנהלת לא הכרתי.
Am intrat în sală | נכנסתי לאולם
și am văzut o doamnă | וראיתי גברת
cu o cafea în mână. | עם קפה ביד.
"Bună ziua", am spus. | ״שלום״, אמרתי.
"Știți cumva unde e directoarea? | ״את יודעת אולי איפה המנהלת?
Am auzit că e foarte severă." | שמעתי שהיא קפדנית מאוד.״
"Da? Cine v-a spus?" | ״כן? מי אמר לך?״
"Toată lumea. | ״כולם.
Pe colegul meu l-a trimis acasă, | את הקולגה שלי היא שלחה הביתה,
pentru că a întârziat zece minute." | כי הוא איחר עשר דקות.״
"Douăzeci", a spus ea. | ״עשרים״, היא אמרה.
"Poftim?" | ״סליחה?״
"A întârziat douăzeci de minute." | ״הוא איחר עשרים דקות.״
Atunci am înțeles. | אז הבנתי.
"Dumneavoastră sunteți..." | ״את...״
"Da. Eu sunt. | ״כן. זאת אני.
Sunteți obosit? | אתה עייף?
Luați loc, vă rog." | שב, בבקשה.״
Au intrat și colegii mei. | נכנסו גם הקולגות שלי.
Ședința a început. | הישיבה התחילה.
Directoarea vorbea clar și calm. | המנהלת דיברה ברור ורגוע.
Pe mine nu m-a văzut deloc. | אותי היא לא ראתה בכלל.
La sfârșit a spus: | בסוף היא אמרה:
"Avem nevoie de cineva | ״אנחנו צריכים מישהו
care să vorbească | שידבר
cu clienții dificili. | עם הלקוחות הקשים.
Cineva care spune adevărul." | מישהו שאומר את האמת.״
Nimeni n-a spus nimic. | אף אחד לא אמר כלום.
"Domnul Marin o să vorbească cu ei", | ״אדון מרין ידבר איתם״,
a spus ea. | היא אמרה.
Domnul Marin sunt eu. | אדון מרין זה אני.
După ședință am cerut scuze. | אחרי הישיבה ביקשתי סליחה.
"De ce?", a întrebat ea. | ״למה?״, היא שאלה.
"Pe clienți îi cunoașteți mâine. | ״את הלקוחות תכיר מחר.
Ei sunt severi cu adevărat. | הם באמת קפדנים.
Și, domnule Marin, | ואדון מרין,
ședința de mâine e la nouă. | הישיבה מחר בתשע.
Nu la nouă și douăzeci." | לא בתשע ועשרים.״`,
    shadowingSentenceIndices: [1, 4, 8, 20],
    speakingPromptL1: 'ספרו על היום הראשון במקום עבודה: את מי פגשתם, מה אמרתם, ומה היה מביך.',
    speakingCues: ['Dumneavoastră', 'Îl cunosc pe', 'ședința', 'colegul meu', 'Scuzați-mă'],
  },
  {
    id: 'wrong-film',
    fromStage: 11,
    title: 'Filmul pe care l-am plătit',
    speakerId: 'ro-f1',
    text: `
"Hai, măi, unde ești?" | ״נו, אחי, איפה אתה?״
"Pe=Pă drum! N-am găsit taxi." | ״בדרך! לא מצאתי מונית.״
"Păi, filmul=filmu' a început!" | ״אבל הסרט התחיל!״
"Stai așa. Ce film?" | ״רגע. איזה סרט?״
"Ăla de care ți-am zis ieri. | ״זה שסיפרתי לך עליו אתמול.
Cu omul=omu' care vorbește cu un câine." | עם האיש שמדבר עם כלב.״
Eram la cinema, | הייתי בקולנוע,
cu două bilete | עם שני כרטיסים
și cu multă foame. | ועם הרבה רעב.
Vlad întârzie mereu. | ולאד תמיד מאחר.
Îl cunosc de douăzeci de ani | אני מכירה אותו עשרים שנה
și n-a venit la timp niciodată. | והוא אף פעם לא בא בזמן.
"Scuze, scuze! | ״סליחה, סליחה!
Uite, ți-am luat covrigi." | הנה, לקחתי לך בייגלה.״
Am intrat repede în sală. | נכנסנו מהר לאולם.
"Scuzați-mă, scuzați-mă." | ״סליחה, סליחה.״
Pe ecran un bărbat plângea. | על המסך גבר בכה.
"De ce plânge omul=omu'?", | ״למה האיש בוכה?״,
m-a întrebat Vlad. | שאל אותי ולאד.
"Habar n-am, măi. | ״אין לי מושג, אחי.
Am intrat cu tine!" | נכנסתי איתך!״
Am stat acolo două ore. | ישבנו שם שעתיים.
N-am văzut niciun câine. | לא ראינו שום כלב.
Domnul=Domnu' de lângă mine plângea, | האדון שלידי בכה,
iar noi mâncam covrigi. | ואנחנו אכלנו בייגלה.
"Pe bune, filmul=filmu' ăsta | ״ברצינות, הסרט הזה
nu era cu un câine", a zis Vlad. | לא היה עם כלב״, אמר ולאד.
Am căutat biletele. | חיפשתי את הכרטיסים.
Sala patru. Noi eram în sala cinci. | אולם ארבע. אנחנו היינו באולם חמש.
"Adică am plâns | ״זאת אומרת שבכיתי
la alt film?", a întrebat el. | בסרט אחר?״, הוא שאל.
"Cum adică? Tu ai plâns?" | ״מה זאת אומרת? אתה בכית?״
"Un pic." | ״קצת.״
Am ieșit pe stradă. | יצאנו לרחוב.
Ploua, dar ne era bine. | ירד גשם, אבל היה לנו טוב.
"Na, hai să mâncăm ceva", am zis eu. | ״טוב, בוא נאכל משהו״, אמרתי.
"Și filmul=filmu' pe=pă care l-am plătit?" | ״והסרט ששילמנו עליו?״
"Îl vedem mâine, la șapte." | ״נראה אותו מחר, בשבע.״
"Filmul=Filmu' începe la șapte?" | ״הסרט מתחיל בשבע?״
"Nu. Filmul=Filmu' începe la opt. | ״לא. הסרט מתחיל בשמונה.
Dar ție îți spun șapte." | אבל לך אני אומרת שבע.״`,
    shadowingSentenceIndices: [6, 8, 16, 33],
    speakingPromptL1: 'ספרו על חבר שתמיד מאחר, או על ערב שיצא אחרת ממה שתכננתם.',
    speakingCues: ['N-am', 'Habar n-am', 'Pe bune?', 'pe care l-am văzut', 'Hai să'],
  },
]

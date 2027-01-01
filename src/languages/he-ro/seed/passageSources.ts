import { advancedPassages } from './passageSourcesAdvanced'

export interface PassageSource {
  id: string
  fromStage: number
  title: string
  speakerId: string
  /** One phrase in a line: `text | meaning`. `omul=omu'` is written the first way and said the second. */
  text: string
  shadowingSentenceIndices: number[]
  speakingPromptL1: string
  speakingCues: string[]
}

export const passageSources: readonly PassageSource[] = [
  {
    id: 'minister-cat',
    fromStage: 1,
    title: 'Scaunul lui Ministru',
    speakerId: 'ro-f1',
    text: `
Mă numesc Ana | קוראים לי אנה
și locuiesc în București. | ואני גרה בבוקרשט.
În fiecare dimineață | בכל בוקר
merg la o cafenea mică, | אני הולכת לבית קפה קטן,
lângă casa mea. | ליד הבית שלי.
Cafeneaua are cinci mese | בבית הקפה יש חמישה שולחנות
și un motan negru. | וחתול שחור.
Motanul se numește Ministru. | קוראים לחתול שר.
"Bună dimineața, doamnă Ana", | ״בוקר טוב, גברת אנה״,
spune Mihai. | אומר מיחאי.
"Ca de obicei?" | ״כרגיל?״
"Da, o cafea mare | ״כן, קפה גדול
și un covrig, vă rog." | ובייגלה, בבקשה.״
Astăzi pe scaunul meu | היום על הכיסא שלי
este Ministru. | נמצא שר.
El doarme. | הוא ישן.
Lângă geam e un scaun liber, | ליד החלון יש כיסא פנוי,
dar eu vreau scaunul meu. | אבל אני רוצה את הכיסא שלי.
"Ministru, te rog", spun eu. | ״שר, בבקשה״, אני אומרת.
Motanul deschide un ochi, | החתול פוקח עין אחת,
se uită la covrig | מסתכל על הבייגלה
și închide ochiul. | ועוצם את העין.
"El lucrează aici de opt ani", | ״הוא עובד פה שמונה שנים״,
spune Mihai. | אומר מיחאי.
"Eu lucrez aici de doi ani." | ״אני עובד פה שנתיים.״
Bine. Iau alt scaun. | בסדר. אני לוקחת כיסא אחר.
Cafeaua e fierbinte, | הקפה לוהט,
covrigul e cald. | הבייגלה חם.
Motanul primește de la mine | החתול מקבל ממני
o bucată mică de covrig. | חתיכה קטנה של בייגלה.
Mănâncă încet | הוא אוכל לאט
și pleacă la altă masă. | והולך לשולחן אחר.
Acum scaunul e liber. | עכשיו הכיסא פנוי.
"Cât costă?", întreb eu. | ״כמה זה עולה?״, אני שואלת.
"Cafeaua costă doisprezece lei | ״הקפה עולה שנים עשר ליי
și covrigul trei lei." | והבייגלה שלושה ליי.״
"Și scaunul?" | ״והכיסא?״
"Scaunul e gratis, | ״הכיסא חינם,
dar numai după ora nouă. | אבל רק אחרי השעה תשע.
Până la nouă | עד תשע
e biroul domnului ministru." | זה המשרד של אדוני השר.״
Mă uit la ceas. | אני מסתכלת על השעון.
Este nouă și cinci. | תשע וחמש דקות.
"Pe mâine, Mihai!" | ״להתראות מחר, מיחאי!״
"Pe mâine, doamnă Ana! | ״להתראות מחר, גברת אנה!
Ministru iubește covrigii." | שר אוהב את הבייגלה.״`,
    shadowingSentenceIndices: [1, 6, 13, 21],
    speakingPromptL1: 'ספרו על מקום קבוע שלכם בשכונה: מתי אתם שם, מה אתם מזמינים ומי עוד בא.',
    speakingCues: ['în fiecare dimineață', 'o cafea', 'un scaun', 'masa mea', 'Cât costă?'],
  },
  {
    id: 'two-neighbours',
    fromStage: 2,
    title: 'Doi vecini și un pom',
    speakerId: 'ro-m1',
    text: `
În curtea blocului nostru | בחצר הבניין שלנו
e un pom foarte bătrân. | יש עץ פרי זקן מאוד.
Domnul Popa de la etajul doi | אדון פופה מקומה שתיים
spune că pomul e al lui. | אומר שהעץ שלו.
Domnul Ionescu de la etajul trei | אדון יונסקו מקומה שלוש
spune că pomul e al lui. | אומר שהעץ שלו.
De zece ani | כבר עשר שנים
cei doi vecini nu vorbesc. | שני השכנים לא מדברים.
În iunie pomul e plin de cireșe. | ביוני העץ מלא דובדבנים.
Copiii din bloc mănâncă cireșe | הילדים מהבניין אוכלים דובדבנים
și râd. | וצוחקים.
Domnul Popa strigă de la geam: | אדון פופה צועק מהחלון:
"Copii, sunt cireșele mele!" | ״ילדים, אלה הדובדבנים שלי!״
Domnul Ionescu strigă și el: | גם אדון יונסקו צועק:
"Ba nu, sunt cireșele mele!" | ״מה פתאום, אלה הדובדבנים שלי!״
Într-o zi vin patru muncitori | יום אחד באים ארבעה פועלים
cu o mașină mare. | עם מכונית גדולה.
"Bună ziua. Tăiem pomul", | ״שלום. אנחנו כורתים את העץ״,
spun ei. | הם אומרים.
"E bătrân și e periculos." | ״הוא זקן ומסוכן.״
Cei doi vecini coboară repede. | שני השכנים יורדים מהר.
"Nu se poate!", | ״לא ייתכן!״,
strigă domnul Popa. | צועק אדון פופה.
"E pomul lui!" | ״זה העץ שלו!״
"Da, nu se poate!", | ״כן, לא ייתכן!״,
strigă domnul Ionescu. | צועק אדון יונסקו.
"E pomul lui!" | ״זה העץ שלו!״
Muncitorii se uită | הפועלים מסתכלים
la cei doi domni. | על שני האדונים.
"Deci, al cui e pomul?" | ״אז של מי העץ?״
"Al nostru", spun ei. | ״שלנו״, הם אומרים.
Muncitorii pleacă. | הפועלים הולכים.
E liniște în curte. | שקט בחצר.
Doi copii mănâncă cireșe | שני ילדים אוכלים דובדבנים
și se uită la ei. | ומסתכלים עליהם.
"Vrei o cafea?", | ״רוצה קפה?״,
întreabă domnul Popa. | שואל אדון פופה.
"Vreau", spune domnul Ionescu. | ״רוצה״, אומר אדון יונסקו.
"Dar fără zahăr. Am cireșe." | ״אבל בלי סוכר. יש לי דובדבנים.״
De atunci, în fiecare seară, | מאז, בכל ערב,
cei doi vecini stau sub pom. | שני השכנים יושבים מתחת לעץ.
Vorbesc despre fotbal | הם מדברים על כדורגל
și strigă la copii. | וצועקים על הילדים.
Acum strigă împreună. | עכשיו הם צועקים יחד.`,
    shadowingSentenceIndices: [0, 3, 10, 26],
    speakingPromptL1: 'ספרו על השכנים שלכם: מי גר לידכם, על מה מדברים, ועל מה רבים.',
    speakingCues: ['vecinii mei', 'la etajul doi', 'în curte', 'nu vorbesc', 'împreună'],
  },
  {
    id: 'long-short-way',
    fromStage: 3,
    title: 'Drumul lung e scurt',
    speakerId: 'ro-m1',
    text: `
E ora șapte și jumătate. | השעה שבע וחצי.
Trenul meu pleacă la opt și zece. | הרכבת שלי יוצאת בשמונה ועשרה.
Iau un taxi. | אני לוקח מונית.
"Bună ziua. La Gara de Nord, vă rog." | ״שלום. לתחנת הצפון, בבקשה.״
"Imediat! Pe unde mergem?" | ״מיד! מאיפה ניסע?״
"Pe drumul scurt, vă rog. | ״בדרך הקצרה, בבקשה.
Sunt în întârziere." | אני מאחר.״
Șoferul se numește Nelu. | לנהג קוראים נלו.
Are o mustață mare | יש לו שפם גדול
și trei telefoane. | ושלושה טלפונים.
"Drumul scurt e lung la ora asta", | ״הדרך הקצרה ארוכה בשעה הזאת״,
spune el. | הוא אומר.
"Drumul lung e scurt." | ״הדרך הארוכה קצרה.״
Nu înțeleg, dar spun da. | אני לא מבין, אבל אומר כן.
Mergem prin centru. | אנחנו נוסעים דרך המרכז.
Vedem un parc, un muzeu | רואים פארק, מוזיאון
și două biserici. | ושתי כנסיות.
"Aici e școala mea", spune Nelu. | ״זה בית הספר שלי״, אומר נלו.
"Aici locuiește sora mea. | ״כאן גרה אחותי.
Face o ciorbă foarte bună." | היא עושה צ׳ורבה טובה מאוד.״
E opt fără zece. | השעה עשרה לשמונה.
"Domnule Nelu, trenul!" | ״אדון נלו, הרכבת!״
"Stați liniștit. | ״תהיה רגוע.
Și trenurile au întârziere." | גם לרכבות יש איחור.״
Ajungem la gară la opt și cinci. | מגיעים לתחנה בשמונה וחמש.
"Cât costă?" | ״כמה זה עולה?״
"Treizeci și patru de lei." | ״שלושים וארבעה ליי.״
Plătesc patruzeci de lei și alerg. | אני משלם ארבעים ליי ורץ.
La linia șase nu e niciun tren. | ברציף שש אין שום רכבת.
Pe ecran scrie: | על המסך כתוב:
întârziere, șaizeci de minute. | איחור, שישים דקות.
Mă întorc încet. | אני חוזר לאט.
Taxiul e tot acolo. | המונית עדיין שם.
Nelu mănâncă un covrig. | נלו אוכל בייגלה.
"Avem o oră", zice el. | ״יש לנו שעה״, הוא אומר.
"Mergem la sora mea? | ״ניסע לאחותי?
Astăzi e ciorbă de fasole." | היום יש צ׳ורבת שעועית.״
Mă uit la ceas. | אני מסתכל על השעון.
"E departe?" | ״זה רחוק?״
"Zece minute", spune Nelu. | ״עשר דקות״, אומר נלו.
"Pe drumul lung." | ״בדרך הארוכה.״`,
    shadowingSentenceIndices: [1, 8, 9, 18],
    speakingPromptL1: 'ספרו על נסיעה שבה מיהרתם: לאן נסעתם, מה השעה הייתה ומה קרה בדרך.',
    speakingCues: ['trenul', 'un taxi', 'la opt și zece', 'în întârziere', 'drumul scurt'],
  },
  {
    id: 'two-good-chairs',
    fromStage: 4,
    title: 'Două scaune bune',
    speakerId: 'ro-f1',
    text: `
Am o masă nouă | יש לי שולחן חדש
și nu am scaune. | ואין לי כיסאות.
Pe internet găsesc un anunț: | באינטרנט אני מוצאת מודעה:
două scaune bune, o sută de lei. | שני כיסאות טובים, מאה ליי.
"Bună ziua. Mai aveți scaunele?" | ״שלום. הכיסאות עוד אצלך?״
"Da, sunt foarte bune", | ״כן, הם טובים מאוד״,
spune un domn. | אומר אדון אחד.
La șase sunt la el. | בשש אני אצלו.
E un apartament mic, | זאת דירה קטנה,
cu multe lucruri vechi: | עם הרבה דברים ישנים:
două ceasuri, trei telefoane | שני שעונים, שלושה טלפונים
și cinci tablouri. | וחמש תמונות.
Domnul Radu arată scaunele. | אדון ראדו מראה את הכיסאות.
Un scaun e bun. | כיסא אחד טוב.
Al doilea scaun are trei picioare. | לכיסא השני יש שלוש רגליים.
"Domnule Radu, | ״אדון ראדו,
scaunul ăsta nu e bun." | הכיסא הזה לא טוב.״
"E foarte bun! | ״הוא טוב מאוד!
Pe scaunul ăsta nu stă nimeni, | על הכיסא הזה אף אחד לא יושב,
deci e ca nou." | אז הוא כמו חדש.״
Eu râd. | אני צוחקת.
"Cincizeci de lei | ״חמישים ליי
pentru scaunul bun?" | בשביל הכיסא הטוב?״
"Nu se poate. Scaunele sunt frați. | ״אי אפשר. הכיסאות אחים.
Stau împreună de patruzeci de ani." | הם יחד כבר ארבעים שנה.״
Stau pe scaunul bun. | אני יושבת על הכיסא הטוב.
Domnul Radu face două ceaiuri. | אדון ראדו מכין שתי כוסות תה.
Vorbim despre soția lui, | אנחנו מדברים על אשתו,
despre copii, despre orașe mari | על הילדים, על ערים גדולות
și orașe mici. | וערים קטנות.
La opt plec cu două scaune. | בשמונה אני הולכת עם שני כיסאות.
Costă optzeci de lei. | הם עולים שמונים ליי.
Acasă pun scaunul bun la masă. | בבית אני שמה את הכיסא הטוב ליד השולחן.
Pe celălalt pun o floare, | על השני אני שמה פרח,
lângă perete. | ליד הקיר.
Seara sună telefonul. | בערב הטלפון מצלצל.
"Ce fac scaunele?" | ״מה שלום הכיסאות?״
"Bine, domnule Radu. | ״טוב, אדון ראדו.
Sunt împreună." | הם יחד.״`,
    shadowingSentenceIndices: [0, 8, 13, 20],
    speakingPromptL1: 'תארו את הבית שלכם: אילו רהיטים יש, כמה מכל דבר, ומה ישן אבל אהוב.',
    speakingCues: ['un scaun', 'două scaune', 'o masă', 'lucruri vechi', 'acasă'],
  },
  {
    id: 'last-pages',
    fromStage: 5,
    title: 'Ultimele douăzeci de pagini',
    speakerId: 'ro-f1',
    text: `
Ioana lucrează într-o librărie. | יואנה עובדת בחנות ספרים.
Librăria are multe cărți, | בחנות יש הרבה ספרים,
două mese mici și flori la geam. | שני שולחנות קטנים ופרחים בחלון.
În fiecare seară, la șase, | בכל ערב, בשש,
vine o doamnă în vârstă. | באה גברת מבוגרת.
Ia o carte groasă | היא לוקחת ספר עבה
și citește până la opt. | וקוראת עד שמונה.
Apoi pune cartea la loc și pleacă. | אחר כך היא מחזירה את הספר והולכת.
Nu cumpără nimic | היא לא קונה כלום
și nu vorbește cu nimeni. | ולא מדברת עם אף אחד.
"Nu suntem bibliotecă", | ״אנחנו לא ספרייה״,
spune șeful. | אומר הבוס.
"Vorbește cu ea." | ״תדברי איתה.״
Dar Ioana nu vrea. | אבל יואנה לא רוצה.
Serile sunt lungi, | הערבים ארוכים,
iar doamna râde frumos | והגברת צוחקת יפה
când citește. | כשהיא קוראת.
Într-o vineri | ביום שישי אחד
cartea nu mai e pe raft. | הספר כבר לא על המדף.
La șase vine doamna. | בשש באה הגברת.
Caută pe toate rafturile | היא מחפשת על כל המדפים
și se uită la Ioana. | ומסתכלת על יואנה.
"Unde e cartea mea? | ״איפה הספר שלי?
Mai aveam douăzeci de pagini." | נשארו לי עשרים עמודים.״
Ioana deschide geanta | יואנה פותחת את התיק
și scoate cartea. | ומוציאה את הספר.
"Eu am cumpărat-o", spune ea. | ״אני קניתי אותו״, היא אומרת.
"Am citit-o aseară, | ״קראתי אותו אתמול בערב,
pentru că râdeți așa frumos." | כי את צוחקת כל כך יפה.״
"Și cum se termină?" | ״ואיך זה נגמר?״
"Nu vă spun. Luați cartea acasă." | ״אני לא אומרת. קחי את הספר הביתה.״
Doamna deschide cartea și râde. | הגברת פותחת את הספר וצוחקת.
"Uită-te la fotografie", | ״תסתכלי על התמונה״,
spune doamna. | אומרת הגברת.
Pe ultima pagină | בעמוד האחרון
e o femeie tânără, cu ochi mari. | יש אישה צעירה, עם עיניים גדולות.
"Eu am scris cartea asta", spune ea, | ״אני כתבתי את הספר הזה״, היא אומרת,
"acum patruzeci de ani. | ״לפני ארבעים שנה.
Am uitat finalul." | שכחתי את הסוף.״`,
    shadowingSentenceIndices: [1, 4, 9, 13],
    speakingPromptL1: 'ספרו על ספר או סרט שאהבתם: על מי הוא, ומה קורה בו. אל תגלו את הסוף.',
    speakingCues: ['o carte', 'citesc', 'seara', 'cum se termină', 'îmi place'],
  },
  ...advancedPassages,
]

import type { PassageSource } from './passageSources'

export const advancedPassages: readonly PassageSource[] = [
  {
    id: 'nasaan-ang-keyk',
    fromStage: 6,
    title: 'Sino ang kumain ng keyk?',
    speakerId: 'fil-f',
    text: `
Binili ni Tita Rosa ang keyk kahapon. | דודה רוסה קנתה את העוגה אתמול.
Inilagay niya ito sa ref. | היא שמה אותה במקרר.
Ngayong umaga, | הבוקר
binuksan niya ang ref. | היא פתחה את המקרר.
Wala na ang keyk! | העוגה נעלמה!
"Sino ang kumain ng keyk ko?" | ״מי אכל את העוגה שלי?״
tanong niya. | שאלה.
Tinanong niya si Tito Boy. | היא שאלה את דוד בוי.
"Hindi ko kinain ang keyk. | ״לא אכלתי את העוגה.
Kape lang ang ininom ko," | רק קפה שתיתי״,
sagot niya. | ענה.
Tinanong niya si Lolo. | היא שאלה את סבא.
"Hindi ko nakita ang keyk. | ״לא ראיתי את העוגה.
Binasa ko lang ang diyaryo." | רק קראתי את העיתון.״
Tinanong niya ang mga bata. | היא שאלה את הילדים.
"Hindi po kami!" | ״לא אנחנו!״
Tiningnan ni Tita Rosa ang sahig. | דודה רוסה הסתכלה על הרצפה.
May puting krema sa sahig, | על הרצפה היה קרם לבן,
mula sa kusina | מהמטבח
hanggang sa mesa. | ועד השולחן.
Sinundan niya ang krema. | היא עקבה אחרי הקרם.
Nasa ilalim ng mesa ang aso. | הכלב היה מתחת לשולחן.
"Ikaw ang kumain ng keyk!" | ״אתה אכלת את העוגה!״
sabi niya. | אמרה.
Tiningnan siya ng aso. | הכלב הסתכל עליה.
Malungkot ang mata nito. | העיניים שלו עצובות.
Sa ibabaw ng mesa, | על השולחן
may malinis na plato | הייתה צלחת נקייה
at apat na tinidor. | וארבעה מזלגות.
"Marunong bang gumamit | ״יודע להשתמש
ng tinidor ang aso?" | הכלב במזלג?״
tanong niya. | שאלה.
Walang sumagot. | אף אחד לא ענה.
Nakita niya | היא ראתה
ang bibig ni Tito Boy, | את הפה של דוד בוי,
ang bibig ni Lolo, | את הפה של סבא
at ang bibig ng mga bata. | ואת הפה של הילדים.
Puti ang lahat. | הכול לבן.
"Masarap po ba ang keyk?" | ״העוגה הייתה טעימה?״
tanong niya. | שאלה.
"Opo!" sagot ng mga bata. | ״כן!״, ענו הילדים.`,
    shadowingSentenceIndices: [0, 4, 7, 14],
    speakingPromptL1: 'ספרו על משהו שנעלם בבית: מה זה היה, את מי שאלתם ומי לקח.',
    speakingCues: ['wala na', 'sino', 'tinanong ko', 'nakita ko', 'ang aso'],
  },
  {
    id: 'telepono-ni-lola',
    fromStage: 7,
    title: 'Ang bagong telepono ni Lola',
    speakerId: 'fil-m',
    text: `
Bumili si Kuya Jun ng telepono | אחי ג׳ון קנה טלפון
para kay Lola. | לסבתא.
"Para makita mo po kami araw-araw," | ״כדי שתראי אותנו כל יום״,
paliwanag niya. | הסביר.
Nasa probinsya si Lola, | סבתא בכפר,
at nasa Israel naman kami. | ואנחנו בישראל.
Itinuro ni Kuya nang dahan-dahan | אחי הסביר לאט-לאט
kung paano gamitin ang telepono. | איך משתמשים בטלפון.
"Pindutin mo po ito. | ״תלחצי כאן.
Huwag mo pong pindutin iyan." | אל תלחצי שם.״
Tumango si Lola. | סבתא הנהנה.
Walang tanong si Lola. | לסבתא לא היו שאלות.
Noong Linggo, | ביום ראשון
tumawag kami kay Lola. | התקשרנו לסבתא.
Nakita namin ang kisame. | ראינו את התקרה.
"Lola, hindi ka po namin makita!" | ״סבתא, אנחנו לא רואים אותך!״
Pagkatapos, | אחר כך
nakita namin ang ilong niya. | ראינו את האף שלה.
Malaki ang ilong. | האף גדול.
"Lola, ilayo mo po ang telepono!" | ״סבתא, תרחיקי את הטלפון!״
Nakita namin ang manok, | ראינו את התרנגולת,
ang sapatos ni Lola, | את הנעליים של סבתא
at ang kisame ulit. | ושוב את התקרה.
Tumawa kami nang malakas. | צחקנו בקול.
Nagalit si Lola. | סבתא כעסה.
"Ayaw ko na nito!" | ״אני כבר לא רוצה את זה!״
Pinatay niya ang telepono. | היא כיבתה את הטלפון.
Nalungkot si Kuya. | אחי התעצב.
Hindi na tumawag si Lola. | סבתא כבר לא התקשרה.
Pagkatapos ng isang linggo, | אחרי שבוע
may dumating na sulat. | הגיע מכתב.
Nagsulat si Lola nang maganda: | סבתא כתבה יפה:
"Mga apo, | ״נכדים שלי,
salamat sa telepono. | תודה על הטלפון.
Ginagamit ko na ang telepono. | אני כבר משתמשת בטלפון.
Maliwanag ang ilaw nito kapag gabi. | האור שלו חזק בלילה.
Nahahanap ko na ang mga manok!" | אני כבר מוצאת את התרנגולות!״`,
    shadowingSentenceIndices: [0, 2, 6, 13],
    speakingPromptL1: 'ספרו איך לימדתם מישהו להשתמש בטלפון: מה הסברתם, ומה השתבש.',
    speakingCues: ['ang telepono', 'pindutin mo', 'nakita namin', 'dahan-dahan', 'tumawa kami'],
  },
  {
    id: 'sino-ang-tayo',
    fromStage: 8,
    title: 'Sino ang "tayo"?',
    speakerId: 'fil-m',
    text: `
"Kakain tayo sa labas mamaya," | ״אחר כך נאכל כולנו בחוץ״,
sabi ni Misis Cruz. | אמרה גברת קרוז.
Siya ang amo ko. | היא הבוסית שלי.
Masaya ako. | שמחתי.
Mabait pala siya! | מתברר שהיא נחמדה!
Isang linggo pa lang ako sa trabaho, | אני רק שבוע בעבודה,
at kasama na ako! | וכבר אני חלק!
Tumawag ako sa asawa ko: | התקשרתי לאשתי:
"Hindi ako uuwi nang maaga. | ״לא אחזור מוקדם.
Kakain kami sa labas." | אנחנו אוכלים בחוץ.״
"Kami? Sino ang kasama mo? | ״אנחנו? מי איתך?
Bakit hindi ako kasama?" | למה אני לא?״
"Ang mga katrabaho ko," | ״האנשים מהעבודה״,
sagot ko. | עניתי.
Pagdating ng alas-sais, | כשהגיעה השעה שש
nakatayo na kami | כבר עמדנו
sa labas ng opisina. | מחוץ למשרד.
Lumabas si Misis Cruz. | גברת קרוז יצאה.
"Aalis na kami," sabi niya. | ״אנחנו הולכים״, אמרה.
Kasama niya ang asawa niya. | בעלה היה איתה.
Maganda ang damit nila. | הם לבושים יפה.
"Kayo? Saan kayo kakain?" | ״ואתם? איפה תאכלו?״
tanong niya sa amin. | שאלה אותנו.
Tahimik kaming lahat. | כולנו שתקנו.
Walang sumagot. | אף אחד לא ענה.
Kanina, "tayo" ang sinabi niya. | קודם היא אמרה ״אנחנו, כולל אתכם״.
Ngayon, "kami" na lang. | עכשיו רק ״אנחנו, בלעדיכם״.
Umalis ang kotse nila. | המכונית שלהם נסעה.
Gutom na ako. | אני כבר רעב.
Ngumiti ang katrabaho kong si Dan. | דן מהעבודה חייך.
"Kilala ko siya. | ״אני מכיר אותה.
Lagi siyang nakakalimot. | היא תמיד שוכחת.
May masarap na kainan sa kanto. | יש מסעדה טובה בפינה.
Halikayo, kumain tayo!" | בואו, נאכל!״
"Tayo? Sigurado ka ba? | ״אנחנו? אתה בטוח?
Kasama ba ako sa 'tayo' na iyan?" | אני בתוך ה״אנחנו״ הזה?״
"Oo naman. | ״ברור.
Ikaw ang magbabayad!" | אתה משלם!״`,
    shadowingSentenceIndices: [2, 5, 13, 20],
    speakingPromptL1: 'ספרו על תוכנית שהשתבשה: מי הזמין, מי בא ומי לא.',
    speakingCues: ['tayo', 'kami', 'kakain', 'sa labas', 'kasama'],
  },
  {
    id: 'na-late-ako',
    fromStage: 10,
    title: 'Na-late ako!',
    speakerId: 'fil-f',
    text: `
Na-late ako kanina. | איחרתי היום.
Hindi nag-alarm ang phone ko | הטלפון לא צלצל
dahil hindi ko na-charge kagabi. | כי לא הטענתי אותו אתמול בלילה.
Nag-text ako sa boss ko: | סימסתי לבוס:
"Sir, sorry po, male-late po ako." | ״סליחה, אני אאחר.״
Nag-send siya ng emoji na galit. | הוא שלח אימוג׳י כועס.
Nag-book ako ng kotse sa app, | הזמנתי רכב באפליקציה,
pero nag-cancel ang driver. | אבל הנהג ביטל.
Nag-book ulit ako. | הזמנתי שוב.
Grabe ang traffic! | הפקק היה נורא!
Dalawampung minuto kami | עשרים דקות עמדנו
sa isang kanto. | בפינה אחת.
"Kuya, baka puwede pong mag-shortcut?" | ״אחי, אולי אפשר קיצור דרך?״
"Sige po, susubukan ko," | ״בסדר, אנסה״,
sagot ng driver. | ענה הנהג.
Sarado ang kalsada | הכביש היה סגור
sa harap ng palengke. | מול השוק.
Bumaba ako at tumakbo. | ירדתי ורצתי.
Basâ na sa pawis ang damit ko. | הבגדים שלי כבר רטובים מזיעה.
Alas-diyes y medya na | כבר עשר וחצי
nang dumating ako sa opisina. | כשהגעתי למשרד.
Madilim. Walang tao. | חשוך. אין אף אחד.
Nasaan ang lahat? | איפה כולם?
Tahimik ang buong opisina. | כל המשרד שקט.
Nag-check ako ng email. | בדקתי את המייל.
"Holiday po ngayon. | ״היום חג.
Walang pasok. Enjoy!" | אין עבודה. תיהנו!״
Nag-message ako sa boss ko: | כתבתי לבוס:
"Sir, bakit po kayo nagalit kanina?" | ״למה כעסת קודם?״
"Kasi ginising mo ako! | ״כי הערת אותי!
Holiday ngayon, 'di ba?" | היום חג, לא?״
Umupo ako | התיישבתי
at tumawa nang mag-isa. | וצחקתי לבד.
Nag-order ako ng kape sa app. | הזמנתי קפה באפליקציה.
"Sorry po, closed po kami," | ״סליחה, אנחנו סגורים״,
sabi ng app. | אמרה האפליקציה.
Siyempre, holiday rin sila. | ברור, גם להם יש חג.`,
    shadowingSentenceIndices: [0, 4, 9, 18],
    speakingPromptL1: 'ספרו על יום שאיחרתם בו: למה, במה נסעתם ומה גיליתם כשהגעתם.',
    speakingCues: ['na-late ako', 'nag-text ako', 'ang traffic', 'tumakbo ako', 'ang boss'],
  },
  {
    id: 'joy-at-miriam',
    fromStage: 11,
    title: 'Si Ate Joy at si Lola Miriam',
    speakerId: 'fil-f',
    text: `
Caregiver sa Israel si Ate Joy. | ג׳וי היא מטפלת בישראל.
Inaalagaan niya si Lola Miriam. | היא מטפלת בסבתא מרים.
Nakatira sila sa Haifa, | הן גרות בחיפה,
malapit sa dagat. | ליד הים.
Diretso magsalita si Lola Miriam. | סבתא מרים מדברת ישר.
"Joy, maalat ang sopas! | ״ג׳וי, המרק מלוח!
Ano ba ito, dagat?" | מה זה, הים?״
Noong una, | בהתחלה
umiiyak si Joy sa kuwarto niya. | ג׳וי הייתה בוכה בחדר שלה.
Akala niya, galit ang matanda. | היא חשבה שהזקנה כועסת.
Sa Pilipinas, | בפיליפינים
sasabihin lang ng tao: | אדם רק יאמר:
"Medyo maalat po yata." | ״אולי זה קצת מלוח.״
"Hindi siya galit, Joy," | ״היא לא כועסת, ג׳וי״,
paliwanag ng anak na si Dani. | הסביר הבן דני.
"Ganyan talaga si Nanay. | ״כזאת אמא.
Kapag tahimik siya, | כשהיא שותקת,
doon ka mag-alala." | אז תדאגי.״
Isang gabi, | ערב אחד
nagluto si Joy ng adobo. | ג׳וי בישלה אדובו.
Tinikman ito ni Lola Miriam. | סבתא מרים טעמה אותו.
Tahimik siya. | היא שתקה.
Kinabahan si Joy. | ג׳וי נלחצה.
"Lola, okey lang po ba?" | ״סבתא, זה בסדר?״
Walang sagot. | אין תשובה.
Kumuha ng papel si Lola Miriam | סבתא מרים לקחה דף
at nagsulat ng ilang salita. | וכתבה כמה מילים.
Tinulungan siya ni Dani kanina. | דני עזר לה קודם.
Binasa niya nang dahan-dahan: | היא קראה לאט-לאט:
"Masarap po. | ״טעים.
Salamat po, anak." | תודה, ילדה שלי.״
Natawa si Joy, | ג׳וי צחקה,
at umiyak din siya. | וגם בכתה.
"Lola, mas matanda po kayo! | ״סבתא, את מבוגרת יותר!
Hindi po kayo nagpo-po sa akin." | את לא צריכה לומר לי פו.״
"Sa bahay na ito, ako ang boss," | ״בבית הזה אני הבוס״,
sabi ni Lola Miriam. | אמרה סבתא מרים.
"At maalat pa rin ang sopas mo!" | ״והמרק שלך עדיין מלוח!״`,
    shadowingSentenceIndices: [0, 3, 12, 17],
    speakingPromptL1: 'ספרו על שני אנשים שמדברים אחרת: אחד ישר ואחד בעדינות. מה קרה ביניהם?',
    speakingCues: ['diretso', 'tahimik', 'maalat', 'medyo', 'salamat po'],
  },
]

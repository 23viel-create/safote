import { advancedPassages } from './passageSourcesAdvanced'

export interface PassageSource {
  id: string
  fromStage: number
  title: string
  speakerId: string
  /**
   * One phrase in a line: `text | meaning`. Marks come from the word table; a word is marked here
   * only where the same letters have a second reading (`basâ`, `punô`).
   */
  text: string
  shadowingSentenceIndices: number[]
  speakingPromptL1: string
  speakingCues: string[]
}

export const passageSources: readonly PassageSource[] = [
  {
    id: 'aling-nena',
    fromStage: 1,
    title: 'Ang kape ni Aling Nena',
    speakerId: 'fil-f',
    text: `
Ako si Marco. | אני מרקו.
Nakatira ako sa Maynila. | אני גר במנילה.
Tuwing umaga, | בכל בוקר
bumibili ako ng kape | אני קונה קפה
kay Aling Nena. | אצל אלינג ננה.
Maliit ang tindahan niya, | החנות שלה קטנה,
pero masarap ang kape. | אבל הקפה טעים.
"Magandang umaga po!" | ״בוקר טוב!״
sabi ko. | אני אומר.
"Magandang umaga, Marco! | ״בוקר טוב, מרקו!
Kape at tinapay ulit?" | שוב קפה ולחם?״
"Opo. Salamat po." | ״כן. תודה.״
May pusa sa tindahan. | יש חתול בחנות.
Puti ang pusa | החתול לבן
at natutulog siya | והוא ישן
sa upuan ko. | על הכיסא שלי.
"Kaninong pusa po ito?" | ״של מי החתול הזה?״
"Hindi ko alam. | ״אני לא יודעת.
Pumupunta siya rito | הוא בא לכאן
araw-araw. | כל יום.
Umiinom siya ng tubig, | הוא שותה מים,
kumakain ng isda, | אוכל דג
at natutulog. | וישן.
Kilala siya ng lahat | כולם מכירים אותו
dito sa amin." | כאן אצלנו.״
Tiningnan ko ang pusa. | הסתכלתי על החתול.
Tiningnan din ako ng pusa. | וגם החתול הסתכל עליי.
"Sige po, nakatayo na lang ako," | ״בסדר, אני פשוט אעמוד״,
sabi ko. | אמרתי.
Mainit ang kape at mabango. | הקפה חם וריחני.
Tahimik ang kalye. | הרחוב שקט.
Ininom ko ang kape | שתיתי את הקפה
at kinain ko ang tinapay. | ואכלתי את הלחם.
Alas-otso na. | כבר שמונה.
Gumising ang pusa at lumabas. | החתול התעורר ויצא.
Parang may trabaho rin siya. | כאילו גם לו יש עבודה.
"Magkano po ang kape?" | ״כמה עולה הקפה?״
"Bente pesos lang." | ״רק עשרים פסו.״
"Eh ang isda po ng pusa?" | ״ומה עם הדג של החתול?״
Tumawa si Aling Nena. | אלינג ננה צחקה.
"Libre ang isda niya. | ״הדג שלו בחינם.
Siya ang may-ari ng tindahan!" | הוא בעל החנות!״`,
    shadowingSentenceIndices: [0, 1, 11, 21],
    speakingPromptL1: 'ספרו על מקום קבוע שלכם: מתי אתם באים, מה אתם קונים ומי עוד שם.',
    speakingCues: ['tuwing umaga', 'ang kape', 'ang tindahan', 'masarap', 'bumibili ako'],
  },
  {
    id: 'lola-sa-palengke',
    fromStage: 2,
    title: 'Sa palengke kasama si Lola',
    speakerId: 'fil-m',
    text: `
Sabado ngayon | היום שבת
at alas-siyete na ng umaga. | וכבר שבע בבוקר.
Kasama ko si Lola sa palengke. | אני עם סבתא בשוק.
Pitumpung taon na siya, | היא כבר בת שבעים,
pero mas malakas pa sa akin. | אבל חזקה יותר ממני.
"Magkano po ang mangga?" | ״כמה עולה המנגו?״
tanong ko. | אני שואל.
"Singkuwenta pesos ang isang kilo," | ״חמישים פסו לקילו״,
sagot ng tindera. | עונה המוכרת.
"Ang mahal naman!" | ״כמה יקר!״
sabi ni Lola. | אומרת סבתא.
"Kuwarenta na lang po ba?" | ״אולי ארבעים?״
Ngumiti ang tindera. | המוכרת חייכה.
"Sige po, Lola. Kuwarenta." | ״בסדר, סבתא. ארבעים.״
Bumili kami ng dalawang kilo. | קנינו שני קילו.
Walumpung piso iyon. | זה שמונים פסו.
Bumili rin kami ng isda, | קנינו גם דג,
tatlong itlog | שלוש ביצים
at isang tinapay. | ולחם אחד.
Binilang ni Lola ang pera. | סבתא ספרה את הכסף.
"Lola, may sandaan po ako," | ״סבתא, יש לי מאה״,
sabi ko. | אמרתי.
"Hindi. Ako ang magbabayad. | ״לא. אני אשלם.
Ikaw ang magbubuhat!" | אתה תסחב!״
Mabigat ang mga bag | התיקים כבדים
at mainit na ang araw. | והשמש כבר חמה.
"Lola, sumakay na po tayo ng jeep." | ״סבתא, בואי ניסע בג׳יפ.״
"Malapit lang ang bahay! | ״הבית ממש קרוב!
Limang minuto lang." | רק חמש דקות.״
Naglakad kami | הלכנו
nang dalawampung minuto. | עשרים דקות.
Sa bahay, | בבית
kinain ni Lola ang isang mangga. | סבתא אכלה מנגו אחד.
"Matamis!" sabi niya. | ״מתוק!״, אמרה.
"Bukas, babalik tayo | ״מחר נחזור
at bibili ng tatlong kilo." | ונקנה שלושה קילו.״
"Lola, Linggo po bukas. | ״סבתא, מחר יום ראשון.
Sarado ang palengke." | השוק סגור.״
"Salamat naman," | ״איזה מזל״,
sabi ng likod ko. | אמר הגב שלי.`,
    shadowingSentenceIndices: [1, 7, 12, 19],
    speakingPromptL1: 'ספרו על קנייה בשוק: מה קניתם, כמה זה עלה ומי סחב.',
    speakingCues: ['ang palengke', 'magkano', 'pesos', 'isang kilo', 'bumili kami'],
  },
  {
    id: 'bayad-po',
    fromStage: 3,
    title: 'Bayad po!',
    speakerId: 'fil-f',
    text: `
Lunes ngayon | היום יום שני
at may pasok ako. | ואני עובדת.
Sumakay ako ng jeep | עליתי לג׳יפ
papuntang opisina. | למשרד.
Punô ang jeep | הג׳יפ מלא
at umuulan sa labas. | ובחוץ יורד גשם.
Nakaupo ako sa likod. | אני יושבת מאחור.
"Bayad po!" | ״תשלום!״
sabi ng isang lalaki. | אומר איש אחד.
Ibinigay niya sa akin ang pera. | הוא נתן לי את הכסף.
Ibinigay ko naman ito | ואני נתתי אותו
sa katabi ko. | למי שלידי.
Ganito sa jeep: | ככה זה בג׳יפ:
dumadaan ang bayad | הכסף עובר
mula sa likod papunta sa drayber. | מאחור אל הנהג.
Pagkatapos, bumabalik ang sukli. | אחר כך העודף חוזר.
"Sukli po ng bente!" | ״עודף מעשרים!״
Dumaan ang sukli | העודף עבר
sa sampung kamay, | בעשר ידיים,
at walang nawala. | ושום דבר לא אבד.
May batang babae sa tabi ko. | ילדה יושבת לידי.
Umiiyak siya | היא בוכה
dahil nawala ang payong niya. | כי המטרייה שלה אבדה.
"Kaninong payong ito?" | ״של מי המטרייה הזאת?״
tanong ng isang lola sa harap. | שואלת סבתא אחת מקדימה.
Dumaan ang payong | המטרייה עברה
mula sa harap papunta sa likod, | מקדימה לאחור,
kamay sa kamay. | מיד ליד.
"Akin po iyan!" | ״זאת שלי!״
sabi ng bata. | אמרה הילדה.
Tumawa ang lahat. | כולם צחקו.
"Para po!" sabi ko. | ״לעצור, בבקשה!״, אמרתי.
Bumaba ako | ירדתי
sa harap ng opisina. | מול המשרד.
Sa loob, | בפנים
tinanong ako ng kaibigan ko: | חברה שלי שאלה אותי:
"Bakit basâ ka? | ״למה את רטובה?
Nasaan ang payong mo?" | איפה המטרייה שלך?״
Naku! | אוי!
Nasa jeep pa ang payong ko. | המטרייה שלי עוד בג׳יפ.
Dumadaan siguro siya ngayon | אולי היא עוברת עכשיו
sa sampung kamay. | בעשר ידיים.`,
    shadowingSentenceIndices: [1, 3, 10, 13],
    speakingPromptL1: 'ספרו על נסיעה אחת: באיזה רכב, מי ישב לידכם ומה קרה.',
    speakingCues: ['sumakay ako', 'ang jeep', 'umuulan', 'ang payong', 'bumaba ako'],
  },
  {
    id: 'nagluto-si-ben',
    fromStage: 4,
    title: 'Nagluto si Ben',
    speakerId: 'fil-m',
    text: `
Nagluto si Ben ng hapunan | בן בישל ארוחת ערב
para sa nanay niya. | לאמא שלו.
Kaarawan niya ngayon. | היום יום ההולדת שלה.
Hindi marunong magluto si Ben, | בן לא יודע לבשל,
pero may cellphone siya. | אבל יש לו טלפון.
Nanood siya ng bidyo. | הוא צפה בסרטון.
"Madali lang ito!" sabi niya. | ״זה ממש קל!״, אמר.
Una, naghugas siya ng bigas. | קודם הוא שטף אורז.
Pagkatapos, naglagay siya ng tubig. | אחר כך שם מים.
Marami ang tubig. | הרבה מים.
Naghiwa siya ng sibuyas | הוא חתך בצל
at umiyak siya. | ובכה.
Nagprito siya ng isda. | הוא טיגן דג.
Tumawag ang kaibigan niya. | חבר שלו התקשר.
Nag-usap sila | הם דיברו
nang kalahating oras. | חצי שעה.
"Ano ang amoy na iyan?" | ״מה הריח הזה?״
tanong ng ate niya. | שאלה אחותו הגדולה.
Itim na ang isda. | הדג כבר שחור.
Basâ ang kanin, parang sopas. | האורז רטוב, כמו מרק.
Maitim ang usok sa kusina. | עשן שחור במטבח.
Alas-sais na. | כבר שש.
Darating na si Nanay! | אמא כבר מגיעה!
Naglinis sila ng kusina | הם ניקו את המטבח
at nagbukas ng bintana. | ופתחו חלון.
Pumasok si Nanay. | אמא נכנסה.
Umupo silang tatlo sa mesa. | שלושתם ישבו לשולחן.
"Nagluto ka ba, anak?" | ״בישלת, בן שלי?״
"Opo, Nanay. Pero..." | ״כן, אמא. אבל...״
Tinikman niya ang kanin. | היא טעמה את האורז.
Tinikman niya ang itim na isda. | היא טעמה את הדג השחור.
Tahimik ang lahat. | כולם שותקים.
"Masarap!" sabi niya. | ״טעים!״, אמרה.
"Magaling ka, anak. | ״אתה מוצלח, בן שלי.
Ganito rin ako magluto | ככה גם אני בישלתי
noong bata pa ako." | כשהייתי צעירה.״
Pagkatapos, | אחר כך
kinuha niya ang telepono. | היא לקחה את הטלפון.
"Hello? Isang malaking pizza po," | ״הלו? פיצה אחת גדולה״,
sabi niya. | אמרה.`,
    shadowingSentenceIndices: [0, 2, 5, 12],
    speakingPromptL1: 'ספרו על משהו שבישלתם ולא יצא טוב: מה שמתם, מה קרה ומה אכלתם בסוף.',
    speakingCues: ['nagluto ako', 'ang kanin', 'ang isda', 'pagkatapos', 'masarap'],
  },
  {
    id: 'mang-tonyo',
    fromStage: 5,
    title: 'Kumakanta si Mang Tonyo',
    speakerId: 'fil-m',
    text: `
Kumanta kahapon ang kapitbahay namin, | השכן שלנו שר אתמול,
kumakanta siya ngayon, | הוא שר עכשיו,
at kakanta siya bukas. | והוא ישיר מחר.
Siya si Mang Tonyo. | זה מאנג טוניו.
Malakas ang boses niya, | הקול שלו חזק,
pero hindi maganda. | אבל לא יפה.
Mahal niya ang karaoke. | הוא אוהב קריוקי.
Gabi na. | כבר לילה.
Tulog na ang mga bata sa kalye. | הילדים ברחוב כבר ישנים.
Nag-aaral ang ate ko | אחותי הגדולה לומדת
dahil may pagsusulit siya bukas. | כי יש לה מבחן מחר.
Hindi siya makatulog. | היא לא מצליחה לישון.
"Kausapin mo si Mang Tonyo," | ״תדבר עם מאנג טוניו״,
sabi niya sa akin. | אמרה לי.
Nahihiya ako. | אני מתבייש.
Matanda na si Mang Tonyo | מאנג טוניו כבר מבוגר,
at mabait siya sa amin. | והוא נחמד אלינו.
Pumunta ako sa bahay niya | הלכתי לבית שלו
at kumatok. | ודפקתי.
"Magandang gabi po. | ״ערב טוב.
Pasensya na po kayo." | סליחה על ההפרעה.״
"Pasok ka! Kumain ka na ba? | ״תיכנס! כבר אכלת?
Kumain ka muna!" | קודם תאכל!״
Kumain ako ng pansit | אכלתי פנסיט
at uminom ako ng tubig. | ושתיתי מים.
Magaling pala siyang magluto! | מתברר שהוא מבשל מצוין!
Hindi ko nasabi ang problema. | לא הצלחתי לומר מה הבעיה.
"Gusto mo bang kumanta?" | ״אתה רוצה לשיר?״
tanong niya. | שאל.
Kumanta ako ng isang kanta. | שרתי שיר אחד.
Pagkatapos, kumanta kami | אחר כך שרנו
ng sampung kanta. | עשרה שירים.
Alas-dose na, umuwi ako. | כבר שתים עשרה, חזרתי הביתה.
Nakatayo si Ate sa pinto. | אחותי עמדה בדלת.
"Kinausap mo ba siya?" | ״דיברת איתו?״
"Oo. Babalik ako roon bukas." | ״כן. אני חוזר לשם מחר.״
"Bakit?" | ״למה?״
"Ako ang unang kakanta." | ״אני הראשון ששר.״`,
    shadowingSentenceIndices: [0, 2, 6, 14],
    speakingPromptL1: 'ספרו על שכן רועש: מה הוא עושה, מתי, ואיך דיברתם איתו.',
    speakingCues: ['ang kapitbahay', 'kumakanta', 'gabi na', 'nahihiya ako', 'pumunta ako'],
  },
  ...advancedPassages,
]

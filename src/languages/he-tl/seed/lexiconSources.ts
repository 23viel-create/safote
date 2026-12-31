import type { SpokenForm } from '../../../engine/types'
import { soundOf } from '../sounds'
import { plain } from '../tuldik'
import { textSlug } from './audioPaths'
import { advancedRows } from './lexiconSourcesAdvanced'

export type TrapTag =
  | 'false_friend'
  | 'linker'
  | 'focus'
  | 'aspect'
  | 'pronoun'
  | 'small_words'
  | 'stress'
  | 'final_stop'
  | 'sound_spelling'
  | 'number'
  | 'social_formula'
  | 'taglish'
  | 'discourse'

export interface LexiconEntry {
  id: string
  /** As it is printed. */
  text: string
  /** With its marks. */
  marked: string
  heard: SpokenForm
  trap?: TrapTag
  meaningL1: string
  tipL1: string
  example: string
  categories: readonly [string, string]
  answer: 0 | 1
  tier: 1 | 2 | 3
}

/** `text with marks | trap | meaning | tip | example | category/category | which of them` */
const firstRows = `
salámat | social_formula | תודה | למבוגר ולזר מוסיפים {po}: {salamat po}. | Salamat po, Lola. | נימוס/כעס | 0
po | social_formula | מילת כבוד, במשפט של מי שמדבר למבוגר | אין לה תרגום. שמים אותה אחרי המילה הראשונה. | Kumusta po kayo? | כבוד/כעס | 0
opò | final_stop | כן (בנימוס) | {oo} לחבר, {opo} לכל מי שמבוגר ממך. הסוף נעצר בגרון. | Opo, tapos na po. | הסכמה/סירוב | 0
óo | | כן (לחבר) | שתי הברות נפרדות: אוֹ-אוֹ. | Oo, sige. | הסכמה/סירוב | 0
hindî | final_stop | לא | ״לא נכון״ ו״לא עושה״. ״אין״ הוא {wala}. | Hindi ko alam. | הסכמה/סירוב | 1
magandáng umága | linker | בוקר טוב | {maganda} + {ng} + {umaga}: מילה במילה ״בוקר יפה״. | Magandang umaga po, Tita. | בוקר/ערב | 0
magandáng gabí | linker | ערב טוב, לילה טוב | גם כשנפגשים וגם כשנפרדים. | Magandang gabi po. | בוקר/ערב | 1
kumustá | sound_spelling | מה שלומך | מהספרדית {cómo está}, במילה אחת. | Kumusta ka? | פגישה/פרידה | 0
síge | social_formula | בסדר, יאללה | גם ״להתראות״ בסוף שיחה. | Sige, bukas na lang. | הסכמה/סירוב | 0
pasénsya na | social_formula | סליחה, תסלחו לי | מילה במילה ״סבלנות״. אומרים כך גם כשמסרבים. | Pasensya na po, wala na. | להתנצל/לברך | 0
kúya | social_formula | אח גדול, וגם פנייה לגבר | כך פונים לנהג ולמוכר, גם בלי קרבה. | Kuya, magkano ito? | אדם/חפץ | 0
áte | social_formula | אחות גדולה, וגם פנייה לאישה | פנייה חמה למוכרת, למטפלת ולשכנה. | Ate, isang kape po. | אדם/חפץ | 0
anák | stress | בן, בת | הילד של מישהו. ילד סתם הוא {bata}. | May dalawang anak siya. | משפחה/עבודה | 0
nánay | social_formula | אמא | בלי {ang}: שם של אדם מקבל {si}, {ni} או {kay}. | Nasa bahay si Nanay. | משפחה/עבודה | 0
tátay | social_formula | אבא | גם {Papa} ו-{Daddy} נפוצים. | Nasa trabaho si Tatay. | משפחה/עבודה | 0
lólo | social_formula | סבא | גם פנייה לגבר זקן שלא מכירים. | Malakas pa si Lolo. | משפחה/עבודה | 0
lóla | social_formula | סבתא | {Lola} עם {po}, תמיד. | Lola, kumain na po ba kayo? | משפחה/עבודה | 0
batà | final_stop | ילד, ילדה | ההטעמה על ההתחלה, ורק הסוף נעצר בגרון. | Natutulog ang bata. | אדם/חפץ | 0
kaibígan | | חבר, חברה | אותה מילה לזכר ולנקבה. | Kaibigan ko si Ben. | אדם/חפץ | 0
táo | | אדם, איש | שתי הברות: טַה-אוֹ. ״אין אף אחד״ הוא {walang tao}. | Maraming tao sa palengke. | אדם/חפץ | 0
báhay | | בית | {y} בסוף היא י׳, כמו ב״חי״. | Malaki ang bahay nila. | מבנה/חיה | 0
túbig | | מים | יחיד, לא רבים כמו בעברית. | Malamig ang tubig. | לשתות/ללבוש | 0
kapé | stress | קפה | ההטעמה בסוף. | Gusto ko ng mainit na kape. | לשתות/ללבוש | 0
kánin | sound_spelling | אורז מבושל | אורז לא מבושל הוא {bigas}. לכל שלב יש מילה. | Masarap ang kanin. | אוכל/בגד | 0
bigás | stress | אורז לפני הבישול | על הצלחת הוא כבר {kanin}. | Bumili ako ng bigas. | אוכל/בגד | 0
tinápay | | לחם | חם מהמאפייה בכל בוקר: {pandesal}, לחמנייה. | Mainit pa ang tinapay. | אוכל/בגד | 0
isdâ | final_stop | דג | ההטעמה והעצירה, שתיהן בסוף. | Kumakain ng isda ang pusa. | אוכל/בגד | 0
manggá | stress | מנגו | {ngg}: קודם {ng} ואחריה {g}. | Matamis ang mangga. | אוכל/בגד | 0
úlam | | התוספת שאוכלים עם האורז | בעברית אין מילה כזאת: הדג, הבשר או הירק. | Ano ang ulam natin? | אוכל/בגד | 0
pagkáin | aspect | אוכל | {pag-} הופך את השורש {kain} לשם. | Maraming pagkain sa mesa. | אוכל/בגד | 0
paléngke | | שוק | מתמקחים בחיוך, עם {po}. | Kasama ko si Lola sa palengke. | לקנות/לישון | 0
tindáhan | | חנות קטנה | {tinda}, סחורה, עם {-han} של מקום. | Sarado na ang tindahan. | לקנות/לישון | 0
péra | | כסף | גם מגיע מספרדית. ״יש לי כסף״: {may pera ako}. | Wala akong pera. | לשלם/לאכול | 0
píso | number | פסו, המטבע | אחרי מספר מספרדית אומרים {pesos}: {bente pesos}. | Isang piso na lang. | כסף/זמן | 0
magkáno | number | כמה זה עולה | רק למחיר. לכמות אומרים {ilan}. | Magkano po ang isda? | מחיר/מקום | 0
ilán | number | כמה (לספירה) | אחריה דבק: {ilang bata}. למחיר יש {magkano}. | Ilan ang anak mo? | כמות/מקום | 0
isá | number | אחת, אחד | לפני שם עצם: {isang bata}, גם במובן ״איזה ילד אחד״. | Isa lang po. | מספר/צבע | 0
dalawá | number | שתיים, שניים | לפני שם עצם: {dalawang kilo}. | Dalawa ang aso namin. | מספר/צבע | 0
tatló | number | שלוש | בשעון אומרים {tres}. | Tatlo ang anak niya. | מספר/צבע | 0
ápat | number | ארבע | אחרי {t} בא {na}: {apat na kilo}. | Apat na itlog po. | מספר/צבע | 0
limá | number | חמש | לפני שם עצם: {limang minuto}. בשעון אומרים {singko}. | Limang minuto lang. | מספר/צבע | 0
ánim | number | שש | אחרי {m} בא {na}. | Anim na araw. | מספר/צבע | 0
pitó | stress | שבע | הטעמה בסוף. עם הטעמה בהתחלה זו משרוקית. | Pito ang pusa ni Lola. | מספר/צבע | 0
waló | number | שמונה | בשעון אומרים {otso}. | Walo kami sa bahay. | מספר/צבע | 0
siyám | number | תשע | בדיבור מהיר נשמע כמו {syam}. | Siyam na taon na siya. | מספר/צבע | 0
sampû | number | עשר | מ-{isa} ו-{pu}. ההמשך: {dalawampu}, {tatlumpu}. | Sampu ang mangga ko. | מספר/צבע | 0
sandaán | number | מאה | {sang} ו-{daan}. {daan} לבדה היא גם ״דרך״. | Sandaan po ang bayad. | מספר/צבע | 0
bénte | number | עשרים (כסף ושעות) | מהספרדית {veinte}. לספירת אנשים אומרים {dalawampu}. | Bente pesos po. | מספר/צבע | 0
singkuwénta | number | חמישים (כסף) | מהספרדית {cincuenta}. | Singkuwenta pesos lang. | מספר/צבע | 0
óras | | שעה, זמן | {anong oras} היא ״מה השעה״. | Wala akong oras. | זמן/מקום | 0
alás-ótso | number | שמונה (בשעון) | {alas-} ומספר ספרדי. רק לאחת אומרים {ala-una}. | Alas-otso na po. | זמן/מקום | 0
umága | | בוקר | {bukas ng umaga} הוא מחר בבוקר. | Alas-siyete na ng umaga. | זמן/מקום | 0
hápon | | אחר הצהריים | עם הטעמה בסוף, {Hapon} היא יפן. | Darating siya sa hapon. | זמן/מקום | 0
gabí | stress | ערב, לילה | אותה מילה לערב וללילה. | Gabi na, uwi na tayo. | זמן/מקום | 0
ngayón | sound_spelling | עכשיו, היום | {ng} בראש המילה: שרים ״סינג־אלונג״ וזורקים את ההתחלה. | Umuulan ngayon. | עכשיו/אתמול | 0
búkas | stress | מחר | הטעמה בהתחלה. עם הטעמה בסוף זה ״פתוח״. | Aalis kami bukas. | זמן/מקום | 0
kahápon | | אתמול | בפנים מסתתר {hapon}. | Umuwi siya kahapon. | זמן/מקום | 0
áraw | | יום, וגם שמש | {araw-araw} הוא כל יום. | Mainit ang araw. | זמן/אוכל | 0
Lúnes | number | יום שני | ימי השבוע מספרדית, כמו {lunes}. | May pasok ako sa Lunes. | זמן/מקום | 0
Sábado | number | שבת | כמעט כמו בעברית, דרך ספרדית. | Sabado na bukas. | זמן/מקום | 0
Linggó | number | יום ראשון, וגם שבוע | מהמילה הספרדית לאלוהים. {isang linggo} הוא שבוע. | Sarado kami sa Linggo. | זמן/מקום | 0
Mártes | number | יום שלישי | מספרדית, {martes}. | May pasok ako sa Martes. | זמן/מקום | 0
Miyérkoles | number | יום רביעי | ספרדית {miércoles}. כותבים גם {Miyerkules}. | Sarado sila sa Miyerkoles. | זמן/מקום | 0
Huwébes | number | יום חמישי | ספרדית {jueves}, וה-{j} נשמעת ה׳. | Babalik siya sa Huwebes. | זמן/מקום | 0
Biyérnes | number | יום שישי | ספרדית {viernes}, וה-{v} נעשתה {b}. | Uuwi ako sa Biyernes. | זמן/מקום | 0
dalawampû | number | עשרים (כשסופרים) | {dalawa}, מחבר ו-{pu}. לכסף ולשעות אומרים {bente}. | Dalawampu ang bata sa klase. | מספר/צבע | 0
títo | social_formula | דוד | גם פנייה לחבר של ההורים. | Kumusta po kayo, Tito? | משפחה/עבודה | 0
títa | social_formula | דודה | גם פנייה לאמא של חבר, בלי קרבה. | Tita, kumain na po ba kayo? | משפחה/עבודה | 0
anó | | מה | לפני שם עצם: {anong oras}. | Ano ito? | לשאול/לענות | 0
síno | | מי | ״של מי״ הוא {kanino}. | Sino ang kasama mo? | לשאול/לענות | 0
saán | | איפה, לאן | לפעולה. ״איפה נמצא״ הוא {nasaan}. | Saan ka pupunta? | לשאול/לענות | 0
bákit | | למה | התשובה מתחילה ב-{kasi} או {dahil}. | Bakit ka umiiyak? | לשאול/לענות | 0
itó | pronoun | זה, זאת | ליד מי שמדבר. {iyan} לידך, {iyon} שם רחוק. | Magkano po ito? | קרוב/רחוק | 0
may | | יש | אין פועל ״להיות בעל״: {may payong ako}, כמו ״יש לי״. | May tubig ba? | יש/אין | 0
walâ | final_stop | אין | לפני שם עצם: {walang tubig}. | Wala na ang keyk. | יש/אין | 1
ang | focus | המילה שמסמנת על מה מדברים | כשהפועל אומר מה נעשה, היא עושה את העבודה של ״את״. | Kinain ko ang mangga. | דקדוק/אוכל | 0
magandá | linker | יפה | לפני שם עצם: {magandang}. | Maganda ang damit mo. | יפה/מכוער | 0
masaráp | linker | טעים | אחרי {p} בא {na}: {masarap na kape}. | Masarap ang ulam. | טעם/צבע | 0
malakí | linker | גדול | לפני שם עצם: {malaking bahay}. | Malaki na ang anak mo. | גודל/טעם | 0
maliít | linker | קטן | אחרי {t} בא {na}. | Maliit ang kuwarto ko. | גודל/טעם | 0
maínit | linker | חם | גם לאוכל וגם למזג אוויר. | Mainit ngayon. | חום/גודל | 0
malamíg | linker | קר | {lamig} הוא קור, {ma-} הופך לתואר. | Malamig na ang kape. | חום/גודל | 0
mahál | stress | יקר, וגם אהוב | בדיוק כמו ״יקר״ בעברית. | Mahal ang isda ngayon. | מחיר/צבע | 0
múra | | זול | ההפך מ-{mahal} במובן של מחיר. | Mura ang mangga rito. | מחיר/צבע | 0
magalíng | linker | מוצלח, טוב במשהו | {magaling} הוא גם ״כל הכבוד״. | Magaling kang magluto. | לשבח/לכעוס | 0
mabaít | linker | טוב לב, נחמד | על אנשים. על דברים אומרים {maganda}. | Mabait ang guro namin. | אופי/צבע | 0
pagód | stress | עייף | {pagod ako}, בלי {ma-}. | Pagod na ako. | הרגשה/צבע | 0
gutóm | stress | רעב | הטעמה בסוף. בהתחלה זה ״רעב״ כשם עצם. | Gutom na ba kayo? | הרגשה/צבע | 0
gustó | stress | רוצה, אוהב | מהספרדית, ובלי נטייה. מי שרוצה הוא {ko}, לא {ako}. | Gusto ko ng tubig. | לרצות/לשכוח | 0
kumáin | aspect | אכל, לאכול | {-um-} אחרי העיצור הראשון של השורש. | Kumain na ako. | לאכול/לישון | 0
uminóm | aspect | שתה, לשתות | השורש מתחיל בתנועה, ולכן {um-} פשוט לפניו. | Uminom ka ng tubig. | לשתות/לישון | 0
matúlog | aspect | לישון | עבר {natulog}, עכשיו {natutulog}. | Gusto kong matulog. | לישון/לעבוד | 0
maglutò | aspect | לבשל | {nagluto}, {nagluluto}, {magluluto}: השורש לא זז. | Marunong siyang magluto. | לבשל/לישון | 0
magtrabáho | aspect | לעבוד | שורש ספרדי, {trabajo}, בתבנית טגלוג. | Nagtatrabaho ako sa bangko. | לעבוד/לנוח | 0
pumuntá | aspect | הלך, נסע | עתיד {pupunta}, בלי {-um-}. | Pumunta kami sa dagat. | ללכת/לישון | 0
umuwî | final_stop | חזר הביתה | ״הביתה״ כבר בפנים. {umuwi sa bahay} מיותר. | Umuwi na si Kuya. | לחזור/לאכול | 0
bumilí | aspect | קנה, לקנות | ״קנה את״ הוא {binili}. | Bumili ako ng tinapay. | לקנות/לישון | 0
magbáyad | aspect | לשלם | בג׳יפ קוראים {bayad po!} ומעבירים את הכסף הלאה. | Magbabayad po ako. | לשלם/לישון | 0
sumakáy | aspect | עלה לרכב, נסע ב | לאוטובוס, לג׳יפ וגם לסוס. | Sumakay kami ng jeep. | לנסוע/לאכול | 0
sandalî | final_stop | רגע | {sandali lang po} מבקש לחכות, בנימוס. | Sandali lang po. | זמן/מקום | 0
sílya | | כיסא | מהספרדית {silla}. נפוץ גם {upuan}, ״מקום שיושבים״. | Nasa kuwarto ang silya. | רהיט/בגד | 0
mésa | | שולחן | ספרדית, כמעט בלי שינוי. | Nasa mesa ang susi. | רהיט/בגד | 0
kutsára | sound_spelling | כף | {ts} היא צ׳: ״קוצ׳ארה״. | Kutsara at tinidor po. | מטבח/רחוב | 0
báso | | כוס | בספרדית {vaso}. אוכלים עם {plato}, שותים מ-{baso}. | Isang basong tubig po. | מטבח/רחוב | 0
kuwárto | sound_spelling | חדר | ספרדית {cuarto} בכתיב מקומי. | Malinis ang kuwarto. | בית/רחוב | 0
jeep | | ג׳יפני, רכב שיתופי | יורדים בקריאה {para po!} | Puno ang jeep. | תחבורה/אוכל | 0
`

const bySection = [firstRows, ...advancedRows]

export const lexiconSources: readonly LexiconEntry[] = bySection.flatMap((rows, i) =>
  rows
    .trim()
    .split('\n')
    .map((row) => {
      const [marked, trap, meaningL1, tipL1, example, categories, answer] = row.split('|').map((cell) => cell.trim()) as [
        string, string, string, string, string, string, string,
      ]
      const text = plain(marked)
      return {
        id: textSlug(text),
        text,
        marked,
        heard: { spoken: marked, soundL1: soundOf(marked) },
        ...(trap && { trap: trap as TrapTag }),
        meaningL1,
        tipL1,
        example,
        categories: categories.split('/') as [string, string],
        answer: Number(answer) as 0 | 1,
        tier: (i + 1) as 1 | 2 | 3,
      }
    }),
)

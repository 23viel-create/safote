import type { SpokenForm } from '../../../engine/types'
import { type Dialect, lengthNote, soundOf } from '../sounds'
import { compoundOf, withDots } from '../spelling'
import { withoutArticle } from './articles'
import { textSlug } from './audioPaths'
import { advancedRows } from './lexiconSourcesAdvanced'

export type TrapTag =
  | 'false_friend'
  | 'gender_article'
  | 'number'
  | 'sound_spelling'
  | 'compound'
  | 'case_ending'
  | 'adjective_ending'
  | 'separable'
  | 'word_order'
  | 'spoken_past'
  | 'particle'
  | 'social_formula'
  | 'discourse'
  | 'spoken_form'
  | 'dach'

/** The words of the he-de pack. Every noun comes with `der`, `die` or `das`, never alone. */
export interface LexiconEntry {
  id: string
  text: string
  /** Where the word is at home, and so who says it. Absent means Germany. */
  dialect?: Dialect
  heard: SpokenForm
  /** What a long word is made of. */
  partsL1?: string
  trap?: TrapTag
  meaningL1: string
  tipL1: string
  example: string
  categories: readonly [string, string]
  answer: 0 | 1
  tier: 1 | 2 | 3
}

/**
 * `text | trap | meaning | tip | example | category/category | which of them`. After the text,
 * `@at` and `@ch` mark a word of Austria or Switzerland.
 */
const firstRows = `
hallo | social_formula | שלום, היי | מתאים כמעט לכולם. בחנות או במשרד רשמי עדיף {Guten Tag}. | Hallo, wie geht’s? | פגישה/פרידה | 0
guten Morgen | social_formula | בוקר טוב | עד עשר בערך. {guten} ולא {guter}: ״(אני מאחל לך) בוקר טוב״. | Guten Morgen, Frau Weber! | בוקר/ערב | 0
guten Tag | social_formula | שלום, יום טוב | {Tag} נשמע ״טָאק״: בסוף מילה {g} נעשית ק׳. | Guten Tag, ich habe eine Frage. | פגישה/פרידה | 0
guten Abend | social_formula | ערב טוב | {Abend} נשמע עם ט׳ בסוף. | Guten Abend, ein Tisch für zwei, bitte. | בוקר/ערב | 1
tschüss | social_formula | ביי | {tsch} היא צ׳. מתאים גם לזרים. רשמי יותר: {auf Wiedersehen}. | Tschüss, bis morgen! | פגישה/פרידה | 1
auf Wiedersehen | social_formula | להתראות | מילה במילה ״עד שנתראה שוב״. {w} היא ב׳ רפה. | Auf Wiedersehen, Herr Klein! | פגישה/פרידה | 1
danke | social_formula | תודה | לבדה, כתשובה להצעה, היא ״לא, תודה״. רוצים? {ja, gerne}. | Danke, sehr nett! | תודה/בקשה | 0
bitte | social_formula | בבקשה | גם לבקשה, גם תשובה לתודה, וגם ״מה אמרת?״ | Einen Kaffee, bitte. | תודה/בקשה | 1
Entschuldigung | social_formula | סליחה | פותחת כל פנייה לזר ברחוב. אחרי טעות אפשר גם {tut mir leid}. | Entschuldigung, wo ist der Bahnhof? | סליחה/תודה | 0
ja | | כן | {j} היא י׳. לא ״ג׳ה״. | Ja, gerne! | הסכמה/סירוב | 0
nein | sound_spelling | לא | {ei} היא אַי. | Nein, danke. | הסכמה/סירוב | 1
gerne | social_formula | בשמחה, ברצון | ״כן״ מנומס להצעה, וגם תשובה חמה לתודה. | Ja, gerne! | הסכמה/סירוב | 0
ich | sound_spelling | אני | ח׳ רכה מקדמת הפה, כמו לחישה בחיוך. לא ״איש״ ולא ״איק״. | Ich komme aus Israel. | אדם/חפץ | 0
Sie | social_formula | אתה, את, אתם (בנימוס) | עם אות גדולה תמיד. ככה פונים לכל מבוגר שלא מכירים. | Wie heißen Sie? | נימוס/חברות | 0
du | social_formula | אתה, את (לחבר) | לחברים, משפחה וילדים. לזר זה צורם. | Kommst du mit? | נימוס/חברות | 1
der Kaffee | gender_article | קפה | {der} הוא חלק מהמילה. לומדים ״דֶר-קָפֶה״ ביחד. | Der Kaffee ist heiß. | לשתות/ללבוש | 0
das Wasser | gender_article | מים | יחיד, ולא רבים כמו בעברית. {w} היא ב׳ רפה ו-{-er} היא אַ. | Das Wasser ist kalt. | לשתות/ללבוש | 0
die Milch | gender_article | חלב | בעברית זכר, וכאן {die}. {ch} אחרי עיצור רכה. | Die Milch ist im Kühlschrank. | לשתות/ללבוש | 0
das Brot | sound_spelling | לחם | ר׳ גרונית, כמו בעברית. {d} ו-{t} בסוף נשמעות אותו דבר. | Das Brot ist frisch. | אוכל/כלי | 0
das Brötchen | sound_spelling | לחמנייה | {-chen} מקטינה, ותמיד {das}. {ö}: לשון של אֶ, שפתיים של אוֹ. | Zwei Brötchen, bitte. | אוכל/כלי | 0
der Kuchen | sound_spelling | עוגה | אחרי {u}, ח׳ מהגרון. {Küchen} עם ח׳ רכה הם מטבחים. | Der Kuchen ist lecker. | אוכל/כלי | 0
der Apfel | gender_article | תפוח | {pf} הם פּ׳ ופ׳ ביחד. ברבים רק הנקודות משתנות: {Äpfel}. | Der Apfel ist rot. | אוכל/כלי | 0
der Tisch | gender_article | שולחן | זכר, כמו בעברית. | Das liegt auf dem Tisch. | רהיט/אוכל | 0
der Stuhl | sound_spelling | כיסא | {st} בהתחלה היא שְׁט. ה-{h} רק מאריכה. | Der Stuhl ist neu. | רהיט/אוכל | 0
die Tür | gender_article | דלת | {ü}: אמרו אִי, ועגלו שפתיים. {r} בסוף היא אַ קצרה. | Die Tür ist offen. | חלק של בית/אוכל | 0
das Fenster | gender_article | חלון | בעברית זכר, וכאן {das}. אין היגיון, יש צליל. | Mach das Fenster auf! | חלק של בית/אוכל | 0
das Haus | gender_article | בית (הבניין) | {zu Hause} הוא ״בבית״, {nach Hause} הוא ״הביתה״. | Das Haus ist groß. | מבנה/אוכל | 0
die Wohnung | gender_article | דירה | {-ung} תמיד {die}. | Die Wohnung ist klein. | מבנה/אוכל | 0
das Zimmer | gender_article | חדר | כמו ״צימר״ בגליל: אותה מילה. {z} היא צ׳ של ״צבע״. | Das Zimmer ist hell. | מבנה/אוכל | 0
die Straße | sound_spelling | רחוב | {ß} אומרת: ס׳, והתנועה לפניה ארוכה. בשווייץ כותבים {Strasse}. | Die Straße ist ruhig. | בחוץ/בפנים | 0
der Schlüssel | gender_article | מפתח | {ss} כפולה, ולכן {ü} קצרה. | Wo ist der Schlüssel? | חפץ/אדם | 0
das Buch | sound_spelling | ספר | {u} ארוכה וח׳ מהגרון. ברבים {Bücher}, והח׳ נעשית רכה. | Das Buch ist gut. | לקרוא/לאכול | 0
der Tag | sound_spelling | יום | ביחיד ״טָאק״. ברבים {Tage}, וה-{g} חוזרת. | Der Tag war lang. | זמן/מקום | 0
die Nacht | gender_article | לילה | בעברית זכר, וכאן {die}. | Gute Nacht! | חושך/אור | 0
die Zeit | sound_spelling | זמן | {z} היא צ׳, {ei} היא אַי: ״צַיט״. | Ich habe keine Zeit. | זמן/מקום | 0
heute | sound_spelling | היום | {eu} היא אוֹי. | Heute ist Montag. | עכשיו/לא עכשיו | 0
morgen | | מחר | באות קטנה ״מחר״. {der Morgen} באות גדולה הוא הבוקר. | Morgen habe ich Zeit. | עבר/עתיד | 1
gestern | | אתמול | {-ern} בסוף נשמעת ״אַן״. | Gestern war ich krank. | עבר/עתיד | 0
der Mann | case_ending | איש, גבר; בעל | {mein Mann} הוא ״בעלי״. כשעושים לו משהו: {den Mann}. | Der Mann sieht den Hund. | אדם/חפץ | 0
die Frau | gender_article | אישה | {meine Frau} היא ״אשתי״. לפני שם: ״גברת״. | Die Frau wohnt hier. | אדם/חפץ | 0
das Kind | gender_article | ילד, ילדה | {das}, גם כשזו ילדה. {d} בסוף נשמעת ט׳. | Das Kind schläft. | אדם/חפץ | 0
das Mädchen | sound_spelling | ילדה, נערה | {-chen} תמיד {das}, גם לילדה. ח׳ רכה. | Das Mädchen lacht. | אדם/חפץ | 0
der Freund | sound_spelling | חבר; בן זוג | {mein Freund} לרוב ״בן הזוג שלי״. חבר סתם: {ein Freund von mir}. | Ein Freund von mir kommt. | אדם/חפץ | 0
die Mutter | sound_spelling | אמא | {u} קצרה. שתי נקודות, {Mütter}, הן רבים. | Meine Mutter ruft an. | אישה/גבר | 0
der Vater | sound_spelling | אבא | {v} היא פ׳ רפה: ״פָאטַא״. | Mein Vater kocht gern. | אישה/גבר | 1
der Hund | sound_spelling | כלב | ״הוּנְט״. ברבים {Hunde}, וה-{d} חוזרת. | Der Hund schläft. | חי/לא חי | 0
die Katze | gender_article | חתול, חתולה | {die} גם לחתול. {tz} היא צ׳. | Die Katze ist weg. | חי/לא חי | 0
die Arbeit | gender_article | עבודה | נקבה, כמו בעברית. {zur Arbeit} הוא ״לעבודה״. | Ich gehe zur Arbeit. | עבודה/חופש | 0
das Geld | sound_spelling | כסף | {d} בסוף היא ט׳. בלי רבים. | Ich habe kein Geld dabei. | לשלם/לאכול | 0
der Bahnhof | gender_article | תחנת רכבת | {h} אחרי {a} רק מאריכה: ״בָּאן-הוֹף״. | Der Bahnhof ist da drüben. | תחבורה/אוכל | 0
der Zug | sound_spelling | רכבת | ״צוּק״: {z} היא צ׳, {g} בסוף היא ק׳. | Der Zug kommt gleich. | תחבורה/אוכל | 0
das Auto | gender_article | מכונית | מין סתמי: {das Auto}, {mit dem Auto}. | Das Auto ist neu. | תחבורה/אוכל | 0
gut | | טוב | {u} ארוכה. גם ״היטב״: {Sie kocht gut}. | Alles gut? | חיובי/שלילי | 0
groß | sound_spelling | גדול | {ß} אחרי תנועה ארוכה. | Berlin ist groß. | גדול/קטן | 0
klein | sound_spelling | קטן | {ei} היא אַי. | Die Küche ist klein. | גדול/קטן | 1
neu | sound_spelling | חדש | ״נוֹי״: {eu} היא אוֹי. | Ist das neu? | חדש/ישן | 0
alt | | ישן; זקן | גם לגיל: {Wie alt bist du?}, ״בן כמה אתה?״ | Das Haus ist alt. | חדש/ישן | 1
schön | sound_spelling | יפה | בלי הנקודות, {schon}, זה ״כבר״. שווה לדייק. | Das ist schön! | חיובי/שלילי | 0
teuer | sound_spelling | יקר | ״טוֹיַא״. | Das ist mir zu teuer. | יקר/זול | 0
billig | sound_spelling | זול | {-ig} בסוף נשמעת כמו ב-{ich}. גם ״זול״ במובן לא מחמיא. {günstig} יפה יותר. | Der Kaffee ist billig. | יקר/זול | 1
müde | sound_spelling | עייף | {ü} ארוכה. | Ich bin so müde. | גוף/בגד | 0
ich möchte | social_formula | הייתי רוצה | הבקשה הבטוחה בכל חנות. {ich will} נשמע כמו ילד בן ארבע. | Ich möchte einen Tee, bitte. | לבקש/לסרב | 0
wo | false_friend | איפה | לא ״מי״, למרות {who}. {w} היא ב׳ רפה: ״בוֹ״. | Wo ist die Toilette? | מקום/אדם | 0
wer | false_friend | מי | לא ״איפה״, למרות {where}. ״בֶאַ״. | Wer ist das? | מקום/אדם | 1
was | | מה | {a} קצרה ו-{w} היא ב׳ רפה. | Was ist das? | שאלה/תשובה | 0
hier | sound_spelling | כאן | {r} בסוף היא אַ: ״הִיאַ״. | Hier ist die Küche. | קרוב/רחוק | 0
mein | | שלי | מתאימה את עצמה לשם: {mein Hund}, {meine Katze}. | Mein Hund ist alt. | שלי/שלך | 0
ich heiße | social_formula | קוראים לי | פועל אחד: {Ich heiße Noa}. {ß} היא ס׳. | Ich heiße Noa. | שם/גיל | 0
der Hunger | | רעב | {Ich habe Hunger}: ״יש לי רעב״. גם {Durst}, צמא. | Ich habe Hunger. | גוף/בגד | 0
`

const numberRows = `
null | number | 0, אפס | {u} קצרה. בטלפון אומרים כל ספרה לבד. | Null Uhr ist Mitternacht. | פחות מחמש/יותר מחמש | 0
eins | number | 1, אחת (בספירה) | לפני שם: {ein Kaffee}, {eine Frau}. ובשעון {ein Uhr}. | Eins, zwei, drei! | פחות מחמש/יותר מחמש | 0
zwei | number | 2, שתיים | ״צְבַי״. בטלפון שומעים {zwo}, כדי שלא יישמע כמו {drei}. | Zwei Kaffee, bitte. | פחות מחמש/יותר מחמש | 0
drei | number | 3, שלוש | לא משתנה במין, כמו כל המספרים מ-2. | Drei Euro. | פחות מחמש/יותר מחמש | 0
vier | number | 4, ארבע | {v} היא פ׳ רפה, ו-{ie} היא אִי: ״פִיאַ״. | Vier Stühle. | פחות מחמש/יותר מחמש | 0
fünf | number | 5, חמש | שתי פ׳ רפות, ו-{ü} באמצע. | Fünf Minuten. | פחות מארבע/יותר מארבע | 1
sechs | number | 6, שש | {chs} היא קס: ״זֶקְס״. | Um sechs Uhr. | פחות מחמש/יותר מחמש | 1
sieben | number | 7, שבע | ז׳ בהתחלה. {ie} ארוכה. | Sieben Tage. | פחות מחמש/יותר מחמש | 1
acht | number | 8, שמונה | ח׳ מהגרון. | Um acht Uhr. | פחות מחמש/יותר מחמש | 1
neun | number | 9, תשע | ״נוֹין״. | Neun Euro. | פחות מחמש/יותר מחמש | 1
zehn | number | 10, עשר | {h} רק מאריכה. {-zehn} היא 13 עד 19. | Zehn Minuten. | פחות מחמש/יותר מחמש | 1
elf | number | 11, אחת עשרה | כמו שדון בסיפורים. | Elf Uhr. | פחות מעשר/יותר מעשר | 1
zwölf | number | 12, שתים עשרה | {ö} קצרה. | Zwölf Eier, bitte. | פחות מעשר/יותר מעשר | 1
dreizehn | number | 13, שלוש עשרה | {-zehn} ארוכה. {dreißig} הוא 30. | Dreizehn Euro. | פחות מעשרים/יותר מעשרים | 0
vierzehn | number | 14, ארבע עשרה | {vierzehn Tage} הם ״שבועיים״. עם {-zig} זה 40. | Vierzehn Tage. | פחות מעשרים/יותר מעשרים | 0
fünfzehn | number | 15, חמש עשרה | {fünfzig} הוא 50. | Fünfzehn Minuten. | פחות מעשרים/יותר מעשרים | 0
sechzehn | number | 16, שש עשרה | ה-{s} של {sechs} נופלת: {ch} רכה. | Sie ist sechzehn. | פחות מעשרים/יותר מעשרים | 0
siebzehn | number | 17, שבע עשרה | {-en} של {sieben} נופלת, ו-{b} היא פּ׳. | Siebzehn Uhr. | פחות מעשרים/יותר מעשרים | 0
achtzehn | number | 18, שמונה עשרה | {t} ו-{z} נפגשות, ושומעים רק צ׳. | Er ist achtzehn. | פחות מעשרים/יותר מעשרים | 0
neunzehn | number | 19, תשע עשרה | {neun} ועוד {zehn}. עם {-zig} זה 90. | Neunzehn Uhr. | פחות מעשרים/יותר מעשרים | 0
zwanzig | number | 20, עשרים | בסוף ח׳ רכה. באוסטריה ״צְבַאנְצִיק״. | Zwanzig Euro. | פחות מחמש עשרה/יותר מחמש עשרה | 1
einundzwanzig | number | 21, עשרים ואחת | הפוך: ״אחת ועשרים״. כתבו את הספרה השנייה רק אחרי שהכול נאמר. | Einundzwanzig Uhr. | פחות מחמישים/יותר מחמישים | 0
fünfundvierzig | number | 45, ארבעים וחמש | ״חמש וארבעים״. 54 הוא {vierundfünfzig}. | Fünfundvierzig Minuten. | פחות מחמישים/יותר מחמישים | 0
dreißig | number | 30, שלושים | היחידה עם {ß}: {-ßig}, ולא {-zig}. | Dreißig Grad. | פחות מחמישים/יותר מחמישים | 0
hundert | number | 100, מאה | {d} נשמעת, כי אחריה תנועה. | Hundert Gramm Käse. | פחות מחמישים/יותר מחמישים | 1
tausend | number | 1,000, אלף | בכתב נקודה ולא פסיק: {1.000}. ופסיק הוא שבר: {2,50}. | Tausend Dank! | פחות מחמישים/יותר מחמישים | 1
der Euro | number | אירו | ״אוֹירוֹ״. במחיר תמיד יחיד: {zwanzig Euro}. | Das macht zehn Euro. | כסף/זמן | 0
Was kostet das? | number | כמה זה עולה? | {was} היא ״מה״: שואלים ״מה עולה זה?״ | Was kostet das Brot? | מחיר/שעה | 0
Wie viel Uhr ist es? | number | מה השעה? | מילה במילה ״כמה שעון זה?״. {Uhr} היא ״אוּאַ״. | Entschuldigung, wie viel Uhr ist es? | מחיר/שעה | 1
halb acht | number | שבע וחצי (7:30) | ״חצי שמונה״: חצי הדרך אל שמונה. מי שמתרגם מגיע באיחור של שעה. | Der Film beginnt um halb acht. | לפני שמונה/אחרי שמונה | 0
Viertel nach acht | number | שמונה ורבע (8:15) | {nach} היא ״אחרי״. | Es ist Viertel nach acht. | לפני שמונה/אחרי שמונה | 1
Viertel vor acht | number | רבע לשמונה (7:45) | {vor} היא ״לפני״. | Es ist Viertel vor acht. | לפני שמונה/אחרי שמונה | 0
der Montag | number | יום שני | כל הימים {der}. ״ביום שני״ הוא {am Montag}. | Am Montag arbeite ich. | תחילת השבוע/סוף השבוע | 0
der Dienstag | number | יום שלישי | {ie} היא אִי ארוכה. | Am Dienstag habe ich Zeit. | תחילת השבוע/סוף השבוע | 0
der Mittwoch | number | יום רביעי | ״אמצע השבוע״, מילה במילה. | Bis Mittwoch! | תחילת השבוע/סוף השבוע | 0
der Donnerstag | number | יום חמישי | {Donner} הוא רעם. | Am Donnerstag ist Markt. | יום עבודה/סוף שבוע | 0
der Freitag | number | יום שישי | עדיין יום עבודה. {frei} היא ״פנוי, חופשי״. | Freitag um drei? | לפני שבת/אחרי שבת | 0
der Samstag | number | שבת | מ״שבת״ שלנו. בצפון אומרים {Sonnabend}. | Am Samstag schlafe ich lange. | יום עבודה/סוף שבוע | 1
der Sonntag | number | יום ראשון | יום המנוחה, והחנויות סגורות. | Am Sonntag ist alles zu. | יום עבודה/סוף שבוע | 1
`

const TAGS: Readonly<Record<string, Dialect>> = { at: 'de_at', ch: 'de_ch' }

/** Reads the rows of one tier. */
function readRows(rows: string, tier: 1 | 2 | 3): LexiconEntry[] {
  return rows
    .trim()
    .split('\n')
    .map((row) => {
      const cells = row.split('|').map((cell) => cell.trim())
      const [head, trap, meaningL1, tipL1, example, categories, answer] = cells
      if (cells.length !== 7) throw new Error(`Row "${head}" has ${cells.length} cells`)
      const [, text = '', region] = head!.match(/^([^@]+?)(?: @(at|ch))?$/)!
      const dialect = region ? TAGS[region] : undefined
      const word = withoutArticle(text)
      const noteL1 = word.includes(' ') ? undefined : lengthNote(word)
      const compound = compoundOf(word)
      return {
        id: textSlug(text),
        text,
        ...(dialect && { dialect }),
        heard: { spoken: withDots(text), soundL1: soundOf(text, dialect), ...(noteL1 && { noteL1 }) },
        ...(compound && { partsL1: compound.partsL1 }),
        ...(trap && { trap: trap as TrapTag }),
        meaningL1: meaningL1!,
        tipL1: tipL1!,
        example: example!,
        categories: categories!.split('/') as [string, string],
        answer: Number(answer) as 0 | 1,
        tier,
      }
    })
}

export const lexiconSources: readonly LexiconEntry[] = [
  ...readRows(firstRows, 1),
  ...readRows(numberRows, 1),
  ...readRows(advancedRows.tier2, 2),
  ...readRows(advancedRows.tier3, 3),
]

import type { SpokenForm } from '../../../engine/types'
import type { Dialect } from '../sounds'
import { soundOf } from '../sounds'
import { advancedRows } from './lexiconSourcesAdvanced'

export type TrapTag =
  | 'false_friend'
  | 'gender_flip'
  | 'number'
  | 'verb_shift'
  | 'ser_estar'
  | 'por_para'
  | 'sound_spelling'
  | 'stress'
  | 'verb_tense'
  | 'social_formula'
  | 'discourse'

/** The words of the he-es pack. Every noun comes with its article, so with its gender. */
export interface LexiconEntry {
  id: string
  text: string
  /** Where the word is at home, and so who says it. Absent means everywhere. */
  dialect?: Dialect
  heard: SpokenForm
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
 * `@ar` or `@es` marks a word of Argentina or Spain.
 */
const firstRows = `
hola | sound_spelling | שלום, היי | {h} בספרדית לא נשמעת אף פעם. | Hola, soy Dana. | פגישה/פרידה | 0
gracias | | תודה | ה-{c} היא ס׳. בספרד הלשון יוצאת בין השיניים. | Muchas gracias por todo. | נימוס/כעס | 0
por favor | social_formula | בבקשה (כשמבקשים) | ״בבקשה״ אחרי תודה היא {de nada}, לא {por favor}. | Un café, por favor. | לבקש/לענות לתודה | 0
de nada | social_formula | בבקשה (אחרי תודה) | מילה במילה: ״על לא דבר״. | De nada, hasta luego. | לבקש/לענות לתודה | 1
buenos días | social_formula | בוקר טוב | ברבים, ועד הצהריים. אחר כך {buenas tardes}. | Buenos días, señora. | בוקר/ערב | 0
hasta luego | social_formula | להתראות | נפרדים כך גם ממי שלא תפגשו שוב. | Gracias, hasta luego. | פגישה/פרידה | 1
sí | stress | כן | הסימן מבדיל מ-{si}, ״אם״. הצליל אותו דבר. | Sí, claro. | הסכמה/סירוב | 0
el café | stress | קפה | ההטעמה בסוף, ולכן יש סימן: {café}. | El café está caliente. | לשתות/לאכול | 0
el agua | gender_flip | מים | {agua} היא נקבה, אבל לפני {a} מוטעמת אומרים {el}. לכן {el agua fría}. | El agua está fría. | לשתות/לאכול | 0
el pan | | לחם | זכר, כמו בעברית. | Compro pan todos los días. | אוכל/בגד | 0
la leche | gender_flip | חלב | בעברית זכר, וכאן נקבה: {la leche fría}. | La leche está en la mesa. | לשתות/לאכול | 0
la mesa | gender_flip | שולחן | בעברית זכר, וכאן נקבה. | La mesa es grande. | רהיט/בגד | 0
la cama | | מיטה | נקבה בשתי השפות. | La cama es cómoda. | לישון/לאכול | 0
la casa | gender_flip | בית | בעברית זכר, וכאן נקבה: {una casa bonita}. | Mi casa está cerca. | מבנה/חיה | 0
el sol | gender_flip | שמש | בעברית נקבה, וכאן זכר: {el sol}. | Hoy hay mucho sol. | שמיים/ים | 0
la noche | gender_flip | לילה | נראה כמו נקבה גם בעברית, אבל שם זכר. כאן נקבה באמת: {buenas noches}. | Trabajo por la noche. | חושך/אור | 0
el día | gender_flip | יום | מסתיים ב-{a} ובכל זאת זכר: {un buen día}. | Es un día largo. | זמן/מקום | 0
la mano | gender_flip | יד | מסתיימת ב-{o} ובכל זאת נקבה, כמו בעברית. | Dame la mano. | גוף/בגד | 0
la calle | gender_flip | רחוב | בעברית זכר, וכאן נקבה. {ll} היא י׳, ובארגנטינה שׁ׳. | Vivo en esta calle. | בחוץ/בפנים | 0
el perro | sound_spelling | כלב | {rr} מתגלגלת. עם {r} אחת זה {pero}, ״אבל״. | El perro duerme en el sofá. | חיה/אדם | 0
pero | sound_spelling | אבל | {r} אחת, הקשה אחת קצרה. עם {rr} זה כלב. | Es caro, pero es bueno. | ניגוד/סיבה | 0
el amigo | | חבר | ברבים הכול נדבק: {los amigos} נשמע כמו מילה אחת. | Es un amigo de Ana. | אדם/חפץ | 0
la familia | | משפחה | ההטעמה על {mi}: שתי התנועות בסוף הן הברה אחת. | Mi familia vive lejos. | אנשים/מקום | 0
el hijo | sound_spelling | בן | {h} שותקת ו-{j} היא ח׳. | Mi hijo tiene ocho años. | אדם/חפץ | 0
la mujer | sound_spelling | אישה | {j} היא ח׳ עברית, קצת רכה יותר. | Esa mujer es mi jefa. | אדם/מקום | 0
el hombre | sound_spelling | איש, גבר | בספרד {¡hombre!} היא גם קריאה של הפתעה, גם לאישה. | El hombre lee el periódico. | אדם/מקום | 0
el trabajo | sound_spelling | עבודה | זכר, אף על פי שבעברית היא נקבה. | Voy al trabajo en bus. | עבודה/חופשה | 0
el bus | | אוטובוס | בספרד {autobús}, ובארגנטינה {colectivo}. כולם יבינו {bus}. | El bus llega tarde. | תחבורה/אוכל | 0
el baño | sound_spelling | שירותים, אמבטיה | {ñ} היא נ׳ וי׳ ביחד, כמו ב״קניון״. | ¿Dónde está el baño? | חדר/רחוב | 0
la cuenta | social_formula | חשבון (במסעדה) | לא {bill} ולא {check}. מבקשים {la cuenta}. | La cuenta, por favor. | לשלם/לאכול | 0
el dinero | | כסף | {dinero} הוא כסף. {plata}, ״כסף״ המתכת, היא הסלנג באמריקה. | No tengo dinero. | לשלם/לאכול | 0
grande | | גדול | לא משתנה בין זכר לנקבה. לפני שם עצם: {gran}. | Una casa grande. | גדול/קטן | 0
pequeño | sound_spelling | קטן | {qu} היא ק׳, וה-{u} שותקת. | Un pueblo pequeño. | גדול/קטן | 1
bueno | discourse | טוב; ״טוב...״ | בתחילת משפט היא קונה זמן, בדיוק כמו ״טוב״ בעברית. | Bueno, vamos. | טוב/רע | 0
malo | | רע | {es malo} הוא רע. {está malo} הוא מקולקל או חולה. | Es un mal día. | טוב/רע | 1
caro | sound_spelling | יקר | {r} אחת. עם {rr} זו כבר מכונית: {carro}. | Este hotel es caro. | יקר/זול | 0
barato | | זול | הטעמה על {ra}. | Aquí todo es barato. | יקר/זול | 1
caliente | | חם | לחפץ או אוכל. כשלכם חם: {tengo calor}. | La sopa está caliente. | חם/קר | 0
frío | stress | קר | הסימן מפריד: שתי הברות, {frí-o}. כשלכם קר: {tengo frío}. | El café está frío. | חם/קר | 1
cansado | ser_estar | עייף | מצב, ולכן {estar}: {estoy cansado}. בעברית אין שם פועל, כאן חייבים. | Estoy muy cansado. | מצב/תכונה | 0
contento | ser_estar | מרוצה, שמח | מצב רוח עכשיו: {estoy contento}. | Estoy contento con el trabajo. | שמח/עצוב | 0
ser | ser_estar | להיות (מי ומה) | {soy, eres, es}. לזהות, מוצא, חומר ותכונה. | Quiero ser médico. | מי ומה/איפה ואיך | 0
estar | ser_estar | להיות (איפה ואיך) | {estoy, estás, está}. למקום ולמצב. | Quiero estar en casa. | מי ומה/איפה ואיך | 1
tener | number | להיות ל... (יש לי) | גם גיל, רעב וקור: {tengo treinta años}, {tengo hambre}. | Tengo dos hijos. | שייכות/תנועה | 0
hay | | יש (קיים) | מילה אחת ליחיד ולרבים: {hay un baño}, {hay tres}. | Hay un problema. | קיים/חסר | 0
ir | verb_shift | ללכת, לנסוע | {voy, vas, va}. עם {a} זה גם עתיד: {voy a comer}. | Quiero ir a la playa. | תנועה/מנוחה | 0
venir | | לבוא | רק לכיוון של מי שמדבר: {ven aquí}. | ¿Puedes venir mañana? | לבוא/לעזוב | 0
querer | | לרצות; לאהוב | {te quiero} אומרים גם לחבר ולאמא. | Quiero un café. | רצון/חובה | 0
poder | | להיות יכול | בקשה רכה מתחילה כאן: {¿puedo pagar?}. | ¿Puedo entrar? | יכולת/חובה | 0
hacer | sound_spelling | לעשות | {h} שותקת: {hago, haces, hace}. | ¿Qué vas a hacer hoy? | פעולה/מצב רוח | 0
hablar | sound_spelling | לדבר | {hablo} הוא אני עכשיו, {habló} הוא היא אתמול. | Quiero hablar español. | קול/מבט | 0
comer | | לאכול | {como, comes, come}. {como} היא גם ״כמו״. | Vamos a comer algo. | אוכל/שינה | 0
beber | sound_spelling | לשתות | באמריקה שומעים יותר {tomar}. שתי ה-{b} כמעט נוגעות. | Quiero beber agua. | לאכול/לשתות | 1
comprar | | לקנות | {compro} עכשיו, {compró} אתמול. ההטעמה היא כל ההבדל. | Voy a comprar pan. | לקנות/למכור | 0
pagar | | לשלם | {¿Puedo pagar con tarjeta?} משפט ששווה כסף. | Quiero pagar, por favor. | כסף/שינה | 0
vivir | sound_spelling | לגור; לחיות | שתי ה-{v} הן ב׳ רכה. אין בספרדית צליל {v} של אנגלית. | Quiero vivir en México. | לגור/לבקר | 0
aquí | stress | כאן | הטעמה בסוף. בהרבה מקומות אומרים {acá}. | Vivo aquí. | קרוב/רחוק | 0
allá | stress | שם | הטעמה בסוף. {ll} היא י׳. | El baño está allá. | קרוב/רחוק | 1
hoy | sound_spelling | היום | {h} שותקת, ונשאר ״אוֹי״. | Hoy no trabajo. | עכשיו/אחר כך | 0
mañana | sound_spelling | מחר; בוקר | {mañana por la mañana} הוא ״מחר בבוקר״. | Nos vemos mañana. | עבר/עתיד | 1
ayer | verb_tense | אתמול | אחרי {ayer} בא כמעט תמיד עבר של אירוע: {ayer comí}. | Ayer llovió mucho. | עבר/עתיד | 0
siempre | | תמיד | {ie} היא הברה אחת. | Siempre llega tarde. | תמיד/אף פעם | 0
nunca | | אף פעם | מספיקה לבדה לפני הפועל: {nunca como carne}. | Nunca como carne. | תמיד/אף פעם | 1
con | | עם | ״איתי״ הוא {conmigo}, ״איתך״ {contigo}. | Café con leche. | יחד/לבד | 0
sin | | בלי | {sin azúcar}, בלי תווית. | Un té sin azúcar. | יחד/לבד | 1
por | por_para | דרך, בגלל, תמורת | המסלול והסיבה. {gracias por venir}. | Paseamos por la playa. | סיבה ודרך/יעד | 0
para | por_para | בשביל, כדי, אל | היעד. {es para ti}, ״זה בשבילך״. | Este regalo es para ti. | סיבה ודרך/יעד | 1
`

/** Numbers: 0 to 29 one by one, and the first ordinals. */
const numberRows = `
cero | number | 0, אפס | {c} לפני {e} היא ס׳. | Estamos a cero grados. | פחות מחמש/יותר מחמש | 0
uno | number | 1, אחד | לפני שם עצם זכר מתקצר: {un café}. | Solo quiero uno. | פחות מחמש/יותר מחמש | 0
dos | number | 2, שניים | אין זכר ונקבה, אחרי {uno} המספרים הקטנים לא משתנים. | Dos cafés, por favor. | פחות מחמש/יותר מחמש | 0
tres | number | 3, שלושה | {tr} ביחד, עם הקשה אחת של {r}. | Son las tres. | פחות מחמש/יותר מחמש | 0
cuatro | number | 4, ארבעה | {cua} היא הברה אחת. | Tengo cuatro hermanos. | פחות מחמש/יותר מחמש | 0
cinco | number | 5, חמישה | שתי {c}, שני צלילים: ס׳ ואז ק׳. | Cinco minutos más. | פחות משש/יותר משש | 0
seis | number | 6, שישה | {ei} כמו ב״אֵיךְ״. | Son seis pesos. | פחות מחמש/יותר מחמש | 1
siete | number | 7, שבעה | עם {ie}. ב-{setenta}, 70, היא נעלמת. | La cena es a las siete. | פחות מחמש/יותר מחמש | 1
ocho | number | 8, שמונה | {ch} היא צ׳. | Trabajo ocho horas. | פחות מחמש/יותר מחמש | 1
nueve | number | 9, תשעה | לא לבלבל עם {nuevo}, ״חדש״. | Abren a las nueve. | פחות מחמש/יותר מחמש | 1
diez | number | 10, עשרה | {z} היא ס׳, ובספרד בין השיניים. | Diez euros por esto. | פחות מחמש/יותר מחמש | 1
once | number | 11, אחת עשרה | לא ״פעם אחת״ של אנגלית: {on-ce}, שתי הברות. | Son las once. | פחות מחמש עשרה/יותר מחמש עשרה | 0
doce | number | 12, שתים עשרה | {dos} עם ס׳ בסוף, {doce} עם תנועה אחריה. | A las doce comemos. | פחות מחמש עשרה/יותר מחמש עשרה | 0
trece | number | 13, שלוש עשרה | מ-11 עד 15 הסיומת היא {-ce}. | Mi hija tiene trece años. | פחות מחמש עשרה/יותר מחמש עשרה | 0
catorce | number | 14, ארבע עשרה | הסיומת {-orce} היא עשרה ומשהו. {cuarenta} הוא 40. | Vivo en el catorce. | פחות מחמש עשרה/יותר מחמש עשרה | 0
quince | number | 15, חמש עשרה | {quince} הוא 15, ו-{quinientos} הוא 500. | El quince de mayo. | פחות מעשרים/יותר מעשרים | 0
dieciséis | number | 16, שש עשרה | {diez y seis} התאחדה למילה אחת, עם סימן. | Tiene dieciséis años. | פחות מעשרים/יותר מעשרים | 0
diecisiete | number | 17, שבע עשרה | מילה אחת, בלי סימן: היא נגמרת בתנועה. | El bus diecisiete. | פחות מעשרים/יותר מעשרים | 0
dieciocho | number | 18, שמונה עשרה | {io} היא הברה אחת. | Cumple dieciocho hoy. | פחות מעשרים/יותר מעשרים | 0
diecinueve | number | 19, תשע עשרה | גם השעה שבע בערב בלוח זמנים: {diecinueve horas}. | El tren sale a las diecinueve. | פחות מעשרים/יותר מעשרים | 0
veinte | number | 20, עשרים | נגמר ב-{e}. מ-21 היא הופכת ל-{i}: {veinti-}. | Veinte pesos, nada más. | פחות משלושים/יותר משלושים | 0
veintiuno | number | 21, עשרים ואחת | מילה אחת עד 29. | Somos veintiuno en clase. | פחות מעשרים/יותר מעשרים | 1
veintiún | number | 21 (לפני שם עצם זכר) | מתקצר כמו {un}, ואז צריך סימן: {veintiún días}. | Faltan veintiún días. | פחות מעשרים/יותר מעשרים | 1
veintidós | number | 22, עשרים ושתיים | {dos} לבדה בלי סימן, כאן עם. | Cuesta veintidós pesos. | פחות מעשרים/יותר מעשרים | 1
veintitrés | number | 23, עשרים ושלוש | גם כאן נוסף סימן: {veintitrés}. | El veintitrés de abril. | פחות מעשרים/יותר מעשרים | 1
veinticuatro | number | 24, עשרים וארבע | {24 horas} פתוח תמיד. | Abierto veinticuatro horas. | פחות מעשרים/יותר מעשרים | 1
veinticinco | number | 25, עשרים וחמש | בשעון זה חמישה לפני חצי: {y veinticinco}. | Tengo veinticinco años. | פחות מעשרים/יותר מעשרים | 1
veintiséis | number | 26, עשרים ושש | עם סימן, כמו {dieciséis}. | La habitación veintiséis. | פחות מעשרים/יותר מעשרים | 1
veintisiete | number | 27, עשרים ושבע | בלי סימן: נגמר בתנועה. | Hay veintisiete personas. | פחות מעשרים/יותר מעשרים | 1
veintiocho | number | 28, עשרים ושמונה | {io} שוב הברה אחת. | Febrero tiene veintiocho días. | פחות מעשרים/יותר מעשרים | 1
veintinueve | number | 29, עשרים ותשע | הכי גדול שנכתב במילה אחת. מ-31 מפרידים. | Vive en el veintinueve. | פחות משלושים/יותר משלושים | 0
primero | number | ראשון | לפני שם עצם זכר: {el primer día}. | Primero, un café. | בהתחלה/בסוף | 0
primer | number | ראשון (לפני שם עצם זכר) | {el primer día}, אבל {la primera vez}. | Es mi primer día. | בהתחלה/בסוף | 0
segundo | number | שני; שנייה | אותה מילה גם לשנייה בשעון. | El segundo piso. | סדר/צבע | 0
tercero | number | שלישי | {tercera} בנקבה. | Vivo en el tercero. | סדר/צבע | 0
tercer | number | שלישי (לפני שם עצם זכר) | מתקצר כמו {primer}: {el tercer piso}. | Está en el tercer piso. | סדר/צבע | 0
`

const REGIONS: Readonly<Record<string, Dialect>> = { ar: 'rioplatense', es: 'castilian' }

/** A name for files and records: plain letters, so that it never has to be escaped. */
const idOf = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z\s]/g, '')
    .trim()
    .replace(/\s+/g, '-')

/** Reads the rows of one tier. */
function readRows(rows: string, tier: 1 | 2 | 3): LexiconEntry[] {
  return rows
    .trim()
    .split('\n')
    .map((row) => {
      const cells = row.split(/\s*\|\s*/)
      const [head, trap, meaningL1, tipL1, example, categories, answer] = cells
      if (cells.length !== 7) throw new Error(`Row "${head}" has ${cells.length} cells`)
      const [text, region] = head!.split(' @') as [string, string | undefined]
      const dialect = region && REGIONS[region]
      return {
        id: idOf(text),
        text,
        ...(dialect && { dialect }),
        heard: { spoken: text, soundL1: soundOf(text, dialect || undefined) },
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

import type { SpokenForm } from '../../../engine/types'
import { type Dialect, qualityNote, soundOf } from '../sounds'
import { advancedRows } from './lexiconSourcesAdvanced'
import { withoutArticle } from './articles'

export type TrapTag =
  | 'false_friend'
  | 'portunol'
  | 'gender_flip'
  | 'number'
  | 'contraction'
  | 'ser_estar_ficar'
  | 'por_para'
  | 'sound_spelling'
  | 'verb_tense'
  | 'future_subjunctive'
  | 'social_formula'
  | 'discourse'
  | 'br_pt'

/** The words of the he-pt pack. Every noun comes with its article, so with its gender. */
export interface LexiconEntry {
  id: string
  text: string
  /** Where the word is at home, and so who says it. Absent means Brazil. */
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
 * `@pt` marks a word of Portugal, and `#name` sets the id where two words differ only in a mark.
 */
const firstRows = `
oi | social_formula | היי | ככה פותחים כל שיחה בברזיל. בפורטוגל אומרים {olá}. | Oi, tudo bem? | פגישה/פרידה | 0
tudo bem | social_formula | הכול טוב; מה נשמע? | שאלה ותשובה באותן מילים: {Tudo bem? Tudo bem!} | Oi, tudo bem? | לשאול לשלום/להיפרד | 0
bom dia | social_formula | בוקר טוב | יחיד, ולא רבים כמו בספרדית. {dia} נשמע בברזיל ״דְזִ׳יאָה״. | Bom dia, Ana! | בוקר/ערב | 0
boa noite | social_formula | ערב טוב; לילה טוב | {noite} נקבה, ולכן {boa}. אומרים גם כשנכנסים וגם כשהולכים. | Boa noite, até amanhã. | בוקר/ערב | 1
tchau | social_formula | ביי | מאיטלקית, כמו ״צ׳או״. כאן {tch} היא צ׳. | Tchau, até logo! | פגישה/פרידה | 1
até logo | social_formula | להתראות | {até} היא ״עד״. גם {até amanhã}, ״עד מחר״. | Até logo, gente! | פגישה/פרידה | 1
obrigado | social_formula | תודה (גבר אומר) | לפי מי שאומר, לא לפי מי ששומע. אישה אומרת {obrigada}. | Muito obrigado! | תודה/סליחה | 0
obrigada | social_formula | תודה (אישה אומרת) | מילה במילה ״מחויבת״. לבדה, כתשובה להצעה, היא ״לא, תודה״. | Obrigada pela ajuda. | תודה/סליחה | 0
de nada | social_formula | על לא דבר | בברזיל שומעים גם {imagina!} | De nada, tchau! | לבקש/לענות לתודה | 1
por favor | social_formula | בבקשה (כשמבקשים) | רק לבקשה. תשובה לתודה היא {de nada}. | Um café, por favor. | לבקש/לענות לתודה | 0
com licença | social_formula | סליחה, אפשר לעבור? | לפני שמפריעים או עוברים. אחרי שדרכתם על מישהו: {desculpa}. | Com licença, posso entrar? | לפני שמפריעים/אחרי טעות | 0
desculpa | social_formula | סליחה, מצטער | אחרי טעות. לזרים מנומסים יותר: {desculpe}. | Desculpa, cheguei tarde. | לפני שמפריעים/אחרי טעות | 1
sim | sound_spelling | כן | בלי מ׳ בסוף: השפתיים לא נסגרות, והאוויר יוצא מהאף. | Sim, por favor! | הסכמה/סירוב | 0
não | sound_spelling | לא | {ão} עובר כולו באף. בדיבור מהיר לפני פועל: {num}. | Não, obrigado. | הסכמה/סירוב | 1
o pão | sound_spelling | לחם | {pão} עם האף, {pau} בלעדיו. {pau} הוא מקל, וגם גס, אז שווה לדייק. | O pão está quente. | אוכל/כלי | 0
o café | sound_spelling | קפה | {é} פתוחה, כמו ב״אֶה״ רחבה. | O café está ótimo. | לשתות/ללבוש | 0
a água | gender_flip | מים | נקבה ויחיד: {água fria}. בעברית רבים. | Uma água sem gás, por favor. | לשתות/ללבוש | 0
o leite | portunol | חלב | זכר, כמו בעברית. בספרדית זו נקבה. {-te} בברזיל הוא ״צִ׳י״. | Café com leite. | לשתות/ללבוש | 0
a mesa | gender_flip | שולחן | בעברית זכר, וכאן נקבה. | A mesa é grande. | רהיט/אוכל | 0
a casa | gender_flip | בית | בעברית זכר, וכאן נקבה. {s} בין תנועות היא ז׳. | Minha casa é pequena. | מבנה/אוכל | 0
a rua | gender_flip | רחוב | בעברית זכר, וכאן נקבה. {r} בתחילת מילה היא ח׳ רכה. | Moro nesta rua. | בחוץ/בפנים | 0
o sol | gender_flip | שמש | בעברית נקבה, וכאן זכר. {l} בסוף נשמעת בברזיל כמו ו׳ של {w}. | Hoje tem sol. | שמיים/ים | 0
o dia | gender_flip | יום | מסתיים ב-{a} ובכל זאת זכר: {um dia}. | Um dia lindo. | זמן/מקום | 0
a noite | gender_flip | לילה, ערב | נקבה אמיתית: {boa noite}. {-te} היא ״צִ׳י״. | A noite está fria. | חושך/אור | 0
o amigo | | חבר | ברבים {os amigos} נשמע ״אוּזַאמִיגוּס״: ה-{s} נדבקת ונעשית ז׳. | Ele é meu amigo. | אדם/חפץ | 0
a família | | משפחה | הסימן מראה את ההטעמה: {mí}. | Minha família mora longe. | אנשים/מקום | 0
o filho | sound_spelling | בן | {lh} היא ל׳ ו-י׳ ביחד: ״פִילְיוּ״. | Meu filho tem oito anos. | אדם/חפץ | 0
a mulher | sound_spelling | אישה | {lh} היא לְי, ו-{e} פתוחה. | Essa mulher é minha chefe. | אדם/מקום | 0
o homem | sound_spelling | גבר, איש | {h} שותקת, ו-{-em} בסוף היא ״אֵי״ דרך האף. | O homem abriu a porta. | אדם/מקום | 0
o avô | sound_spelling | סבא | {ô} סגורה, שפתיים עגולות. {avó} הפתוחה היא סבתא. | Meu avô tem noventa anos. | גבר/אישה | 0
a avó | sound_spelling | סבתא | {ó} פתוחה, הלסת יורדת. {avô} הסגורה היא סבא. | Minha avó faz bolo. | גבר/אישה | 1
o carro | sound_spelling | מכונית | {rr} היא ח׳ עברית רכה, יתרון שלכם. עם {r} אחת זה {caro}, ״יקר״. | O carro é novo. | תחבורה/רהיט | 0
caro | sound_spelling | יקר | {r} אחת: הקשה קצרה של קצה הלשון. עם {rr} זו מכונית. | Está muito caro! | יקר/זול | 0
barato | | זול | {um barato} בסלנג הוא ״קטע, כיף״. | O hotel é barato. | יקר/זול | 1
grande | | גדול | לא משתנה בין זכר לנקבה. | Uma casa grande. | גדול/קטן | 0
pequeno | sound_spelling | קטן | {qu} היא ק׳. בפורטוגל כמעט רק עיצורים: ״פְּקֶנוּ״. | Um quarto pequeno. | גדול/קטן | 1
bom | sound_spelling | טוב | בלי מ׳ בסוף. בנקבה {boa}. | O pão é muito bom. | טוב/רע | 0
ruim | sound_spelling | רע | {ru-im}, שתי הברות, והסוף באף. בפורטוגל {mau}. | O tempo está ruim. | טוב/רע | 1
novo | sound_spelling | חדש | {ô} סגורה בזכר יחיד, פתוחה ב-{nova}, {novos}, {novas}. | Tenho um celular novo. | חדש/ישן | 0
quente | sound_spelling | חם (חפץ, אוכל) | על עצמכם אומרים {estou com calor}. {estou quente} נשמע מיני. | A sopa está quente. | חם/קר | 0
frio | sound_spelling | קר | לחפץ. על עצמכם: {estou com frio}. | O café está frio. | חם/קר | 1
o trabalho | sound_spelling | עבודה | {lh} היא לְי. בעברית נקבה, וכאן זכר. | Vou pro trabalho. | עבודה/חופשה | 0
o banheiro | br_pt | שירותים | המילה של ברזיל. בפורטוגל {casa de banho}. | Onde fica o banheiro? | חדר/רחוב | 0
o ônibus | br_pt | אוטובוס | המילה של ברזיל. בפורטוגל {autocarro}. | O ônibus está cheio. | תחבורה/אוכל | 0
o celular | br_pt | טלפון נייד | המילה של ברזיל. בפורטוגל {telemóvel}. | Cadê meu celular? | לדבר/לאכול | 0
a chave | sound_spelling | מפתח | {ch} היא תמיד שׁ׳, אף פעם לא צ׳. | Perdi a chave. | לפתוח/לאכול | 0
a praia | | חוף ים | {ao} ו-{a} מתמזגים: {vou à praia}. | Vou à praia. | ים/הר | 0
a conta | social_formula | חשבון | במסעדה: {a conta, por favor}. | A conta, por favor. | לשלם/לישון | 0
o dinheiro | sound_spelling | כסף | {di} היא ״דְזִ׳י״ בברזיל, ו-{nh} היא נְי. | Não tenho dinheiro. | לשלם/לישון | 0
ser | ser_estar_ficar | להיות (מי, מה, מתי) | {sou, é, somos, são}. מי, מה, מאיפה, וגם אירוע: {a festa é no sábado}. | Quero ser médica. | מי ומה/איך עכשיו | 0
estar | ser_estar_ficar | להיות (עכשיו) | {estou, está, estão}, ובדיבור {tô, tá, tão}. מצב, ומקום של מה שזז. | Vou estar em casa. | מי ומה/איך עכשיו | 1
ficar | ser_estar_ficar | להימצא; להישאר; להיעשות | מקום קבוע: {onde fica o banco?}. וגם שינוי: {fiquei feliz}. | O hotel fica perto. | מקום קבוע/תנועה | 0
ter | | להיות ל... (יש לי) | {tenho, tem, temos}. בברזיל {tem} הוא גם ״יש״: {tem café?} | Quero ter um cachorro. | שייכות/תנועה | 0
ir | contraction | ללכת, לנסוע | {vou, vai, vamos}. גם עתיד: {vou comer}, בלי {a}. | Quero ir pra casa. | תנועה/מנוחה | 0
querer | | לרצות | {quero, quer}. בקשה רכה: {queria}. | Quero um suco. | רצון/חובה | 0
fazer | sound_spelling | לעשות | {faço, faz, fiz}. {z} בסוף נשמעת כמו ס׳. | O que você vai fazer? | פעולה/מצב רוח | 0
falar | sound_spelling | לדבר | {fala} הוא מדבר, {falam} הם מדברים: ההבדל רק באף. | Quero falar com você. | קול/ראייה | 0
comer | | לאכול | {como, come}. {vamo comê} ברחוב. | Vamos comer? | אוכל/שינה | 0
comprar | por_para | לקנות | {comprei um presente pra você}, ״קניתי לך מתנה״. | Vou comprar pão. | לקנות/למכור | 0
morar | | לגור | {moro em...}. {viver} הוא לחיות. | Quero morar perto da praia. | לגור/לבקר | 0
gostar | contraction | לאהוב, לחבב | תמיד עם {de}: {gosto de café}, {gosto do Rio}. | Eu gosto de praia. | לחבב/לשנוא | 0
o peixe | sound_spelling | דג | {x} היא שׁ׳: זו ברירת המחדל שלה. | O peixe está fresco. | אוכל/כלי | 0
a caixa | sound_spelling | קופסה; קופה | {x} היא שׁ׳, כמו ב-{peixe}. | A caixa está vazia. | לשים בתוכה/לאכול | 0
o exemplo | sound_spelling | דוגמה | {ex} לפני תנועה: {x} היא ז׳. | Por exemplo, amanhã. | להסביר/לאכול | 0
próximo | sound_spelling | הבא; קרוב | כאן {x} היא ס׳. מילה לזכור בעל פה, כמו {máximo} ו-{trouxe}. | O próximo ônibus é às dez. | סדר/צבע | 0
o táxi | sound_spelling | מונית | כאן {x} היא קס, כמו באנגלית. | Vamos de táxi. | תחבורה/אוכל | 0
hoje | sound_spelling | היום | {h} שותקת, {j} היא ז׳ כמו ב״ז׳קט״. | Hoje eu não trabalho. | עכשיו/אחר כך | 0
amanhã | sound_spelling | מחר | {nh} ואז {ã} באף. {de manhã} הוא ״בבוקר״. | Até amanhã! | עבר/עתיד | 1
ontem | sound_spelling | אתמול | שתי הברות, ושתיהן באף. | Ontem choveu. | עבר/עתיד | 0
aqui | | כאן | {aqui} לידי, {aí} לידך, {ali} שם. | Moro aqui. | קרוב/רחוק | 0
sempre | | תמיד | {em} באמצע: אֶ דרך האף, בלי מ׳ ברורה. | Ela sempre chega cedo. | תמיד/אף פעם | 0
nunca | | אף פעם | {nunca} לפני הפועל, בלי {não}. | Nunca como carne. | תמיד/אף פעם | 1
muito | sound_spelling | מאוד; הרבה | הכתיב לא מגלה: ״מוּי~טוּ״, עם האף. | Muito obrigado! | הרבה/מעט | 0
com | sound_spelling | עם | בלי מ׳ בסוף. ״איתי״ הוא {comigo}. | Café com leite. | יחד/לבד | 0
sem | sound_spelling | בלי | ״סֵי״ דרך האף, בלי מ׳. | Sem açúcar, por favor. | יחד/לבד | 1
mas | | אבל | {mas} אבל, {mais} עוד. בריו שתיהן נשמעות ״מַיְס״. | É caro, mas é bom. | ניגוד/סיבה | 0
`

/** All sixteen that are never written apart. In Portuguese `de o` is a mistake, not a choice. */
const contractionRows = `
do | contraction | של ה, מה (זכר) | {de} ועוד {o}. ״מה-״ ו״של ה-״ ביחד, כמו העברית שמדביקה. | Saí do carro. | מתוך/בתוך | 0
da | contraction | של ה, מה (נקבה) | {de} ועוד {a}: {a chave da casa}. | A chave da casa. | מתוך/בתוך | 0
dos | contraction | של ה, מה (זכר, רבים) | {de} ועוד {os}. | A mãe dos meninos. | מתוך/בתוך | 0
das | contraction | של ה, מה (נקבה, רבים) | גם שעות: {das oito às seis}, ״משמונה עד שש״. | Aberto das oito às seis. | מתוך/בתוך | 0
no | contraction | ב (זכר) | {em} ועוד {o}. לא ״לא״ של ספרדית! ״לא״ הוא {não}. | Estou no trabalho. | מתוך/בתוך | 1
na | contraction | ב (נקבה) | {em} ועוד {a}: {na praia}, כמו ״בַּחוף״ שלנו. | Estou na praia. | מתוך/בתוך | 1
nos | contraction | ב (זכר, רבים) | {em} ועוד {os}. עם סימן, {nós}, זה ״אנחנו״. | Nos Estados Unidos. | מתוך/בתוך | 1
nas | contraction | ב (נקבה, רבים) | {em} ועוד {as}. | Nas férias eu durmo. | מתוך/בתוך | 1
pelo | contraction | דרך ה, בגלל ה (זכר) | {por} ועוד {o}. בספרדית {pelo} הוא שיער, וכאן שיער הוא {cabelo}. | Passei pelo parque. | דרך/בתוך | 0
pela | contraction | דרך ה, תמורת ה (נקבה) | {por} ועוד {a}: {obrigado pela ajuda}. | Obrigado pela ajuda. | דרך/בתוך | 0
pelos | contraction | דרך ה, בגלל ה (זכר, רבים) | {por} ועוד {os}. | Obrigada pelos livros. | דרך/בתוך | 0
pelas | contraction | דרך ה, בגלל ה (נקבה, רבים) | {por} ועוד {as}. | Andei pelas ruas. | דרך/בתוך | 0
ao | contraction | אל ה (זכר) | {a} ועוד {o}: {vou ao parque}. | Vou ao parque. | אל/מתוך | 0
à | contraction | אל ה (נקבה) | {a} ועוד {a} שהתאחדו. קוראים לזה {crase}, והסימן רק בכתב. | Vou à praia. | אל/מתוך | 0
aos | contraction | אל ה; ב (זכר, רבים) | {aos domingos}, ״בימי ראשון״. | Aos domingos eu descanso. | אל/מתוך | 0
às | contraction | בשעה; אל ה (נקבה, רבים) | {às oito}, ״בשמונה״. ה-{s} נדבקת: ״אַזוֹיטוּ״. | A festa é às oito. | אל/מתוך | 0
dele | contraction | שלו | {de} ועוד {ele}, ו-{e} סגורה. בא אחרי הדבר: {o carro dele}. | O carro dele é azul. | שלו/שלה | 0
dela | contraction | שלה | {de} ועוד {ela}, ו-{e} פתוחה. ההבדל מ״שלו״ הוא בעיקר התנועה. | O irmão dela é médico. | שלו/שלה | 1
nesse | contraction | בזה (זכר) | {em} ועוד {esse}. בנקבה {nessa}. | Nesse caso, eu vou. | זכר/נקבה | 0
nessa | contraction | בזאת (נקבה) | {em} ועוד {essa}, ו-{e} פתוחה. | Moro nessa rua. | זכר/נקבה | 1
num | contraction | באיזה (זכר) | {em} ועוד {um}. ברחוב {num} הוא גם {não} מקוצר: {num sei}. | Moro num prédio alto. | זכר/נקבה | 0
numa | contraction | באיזו (נקבה) | {em} ועוד {uma}. | Trabalho numa escola. | זכר/נקבה | 1
pro | contraction | אל ה, בשביל ה (זכר, דיבור) | {para} ועוד {o}. בכל שיחה בברזיל, פחות בכתב רשמי. | Vou pro trabalho. | זכר/נקבה | 0
pra | contraction | אל, בשביל, כדי (דיבור) | {para} שהתקצרה. גם {para a} יוצא {pra}. | É pra você. | אל/מתוך | 0
`

/** Numbers up to twenty, the six of phone numbers, days and hours. */
const numberRows = `
zero | number | 0, אפס | {e} פתוחה. | Zero graus! | פחות מחמש/יותר מחמש | 0
um | number | 1, אחד | בלי מ׳ בסוף. גם ״איזה״: {um café}. | Só um, obrigado. | פחות מחמש/יותר מחמש | 0
uma | number | 1, אחת | גם השעה: {é uma hora}. | É uma hora. | פחות מחמש/יותר מחמש | 0
dois | number | 2, שניים | זכר. בנקבה {duas}: בניגוד לספרדית, גם 2 משתנה. | Dois cafés, por favor. | פחות מחמש/יותר מחמש | 0
duas | number | 2, שתיים | נקבה: {duas águas}, {são duas horas}. | São duas horas. | פחות מחמש/יותר מחמש | 0
três | number | 3, שלוש | {ê} סגורה. מכאן ועד מאה אין זכר ונקבה. | Três pães, por favor. | פחות מחמש/יותר מחמש | 0
quatro | number | 4, ארבע | {qua}: כאן ה-{u} נשמעת. | Quatro reais. | פחות מחמש/יותר מחמש | 0
cinco | number | 5, חמש | שתי {c}, שני צלילים: ס׳ ואז ק׳. | Cinco minutos. | פחות משש/יותר משש | 0
seis | number | 6, שש | דומה ל-{sete}, ולכן בטלפון אומרים {meia}. | São seis horas. | פחות מחמש/יותר מחמש | 1
meia | number | חצי; 6 במספר טלפון | {meia dúzia}, חצי תריסר, הוא שש. וגם גרב. | Duas e meia. | טלפון ושעון/אוכל | 0
sete | number | 7, שבע | {e} פתוחה, ובסוף ״צִ׳י״: ״סֶצִ׳י״. | Sete dias. | פחות מחמש/יותר מחמש | 1
oito | number | 8, שמונה | {oi} הברה אחת, כמו ״אוֹי״. | Às oito em ponto. | פחות מחמש/יותר מחמש | 1
nove | number | 9, תשע | {o} פתוחה. {novo} הסגורה היא ״חדש״. | Nove horas. | פחות מחמש/יותר מחמש | 1
dez | number | 10, עשר | {z} בסוף נשמעת ס׳, ו-{e} פתוחה. | Dez reais. | פחות מחמש/יותר מחמש | 1
onze | number | 11, אחת עשרה | {on} דרך האף, בלי נ׳ ברורה. | Onze jogadores. | פחות מחמש עשרה/יותר מחמש עשרה | 0
doze | number | 12, שתים עשרה | {dois} נגמר ב-ס׳, {doze} ב״זִי״. | Doze meses. | פחות מחמש עשרה/יותר מחמש עשרה | 0
treze | number | 13, שלוש עשרה | מ-11 עד 15 הסוף הוא {-ze}. | Treze anos. | פחות מחמש עשרה/יותר מחמש עשרה | 0
quatorze | number | 14, ארבע עשרה | {quatorze} עשרה ומשהו, {quarenta} עשרות. בפורטוגל כותבים {catorze}. | Quatorze quilômetros. | פחות מחמש עשרה/יותר מחמש עשרה | 0
quinze | number | 15, חמש עשרה | {quinze} הוא 15, ו-{quinhentos} הוא 500. | Quinze minutos. | פחות מעשרים/יותר מעשרים | 0
dezesseis | number | 16, שש עשרה | {dez e seis} שהתאחדו. בפורטוגל {dezasseis}. | Dezesseis anos. | פחות מעשרים/יותר מעשרים | 0
dezessete | number | 17, שבע עשרה | בפורטוגל {dezassete}. | Página dezessete. | פחות מעשרים/יותר מעשרים | 0
dezoito | number | 18, שמונה עשרה | {dez} ועוד {oito}. | Fiz dezoito anos. | פחות מעשרים/יותר מעשרים | 0
dezenove | number | 19, תשע עשרה | בפורטוגל {dezanove}. | Dia dezenove. | פחות מעשרים/יותר מעשרים | 0
vinte | number | 20, עשרים | ״בִי~צִ׳י״. מכאן כל מספר עם {e}: {vinte e um}. | Vinte reais. | פחות משלושים/יותר משלושים | 0
a hora | number | שעה | {que horas são?}, ״מה השעה?״. {h} שותקת. | Que horas são? | זמן/מקום | 0
meio-dia | number | 12 בצהריים | {ao meio-dia}, ״בצהריים״. | Almoço ao meio-dia. | צהריים/לילה | 0
meia-noite | number | חצות | {à meia-noite}. | O bar fecha à meia-noite. | צהריים/לילה | 1
domingo | number | יום ראשון | היחיד, עם {sábado}, בלי מספר. | Domingo eu descanso. | סוף שבוע שם/יום עבודה שם | 0
segunda-feira | number | יום שני | ימים לפי מספר, ובאותה ספירה כמו בעברית! ״שני״ הוא {segunda}. | Segunda-feira eu trabalho. | סוף שבוע שם/יום עבודה שם | 1
terça-feira | number | יום שלישי | {terça} היא ״שלישית״. בדיבור בלי {feira}. | Terça-feira tem aula. | סוף שבוע שם/יום עבודה שם | 1
quarta-feira | number | יום רביעי | רביעי הוא {quarta}, בדיוק כמו אצלנו. | A reunião é na quarta-feira. | סוף שבוע שם/יום עבודה שם | 1
quinta-feira | number | יום חמישי | {quinta} לבד בפורטוגל היא גם חווה. | Quinta-feira eu viajo. | סוף שבוע שם/יום עבודה שם | 1
sexta-feira | number | יום שישי | כאן {x} היא ס׳: לפני עיצור. | Hoje é sexta-feira! | סוף שבוע שם/יום עבודה שם | 1
sábado | number | שבת | אותה מילה מעברית. | A festa é no sábado. | סוף שבוע שם/יום עבודה שם | 0
quanto custa | number | כמה זה עולה | ״קוּאַ~טוּ קוּסְטָה״. גם {quanto é?} | Quanto custa? | מחיר/מקום | 0
o real | br_pt | ריאל (מטבע ברזיל) | ברבים {reais}. {r} בהתחלה היא ח׳: ״חֶאַאוּ״. | Custa vinte reais. | ברזיל/פורטוגל | 0
o euro | br_pt | אירו | המטבע של פורטוגל. | Custa doze euros. | ברזיל/פורטוגל | 1
`

/** A name for files and records: plain letters, so that it never has to be escaped. */
const idOf = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z\s-]/g, '')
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
      const [, text, name, region] = head!.match(/^([^#@]+?)(?: #(\S+))?(?: @(pt))?$/)!
      const dialect: Dialect | undefined = region ? 'pt_pt' : undefined
      const noteL1 = qualityNote(withoutArticle(text!))
      return {
        id: name ?? idOf(text!),
        text: text!,
        ...(dialect && { dialect }),
        heard: { spoken: text!, soundL1: soundOf(text!, dialect), ...(noteL1 && { noteL1 }) },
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
  ...readRows(contractionRows, 1),
  ...readRows(numberRows, 1),
  ...readRows(advancedRows.tier2, 2),
  ...readRows(advancedRows.tier3, 3),
]

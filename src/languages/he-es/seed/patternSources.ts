import { type ExchangeSource, type PatternSource, drill, imitate } from './patternSourceTypes'
import { advancedPatterns } from './patternSourcesAdvanced'

/** Nine social exchanges. Where people of one region speak, their own voices say it. */
export const exchangeSources: readonly ExchangeSource[] = [
  {
    id: 'call-como-estas',
    call: 'Hola, ¿cómo‿estás?', callL1: 'היי, מה שלומך?',
    reply: 'Muy bien, gracias. ¿Y tú?', replyL1: 'טוב מאוד, תודה. ומה איתך?',
    noteL1: 'המשפט בעברית מתחיל בלי פועל, וכאן {estás} חייב להיות. התשובה תמיד מחזירה את השאלה: {¿y tú?}',
  },
  {
    id: 'call-cuanto-cuesta',
    call: '¿Cuánto cuesta‿este libro?', callL1: 'כמה עולה הספר הזה?',
    reply: 'Son veintidós con cincuenta.', replyL1: 'זה 22,50',
    noteL1: '{con} הוא הפסיק של המחיר. {son} ברבים, כי יש יותר מאחד: {es un peso}, {son dos pesos}.',
  },
  {
    id: 'call-que-hora',
    call: 'Perdón, ¿qué‿hora‿es?', callL1: 'סליחה, מה השעה?',
    reply: 'Son las tres y media.', replyL1: 'שלוש וחצי',
    noteL1: 'שואלים ביחיד ועונים ברבים. רק אחת היא יחיד: {es la una}.',
  },
  {
    id: 'call-cafecito',
    call: '¿Me trae‿un cafecito, por favor?', callL1: 'אפשר בבקשה קפה?',
    reply: 'Claro, enseguida.', replyL1: 'בטח, מיד',
    noteL1: 'שלושה ריכוכים במשפט אחד: שאלה, {-ito} ו-{por favor}. {quiero un café} לבדו נשמע באמריקה כמו פקודה.',
  },
  {
    id: 'call-la-cuenta',
    call: 'La cuenta, cuando pueda.', callL1: 'את החשבון, כשתוכל',
    reply: 'Ya se la traigo.', replyL1: 'כבר מביא לך',
    noteL1: '{cuando pueda} אומר: לא לוחץ. בספרד ובאמריקה החשבון לא מגיע לבד, צריך לבקש.',
  },
  {
    id: 'call-que-pena',
    tier: 2,
    call: '¿Vienes‿a cenar hoy?', callL1: 'בא לארוחת ערב היום?',
    reply: 'Ay, qué pena, hoy se me complica.', replyL1: 'אוי, חבל, היום מסתבך לי',
    noteL1: 'ככה אומרים ״לא״ בהרבה מקומות באמריקה: הצטערות, סיבה כללית, ובלי המילה {no}. {no puedo} לבד מרגיש כמו דלת שנטרקה.',
  },
  {
    id: 'call-dale',
    tier: 2,
    dialect: 'rioplatense',
    call: 'Che, ¿vamos‿al cine?', callL1: 'תגיד, הולכים לסרט?',
    reply: '¡Dale! ¿A qué‿hora?', replyL1: 'יאללה! באיזו שעה?',
    noteL1: 'ארגנטינה: {che} פותחת פנייה לחבר, {dale} היא ״סבבה״. להבין חייבים. לומר אפשר גם {¡claro!}, ויבינו.',
  },
  {
    id: 'call-ponme',
    tier: 2,
    dialect: 'castilian',
    call: 'Ponme‿un café, por favor.', callL1: 'שים לי קפה, בבקשה',
    reply: 'Vale, ahora mismo.', replyL1: 'בסדר, מיד',
    noteL1: 'בספרד ציווי בבר הוא רגיל וידידותי. באמריקה אותו משפט נשמע גס, ושם אומרים {¿me trae...?} או {quería un café}.',
  },
  {
    id: 'call-usted',
    tier: 3,
    call: '¿Usted ya comió, mi‿amor?', callL1: 'כבר אכלת, אהוב שלי?',
    reply: 'Todavía no, ¿y usted?', replyL1: 'עוד לא, ומה איתך?',
    noteL1: 'בבוגוטה {usted} היא לא רק נימוס: אומרים אותה גם לבן זוג ולחברים. קוראים לזה {usted de confianza}.',
  },
]

const firstPatterns: readonly PatternSource[] = [
  {
    id: 'numbers-prices',
    frame: 'Son [veintidós] con [cincuenta].',
    contrastTipL1: 'עד 29 המספר הוא מילה אחת. מ-31 שלוש: {treinta y uno}. הפסיק של המחיר נאמר {con}.',
    intro: { chunks: ['Son', 'veintiséis', 'con', 'cincuenta.'], slotIndices: [1, 3], meaningL1: 'זה 26,50' },
    drills: [
      drill('22 פסו', 'Son ___ pesos.', ['veinte y dos', 'veintidós', 'doce'], 'veintidós'),
      drill('16 אירו', 'Son ___ euros.', ['sesenta', 'seis', 'dieciséis'], 'dieciséis'),
      drill('31 פסו', 'Son ___ pesos.', ['treinta y un', 'treintaiún', 'trece'], 'treinta y un'),
      drill('70 פסו', 'Son ___ pesos.', ['sesenta', 'setenta', 'siete'], 'setenta'),
      drill('14,50', 'Son ___ con ___.', ['cuarenta', 'quince', 'catorce', 'cincuenta'], 'catorce', 'cincuenta'),
    ],
    imitations: [
      imitate('Son sesenta y dos con‿ochenta.', 'כמה זה עולה?', ['62,80', '72,80']),
      imitate('El café cuesta dos‿euros con cuarenta.', 'כמה עולה הקפה?', ['2,14', '2,40'], 1),
    ],
  },
  {
    id: 'telling-time',
    frame: '[Son las / Es la] X [y / menos] Y',
    contrastTipL1: '{y} מוסיף דקות, {menos} מוריד מהשעה הבאה. באמריקה שומעים גם {cuarto para las ocho}, ״רבע לשמונה״.',
    intro: { chunks: ['Son las', 'ocho', 'menos cuarto.'], slotIndices: [0, 2], meaningL1: 'השעה 07:45, רבע לשמונה', linked: 'Son las‿ocho menos cuarto.' },
    drills: [
      drill('01:00', '___ una.', ['Son las', 'Es la', 'Está la'], 'Es la'),
      drill('03:30', 'Son las tres ___.', ['y media', 'y tres', 'menos media'], 'y media'),
      drill('19:45, כמו שאומרים בספרד', 'Son las ocho ___.', ['y cuarto', 'menos cuarto', 'y media'], 'menos cuarto'),
      drill('19:45, כמו שאומרים במקסיקו', 'Son ___ ocho.', ['cuarto y las', 'las cuarto', 'cuarto para las'], 'cuarto para las'),
      drill('הרכבת יוצאת ב-19:45', 'El tren sale a las ___ cuarenta y cinco.', ['nueve', 'diecinueve', 'noventa'], 'diecinueve'),
    ],
    imitations: [
      imitate('La cena‿es‿a las nueve menos cuarto.', 'מתי ארוחת הערב?', ['20:45', '21:15']),
      imitate('Es la‿una y veinte.', 'מה השעה?', ['13:20', '23:20']),
    ],
  },
  {
    id: 'verb-endings-singular',
    frame: 'compr[o / aste / ó] el pan',
    contrastTipL1: 'הסיומת היא האדם. {yo}, {tú} ו-{ella} מיותרים, ומי שאומר אותם בכל משפט נשמע כאילו הוא מתווכח.',
    intro: { chunks: ['¿Compraste', 'el pan?'], slotIndices: [0], meaningL1: 'קנית את הלחם?' },
    drills: [
      drill('קנית את הלחם?', '¿___ el pan?', ['Compró', 'Compraste', 'Compro'], 'Compraste'),
      drill('היא קנתה את הלחם?', '¿___ el pan?', ['Compró', 'Compraste', 'Compro'], 'Compró'),
      drill('אני קונה את הלחם כאן', '___ el pan aquí.', ['Compró', 'Compras', 'Compro'], 'Compro'),
      drill('אתה מדבר ספרדית?', '¿___ español?', ['Hablas', 'Hablo', 'Habla'], 'Hablas'),
      drill('הוא גר לבד', '___ solo.', ['Vivo', 'Vive', 'Vives'], 'Vive'),
    ],
    imitations: [
      imitate('¿Ya‿hablaste con‿el médico?', 'עם מי הדיבור?', ['עם מי ששואלים אותו', 'עם מישהו אחר']),
      imitate('Trabaja‿en‿un banco y‿estudia por la noche.', 'על מי מדובר?', ['עליי', 'עליו או עליה'], 1),
    ],
  },
  {
    id: 'ser-identity',
    frame: 'X [es / son / soy] Y',
    contrastTipL1: 'בעברית ״אני רופא״ הוא משפט שלם. כאן חסר לו פועל: {soy médico}. מי, מה, מאיפה וממה עשוי: {ser}.',
    intro: { chunks: ['Mi hermana', 'es', 'médica.'], slotIndices: [1], meaningL1: 'אחותי רופאה', linked: 'Mi hermana‿es médica.' },
    drills: [
      drill('אני מישראל', '___ de Israel.', ['Estoy', 'Soy', 'Yo'], 'Soy'),
      drill('הספר מעניין', 'El libro ___ interesante.', ['es', 'está', 'hay'], 'es'),
      drill('הם אחים', '___ hermanos.', ['Están', 'Ellos', 'Son'], 'Son'),
      drill('השולחן מעץ', 'La mesa ___ de madera.', ['está', 'es', 'son'], 'es'),
      drill('המסיבה בבית שלי', 'La fiesta ___ en mi casa.', ['está', 'hay', 'es'], 'es'),
    ],
    imitations: [
      imitate('Mi padre‿es de México y mi madre‿es de‿aquí.', 'מי ממקסיקו?', ['אבא', 'אמא']),
      imitate('El concierto‿es‿en‿el parque.', 'מה יש בפארק?', ['מסעדה', 'הופעה'], 1),
    ],
  },
  {
    id: 'estar-place-state',
    frame: 'X [está / estoy] Y',
    contrastTipL1: 'איפה, ובאיזה מצב: {estar}. גם כאן העברית שותקת, ״אני עייף״, והספרדית לא: {estoy cansado}.',
    intro: { chunks: ['El baño', 'está', 'allá.'], slotIndices: [1], meaningL1: 'השירותים שם', linked: 'El baño‿está‿allá.' },
    drills: [
      drill('אני עייף', '___ cansado.', ['Soy', 'Yo', 'Estoy'], 'Estoy'),
      drill('המפתח על השולחן', 'La llave ___ en la mesa.', ['es', 'está', 'hay'], 'está'),
      drill('החנות סגורה', 'La tienda ___ cerrada.', ['es', 'tiene', 'está'], 'está'),
      drill('אתם בבית?', '¿___ en casa?', ['Están', 'Son', 'Hay'], 'Están'),
      drill('הוא מת (מצב, ובכל זאת)', '___ muerto.', ['Es', 'Está', 'Hay'], 'Está'),
    ],
    imitations: [
      imitate('Ana‿está‿en‿el trabajo y‿está muy cansada.', 'איפה אנה?', ['בעבודה', 'בבית']),
      imitate('El hotel está cerca de la‿estación.', 'איפה המלון?', ['ליד הים', 'ליד התחנה'], 1),
    ],
  },
  {
    id: 'me-gusta',
    frame: 'Me [gusta / gustan] X',
    contrastTipL1: 'חשבו ״מוצא חן בעיניי״: הדבר הוא הנושא, ולכן הוא קובע. דבר אחד או פעולה: {gusta}. כמה דברים: {gustan}.',
    intro: { chunks: ['Me', 'gustan', 'los perros.'], slotIndices: [1], meaningL1: 'אני אוהב כלבים' },
    drills: [
      drill('אני אוהב קפה', 'Me ___ el café.', ['gusto', 'gusta', 'gustan'], 'gusta'),
      drill('אני אוהב את הספרים האלה', 'Me ___ estos libros.', ['gusta', 'gusto', 'gustan'], 'gustan'),
      drill('אני אוהב לבשל', 'Me ___ cocinar.', ['gusta', 'gustan', 'gusto'], 'gusta'),
      drill('אתה אוהב את הבית?', '¿___ gusta la casa?', ['Tú', 'Te', 'Me'], 'Te'),
      drill('אני לא אוהב דגים', '___ gusta el pescado.', ['No me', 'Yo no', 'Me no'], 'No me'),
    ],
    imitations: [
      imitate('Me gustan las ciudades grandes.', 'אילו ערים?', ['קטנות', 'גדולות'], 1),
      imitate('No me gusta‿esperar‿el bus.', 'מה לא נעים?', ['לחכות לאוטובוס', 'לנסוע באוטובוס']),
    ],
  },
  {
    id: 'age-tener',
    frame: 'Tengo [X] años',
    contrastTipL1: 'גיל הוא משהו שיש לכם, לא משהו שאתם. {soy treinta} היא טעות. שימו לב ל-{ñ}: {años}, לא {anos}.',
    intro: { chunks: ['Tengo', 'treinta y dos', 'años.'], slotIndices: [0, 1], meaningL1: 'אני בן 32', linked: 'Tengo treinta‿y dos‿años.' },
    drills: [
      drill('אני בת 32', '___ treinta y dos años.', ['Soy', 'Estoy', 'Tengo'], 'Tengo'),
      drill('בן כמה אתה?', '¿Cuántos años ___?', ['tienes', 'eres', 'estás'], 'tienes'),
      drill('אבא שלי בן 67', 'Mi padre tiene ___ años.', ['setenta y seis', 'sesenta y siete', 'setenta y siete'], 'sesenta y siete'),
      drill('הבת שלנו בת 15', 'Nuestra hija tiene ___ años.', ['cincuenta', 'quinientos', 'quince'], 'quince'),
      drill('הבית בן 100', 'La casa tiene ___ años.', ['cien', 'ciento', 'un cien'], 'cien'),
    ],
    imitations: [
      imitate('Mi‿abuela tiene‿ochenta‿y tres‿años.', 'בת כמה סבתא?', ['73', '83'], 1),
      imitate('Mi hijo cumple catorce‿años mañana.', 'בן כמה הוא יהיה?', ['14', '40']),
    ],
  },
  {
    id: 'dates',
    frame: 'el [X] de [mes]',
    contrastTipL1: 'מספר רגיל, לא סידורי: {el quince de mayo}. רק ל-1 בחודש אומרים באמריקה {el primero}. ״ב-15״ הוא {el quince}, בלי {en}.',
    intro: { chunks: ['Nací', 'el quince', 'de mayo.'], slotIndices: [1, 2], meaningL1: 'נולדתי ב-15 במאי' },
    drills: [
      drill('ב-15 במאי', '___ de mayo', ['en quince', 'el quince', 'el cincuenta'], 'el quince'),
      drill('ב-26 ביולי', 'el ___ de julio', ['veintiséis', 'veinte seis', 'dieciséis'], 'veintiséis'),
      drill('ב-31 בדצמבר', 'el ___ de diciembre', ['treintaiuno', 'trece y uno', 'treinta y uno'], 'treinta y uno'),
      drill('ב-1 בינואר', 'el ___ de enero', ['primer', 'primero', 'un'], 'primero'),
      drill('נולדתי ב-1985', 'Nací en mil ___ ochenta y cinco.', ['nueve cientos', 'noventa', 'novecientos'], 'novecientos'),
    ],
    imitations: [
      imitate('El viaje‿es‿el veintidós de‿agosto.', 'מתי הנסיעה?', ['ב-12 באוגוסט', 'ב-22 באוגוסט'], 1),
      imitate('La reunión‿es‿el martes, siete de‿abril.', 'באיזה תאריך?', ['ב-7 באפריל', 'ב-17 באפריל']),
    ],
  },
]

export const patternSources: readonly PatternSource[] = [...firstPatterns, ...advancedPatterns]

/** Greeting, paying and asking the time are of use on the first day. The rest comes by theme. */
export const teachingOrder: readonly string[] = [
  'call-como-estas', 'call-cafecito', 'numbers-prices', 'call-cuanto-cuesta',
  'verb-endings-singular', 'ser-identity', 'estar-place-state', 'telling-time', 'call-que-hora',
  'me-gusta', 'age-tener', 'dates', 'call-la-cuenta',
  'big-prices', 'verb-endings-plural', 'ser-or-estar', 'a-ana-le-gusta', 'me-duele-me-falta',
  'irse-dormirse', 'por-path', 'para-goal', 'event-or-scene', 'call-que-pena', 'call-dale',
  'vos-forms', 'call-ponme', 'vosotros-forms',
  'past-by-view', 'quiero-que', 'cuando-subjunctive', 'que-tiene-que-tenga', 'softened-requests',
  'si-tuviera', 'call-usted',
]

export const patternIntroPath = (id: string) => `patterns/${id}_intro`
export const patternImitationPath = (id: string, index: number) => `patterns/${id}_eit-${index + 1}`
export const callPath = (id: string) => `patterns/${id}_call`
export const replyPath = (id: string) => `patterns/${id}_reply`

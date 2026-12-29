import { type FoundationSource, build, example, hear, said } from './foundationSourceTypes'

/** Cards about words and sentences. */
export const sentenceCards: readonly FoundationSource[] = [
  {
    id: 'numbers-and-prices',
    trackId: 'patterns',
    targetTrackLevel: 1,
    titleL1: 'מספרים, מחירים ושעות',
    summaryL1: '{16-29} במילה אחת, מ-31 בנפרד, ושלושה זוגות שנשמעים דומה.',
    relatedTags: [
      'sound:number-60-70', 'sound:number-14-40', 'sound:number-15-500', 'sound:number-2-12',
      'trap:number', 'pattern:numbers-prices', 'pattern:telling-time', 'pattern:dates',
      'pattern:age-tener', 'pattern:big-prices',
    ],
    explanationBlocks: [
      {
        ruleL1: 'מ-16 עד 29 המספר התאחד למילה אחת, ולפעמים קיבל סימן. מ-31 שלוש מילים עם {y}, ורק בין עשרות ליחידות: {ciento uno}, בלי {y}.',
        examples: [example('[dieciséis]', '16'), example('[veintidós]', '22'), said('[treinta‿y‿uno]', '31'), example('[ciento uno]', '101')],
      },
      {
        ruleL1: '{cien} למאה עגולה, {ciento} כשיש המשך. המאות משתנות במין, ושלוש מהן לא לפי הכלל: {quinientos}, {setecientos}, {novecientos}.',
        examples: [example('[cien] pesos', '100 פסו'), example('[ciento] veinte', '120'), example('quinient[as] personas', '500 אנשים'), example('[setecientos] euros', '700 אירו')],
      },
      {
        ruleL1: 'שישים ושבעים נבדלים באות אחת: ס׳ מ-{seis}, ט׳ מ-{siete}. 14 ו-40, 15 ו-500: הקשיבו לסוף. {-ce} הוא עשרה ומשהו, {-enta} הן עשרות.',
        examples: [said('se[s]enta', '60'), said('se[t]enta', '70'), said('cator[ce]', '14'), said('cuar[enta]', '40')],
      },
      {
        ruleL1: 'שעות עם {y} ו-{menos}, או {cuarto para} באמריקה. בכתב, 1.500,50 בספרד, בארגנטינה ובקולומביה הוא 1,500.50 במקסיקו. קוראים אותו דבר: {mil quinientos con cincuenta}.',
        examples: [example('las ocho [menos cuarto]', '07:45'), example('[cuarto para las] ocho', '07:45 (אמריקה)'), example('mil quinientos [con] cincuenta', '1.500,50')],
      },
    ],
    hebrewContrastL1: 'בעברית שומעים ״שלושים ואחת״ והסוף מוכר. בספרדית המספר עף במהירות, ולכן מתרגלים אותו בקול ובספרות יחד, לא כמילים ברשימה.',
    drills: [
      hear('sesenta', ['setenta', 'sesenta']),
      hear('cuarenta', ['catorce', 'cuarenta']),
      hear('quinientos', ['quinientos', 'quince']),
      build('27', '___', ['veinte y siete', 'veintisiete', 'veinte siete'], 'veintisiete'),
      build('101', '___', ['cien uno', 'ciento y uno', 'ciento uno'], 'ciento uno'),
    ],
  },
  {
    id: 'pro-drop',
    trackId: 'patterns',
    targetTrackLevel: 2,
    titleL1: 'מי עשה? מקשיבים לסוף של הפועל',
    summaryL1: 'כינוי הגוף נשאר בחוץ. האוזן צריכה לעבור מההתחלה של המשפט אל הסיומת.',
    relatedTags: ['pattern:verb-endings-singular', 'pattern:verb-endings-plural'],
    explanationBlocks: [
      {
        ruleL1: 'קודם שלושה: {-o} אני, {-s} אתה, תנועה לבדה הוא או היא. אלה רוב השיחה.',
        examples: [example('habl[o]', 'אני מדבר'), example('habla[s]', 'אתה מדבר'), example('habl[a]', 'היא מדברת')],
      },
      {
        ruleL1: 'בעבר ההבדל הוא לפעמים רק הטעמה: {hablo} אני עכשיו, {habló} היא אתמול. לכן אין טעם לחפש {yo} או {ayer}, הם לא תמיד שם.',
        examples: [example('compr[é]', 'קניתי'), example('compr[aste]', 'קנית'), example('compr[ó]', 'הוא קנה')],
      },
      {
        ruleL1: 'אחר כך הרבים: {-mos} אנחנו, {-n} הם. {yo} ו-{tú} חוזרים רק כדי להדגיש: {yo pago}, ״אני משלם, לא אתה״.',
        examples: [example('habla[mos]', 'אנחנו מדברים'), example('habla[n]', 'הם מדברים'), example('[Yo] pago.', 'אני משלם (ולא אתה)')],
      },
    ],
    hebrewContrastL1: 'את זה אתם כבר עושים: ״הלכתי״, ״הלכת״, בלי ״אני״ ובלי ״אתה״. רק שבספרדית זה עובד גם בהווה, ששם העברית חייבת כינוי.',
    drills: [
      build('קנית לחם?', '¿___ pan?', ['Compró', 'Compraste', 'Compré'], 'Compraste'),
      build('היא קנתה לחם?', '¿___ pan?', ['Compraste', 'Compré', 'Compró'], 'Compró'),
      hear('hablas', ['habla', 'hablas']),
      hear('compré', ['compré', 'compró']),
      build('אנחנו גרים כאן', '___ aquí', ['viven', 'vivimos', 'nosotros'], 'vivimos'),
    ],
  },
  {
    id: 'ser-and-estar',
    trackId: 'patterns',
    targetTrackLevel: 3,
    titleL1: '{ser} או {estar}: לסווג או לדווח',
    summaryL1: 'לא ״קבוע מול זמני״. והכי חשוב: לא להשמיט את שניהם.',
    relatedTags: ['trap:ser_estar', 'pattern:ser-identity', 'pattern:estar-place-state', 'pattern:ser-or-estar'],
    explanationBlocks: [
      {
        ruleL1: 'הטעות הישראלית היא לא לבחור לא נכון, אלא לא לבחור: ״אני עייף״ יוצא {yo cansado}. בספרדית אין משפט בלי פועל.',
        examples: [example('[Estoy] cansado.', 'אני עייף'), example('Ana [es] médica.', 'אנה רופאה'), example('¿Dónde [está]?', 'איפה זה?')],
      },
      {
        ruleL1: '{ser} שם את הדבר בקטגוריה. {estar} מדווח מה מצבו, ביחס למה שיכול היה להיות. לכן {está muerto}: הכי קבוע שיש, ובכל זאת מצב.',
        examples: [example('El limón [es] verde.', 'לימון הוא ירוק'), example('La banana [está] verde.', 'הבננה לא בשלה'), said('[Está] muerto.', 'הוא מת')],
      },
      {
        ruleL1: 'איפה? {estar}. אבל אירוע לא ״נמצא״, הוא קורה: {la fiesta es en mi casa}.',
        examples: [example('El baño [está] allá.', 'השירותים שם'), example('La fiesta [es] en mi casa.', 'המסיבה בבית שלי')],
      },
    ],
    hebrewContrastL1: 'הבחירה עצמה קיימת בעברית במקום אחר: ״הוא משעמם״ מול ״משעמם לו״. {es aburrido}, {está aburrido}.',
    drills: [
      build('הקפה הקולומביאני טוב (כלל)', 'El café colombiano ___ bueno.', ['está', 'es', 'hay'], 'es'),
      build('הקפה הזה מעולה (מה שבכוס)', 'Este café ___ buenísimo.', ['es', 'hay', 'está'], 'está'),
      build('אני עייף', '___ cansado.', ['Yo', 'Estoy', 'Soy'], 'Estoy'),
      build('הפגישה במשרד (אירוע)', 'La reunión ___ en la oficina.', ['está', 'hay', 'es'], 'es'),
      build('המשרד קרוב (מקום)', 'La oficina ___ cerca.', ['está', 'es', 'hay'], 'está'),
    ],
  },
  {
    id: 'gustar-and-se',
    trackId: 'patterns',
    targetTrackLevel: 4,
    titleL1: '{gustar}, ופעלים ש-{se} משנה אותם',
    summaryL1: 'הדבר הוא שעושה, והאדם הוא שזה קורה לו.',
    relatedTags: ['trap:verb_shift', 'pattern:me-gusta', 'pattern:a-ana-le-gusta', 'pattern:me-duele-me-falta', 'pattern:irse-dormirse'],
    explanationBlocks: [
      {
        ruleL1: '״מוצא חן בעיניי״ הוא בדיוק המבנה. לכן {me gusta el café}, ״הקפה מוצא חן״, אבל {me gustan los perros}, ״הכלבים מוצאים חן״.',
        examples: [example('Me [gusta] el café.', 'אני אוהב קפה'), example('Me [gustan] los perros.', 'אני אוהב כלבים')],
      },
      {
        ruleL1: 'השם הראשון במשפט מטעה. {A Ana le gusta Pedro}: ה-{a} אומרת שאנה היא מי שזה קורה לה. מי שמוצא חן הוא פדרו.',
        examples: [example('[A Ana le] gusta Pedro.', 'אנה מחבבת את פדרו'), example('[Me] duele la cabeza.', 'כואב לי הראש'), example('[Me] falta tiempo.', 'חסר לי זמן')],
      },
      {
        ruleL1: '{se} קטנה מסמנת את רגע המעבר. {dormir} לישון, {dormirse} להירדם. {ir} לאן, {irse} מכאן. {quedar} נותר, {quedarse} נשאר מרצונו.',
        examples: [example('[Me] voy.', 'אני הולך (מכאן)'), example('[Me] dormí temprano.', 'נרדמתי מוקדם'), example('[Me] quedo aquí.', 'אני נשאר כאן')],
      },
    ],
    hebrewContrastL1: 'גם בעברית יש זוגות כאלה: ישן ונרדם, הלך והסתלק, שם ולבש. שם מחליפים פועל, וכאן מוסיפים {se}.',
    drills: [
      build('אני אוהב את הערים האלה', 'Me ___ estas ciudades.', ['gusta', 'gustan', 'gusto'], 'gustan'),
      build('פדרו מחבב את אנה', '___ gusta Ana.', ['Pedro', 'Pedro le', 'A Pedro le'], 'A Pedro le'),
      build('נרדמתי', '___', ['Dormí', 'Me dormí', 'Dormirse'], 'Me dormí'),
      build('אני הולך מכאן', '___', ['Voy', 'Ir', 'Me voy'], 'Me voy'),
      build('כואבות לי העיניים', 'Me ___ los ojos.', ['duelen', 'duele', 'duelo'], 'duelen'),
    ],
  },
  {
    id: 'por-and-para',
    trackId: 'patterns',
    targetTrackLevel: 5,
    titleL1: '{por} ו-{para}: מוצא, מסלול, יעד',
    summaryL1: 'תמונה אחת במקום רשימת כללים. {por} מאחור ובדרך, {para} קדימה.',
    relatedTags: ['trap:por_para', 'pattern:por-path', 'pattern:para-goal'],
    explanationBlocks: [
      {
        ruleL1: 'ציירו חץ: מוצא, מסלול, יעד. {por} הוא כל מה שלפני הסוף: מה גרם, דרך איפה, באיזה אמצעי, תמורת מה.',
        examples: [example('Lo hago [por ti].', 'אני עושה את זה בגללך'), example('[por la playa]', 'לאורך החוף'), example('[por WhatsApp]', 'בווטסאפ'), example('diez euros [por esto]', 'עשרה אירו תמורת זה')],
      },
      {
        ruleL1: '{para} הוא קצה החץ: לאן, למי, לשם מה, עד מתי.',
        examples: [example('[para Madrid]', 'למדריד'), example('[para hablar]', 'כדי לדבר'), example('[para mañana]', 'למחר'), example('Es [para ti].', 'זה בשבילך')],
      },
      {
        ruleL1: 'אותו משפט, שתי תמונות. {lo hago por ti}: אתה הסיבה. {lo hago para ti}: אתה תקבל.',
        examples: [example('Trabajo [por] mi familia.', 'אני עובד בגלל המשפחה'), example('Trabajo [para] mi tío.', 'אני עובד אצל דוד שלי')],
      },
    ],
    hebrewContrastL1: '״בשביל״ מכסה את שניהם, ולכן אי אפשר לתרגם. שאלו במקום זה: זה מאחוריי, או לפניי?',
    drills: [
      build('תודה על הכול (סיבה)', 'Gracias ___ todo.', ['para', 'por', 'de'], 'por'),
      build('הקפה בשביל אמא (מקבלת)', 'El café es ___ mamá.', ['por', 'a', 'para'], 'para'),
      build('נכנסנו דרך החלון (מסלול)', 'Entramos ___ la ventana.', ['para', 'por', 'a'], 'por'),
      build('אני קורא כדי ללמוד (מטרה)', 'Leo ___ aprender.', ['para', 'por', 'de'], 'para'),
      build('שילמתי שמונה פסו תמורת הלחם', 'Pagué ocho pesos ___ el pan.', ['para', 'a', 'por'], 'por'),
    ],
  },
  {
    id: 'two-pasts',
    trackId: 'patterns',
    targetTrackLevel: 6,
    titleL1: 'שני עברים, מצלמה אחת',
    summaryL1: 'אותו אירוע אפשר לצלם מבחוץ, שלם, או מבפנים, בלי קצוות.',
    relatedTags: ['trap:verb_tense', 'pattern:event-or-scene', 'pattern:past-by-view'],
    explanationBlocks: [
      {
        ruleL1: '{Indefinido}, {sonó}: רואים את כל האירוע, עם התחלה וסוף. הוא מקדם את הסיפור.',
        examples: [example('[Sonó] el teléfono.', 'הטלפון צלצל'), example('[Llegué] a las ocho.', 'הגעתי בשמונה')],
      },
      {
        ruleL1: '{Imperfecto}, {dormía}: אנחנו בתוך התמונה, ולא רואים את הקצוות. רקע, הרגל, מצב.',
        examples: [example('[Dormía].', 'ישנתי (באמצע)'), example('[Llovía] mucho.', 'ירד הרבה גשם (ברקע)'), example('Cada mañana [llegaba] tarde.', 'כל בוקר הוא איחר')],
      },
      {
        ruleL1: 'לא האורך קובע, אלא הגבול. {estuve enfermo tres días}: מצב, אבל סגור. {viví allí diez años}: עשר שנים, ובכל זאת {indefinido}.',
        examples: [example('[Estuve] enfermo tres días.', 'הייתי חולה שלושה ימים'), example('[Viví] allí diez años.', 'גרתי שם עשר שנים'), example('Cuando la [conocí], [tenía] veinte años.', 'כשהכרתי אותה הייתה בת 20')],
      },
    ],
    hebrewContrastL1: 'עברית אומרת ״ישנתי״ בשני המקרים. אם אפשר להחליף ב״הייתי ישן״ או ב״בדיוק ישנתי״, זה {imperfecto}.',
    drills: [
      build('ישנתי כשהגעת', '___ cuando llegaste.', ['Dormí', 'Dormía', 'Duermo'], 'Dormía'),
      build('פתאום ירד גשם (האירוע)', 'De repente ___.', ['llovía', 'llueve', 'llovió'], 'llovió'),
      build('הייתי חולה יומיים', '___ enfermo dos días.', ['Estuve', 'Estaba', 'Era'], 'Estuve'),
      build('כשהייתי קטן קראתי הרבה', 'De niño ___ mucho.', ['leí', 'leía', 'leo'], 'leía'),
      hear('llegaba', ['llegaba', 'llegará']),
    ],
  },
  {
    id: 'subjunctive-frames',
    trackId: 'patterns',
    targetTrackLevel: 7,
    titleL1: '12 צירופים שמחליפים תנועה',
    summaryL1: '{Subjuntivo} בלי טבלאות: לומדים את הפותח, והפועל בא איתו.',
    relatedTags: ['pattern:quiero-que', 'pattern:cuando-subjunctive', 'pattern:que-tiene-que-tenga', 'pattern:si-tuviera'],
    explanationBlocks: [
      {
        ruleL1: 'אחרי שנים עשר אלה הוא חובה: {quiero que, espero que, ojalá, para que, antes de que, sin que, es importante que, te pido que, no creo que, me alegra que}, {cuando} לעתיד, וציווי בשלילה.',
        examples: [example('Quiero que [vengas].', 'אני רוצה שתבוא'), example('Ojalá [venga].', 'הלוואי שיבוא'), example('Te llamo para que [sepas].', 'אני מתקשר כדי שתדע'), example('No te [preocupes].', 'אל תדאג')],
      },
      {
        ruleL1: 'הצורה היא החלפת תנועה: {-a} הופכת ל-{-e}, ו-{-e} ל-{-a}. {habla, hable}. {come, coma}.',
        examples: [example('habl[a], habl[e]', 'הוא מדבר, שידבר'), example('com[e], com[a]', 'הוא אוכל, שיאכל')],
      },
      {
        ruleL1: 'לפעמים הבחירה היא המסר. {que tiene balcón}: יש אחת כזאת. {que tenga balcón}: מחפש, אולי אין.',
        examples: [example('Busco un departamento que [tiene] balcón.', 'דירה מסוימת עם מרפסת'), example('Busco un departamento que [tenga] balcón.', 'דירה כלשהי, רק שתהיה מרפסת')],
      },
      {
        ruleL1: 'ולדמיון יש צורה משלו: {si tuviera tiempo, iría}. אחרי {si} אף פעם לא {tendría}.',
        examples: [example('Si [tuviera] tiempo, iría.', 'אילו היה לי זמן, הייתי הולך')],
      },
    ],
    hebrewContrastL1: 'גם העברית מחליפה כאן: ״אני רוצה שתבוא״ ולא ״אני רוצה שאתה בא״. אותו מקום בדיוק, אז אפשר לסמוך על האוזן.',
    drills: [
      build('אני מקווה שהיא בסדר', 'Espero que ___ bien.', ['está', 'esté', 'estar'], 'esté'),
      build('כשתגיע, תודיע לי', 'Cuando ___, avísame.', ['llegas', 'llegaste', 'llegues'], 'llegues'),
      build('אל תדבר', 'No ___.', ['hables', 'hablas', 'habla'], 'hables'),
      build('אני רוצה לאכול (אני עצמי)', 'Quiero ___.', ['que coma', 'comer', 'como'], 'comer'),
      build('דירה כלשהי עם מרפסת', 'un departamento que ___ balcón', ['tiene', 'tener', 'tenga'], 'tenga'),
    ],
  },
  {
    id: 'closeness-and-tact',
    trackId: 'patterns',
    targetTrackLevel: 8,
    titleL1: 'קרבה, נימוס ומילים קטנות',
    summaryL1: '{tú, vos, usted}, למה {-ito} מרכך, ומי אומר ״לא״ בלי לומר ״לא״.',
    relatedTags: ['trap:social_formula', 'trap:discourse', 'pattern:softened-requests'],
    explanationBlocks: [
      {
        ruleL1: '{tú} לחבר, {usted} למי שלא מכירים, {vos} בארגנטינה ובעוד מקומות. ובקולומביה {usted} גם הכי קרוב: בן זוג, אמא, חבר. זה לא ריחוק, זו {usted de confianza}.',
        examples: [example('¿[Usted] ya comió?', 'כבר אכלת? (גם לבן זוג, בבוגוטה)'), example('¿[Tú] qué dices?', 'מה אתה אומר?'), said('¿[Vos] qué decís?', 'מה אתה אומר?', 'rioplatense')],
      },
      {
        ruleL1: 'ספרד ישירה, כמעט כמו ישראל: {ponme un café}. אמריקה מרככת: שאלה, {por favor}, הקטנה. שם סירוב הוא {qué pena, se me complica}, וכולם מבינים.',
        examples: [said('[Ponme] un café.', 'שים לי קפה', 'castilian'), example('¿[Me trae] un cafecito?', 'אפשר קפה?'), example('[Qué pena], hoy no puedo.', 'חבל, היום אני לא יכול')],
      },
      {
        ruleL1: '{-ito} לא מקטינה את הדבר אלא את הבקשה. {un momentito}, {ahorita}, {un poquito}. אבל {ahorita} במקסיקו יכולה להיות גם בעוד שעה.',
        examples: [example('un moment[ito]', 'רגע קטן'), example('un poqu[ito]', 'קצת-קצת'), example('ahor[ita]', 'תכף')],
      },
      {
        ruleL1: 'מילים שקונות זמן: {bueno, pues, o sea, a ver}. כל מקום והסימן שלו: {che, dale} בארגנטינה, {vale, hombre} בספרד, {qué padre} במקסיקו.',
        examples: [example('[Bueno], vamos.', 'טוב, הולכים'), example('[O sea], no vienes.', 'כלומר, אתה לא בא'), said('[Hombre], claro.', 'נו, ברור', 'castilian')],
      },
    ],
    hebrewContrastL1: 'ישירות ישראלית עוברת טוב במדריד, ופחות בבוגוטה. אל תוותרו עליה, רק הוסיפו לפניה שאלה.',
    drills: [
      build('בקשה רכה במקסיקו', '¿___ un café, por favor?', ['Ponme', 'Me trae', 'Dame'], 'Me trae'),
      build('לסרב בלי ״לא״', 'Qué pena, ___.', ['no quiero', 'nunca', 'se me complica'], 'se me complica'),
      build('רגע קטן, ברכות', 'un ___', ['momentito', 'momento ya', 'momentazo'], 'momentito'),
      build('״כלומר...״', '___, no vienes.', ['Che', 'O sea', 'Vale'], 'O sea'),
      build('אני אוהב אותך, חבר', '___, amigo.', ['Te amo', 'Me gustas', 'Te quiero mucho'], 'Te quiero mucho'),
    ],
  },
  {
    id: 'false-friends',
    trackId: 'patterns',
    targetTrackLevel: 9,
    titleL1: 'חברים מדומים, ותרגום מעברית',
    summaryL1: 'מילים שהאנגלית מבטיחה משהו אחר, ומשפטים שהעברית שולחת לכיוון הלא נכון.',
    relatedTags: ['trap:false_friend', 'trap:gender_flip'],
    explanationBlocks: [
      {
        ruleL1: 'האנגלית מטעה: {embarazada} היא בהיריון, {éxito} הצלחה, {constipado} מצונן, {soportar} לסבול.',
        examples: [example('Está [embarazada].', 'היא בהיריון'), example('¡Qué [vergüenza]!', 'איזו פדיחה!'), example('¿Dónde está la [salida]?', 'איפה היציאה?'), example('No lo [soporto].', 'אני לא סובל אותו')],
      },
      {
        ruleL1: 'העברית מטעה: ״קר לי״ הוא {tengo frío}, לא {estoy frío}. ״בן כמה״ הוא {tienes}, לא {eres}. ״לקחת אוטובוס״ הוא {tomar}, ורק בספרד {coger}: באמריקה זו מילה גסה.',
        examples: [example('[Tengo] frío.', 'קר לי'), example('[Tengo] hambre.', 'אני רעב'), example('[Tomo] el bus.', 'אני לוקח אוטובוס')],
      },
      {
        ruleL1: 'גם המין מתהפך: {el sol} זכר, ו-{la mesa, la leche, la nariz, la llave} נקבה. לומדים את המילה יחד עם {el} או {la}, כי התואר הולך אחריה.',
        examples: [example('[el] sol', 'השמש'), example('[la] leche fría', 'חלב קר'), example('[el] problema', 'הבעיה'), example('[la] mano', 'היד')],
      },
    ],
    hebrewContrastL1: 'כשמילה נראית כמו אנגלית, היא נכונה ברוב המקרים. המעטות שלא הן בדיוק אלה שמביכות, ולכן לומדים אותן בזוגות.',
    drills: [
      build('איפה היציאה?', '¿Dónde está ___?', ['el éxito', 'la salida', 'el exit'], 'la salida'),
      build('קר לי', '___ frío.', ['Estoy', 'Soy', 'Tengo'], 'Tengo'),
      build('כיום אני גר כאן', '___ vivo aquí.', ['Actualmente', 'En realidad', 'De hecho'], 'Actualmente'),
      build('ספרייה (שואלים בה ספרים)', '___', ['la librería', 'la biblioteca', 'la carpeta'], 'la biblioteca'),
      build('בעיה גדולה', '___ gran problema', ['una', 'la', 'un'], 'un'),
    ],
  },
]

/** Rows of tiers 2 and 3, written as in `lexiconSources.ts`. */
export const advancedRows = {
  tier2: `
treinta | number | 30, שלושים | מכאן העשרות נגמרות ב-{a}, והיחידות נפרדות: {treinta y uno}. | Tengo treinta años. | פחות מחמישים/יותר מחמישים | 0
treinta y uno | number | 31, שלושים ואחת | שלוש מילים. אחת מהן, {y}, כמעט נבלעת. | El treinta y uno de enero. | פחות מחמישים/יותר מחמישים | 0
cuarenta | number | 40, ארבעים | נגמר כמו כל העשרות ב-{-enta}. {catorce} הוא 14. | Cuarenta minutos en bus. | פחות מחמישים/יותר מחמישים | 0
cincuenta | number | 50, חמישים | {cuen} היא הברה אחת. | Cuesta cincuenta pesos. | פחות מארבעים/יותר מארבעים | 1
sesenta | number | 60, שישים | ס׳ באמצע, כמו {seis}. עם ט׳ זה 70. | Mi padre tiene sesenta años. | פחות מחמישים/יותר מחמישים | 1
setenta | number | 70, שבעים | ט׳ באמצע, כמו {siete}. עם ס׳ זה 60. | Son setenta pesos. | פחות מחמישים/יותר מחמישים | 1
ochenta | number | 80, שמונים | כמו {ocho}. | Hay ochenta sillas. | פחות מחמישים/יותר מחמישים | 1
noventa | number | 90, תשעים | {nueve} עם {ue}, אבל {noventa} עם {o}. | Mi abuela tiene noventa años. | פחות מחמישים/יותר מחמישים | 1
cien | number | 100 בדיוק | רק למאה עגולה: {cien pesos}, {cien mil}. | Vale cien pesos. | פחות מאלף/יותר מאלף | 0
ciento | number | מאה ו... | כשיש המשך: {ciento uno}, {ciento veinte}. | Son ciento veinte pesos. | פחות מאלף/יותר מאלף | 0
doscientos | number | 200, מאתיים | המאות משתנות במין: {doscientas personas}. | Cuesta doscientos pesos. | פחות מאלף/יותר מאלף | 0
quinientos | number | 500, חמש מאות | לא {cincocientos}. {quince} הוא 15. | Quinientos gramos de queso. | פחות מאלף/יותר מאלף | 0
setecientos | number | 700, שבע מאות | לא {sietecientos}: ה-{i} נעלמת, כמו ב-{setenta}. | Hay setecientos libros. | פחות מאלף/יותר מאלף | 0
novecientos | number | 900, תשע מאות | לא {nuevecientos}. גם כאן {o}, כמו ב-{noventa}. | Son novecientos kilómetros. | פחות מאלף/יותר מאלף | 0
mil | number | 1,000, אלף | בלי {un}: {mil pesos}. 2,000 הוא {dos mil}. | Cuesta mil pesos. | פחות ממאה/יותר ממאה | 1
un millón | number | מיליון | כאן כן {un}, ואחריו {de}: {un millón de pesos}. | Vale un millón de pesos. | פחות ממאה/יותר ממאה | 1
la nariz | gender_flip | אף | בעברית זכר, וכאן נקבה. | Tengo la nariz fría. | גוף/בגד | 0
el problema | gender_flip | בעיה | מסתיים ב-{a} ובכל זאת זכר. כך כל {-ma} מיוונית: {el tema, el clima}. | No es un problema. | קושי/פתרון | 0
el mapa | gender_flip | מפה | זכר: {el mapa}. בעברית נקבה. | Busco el mapa del metro. | דרך/אוכל | 0
el puente | | גשר | זכר, כמו בעברית. גם ״יום גישור״ לסוף שבוע ארוך. | Cruzamos el puente. | מבנה/חיה | 0
el árbol | stress | עץ | ההטעמה על {ár}, ולכן הסימן: המילה נגמרת ב-{l}. | Hay un árbol en el patio. | צומח/חיה | 0
la silla | gender_flip | כיסא | בעברית זכר, וכאן נקבה. | Esta silla está libre. | רהיט/אוכל | 0
el viaje | gender_flip | נסיעה, טיול | כל {-aje} הוא זכר. בעברית נקבה. | El viaje dura dos horas. | דרך/אוכל | 0
la ventana | gender_flip | חלון | בעברית זכר, וכאן נקבה. | Abre la ventana. | בית/גוף | 0
la llave | gender_flip | מפתח | בעברית זכר, וכאן נקבה. {ll} היא י׳. | No encuentro la llave. | לפתוח/לאכול | 0
el coche @es | | מכונית (ספרד) | באמריקה {carro} או {auto}. | El coche está en la calle. | תחבורה/רהיט | 0
el carro | sound_spelling | מכונית (אמריקה) | {rr} מתגלגלת. עם {r} אחת: {caro}, ״יקר״. | Mi carro es viejo. | תחבורה/רהיט | 0
el vecino | sound_spelling | שכן | {v} כמו {b}, ו-{c} היא ס׳. | Mi vecino toca la guitarra. | אדם/חפץ | 0
el jefe | sound_spelling | בוס | {j} היא ח׳. | Mi jefe está de viaje. | עבודה/חופשה | 0
la reunión | stress | פגישה, ישיבה | כל {-ión} עם סימן ביחיד, ובלי סימן ברבים: {reuniones}. | La reunión es a las diez. | עבודה/חופשה | 0
gustar | verb_shift | למצוא חן | הדבר הוא הנושא: {me gustan los perros}, ״הכלבים מוצאים חן בעיניי״. | Me gusta el café. | הנאה/כאב | 0
encantar | verb_shift | למצוא חן מאוד | כמו {gustar}, אבל חזק: {me encanta}. בלי {mucho}. | Me encanta esta canción. | הנאה/כאב | 0
doler | verb_shift | לכאוב | {me duele la cabeza}: הראש כואב לי, כמו בעברית. | Me duele la cabeza. | הנאה/כאב | 1
faltar | verb_shift | להיות חסר | {me falta} ״חסר לי״, {faltan dos días} ״נשארו יומיים״. | Falta una silla. | יש/אין | 1
irse | verb_shift | ללכת מכאן, לעזוב | {ir} הוא לאן, {irse} הוא מכאן: {me voy}. | Tengo que irme ya. | לבוא/לעזוב | 1
dormir | verb_shift | לישון | {duermo} עכשיו, {dormí} אתמול. | Necesito dormir ocho horas. | לישון/לעבוד | 0
dormirse | verb_shift | להירדם | ה-{se} היא הרגע של המעבר, כמו בניין נפעל. | El niño va a dormirse. | הרגע/כל הלילה | 0
quedar | verb_shift | להישאר (נותר); לקבוע פגישה | {quedan dos} ״נשארו שניים״. בספרד גם ״קבענו״. | Quedan dos sillas. | נותר/עזב | 0
quedarse | verb_shift | להישאר במקום | {me quedo aquí}: האדם בוחר להישאר. | Quiero quedarme en casa. | להישאר/ללכת | 0
poner | verb_shift | לשים | {pongo, pones}. בספרד גם להזמין: {ponme un café}. | Voy a poner la mesa. | לשים/לקחת | 0
ponerse | verb_shift | ללבוש; להיעשות (מצב) | {me pongo la chaqueta} על הגוף, {se puso triste} ״נעשה עצוב״. | Voy a ponerme la chaqueta. | על הגוף/על השולחן | 0
llevar | verb_shift | להביא לשם, לשאת | הכיוון הוא מכאן והלאה. הפוך מ-{traer}. | Voy a llevar pan a tu casa. | לשאת/להשאיר | 0
llevarse | verb_shift | לקחת איתך; להסתדר עם | {me lo llevo} בחנות: ״אני לוקח״. | Quiero llevarme este libro. | לקחת/להשאיר | 0
levantarse | verb_shift | לקום | {me levanto a las siete}, ״אני קם בשבע״. | No me gusta levantarme temprano. | בוקר/לילה | 0
necesitar | | להיות צריך | לא רפלקסיבי ובלי מילת יחס: {necesito ayuda}. | Necesito ayuda. | צורך/ויתור | 0
buscar | por_para | לחפש | בלי {por} ובלי {para}: {busco trabajo}. | Busco la calle Mayor. | לחפש/למצוא | 0
encontrar | | למצוא | {encuentro} עם {ue}, {encontré} בלי. | No puedo encontrar el hotel. | לחפש/למצוא | 1
esperar | | לחכות; לקוות | אותה מילה. {espero que} הוא ״אני מקווה ש״. | Espero el bus. | לחכות/למהר | 0
llegar | sound_spelling | להגיע | {llego} אני עכשיו, {llegó} הוא אתמול. | Vamos a llegar tarde. | להגיע/לצאת | 0
salir | | לצאת | {salgo, sales, sale}. ה-{g} רק ב״אני״. | Salimos a las ocho. | להגיע/לצאת | 1
pedir | | לבקש, להזמין | {pido, pides}. לשאול שאלה זה {preguntar}. | Voy a pedir una sopa. | לבקש/לתת | 0
temprano | verb_shift | מוקדם | בספרד גם {pronto}. | Me levanto temprano. | מוקדם/מאוחר | 0
tarde | | מאוחר; אחר הצהריים | {llego tarde} ״מאחר״, {por la tarde} ״אחר הצהריים״. | Es muy tarde. | מוקדם/מאוחר | 1
mientras | verb_tense | בזמן ש | פותחת רקע, ולכן בא אחריה לרוב {imperfecto}: {mientras dormía}. | Leo mientras espero. | זמן/מקום | 0
de repente | verb_tense | פתאום | האירוע שאחריה נכנס לתמונה: {de repente sonó}. | De repente, se fue la luz. | לאט/בבת אחת | 1
la salida | false_friend | יציאה | זו היציאה. {éxito} היא הצלחה. | ¿Dónde está la salida? | מקום/רגש | 0
el éxito | false_friend | הצלחה | לא {exit}. יציאה היא {salida}. | La película es un éxito. | הצלחה/דלת | 0
la librería | false_friend | חנות ספרים | לא {library}. ספרייה היא {biblioteca}. | Compré un libro en la librería. | קונים ספרים/שואלים ספרים | 0
la biblioteca | | ספרייה | שואלים שם ספרים ומחזירים. קונים ב-{librería}. | Estudio en la biblioteca. | קונים ספרים/שואלים ספרים | 1
la carpeta | false_friend | תיקייה, קלסר | לא {carpet}. שטיח הוא {alfombra}. | El papel está en la carpeta. | מסמכים/רצפה | 0
la foto | gender_flip | תמונה, צילום | קיצור של {fotografía}, ולכן נקבה למרות ה-{o}. | ¿Me sacas una foto? | תמונה/צליל | 0
la tarjeta | sound_spelling | כרטיס (אשראי) | {j} היא ח׳: {tar-je-ta}. | ¿Puedo pagar con tarjeta? | לשלם/לאכול | 0
la fiesta | ser_estar | מסיבה | איפה שקורה אירוע: {ser}. {La fiesta es en mi casa}. | La fiesta es en mi casa. | לחגוג/לעבוד | 0
la ciudad | gender_flip | עיר | נקבה, כמו כל {-dad}. ה-{d} בסוף כמעט לא נשמעת. | Me gusta esta ciudad. | מקום/אדם | 0
la playa | sound_spelling | חוף ים | {y} היא י׳, ובארגנטינה שׁ׳. | Vamos a la playa. | ים/הר | 0
el hermano | sound_spelling | אח | {h} שותקת. {hermanos} הם גם אחים ואחיות ביחד. | Mi hermano vive en Madrid. | משפחה/עבודה | 0
el tiempo | | זמן; מזג אוויר | {no tengo tiempo} אין לי זמן, {hace buen tiempo} יפה בחוץ. | No tengo tiempo. | זמן/מקום | 0
la alfombra | | שטיח | {alfombra}, ולא {carpeta}. | El perro duerme en la alfombra. | מסמכים/רצפה | 1
`,
  tier3: `
embarazada | false_friend | בהיריון | לא {embarrassed}. כשמביך אומרים {¡qué vergüenza!}. | Mi hermana está embarazada. | היריון/מבוכה | 0
qué vergüenza | social_formula | איזו פדיחה | מתבייש? {me da vergüenza}. ב-{gü} שומעים את ה-{u}. | ¡Qué vergüenza, llegué tarde! | היריון/מבוכה | 1
actualmente | false_friend | כיום | לא {actually}. ״בעצם״ הוא {en realidad}. | Actualmente vivo en Bogotá. | זמן/דעה | 0
en realidad | discourse | בעצם, למעשה | זה ה-{actually} שחיפשתם. | En realidad, no es caro. | זמן/דעה | 1
soportar | false_friend | לסבול, לשאת | לא {support}. {no lo soporto} ״אני לא סובל אותו״. | No puedo soportar el ruido. | לסבול/לתמוך | 0
apoyar | | לתמוך | לתמוך באדם: {te apoyo}. | Mis amigos me van a apoyar. | לסבול/לתמוך | 1
constipado | false_friend | מצונן | לא {constipated}. לעצירות אומרים {estreñido}. | Estoy constipado, tengo tos. | אף/בטן | 0
estreñido | | סובל מעצירות | זו המילה לבית מרקחת. {constipado} הוא מצונן. | El niño está estreñido. | אף/בטן | 1
asistir | false_friend | להשתתף, להיות נוכח | לא {assist}. לעזור הוא {ayudar}. | Voy a asistir a la reunión. | להיות נוכח/לעזור | 0
ayudar | | לעזור | {¿me ayudas?} ״תעזור לי?״. | ¿Me puedes ayudar? | להיות נוכח/לעזור | 1
recordar | false_friend | לזכור; להזכיר | לא {record}. להקליט הוא {grabar}. | No puedo recordar su nombre. | זיכרון/ביצוע | 0
realizar | false_friend | לבצע | לא {realize}. ״קלטתי״ הוא {me di cuenta}. | Van a realizar un estudio. | זיכרון/ביצוע | 1
el cafecito | social_formula | קפה (קטן וחביב) | ה-{-ito} מקטינה את הבקשה, לא את הכוס. | ¿Me trae un cafecito? | לשתות/לאכול | 0
el momentito | social_formula | רגע קטן | {un momentito, por favor} רך בהרבה מ-{espere}. | Un momentito, ya voy. | זמן/מקום | 0
ahorita | social_formula | עוד רגע; בערך עכשיו | במקסיקו: תכף, או אולי אחר כך. לא התחייבות. | Ahorita te llamo. | זמן/מקום | 0
poquito | social_formula | קצת-קצת | {hablo un poquito de español} פותח דלתות. | Hablo un poquito de español. | מעט/הרבה | 0
o sea | discourse | כלומר | קונה זמן ומסביר. שתי מילים, נשמעות אחת. | O sea, no vienes. | הבהרה/ברכה | 0
pues | discourse | אז, ובכן | נפוצה בספרד ובמקסיקו. שקולה ל״אז...״. | Pues, no sé. | מהסס/ממהר | 0
a ver | discourse | בוא נראה | נשמע בדיוק כמו {haber}. | A ver, ¿qué pasó? | לבדוק/לסיים | 0
che @ar | discourse | היי, תגיד | פותחים בה פנייה לחבר בארגנטינה. מכאן הכינוי של גווארה. | Che, ¿vamos al cine? | פנייה לחבר/פנייה לבוס | 0
viste @ar | discourse | אתה יודע (בסוף משפט) | בארגנטינה: ״...כאילו, אתה מבין״. לא באמת שאלה. | Es caro, ¿viste? | פנייה לחבר/פנייה לבוס | 0
dale @ar | discourse | סבבה, יאללה | ההסכמה של ארגנטינה. בספרד {vale}. | Dale, nos vemos a las ocho. | הסכמה/סירוב | 0
vale @es | discourse | בסדר (ספרד) | שומעים אותה בכל משפט שני בספרד. באמריקה {dale, listo, ok}. | Vale, nos vemos luego. | הסכמה/סירוב | 0
qué padre | discourse | איזה יופי (מקסיקו) | {padre} כאן אינו אבא. | ¡Qué padre está tu casa! | התלהבות/אכזבה | 0
copado @ar | discourse | מגניב (ארגנטינה) | {¡qué copado!} על רעיון, אדם או מקום. | Tu amigo es muy copado. | התלהבות/אכזבה | 0
chévere | discourse | מגניב (קולומביה ועוד) | מובן כמעט בכל אמריקה. | La fiesta estuvo chévere. | התלהבות/אכזבה | 0
guay @es | discourse | מגניב (ספרד) | {¡qué guay!} רק בספרד. | Tu plan es muy guay. | התלהבות/אכזבה | 0
qué pena | social_formula | חבל; סליחה (קולומביה) | בקולומביה פותחת סירוב או התנצלות. | Qué pena, hoy no puedo. | צער/שמחה | 0
no te preocupes | social_formula | אל תדאג | צירוף {subjuntivo} שלם, שאומרים בלי לחשוב. | No te preocupes, no pasa nada. | להרגיע/להזהיר | 0
quizás | verb_tense | אולי | גם {tal vez} ו-{a lo mejor}. | Quizás mañana. | בטוח/לא בטוח | 1
ojalá | verb_tense | הלוואי | מערבית: ״אם ירצה אללה״. אחריה {subjuntivo}: {ojalá venga}. | Ojalá venga Ana. | תקווה/פחד | 0
aunque | verb_tense | למרות ש, גם אם | {aunque llueve} ״למרות שיורד״, {aunque llueva} ״גם אם ירד״. | Voy aunque estoy cansado. | ניגוד/סיבה | 0
avisar | | להודיע | {avísame} ״תודיע לי״. | Te voy a avisar mañana. | להודיע/להסתיר | 0
darse cuenta | verb_shift | לשים לב, לקלוט | זה ה-{realize} האמיתי: {me di cuenta}. | Es difícil darse cuenta. | להבין/לשכוח | 0
el departamento | | דירה | בספרד {piso}. | Busco un departamento con balcón. | מגורים/אוכל | 0
el alquiler | sound_spelling | שכר דירה | {qu} היא ק׳. באמריקה גם {la renta}. | El alquiler es muy alto. | תשלום/מתנה | 0
el sueldo | | משכורת | {sueldo} לחודש. {salario} רשמי יותר. | Me pagan el sueldo el día uno. | תשלום/מתנה | 0
el correo | sound_spelling | מייל; דואר | {rr} מתגלגלת. | Te mando un correo. | כתוב/בעל פה | 0
el plazo | | מועד אחרון | {a corto plazo} ״לטווח קצר״. | El plazo es el viernes. | זמן/מקום | 0
quedar bien | social_formula | להשאיר רושם טוב | לא רוצים לפגוע? זה {quedar bien}. ההפך {quedar mal}. | Quiero quedar bien con ella. | רושם טוב/רושם רע | 0
complicado | social_formula | מסובך | {se me complica} הוא ״לא״ מנומס באמריקה. | Hoy es un día complicado. | קל/קשה | 1
el favor | social_formula | טובה | {¿me haces un favor?} פותח בקשה. | ¿Me haces un favor? | לעזור/להפריע | 0
la confianza | social_formula | קרבה, אמון | {usted de confianza}: בקולומביה {usted} גם לבן זוג. | Es un amigo de confianza. | קרבה/מרחק | 0
la broma | social_formula | בדיחה, צחוק | {es broma} ״סתם, בצחוק״. | Es una broma. | צחוק/עצב | 0
el ruido | | רעש | {ui} היא הברה אחת: {rui-do}. | Hay mucho ruido aquí. | רעש/שקט | 0
la esquina | sound_spelling | פינת רחוב | פינה בתוך חדר היא {rincón}. | Nos vemos en la esquina. | רחוב/בית | 0
tal vez | verb_tense | אולי | {tal vez venga}: אחריה לרוב {subjuntivo}. | Tal vez llueva mañana. | בטוח/לא בטוח | 1
sin embargo | discourse | עם זאת | של כתיבה וישיבות. בשיחה {pero}. | Sin embargo, no es fácil. | ניגוד/סיבה | 0
de hecho | discourse | למעשה, האמת ש | מחזק את מה שנאמר. {en realidad} מתקן אותו. | De hecho, ya lo compré. | לחזק/לשאול | 0
echar de menos @es | verb_shift | להתגעגע (ספרד) | באמריקה {extrañar}: {te extraño}. | Echo de menos a mi familia. | געגוע/כעס | 0
extrañar | verb_shift | להתגעגע (אמריקה) | {te extraño}. בספרד {te echo de menos}. | Te voy a extrañar. | געגוע/כעס | 0
`,
}

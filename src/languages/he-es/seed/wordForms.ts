import { lexiconSources } from './lexiconSources'

/**
 * Word forms of the stories and the probe passages, by dictionary form: `form=meaning in Hebrew`,
 * separated by `;`. The words of the lexicon itself are added below.
 */
const TABLE = `
a: a=ל, אל, ב; al=ל, אל ה
abrir: abierta=פתוחה; abre=פותח, תפתח; abrieron=פתחו; abrió=פתח, פתחה
abuela: abuela=סבתא
abuelo: abuelo=סבא
aburrido: aburrido=משעמם, משועמם
acercar: acercó=התקרב
acorde: acorde=אקורד
afuera: afuera=בחוץ
agosto: agosto=אוגוסט
ah: ah=אה
ahora: ahora=עכשיו
ahí: ahí=שם
aire: aires=אוויר (בואנוס איירס: ״אוויר טוב״)
algo: algo=משהו
alguien: alguien=מישהו
alguno: algunos=כמה, אחדים
allí: allí=שם
acá: acá=כאן
alquilar: alquilaría=הייתי משכיר
amarillo: amarilla=צהובה; amarillo=צהוב
amigo: amiga=חברה; amigos=חברים
amor: amor=אהבה, אהוב
ana: ana=אנה
antes: antes=לפני
aparecer: apareció=הופיע
aprender: aprendiendo=לומד; aprendió=למד, למדה; aprender=ללמוד
argentino: argentina=ארגנטינאית
asado: asado=אסאדו, בשר על האש; asados=ארוחות אסאדו
ascensor: ascensor=מעלית
así: así=ככה, אז
autobús: autobús=אוטובוס
avión: avión=מטוס
avisar: avísame=תודיע לי
ay: ay=אוי
ayudar: ayudaba=עזר; ayudarlo=לעזור לו; ayudo=אני עוזר
azul: azul=כחול
año: años=שנים; año=שנה
bajar: baja=יורד
bajo: bajo=מתחת, בשקט
balcón: balcón=מרפסת
banana: bananas=בננות
bar: bar=בר
barra: barra=דלפק
barato: barato=זול
bien: bien=טוב, היטב
blanco: blancas=לבנות; blanco=לבן, חיוור
bogotá: bogotá=בוגוטה
bonito: bonita=יפה; bonito=יפה
bibliotecaria: bibliotecaria=ספרנית
bueno: buen=טוב; buenas=טובות; buenos=טובים; buena=טובה
buscar: buscamos=חיפשנו; buscan=מחפשות; busco=אני מחפש; buscó=חיפש
cabeza: cabeza=ראש
cada: cada=כל
cafecito: cafecito=קפה קטן
caja: caja=קופסה; cajas=קופסאות
cali: cali=קאלי
calor: calor=חום
camarero: camarero=מלצר
caminar: camina=הולך; caminar=ללכת
camino: camino=דרך
canción: canción=שיר
cansado: cansada=עייפה
cantar: canta=שר
capital: capital=בירה
carmen: carmen=כרמן
carne: carne=בשר
carretera: carretera=כביש
carta: carta=מכתב
cartero: cartero=דוור
casa: casas=בתים
casi: casi=כמעט
cenar: cenan=אוכלים ארוחת ערב; cenar=לאכול ארוחת ערב
cerca: cerca=קרוב, ליד
cerrar: cerrada=סגור; cerrados=סגורים
chico: chico=בחור, נער; chicos=בחורים
ciudad: ciudades=ערים
clara: clara=קלרה
claro: claro=ברור, בטח
cliente: cliente=לקוח
cocina: cocina=מטבח, מבשלת
comer: come=אוכל; comemos=אוכלים; comida=אוכל; comió=אכל
como: como=כמו, איך
complicar: complica=מסתבך
comprar: compramos=קונים; compraron=קנו; compro=אני קונה; compré=קניתי; compró=קנתה, קנה
condición: condición=תנאי
conducir: conduzca=שאנהג
contar: contaba=היה מספר; contar=לספור, לספר; cuenta=סופרת, חשבון; contó=ספר, סיפר
contento: contenta=מרוצה
contestar: contesta=עונה; contestó=ענתה
corazón: corazón=לב
correr: corrió=רץ
costa: costa=חוף
costar: cuesta=עולה; cueste=שתעלה
creer: creo=אני חושב
cuando: cuando=כש; cuándo=מתי
cuarto: cuarto=רבע
cuatrocientos: cuatrocientos=ארבע מאות
cubrir: cubierto=מכוסה
cuidado: cuidado=זהירות
cumplir: cumple=מלאו לו, חוגג
cumpleaños: cumpleaños=יום הולדת
cuánto: cuánto=כמה; cuántos=כמה
cómo: cómo=איך
dar: da=נותן
de: de=של, מ; del=של ה, מה
debajo: debajo=מתחת
decir: decir=לומר; dice=אומר; digo=אני אומר; dije=אמרתי; dijiste=אמרת; dijo=אמר, אמרה
dedo: dedos=אצבעות
dejar: dejó=השאירה, השאיר
desconocido: desconocida=לא מוכרת
desde: desde=מ, מאז
despertar: despierta=מתעוררת, ערה; despierto=אני מתעורר
después: después=אחר כך, אחרי
diego: diego=דייגו
domingo: domingo=יום ראשון; domingos=ימי ראשון
dormir: dormí=ישנתי; dormía=ישן; duermo=אני ישן, נרדם
doña: doña=גברת
doler: duele=כואב
día: días=ימים
dónde: dónde=איפה
edificio: edificio=בניין
el: el=ה; la=ה, אותה; las=ה, אותן; los=ה, אותם; lo=אותו, את זה
ella: ella=היא, איתה
él: él=הוא, איתו
ellos: ellos=הם
empezar: empezó=התחילה
en: en=ב, על
encantar: encanta=מאוד מוצא חן
encontrar: encontré=מצאתי; encontró=מצאה; encuentran=מוצאות; encuentres=שתמצאי
enfermo: enferma=חולה
enrique: enrique=אנריקה
enseñar: enseñes=שתראי
entero: entero=שלם
entonces: entonces=אז
entrar: entra=נכנסת; entramos=נכנסים; entren=תיכנסו; entró=נכנס
entre: entre=בין
entrevista: entrevista=ריאיון
equivocado: equivocado=לא נכון
escribir: escribe=כותבת; escribí=כתבתי
escuchar: escucha=מקשיבה; escuchaba=הקשיבה; escuchó=הקשיבה
escuela: escuela=בית ספר
ese: ese=ההוא, אותו; esa=ההיא, אותה
eso: eso=זה
español: español=ספרדית
esperar: esperaba=חיכה, ציפה
estación: estación=תחנה
estar: estaba=היה, הייתה; estaban=היו; estamos=אנחנו (במצב); estoy=אני (במצב); está=הוא, היא (במצב); están=הם (במצב); estás=אתה (במצב); esté=שתהיה
este: este=הזה
estudiante: estudiante=סטודנט
estudiar: estudiar=ללמוד
euro: euros=אירו
existir: existe=קיים
explicar: explicó=הסביר
faltar: falta=חסר; faltan=חסרים
famoso: famoso=מפורסם
favorito: favorita=אהוב ביותר
favor: favor=טובה
final: final=סוף
fin: fin=סוף
fondo: fondo=קצה, סוף
foto: foto=תמונה
fotógrafo: fotógrafo=צלם
frío: fría=קר
fuego: fuego=אש
ir: fue=הלך, כבה; fui=הלכתי; fuimos=הלכנו; iba=הלך; va=הולך; vamos=הולכים; voy=אני הולך
ganar: ganó=זכתה
gato: gatos=חתולים
gente: gente=אנשים
granada: granada=גרנדה
gris: gris=אפור
guapo: guapa=יפה
guitarra: guitarra=גיטרה
gustar: gusta=מוצא חן; gustan=מוצאים חן; guste=שימצא חן
haber: ha=עזר לעבר; habéis=עזר לעבר (אתם); había=היה, היו; hay=יש; haya=שיהיה
hablar: habla=מדבר; hablaba=דיברה; hablan=מדברים; hablas=מדבר; hablaste=דיברת; hablé=דיברתי; habló=דיברה
hacer: hace=עושה, לפני; hacemos=עושים; hacen=עושים; hacía=עשה, היה; hizo=עשתה
hacia: hacia=לכיוון
hambre: hambre=רעב
hasta: hasta=עד
hijo: hija=בת; hijos=ילדים
historia: historias=סיפורים
hora: hora=שעה; horas=שעות
hospital: hospital=בית חולים
hotel: hotel=מלון
importante: importante=חשוב; importantes=חשובים
increíble: increíble=מדהים
israel: israel=ישראל
jardín: jardín=גינה
jueves: jueves=יום חמישי
julia: julia=חוליה
julio: julio=חוליו
kilo: kilos=קילו
lado: lado=צד
le: le=לו, לה; les=להם
leer: leyó=קראה; leía=קרא; leído=קרא
levantarse: levanto=אני קם; levantó=קם
libre: libre=פנוי
libro: libro=ספר
limpiar: limpia=מנקה
limón: limón=לימון
listo: lista=חכמה; listo=חכם
llamar: llama=קוראים לו, מתקשר; llamado=התקשר; llamo=קוראים לי; llamó=התקשר
llave: llaves=מפתחות
llegar: llega=מגיעה; llego=אני מגיע; llegué=הגעתי; llegó=הגיע
llevar: llevaron=הביאו; llevo=אני מביא
llover: llovía=ירד גשם; llueva=שירד; llueve=יורד גשם
lluvia: lluvia=גשם
lucía: lucía=לוסיה
luego: luego=אחר כך
lunes: lunes=יום שני
luz: luz=אור
madre: madre=אמא
madrid: madrid=מדריד
mal: mal=רע, לא נכון
mancha: mancha=כתם
mandar: mandarlo=לשלוח אותו
mano: manos=ידיים
manta: manta=שמיכה
mar: mar=ים
marcos: marcos=מרקוס
marido: marido=בעל
marta: marta=מרטה
martes: martes=יום שלישי
martín: martín=מרטין
maría: maría=מריה
matrimonio: matrimonio=נישואים
mañana: mañanas=בקרים
me: me=לי, אותי, את עצמי
medio: media=חצי
mejor: mejor=הכי טוב, טוב יותר
menos: menos=פחות
mercado: mercado=שוק
mes: mes=חודש; meses=חודשים
mi: mi=שלי; mis=שלי; mí=אותי, לי; mío=שלי
minuto: minutos=דקות
mirar: mira=מסתכל; miraba=הסתכלה; miro=אני מסתכל; miró=הסתכל
mismo: misma=אותה; mismo=אותו
miércoles: miércoles=יום רביעי
mojado: mojado=רטוב
momento: momento=רגע
montaña: montañas=הרים
mucho: mucha=הרבה; muchas=הרבה; mucho=הרבה
museo: museo=מוזיאון
muy: muy=מאוד
más: más=יותר, עוד
médico: médica=רופאה
música: música=מוזיקה
nada: nada=שום דבר
nadie: nadie=אף אחד
necesitar: necesita=צריך
nevera: nevera=מקרר
nieto: nieto=נכד
ninguno: ninguna=אף, שום
niño: niña=ילדה
no: no=לא
noche: noches=לילות
nombre: nombre=שם
nota: nota=פתק; notas=תווים
novio: novia=חברה, בת זוג
nuestro: nuestro=שלנו
nuevo: nueva=חדשה; nuevo=חדש
número: número=מספר; números=מספרים
o: o=או
oaxaca: oaxaca=אוחאקה
oficina: oficina=משרד
ofrecer: ofreció=הציע
ojo: ojos=עיניים
otro: otra=אחרת, עוד; otras=אחרות; otro=אחר, עוד; otros=אחרים
oír: oye=תשמעי
padre: padre=אבא
pagar: paga=משלם; pagas=תשלם
papel: papel=דף, נייר
papá: papá=אבא
parada: parada=תחנה
paraguas: paraguas=מטרייה
parte: parte=מקום, חלק
partido: partido=משחק
pasar: pasa=קורה; pasado=שעבר; pasada=שעבר; pasan=עוברים; pasé=עברתי
pasillo: pasillo=מסדרון
pastel: pastel=עוגה
patio: patio=חצר
pedro: pedro=פדרו
pedir: pedí=ביקשתי, הצעתי; piden=מבקשים
pelo: pelo=שיער
pena: pena=צער
pensar: pensando=חושב; piensa=חושבת, תחשוב
pequeño: pequeña=קטנה; pequeños=קטנים
perder: perderlas=לאבד אותם; perdido=איבדה; perdió=איבד
perdonar: perdona=סליחה; perdone=סליחה; perdón=סליחה
periodista: periodista=עיתונאי
periódico: periódico=עיתון
persona: persona=אדם; personas=אנשים
peso: pesos=פסו
piano: piano=פסנתר
pierna: pierna=רגל
pintar: pinta=צובעת
pintura: pintura=צבע
piso: piso=קומה; pisos=קומות
plato: platos=צלחות, מנות
poco: poco=מעט
política: política=פוליטיקה
poner: pone=שם, נהיה; pongo=אני שם, נועל; puse=שמתי; puso=שם, נהיה
porque: porque=כי
preguntar: pregunta=שואל; pregunto=אני שואל; pregunté=שאלתי; preguntó=שאל, שאלה
premio: premio=פרס
preocupado: preocupado=מודאג
preocupar: preocupe=שתדאגי
primo: primos=בני דודים
prisa: prisa=חיפזון
probar: probarla=לטעום אותו
problema: problemas=בעיות
pronto: pronto=מוקדם
pueblo: pueblo=כפר; pueblos=כפרים
poder: pueda=שתוכל; puedes=אתה יכול; puedo=אני יכול
puerta: puerta=דלת; puertas=דלתות
puntual: puntual=דייקן
punto: punto=נקודה, בדיוק
página: páginas=דפים
que: que=ש, מאשר; qué=מה, איזה
quedar: queda=נשאר; quedamos=קובעים; quedas=את נשארת; quedé=נשארתי; quedó=נשאר
querer: querés=את רוצה (ארגנטינה); quiere=רוצה; quieren=רוצים; quiero=אני רוצה
queso: queso=גבינה
quién: quién=מי
radio: radio=רדיו
raro: raro=מוזר
receta: receta=מתכון
regalo: regalo=מתנה
reina: reina=מלכה
reloj: reloj=שעון
reparar: repararlo=לתקן אותה
repente: repente=פתאום
restaurante: restaurante=מסעדה
retraso: retraso=איחור
reír: reía=צחקה; reímos=צוחקים; reírse=לצחוק; ríe=צוחקת
romper: rompió=התקלקלה; rota=שבורה
rosa: rosa=רוסה
rápido: rápido=מהר
saber: sabe=יודע; sabés=את יודעת (ארגנטינה); sabía=ידע; sepa=שיודע; sé=אני יודע
sacar: sacó=הוציאה, צילם; saqué=הוצאתי
salir: sale=יוצא; salgo=אני יוצא; salió=יצא
se: se=את עצמו, לו
secreto: secreta=סודי
semana: semana=שבוע
sentar: sentó=התיישבה; siento=אני מתיישב
señor: señor=אדון; señora=גברת; señorita=גברת צעירה
si: si=אם
silencio: silencio=שקט
silla: sillas=כיסאות
sobre: sobre=על, מעל
sofi: sofi=סופי
sofá: sofá=ספה
solo: solo=לבד, רק
ser: era=היה, הייתה; eran=היו; eres=אתה; es=הוא, היא; somos=אנחנו; son=הם; soy=אני
sonar: suena=מצלצל, נשמע
sonreír: sonrió=חייכה; sonríe=מחייך
sopa: sopa=מרק
su: su=שלו, שלה; sus=שלו, שלהם
subir: suba=שאעלה; subió=עלה; subo=אני עולה
sueño: sueño=רצון לישון
supermercado: supermercado=סופרמרקט
sábado: sábado=שבת; sábados=שבתות
también: también=גם
tampoco: tampoco=גם לא
tan: tan=כל כך
te: te=לך, אותך
techo: techo=גג
teléfono: teléfono=טלפון
tener: tenga=שיהיה לו; tengo=יש לי; tené=תחזיקי (ארגנטינה); tenía=היה לי; teníamos=היה לנו; tiene=יש לו; tienen=יש להם; tienes=יש לך; tuviera=אילו היה לי
teresa: teresa=תרזה
tocar: toca=מנגן; tocaba=ניגנתי; tocamos=מנגנים; tocar=לנגן; tocas=אתה מנגן; toco=אני מנגן; tocó=דפק
todo: toda=כל; todas=כל, כולן; todo=הכול; todos=כולם
tomar: tomar=לשתות, לקחת; tomo=אני שותה, לוקח
tomate: tomates=עגבניות
tormenta: tormenta=סערה
trabajar: trabaja=עובד; trabajaba=עבד; trabajando=עובדת; trabajar=לעבוד; trabajas=את עובדת
traer: trae=מביא; traigo=אני מביא
tranquilo: tranquila=שקטה; tranquilo=רגוע
tren: tren=רכבת
turno: turno=משמרת
tú: tú=אתה
té: té=תה
tío: tía=דודה; tío=דוד; tíos=דודים
un: un=אחד, איזה; una=אחת, איזו
usted: usted=אתה (בנימוס); ustedes=אתם
uy: uy=אוי
valencia: valencia=ולנסיה
vaso: vaso=כוס
vecino: vecinos=שכנים
vender: vendes=את מוכרת
ver: ve=רואים; vea=שיראה; ver=לראות; ves=את רואה; vio=ראה; viste=ראית; visto=ראו
vez: veces=פעמים; vez=פעם
vela: vela=נר; velas=נרות
venir: ven=בואי; venga=שיבוא, תבואי; vení=בואי (ארגנטינה); venís=את באה (ארגנטינה); viene=בא; vienen=באים; vino=בא, יין
verano: verano=קיץ
verdad: verdad=אמת, נכון
verde: verde=ירוק; verdes=ירוקות
viejo: vieja=ישנה; viejo=ישן, אבא (ארגנטינה)
viernes: viernes=יום שישי
vivir: vive=גרה; vivo=אני גר
volver: volver=לחזור; volvía=חזר
vos: vos=את, אתה (ארגנטינה)
vosotros: vosotros=אתם (ספרד)
y: y=ו
ya: ya=כבר
yael: yael=יעל
yo: yo=אני
zapato: zapatos=נעליים
`

export const normalizeSpanish = (word: string): string => word.toLowerCase()

export interface WordForm {
  lemma: string
  glossL1: string
}

const forms = new Map<string, WordForm>()

const add = (form: string, lemma: string, glossL1: string) => {
  if (!forms.has(form)) forms.set(form, { lemma, glossL1 })
}

for (const line of TABLE.trim().split('\n')) {
  const at = line.indexOf(': ')
  for (const entry of line.slice(at + 2).split('; ')) {
    const [form, glossL1] = entry.split('=') as [string, string]
    add(form, line.slice(0, at), glossL1)
  }
}

/** `el café` → `café`. */
export const withoutArticle = (text: string) => text.replace(/^(?:el|la|los|las|un|una) /, '')

for (const { text, meaningL1 } of lexiconSources) {
  const word = withoutArticle(text)
  if (/^\p{L}+$/u.test(word)) add(word, word, meaningL1)
}

export const wordForm = (word: string): WordForm | undefined => forms.get(normalizeSpanish(word))

/** Every word of the table and of the lexicon, for a verdict on the pack's own texts. */
export const knownLemmas: ReadonlySet<string> = new Set([...forms.values()].map(({ lemma }) => lemma))

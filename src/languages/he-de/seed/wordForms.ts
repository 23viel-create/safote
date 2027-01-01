import { withoutArticle } from './articles'
import { lexiconSources } from './lexiconSources'

/**
 * Word forms of the stories and the probe passages, by dictionary form: `form=meaning in Hebrew`,
 * separated by `;`. The words of the lexicon itself are added below.
 */
const TABLE = `
Abend: abend=ערב
aber: aber=אבל
ablehnen: ablehnte=דחה, סירב
aha: aha=אהה
all: alle=כולם, כל; alles=הכול
allein: allein=לבד
als: als=כש־, מאשר
alt: alte=זקנה, ישנה, ישן; alten=זקן, זקנה, ישן; alter=זקן
an: an=ליד, על; גם סוף של פועל מתפרק
ander: andere=השני, אחר; anderen=השני, אחרים; anders=אחרת
anrufen: angerufen=התקשר, התקשרתי
ansehen: angesehen=הסתכל
Anton: anton=אנטון
Antrag: antrag=בקשה רשמית
antworten: antwortet=עונה; antwortete=ענה; geantwortet=עניתי, ענה
Apfelstrudel: apfelstrudel=שטרודל תפוחים
arbeiten: arbeite=אני עובד; arbeitete=עבד
auf: auf=על; אל; פתוח (סוף של פועל)
aufsehen: aufzusehen=להרים את העיניים
Auge: auge=עין; augen=עיניים
aus: aus=מ־, מתוך; כבוי
Aviv: aviv=אביב (תל אביב)
Bäcker: bäcker=אופה
Bad: bad=חדר אמבטיה
Badesachen: badesachen=בגדי ים
bauen: bauen=לבנות; bauten=בנו
Bäuerin: bäuerin=איכרה
beeindruckend: beeindruckend=מרשים
beginnen: beginnt=מתחיל
bei: bei=אצל, ליד
beide: beide=שניהם; beiden=שני ה־, שניהם
bekommen: bekam=קיבל
Ben: ben=בן; bens=של בן
benutzen: benutzt=משתמש
Bericht: bericht=דוח
Berlin: berlin=ברלין
Besitzer: besitzer=בעלים
bezahlen: bezahlt=שילמתי, שילם
bis: bis=עד
blau: blaue=כחול; blaues=כחול, כחולים
bleiben: blieb=נשאר, נשארה; geblieben=נשארנו
Blume: blumen=פרחים
Bohne: bohnen=שעועית
böse: böse=כועס, רע
anbieten: bot=הציע
brauchen: braucht=צריך
Brauner: braunen=בראונר (קפה וינאי); brauner=בראונר (קפה וינאי)
brennen: brennt=דולק, בוער
Brief: brief=מכתב
bringen: bringe=אני מביאה; bringen=מביאים; bringt=מביא, מביאה
Bürgermeister: bürgermeister=ראש עיר
Café: café=בית קפה
Chor: chor=מקהלה
Chorleiterin: chorleiterin=מנצחת המקהלה
Cohen: cohen=כהן
Computer: computer=מחשב
da: da=שם, כאן; אז
dabei: dabei=איתך, ביד
Dame: dame=גברת
danach: danach=אחרי כן
dann: dann=אז, אחר כך
der: der=ה־ (זכר); die=ה־ (נקבה ורבים); das=ה־ (סתמי); זה; den=את ה־ (זכר); dem=ל־, ב־ (אחרי מילת יחס); des=של ה־
dazu: dazu=לזה, נוסף לזה
dein: deine=שלך
denken: denkt=חושב, חושבת
Deutsch: deutsch=גרמנית
Dienstagmorgen: dienstagmorgen=יום שלישי בבוקר
dies: diesem=הזה
Dorf: dörfern=כפרים
dort: dort=שם
draußen: draußen=בחוץ
dritt: dritten=השלישי
dunkel: dunkel=חשוך
duzen: duzen=לפנות ב״אתה״
ein: ein=אחד, איזה; eine=אחת, איזו; einem=אחד (אחרי מילת יחס); einen=אחד (את); einer=אחת (אחרי מילת יחס); אחד
Einspänner: einspänner=איינשפנר (קפה עם קצפת)
Eis: eis=קרח, גלידה
Ende: ende=סוף
endlich: endlich=סוף סוף
entgegenkommen: entgegen=לקראת
er: er=הוא; ihm=לו; ihn=אותו
ernst: ernst=ברצינות, רציני
erst: ersten=הראשון, הראשונה
es: es=זה, הוא (סתמי)
essen: esse=אני אוכל; gegessen=אכלה, אכל
etwas: etwas=משהו, קצת
ihr: euch=אתכם, לכם; ihr=אתם; שלה, לה; ihre=שלה, שלהם; שלך (מנומס); ihrem=שלה
fahren: fahren=לנסוע, נוסעים; fährt=נוסע, רוכבת; gefahren=נסענו
Fahrer: fahrer=נהג
Fahrkarte: fahrkarte=כרטיס נסיעה
falsch: falsch=לא נכון, טעות
finden: fand=מצא; fanden=מצאו; findet=מוצא; סבורה
fehlen: fehlen=חסרים
fertig: fertig=מוכן, גמור
Film: film=סרט
Flur: flur=מסדרון
Foto: foto=תמונה; fotos=תמונות
Frage: frage=שאלה; אני שואל, אני שואלת
fragen: fragt=שואל, שואלת; fragte=שאל, שאלה; fragten=שאלו; gefragt=שאלתי
frei: frei=פנוי, חופשי
frisch: frisch=טרי
früh: früh=מוקדם; הבוקר; früher=פעם, בעבר
fünft: fünften=החמישית
fünfundzwanzig: fünfundzwanzig=עשרים וחמש
funktionieren: funktioniert=עבד, פועל
furchtbar: furchtbar=נורא
Fuß: fuß=רגל (ברגל)
geben: gab=היה, היו; נתן
Gans: gans=אווזה
ganz: ganz=לגמרי, כל
Garage: garage=מוסך, חניה
Garten: garten=גינה; gärten=גינות
gegenüber: gegenüber=ממול
hängen: gehängt=תליתי; hängt=תלוי
gehen: gehe=אני הולכת; gehen=הולכים, ללכת; geht=הולך, הולכת; ging=הלך, הלכה, נכנסה; gegangen=הלכתי
gehören: gehört=שייך
kaufen: gekauft=קניתי, קנה; kauft=קונה
lachen: gelacht=צחק; lachen=צוחקות; lacht=צוחק, צוחקת; lachte=צחקה
lassen: gelassen=השארתי
lesen: gelesen=קראתי; las=קרא; lesen=קוראים; liest=קוראת
malen: gemalt=צייר
Gemüse: gemüse=ירקות
genehmigen: genehmigt=מאושר
nehmen: genommen=לקח; nahm=לקח; nehmen=קח, לקחת; nimmt=לוקח, נוסע ב־
gerade: gerade=בדיוק עכשיו
reden: geredet=דיברנו; reden=מדברים; redet=תדברו
sagen: gesagt=אמר, אמרה; sage=אני אומרת; sagen=אומרים, לומר; sagt=אומר, אומרת; sagte=אמר, אמרה
Gesellschaft: gesellschaft=חברה, חֶברה
sitzen: gesessen=ישבה; sitzen=לשבת; sitzt=יושב, יושבת
gesund: gesunden=בריאה
warten: gewartet=חיכה; warte=אני מחכה; warten=לחכות, מחכים; wartet=מחכה; wartete=חיכה; warteten=חיכו
Wartende: wartenden=הממתינים
Glas: glas=כוס
gleich: gleichen=אותו
Gott: gott=אלוהים
grau: grau=אפורה
groß: großen=גדול
grün: grüne=ירוק; grüner=ירוק
Grüß Gott: grüß=ברך (בברכה)
grüßen: grüßten=בירכו
gut: guten=טוב (בברכה)
haben: habe=יש לי; (עבר); haben=יש לנו, יש לך; לבנות עבר; hat=יש לו; (עבר); hatte=היה לי, היה לו; hätte=היה, הייתי (אילו)
Haifa: haifa=חיפה
halb: halb=חצי
halten: hält=עוצר; מחזיק
Haltestelle: haltestelle=תחנה
Hauptstadt: hauptstadt=עיר בירה
Haus: hause=בית (הביתה, בבית)
Hausmeister: hausmeister=שרת, אב בית
heben: hebt=מרים
heißen: heiße=קוראים לי; heißt=קוראים ל־
heraus: heraus=החוצה
Herbst: herbst=סתיו
Herr: herr=מר, אדון; herrn=מר (אחרי מילת יחס)
Herz: herz=לב
helfen: hilft=עוזר
hinten: hinten=מאחור
hinüber: hinüber=לצד השני
hoch: hoher=גבוהה
holen: holt=מביאה; holte=הביאה, הביאו
hören: hört=שומע; נגמרת (עם auf)
Hut: hut=כובע
Ihnen: ihnen=לך, לכם (מנומס)
in: in=ב־, אל תוך
interessant: interessant=מעניין
sein: ist=הוא, היא, זה (פועל); sind=הם, אנחנו (פועל); bin=אני (פועל); war=היה, הייתה; waren=היו; warst=היית; seine=שלו; seinem=שלו; seiner=שלו
Jahr: jahr=שנה; jahren=שנים
Jana: jana=יאנה
Januar: januar=ינואר
jeder: jede=כל; jeden=כל; jeder=כל אחד
jemand: jemand=מישהו
jetzt: jetzt=עכשיו
jung: junge=צעיר, צעירה; junger=צעיר
Kaffeehaus: kaffeehaus=בית קפה (וינה)
kalt: kalt=קר
kommen: kam=בא, באה; kamen=באו; kommen=באים, יוצאים; kommt=בא, באה
können: kann=יכול
kaputt: kaputt=מקולקל; kaputte=מקולקל
Karte: karte=כרטיס, מפה; karten=קלפים
Käse: käse=גבינה
kein: kein=אין, שום; keine=אין, שום; keinen=אין, שום
Keller: keller=קלר; מרתף
Kellner: kellner=מלצר
kennen: kennen=מכירים
Kilometer: kilometer=קילומטר
Kind: kinder=ילדים
Kino: kino=קולנוע
klein: kleine=קטן; kleinen=קטן, קטנה; kleiner=קטן; kleines=קטן, קטנה
klingeln: klingelt=מצלצלים, מצלצל; klingelte=צלצל
klopfen: klopfte=דפק
kochen: kocht=מבשל
komisch: komisch=מוזר
Konzert: konzert=קונצרט
Korb: korb=סל
krank: krank=חולה; kranken=חולים
Krieg: krieg=מלחמה
Küchenfenster: küchenfenster=חלון המטבח
Kuh: kühe=פרות
kurz: kurz=רגע, קצר
lächeln: lächelt=מחייך
liegen: lag=היה מונח; liegt=מונח
lang: lang=ארוך; במשך; lange=ארוך; הרבה זמן
langsam: langsam=לאט; langsame=איטית
laut: laut=בקול רם
lecker: lecker=טעים
leer: leer=ריק
legen: legt=מניח
leider: leider=לצערי, לצערו
leise: leise=בשקט, שקט
Lena: lena=לנה
lernen: lernt=לומד
letzt: letzte=שעבר, אחרון; letzten=האחרון
Leute: leute=אנשים
Licht: licht=אור, פנס
laufen: lief=רצה, הלכה
Lindner: lindner=לינדנר
los: los=לזוז, ללכת
Lust: lust=חשק
machen: mach=תעשה; (עם auf) תפתח; mache=אני עושה; machen=לעשות, עושים; macht=עושה; machte=עשה
mögen: mag=מחבב
Mama: mama=אמא
man: man=״אדם״, עושים (סתמי)
Manager: manager=מנהל
Martin: martin=מרטין
März: märz=מרץ
mehr: mehr=עוד, יותר
mein: meine=שלי; meiner=שלי; meines=של ... שלי
Melange: melange=מלאנז׳ (קפה עם חלב)
Mensch: menschen=אנשים
Mia: mia=מיה
ich: mich=אותי; mir=לי
Minute: minuten=דקות
miteinander: miteinander=יחד, כולם
Mittag: mittag=צהריים
Mitte: mitte=אמצע
Monat: monaten=חודשים
Mund: mund=פה
Museum: museum=מוזיאון
müssen: muss=חייב; müsst=אתם חייבים; musste=הייתי חייב
nach: nach=אחרי; אל
Nachbar: nachbarn=שכנים
Nachmittag: nachmittag=אחר הצהריים
nächst: nächsten=הבא, למחרת
Nacht: nächte=לילות
nass: nassen=רטוב
natürlich: natürlich=כמובן
Navi: navi=ניווט
neben: neben=ליד
nervös: nervös=עצבני
nett: nett=נחמד
neu: neuen=חדש; neues=חדש, חדשים
Neustadt: neustadt=נוישטאט
nicht: nicht=לא
nichts: nichts=שום דבר
niemand: niemand=אף אחד
Noam: noam=נועם
noch: noch=עוד, עדיין
Note: noten=תווים
Nummer: nummer=מספר
nur: nur=רק
oder: oder=או
Ofen: ofen=תנור
offen: offen=פתוח
öffnen: öffnet=פותח
Oma: oma=סבתא
Opa: opa=סבא
Paket: paket=חבילה; pakete=חבילות
Papier: papier=נייר; papiere=ניירות
passieren: passiert=קרה
Pause: pausen=הפסקות
Plan: plan=תוכנית
Platz: platz=מקום
plötzlich: plötzlich=פתאום
Polizei: polizei=משטרה
Post: post=דואר
Probe: probe=חזרה
Problem: problem=בעיה
pünktlich: pünktlich=בזמן
Quatsch: quatsch=שטויות
Rada: rada=ראדה
Rathaus: rathaus=עירייה
Rauch: rauch=עשן
rausnehmen: rausnehmen=להוציא
regnen: regnet=יורד גשם; regnete=ירד גשם
reißen: reißt=פותח בתנופה
richtig: richtig=נכון; richtige=הנכון; richtigen=הנכון
Rose: rosen=ורדים
rot: rot=אדום, מסמיקה; roten=אדום
rufen: ruft=קורא, קוראת
sehen: sahen=ראו; sehe=אני רואה; sehen=רואים, מסתכלים; sieht=רואה, מסתכל
Sänger: sänger=זמר
Satz: satz=משפט
sauber: sauber=נקי
Schal: schal=צעיף
Schirm: schirm=מטרייה; schirmen=מטריות
schlafen: schläft=ישן, ישנה; schlief=ישן; נרדמה (עם ein)
Schnee: schnee=שלג
Schneemann: schneemann=איש שלג
schnell: schnell=מהר; schneller=מהיר יותר
schön: schönen=יפה (בברכה); schönste=היפה ביותר
schreiben: schreibt=כותב, כותבת; schrieb=כתב
Schreibtisch: schreibtisch=שולחן כתיבה
Schule: schule=בית ספר
See: see=אגם
sehr: sehr=מאוד
seit: seit=מזה, מאז
seitdem: seitdem=מאז
setzen: setzen=מתיישבים; setzt=תשבו; setzte=התיישבה
sich: sich=את עצמו, זה את זה
sicher: sicher=בטוח
singen: singen=לשיר; singt=שר
Sitzung: sitzung=ישיבה
so: so=כל כך; כזה; טוב, אז
sofort: sofort=מיד
Sohn: söhne=בנים
sollen: sollte=צריך
Sommer: sommer=קיץ
spät: spät=מאוחר; später=אחר כך
spielen: spielte=שיחק
springen: springt=קופץ
Stadt: stadt=עיר
stehen: stand=עמד, עמדה; standen=עמדנו; stehen=לעמוד; steht=עומד, עומדת
stark: stark=חזק
steigen: stieg=עלה
Stift: stift=עט
still: still=שקט
Stimme: stimme=קול
stolz: stolz=גאה
Straße: straßen=רחובות, כבישים
Stuhl: stühle=כיסאות
Stunde: stunde=שעה; stunden=שעות
Sturm: sturm=סערה
suchen: sucht=מחפש
Süden: süden=דרום
Suppe: suppe=מרק
Tag: tage=ימים
Tal: tal=טל
Tasche: tasche=תיק
Tasse: tasse=ספל
Teich: teich=בריכה קטנה
Tel: tel=תל (תל אביב)
Telefon: telefon=טלפון
telefonieren: telefoniert=מדברת בטלפון
Telefonnummer: telefonnummer=מספר טלפון
Tierarzt: tierarzt=וטרינר
Tier: tiere=בעלי חיים
Toilette: toilette=שירותים
toll: toll=נהדר
Tourist: tourist=תייר; touristen=תייר
traurig: traurig=עצוב
trinken: trinke=אני שותה; trinken=לשתות
tun: tun=לעשות
Uhr: uhr=שעה; שעון
um: um=בשעה; סביב
und: und=ו־
wir: uns=אותנו, לנו; wir=אנחנו
unser: unserem=שלנו
unter: unter=מתחת
Vater: vaters=של אבא
verbinden: verbunden=מחובר (״טעות במספר״)
Verlängerter: verlängerten=אספרסו ארוך (וינה)
verlieren: verloren=הפסדתי
Versicherung: versicherungs=ביטוח (חלק של מילה)
Verspätung: verspätung=איחור
verstehen: verstanden=הבנתי; verstehe=אני מבינה
viel: viele=הרבה, רבים; vielmal=הרבה (שווייץ)
vielleicht: vielleicht=אולי
Viertel: viertel=רבע
viert: vierten=הרביעי
vierzig: vierzig=ארבעים
Vogel: vogel=פוגל; ציפור
voll: voll=מלא
von: von=של, מ־
vor: vor=לפני
vorbei: vorbei=על פני
vorne: vorne=מקדימה
Wächter: wächter=שומר
werfen: warf=הפיל, זרק
warm: warm=חם; warmes=חם
warum: warum=למה
Weber: weber=ובר
weg: weg=נעלם, איננו
Wein: wein=יין
wissen: weiß=יודע; wusste=ידע; wussten=ידעו
wer: wem=למי
wie: wie=איך, כמו
wieder: wieder=שוב
Wiedersehen: wiedersehen=להתראות
Wien: wien=וינה
Wiener: wiener=וינאי
wollen: will=רוצה; wollen=רוצים; wollte=רציתי, רצה
Winter: winter=חורף
werden: wird=נעשה, יהיה
wirklich: wirklich=באמת
Woche: woche=שבוע
woher: woher=מאיפה
wohnen: wohne=אני גרה; wohnen=גרים; wohnt=גר, גרה
Wort: wort=מילה
wachsen: wuchsen=צמחו
Zahl: zahl=מספר, ספרה
zählen: zählen=לספור
Zaun: zaun=גדר
Zettel: zettel=פתק, פתקים
ziehen: ziehen=למשוך, לקחת (מספר)
zu: zu=ל־, אל; מדי; סגור (סוף של פועל)
Zürich: zürich=ציריך
zusammen: zusammen=יחד
zweimal: zweimal=פעמיים
zweit: zweiter=שני
zwischen: zwischen=בין
`

interface WordForm {
  lemma: string
  glossL1: string
}

const forms = new Map<string, WordForm>()

const add = (form: string, lemma: string, glossL1: string) => {
  if (!forms.has(form)) forms.set(form, { lemma, glossL1 })
}

for (const line of TABLE.trim().split('\n')) {
  const [lemma, entries] = line.split(/: (.*)/s) as [string, string]
  // A gloss may hold a `;` of its own, so an entry begins where a form and `=` do.
  for (const entry of entries.split(/; (?=[\p{Script=Latin}-]+=)/u)) {
    const [form, glossL1] = entry.split('=') as [string, string]
    add(form, lemma, glossL1)
  }
}

for (const { text, meaningL1 } of lexiconSources) {
  const word = withoutArticle(text)
  if (/^[\p{L}-]+$/u.test(word)) add(word.toLowerCase(), word, meaningL1)
}

/** Switzerland writes `weiss` and `Strasse`, so a word with `ss` may stand in the table with `ß`. */
export const wordForm = (word: string): WordForm | undefined => {
  const form = word.toLowerCase()
  return forms.get(form) ?? forms.get(form.replace('ss', 'ß'))
}

/** Every word of the table and of the lexicon, for a verdict on the pack's own texts. */
export const knownLemmas: ReadonlySet<string> = new Set([...forms.values()].map(({ lemma }) => lemma))

import { lexiconSources } from './lexiconSources'
import { markedText } from './silent'

/**
 * Every word form of the stories and the probe passages, by dictionary form:
 * `form=meaning in Hebrew`, separated by `;`. Round brackets as in `silent.ts`.
 */
const TABLE = `
à: à=ל, ב
abord: abord=תחילה
accord: accord=הסכמה
accueil: accueil=קבלת פנים
acheter: achète=קונה; acheté=קנתה, קנה
aéroport: aéroport=שדה תעופה
âge: âge=גיל
ah: ah=אה
aider: aider=לעזור
ailleurs: ailleurs=במקום אחר
aller: aller=ללכת; allait=הלך, עמד ל; allé=הלך, נסע; allez=הולכים, קדימה; va=הולך; vais=הולך, הולכת; vont=הולכים, עומדים ל
alors: alors=אז
ami: ami=חבר; amie=חברה; amis=חברים
ancien: ancienne=לשעבר
andré: andré=אנדרה
an: an=שנה; ans=שנים
année: année=שנה
appeler: appelle=קורא, מתקשר; appell(ent)=קוראים; appelait=נקרא; appelé=התקשרה
apporter: apporter=להביא; apporte=מביא
apprendre: apprendre=ללמוד, ללמד; appreniez=שתלמדו; appris=לימד, למד
appuyer: appuyé=לחצתי
après: après=אחרי
arrêter: arrêté=נעצר
arriver: arriver=להגיע; arrive=מגיע; arrivé=הגיע; arriv(ent)=מגיעים
ascenseur: ascenseur=מעלית
asseoir: asseyez-vous=שבו; assis=יושב
asseyez-vous: asseyez-vous=שבו
assez: assez=מספיק
assiette: assiette=צלחת
attendre: attendre=לחכות; attend=מחכה; attends=מחכה, רגע; attendez=חכו; attendu=חיכינו
attention: attention=תשומת לב
au: au=ב, ל; aux=ב, ל
aujourd'hui: aujourd'hui=היום; aujourd=היום; hui=היום
aussi: aussi=גם
autour: autour=מסביב
autre: autre=אחר; autres=אחרים
avance: avance=מראש
avant: avant=לפני
avec: avec=עם
avion: avion=מטוס
avoir: avoir=להיות ל; ai=יש לי; as=יש לך; a=יש לו; avez=יש לכם; ont=יש להם; avais=היה לי; avait=היה לו; eu=היה
baguette: baguette=באגט
bas: bas=למטה
beau: beau=יפה; belles=יפות
beaucoup: beaucoup=הרבה
ben: ben=נו
beurre: beurre=חמאה
bien: bien=טוב, היטב
billet: billets=כרטיסים
bleu: bleu=כחול; bleue=כחולה
boire: boit=שותה; buv(aient)=שתו
boîte: boîte=קופסה
bon: bon=טוב; bonne=טובה
bonjour: bonjour=שלום
bonsoir: bonsoir=ערב טוב
bouger: bougé=זז
boulanger: boulangère=בעלת המאפייה
boulangerie: boulangerie=מאפייה
bouquet: bouquet=זר
bouteille: bouteille=בקבוק
bouton: boutons=כפתורים
bras: bras=זרועות
bref: bref=בקיצור
bruit: bruit=רעש
bureau: bureau=משרד
bus: bus=אוטובוס
ça: ça=זה
cadeau: cadeau=מתנה
café: café=קפה, בית קפה
cage: cage=כלוב
cahier: cahier=מחברת
canada: canada=קנדה
canapé: canapé=ספה
carotte: carottes=גזרים
carte: cartes=קלפים
casserole: casserole=סיר
ce: ce=הזה, זה; c=זה; cet=הזה; cette=הזאת
ceci: ceci=זה
chaise: chaise=כיסא
champ: champs=שדות
chanson: chanson=שיר
chanter: chanter=לשיר; chante=שר, שרה
chaque: chaque=כל
chat: chat=חתול
chaud: chaud=חם
cher: cher=יקר
chercher: chercher=לחפש, להביא; cherche=מחפש; cherché=חיפש
chéri: chéri=יקירי
chez: chez=אצל
chien: chien=כלב
chinois: chinois=סיני
chocolat: chocolat=שוקולד
chose: chose=דבר
cinq: cinq=חמש
cinquième: cinquième=חמישי, חמישית
claire: claire=קלייר
classe: classe=כיתה
client: client=לקוח
collègue: collègue=עמית, עמיתה
combien: combien=כמה
comme: comme=כמו
commencer: commence=מתחיל; commencé=התחיל
comprendre: comprend=מבין; comprends=מבין, מבינה; compris=הבנת; comprenait=הבינה
compter: compte=סופר
connaître: connaissait=הכיר
copain: copine=חברה (בת זוג)
costume: costume=חליפה
côté: côté=צד
coup: coup=מכה, פעם
cour: cour=חצר
courir: court=רץ; couru=רץ
cravate: cravate=עניבה
crier: crié=צעק
croire: crois=חושב
croissant: croissant=קרואסון; croissants=קרואסונים
cuisine: cuisine=מטבח, בישול
curieux: curieuse=סקרנית
dame: dame=גברת
dana: dana=דנה
dans: dans=בתוך
de: de=של, מ; d=של, מ; du=של ה, קצת; des=כמה, של ה
dedans: dedans=בפנים
dehors: dehors=בחוץ
déjà: déjà=כבר
demander: demander=לבקש, לשאול; demande=שואל; demandé=שאל; demandiez=שתשאלו
depuis: depuis=מאז, כבר
déranger: déranger=להפריע
dernier: dernier=אחרון, שעבר; dernière=אחרונה, שעברה
derrière: derrière=מאחורי
descendre: descend=יורד
deux: deux=שניים
deuxième: deuxième=שני, שנייה
devant: devant=לפני, מול
dimanche: dimanche=יום ראשון
dîner: dîner=ארוחת ערב
dire: dire=לומר; dis=אומר; dit=אומר, אמר; dis(ent)=אומרים; c'est-à-dire=כלומר
disputer: disputés=התווכחנו
dix: dix=עשר
dommage: dommage=חבל
donc: donc=לכן
donner: donné=נתנה
dormir: dort=ישן
dos: dos=גב
doux: douce=רכה
douze: douze=שתים-עשרה
dur: dur=קשה
eau: eau=מים
éclater: éclaté=פרצנו
école: école=בית ספר
écouter: écoute=מקשיב; écout(ent)=מקשיבים
écrire: écrit=כותב, כתב; écrivait=כתב
église: église=כנסייה
élève: élève=תלמיד
elle: elle=היא; elles=הן
en: en=ב, מזה
encore: encore=עדיין, עוד
enfant: enfant=ילד; enfants=ילדים
enfin: enfin=סוף סוף, כלומר
énorme: énorme=ענקי
ensemble: ensemble=ביחד
entre: entre=בין, נכנסת
entrer: entrez=היכנסו; entré=נכנס
entretien: entretien=ריאיון
équipe: équipe=צוות
escalier: escalier=מדרגות
et: et=ו
étage: étage=קומה
éteindre: éteinte=כבתה
être: être=להיות; suis=אני (נמצא, כזה); es=אתה; est=הוא, היא; êtes=אתם; sont=הם; étais=הייתי; était=היה; ét(aient)=היו; été=היה, קיץ; serait=היה, יהיה; est-ce=האם; est-à-dire=כלומר
euh: euh=אהה
euro: euro=אירו; euros=אירו
excellent: excellent=מצוין; excellente=מצוינת
excuser: excusez-moi=סליחה
expliquer: expliquer=להסביר
fâché: fâchée=כועסת
facile: facile=קל
faim: faim=רעב
faire: faire=לעשות; fais=עושה; fait=עושה, עשה; faisait=עשה, היה; fassiez=שתעשו
falloir: faut=צריך; fallait=היה צריך; faudrait=כדאי
farine: farine=קמח
fatigué: fatigué=עייף; fatiguée=עייפה
femme: femme=אישה
fenêtre: fenêtre=חלון
fermer: ferme=סוגר, עוצם; fermé=סגר, נסגר; fermée=סגורה
fête: fête=מסיבה
feuille: feuille=דף
fille: fille=ילדה
fin: fin=סוף
fleur: fleurs=פרחים
fois: fois=פעם, פעמים
fou: fou=משוגע, המוני
français: français=צרפתית
frapper: frappe=דופק
frère: frère=אח
froid: froid=קר
fromage: fromage=גבינה
gagner: gagne=מרוויח, מנצח; gagné=ניצח
garçon: garçon=ילד
garder: gardez=תשמרו
gardien: gardien=שומר
gaston: gaston=גסטון
gâteau: gâteau=עוגה
genou: genou=ברך; genoux=ברכיים
gens: gens=אנשים
gentil: gentil=נחמד; gentille=נחמדה
goûter: goûte=טועם; goûté=טעם
grand: grand=גדול; grande=גדולה; grands=גדולים
grand-mère: grand-mère=סבתא; grands-mères=סבתות
gratuit: gratuit=חינם
grave: grave=נורא, חמור
grenoble: grenoble=גרנובל
habiter: habite=גר, גרה; habitait=גר, גרה
hé: hé=היי
heure: heure=שעה; heures=שעות, השעה
hier: hier=אתמול
hiver: hiver=חורף
homme: homme=איש
honnête: honnêtes=ישרים
hôpital: hôpital=בית חולים
hôtesse: hôtesse=דיילת
hugo: hugo=הוגו
huit: huit=שמונה
ici: ici=כאן
idée: idée=רעיון
il: il=הוא; ils=הם
immeuble: immeuble=בניין
important: important=חשוב
inviter: invite=מזמין; invitée=מוזמנת
italien: italien=איטלקי
jamais: jamais=אף פעם
jambon: jambon=נקניק
janvier: janvier=ינואר
je: je=אני; j=אני
jeudi: jeudi=יום חמישי; jeudis=ימי חמישי
jeune: jeune=צעיר, צעירה
jouer: jouer=לשחק; joue=מנגן, משחק; joues=שתנגן; jouait=ניגן; jou(ent)=משחקים
jour: jour=יום; jours=ימים
journal: journal=עיתון
journée: journée=יום
juin: juin=יוני
julie: julie=ז׳ולי
jusque: jusqu=עד
karim: karim=כרים
là: là=שם, שם ואז
là-bas: là-bas=שם
le: le=ה, אותו; la=ה, אותה; l=ה, אותו; les=ה, אותם
lendemain: lendemain=למחרת
lettre: lettre=מכתב
leur: leurs=שלהם
lever: lève=מרימה; levé=קמתי, הרימה
lire: lire=לקרוא; lit=קורא; lu=קרא
livre: livre=ספר; livres=ספרים
loin: loin=רחוק
lucas: lucas=לוקאס
lui: lui=הוא, לו
lumière: lumière=אור
lundi: lundi=יום שני
lyon: lyon=ליון
madame: madame=גברת
magique: magique=קסום
main: main=יד
maintenant: maintenant=עכשיו
maire: maire=ראש העיר
mairie: mairie=בניין העירייה
mais: mais=אבל
maison: maison=בית
maître: maîtresse=מורה
maman: maman=אימא
manger: mange=אוכל; mangé=אכל
marc: marc=מארק
marché: marché=שוק, הלך, פעל
marcher: marché=הלך, עבד, דרך
mardi: mardi=יום שלישי
mariage: mariage=נישואים, חתונה
marier: mariés=נשואים, התחתנו
matin: matin=בוקר
mauvais: mauvais=רע, לא נכון
me: me=אותי, לי; m=אותי, לי
meilleur: meilleure=טובה יותר, הטובה ביותר
même: même=אותו, אפילו
merci: merci=תודה
mercredi: mercredi=יום רביעי
mère: mère=אימא
métro: métro=מטרו
mettre: met=שם; mis=שם (בעבר)
minuit: minuit=חצות
minute: minute=דקה
moi: moi=אני, אותי
moins: moins=פחות
mois: mois=חודש
moment: moment-là=אותו רגע
mon: mon=שלי; ma=שלי; mes=שלי
monde: monde=עולם, הרבה אנשים
monsieur: monsieur=אדון
monter: monte=עולה; montait=עלינו, עלה; monté=עלה
montrer: montrez-moi=הראו לי
morceau: morceau=חתיכה
moreau: moreau=מורו
mot: mot=מילה, פתק
musique: musique=מוזיקה
ne: ne=לא; n=לא
neiger: neige=יורד שלג; neigeait=ירד שלג
neuf: neuf=תשע, חדש
nice: nice=ניס
nina: nina=נינה
noir: noire=שחורה
non: non=לא
notre: notre=שלנו; nos=שלנו
nous: nous=אנחנו
nouveau: nouveaux=חדשים; nouvel=חדש
nuit: nuit=לילה
numéro: numéro=מספר
œuf: œufs=ביצים
oiseau: oiseau=ציפור
on: on=אנחנו, מישהו
oreille: oreilles=אוזניים
ou: ou=או
où: où=איפה, לאן
oublier: oublie=שוכח; oublié=שכחתי; oubliez=שוכחים
oui: oui=כן
ouvrir: ouvre=פותח; ouverte=פתוחה, נפתחה
pain: pain=לחם
paquet: paquet=חבילה
par: par=דרך, על
parapluie: parapluie=מטרייה
parc: parc=פארק
parce: parce=מפני
parent: parents=הורים
parfait: parfait=מושלם
paris: paris=פריז
parler: parler=לדבר; parle=מדבר; parlé=דיבר
part: parts=פרוסות, חלקים
pas: pas=לא
passeport: passeports=דרכונים
patience: patience=סבלנות
patron: patron=בעל המקום; patronne=בעלת המקום
paul: paul=פול
payer: paie=משלמת
pendant: pendant=במשך
penser: pense=חושב, חושבת
perdre: perde=שאאבד; perdu=הפסדתי, איבדתי
père: père=אבא
personne: personne=אף אחד, אדם; personnes=אנשים
petit: petit=קטן; petite=קטנה
peu: peu=מעט
peur: peur=פחד
phrase: phrases=משפטים
piano: piano=פסנתר
pied: pied=כף רגל
pierre: pierre=אבן
place: place=מקום, כיכר; places=מקומות
plage: plage=חוף ים
plaire: plaît=מוצא חן
pleuvoir: pleuvait=ירד גשם
pluie: pluie=גשם
plus: plus=יותר, כבר לא
pomme: pommes=תפוחים
porte: porte=דלת
poser: posé=הניח
pour: pour=בשביל, כדי
pourquoi: pourquoi=למה
pouvoir: peux=יכול; peut=יכול
premier: premier=ראשון; première=ראשונה
prendre: prend=לוקח; prends=לוקח; prenn(ent)=לוקחים; pris=לקח
préparer: préparé=הכנתי
prêt: prêt=מוכן
prier: prie=מבקש
problème: problème=בעיה
prochain: prochain=הבא
propre: propre=נקי
puis: puis=אחר כך
pull: pull=סוודר
pyjama: pyjamas=פיג׳מות
quand: quand=כש, מתי
quartier: quartier=שכונה
quatre: quatre=ארבע
quatre-vingts: quatre-vingts=שמונים
quatrième: quatrième=רביעי, רביעית
que: que=ש, מה; qu=ש, מה
quel: quelle=איזו
quelque: quelqu=איזה, מישהו
qui: qui=מי, ש
quinze: quinze=חמש-עשרה
quoi: quoi=מה
raconter: raconte=מספר
raison: raison=צדק, סיבה
rapporter: rapporte=מחזיר
recevoir: reçu=קיבלה
regarder: regarde=מסתכל; regardé=הסתכל
rejoindre: rejoindre=להצטרף
remercier: remercie=מודה
rentrer: rentre=חוזר הביתה; rentrais=חזרתי הביתה
repartir: reparti=המשיך
répéter: répète=חוזר
répondre: répondre=לענות; répond=עונה; répondu=ענה
réponse: réponses=תשובות
reprendre: reprend=ממשיך
respirer: respire=נושמת
ressembler: ressemblait=נראה כמו
restaurant: restaurant=מסעדה
rester: restés=נשארנו
retard: retard=איחור
retourner: retourne=חוזר
revenir: revient=חוזר, חוזרים; revenu=חזר
revoir: revoir=לראות שוב
rien: rien=כלום
rigoler: rigolé=צחק
rire: rire=צחוק; rit=צוחק; ri=צחק
rouge: rouge=אדום
route: route=דרך
rue: rue=רחוב; rues=רחובות
sac: sac=תיק, שקית
salon: salon=סלון
salut: salut=היי
samedi: samedi=שבת
sandwich: sandwichs=כריכים
sans: sans=בלי
savoir: savoir=לדעת; sais=יודע; sait=יודע; savez=יודעים; savais=ידעתי; savait=ידע
se: se=את עצמו; s=את עצמו, אם
sel: sel=מלח
semaine: semaines=שבועות
septembre: septembre=ספטמבר
serveur: serveur=מלצר
seul: seul=לבד; seule=אחת, יחידה
seulement: seulement=רק
si: si=אם
silence: silence=שקט
six: six=שש
sixième: sixième=שישית
sœur: sœur=אחות
soir: soir=ערב
soixante: soixante=שישים
soixante-dix: soixante-dix=שבעים
soleil: soleil=שמש
son: son=שלו, שלה; sa=שלו, שלה; ses=שלו, שלה
sonner: sonne=מצלצל
sortir: sortir=לצאת; sort=יוצא; sort(ent)=יוצאים
souhaiter: souhaiterais=הייתי רוצה
soupe: soupe=מרק
sourire: sourire=חיוך; sourit=מחייך; souri=חייך
spaghetti: spaghetti=ספגטי
stressé: stressé=לחוץ
sucre: sucre=סוכר
suite: suite=המשך, מיד
sur: sur=על
sûr: sûr=בטוח; sûre=בטוחה
sympa: sympas=נחמדים
table: table=שולחן
tarte: tarte=פאי
taxi: taxi=מונית
te: te=אותך, לך; t=אותך, לך
téléphone: téléphone=טלפון, מתקשר
téléphoner: téléphoné=טלפן
tenir: tenait=החזיק
terre: terre=אדמה, רצפה
thé: thé=תה
thomas: thomas=תומא
toi: toi=אתה
tomate: tomate=עגבנייה
ton: ton=שלך; tes=שלך
toujours: toujours=תמיד
tout: tout=הכול, כל; toute=כל; tous=כל, כולם; toutes=כולן, כל
train: train=רכבת
tranquillement: tranquillement=בשקט
travail: travail=עבודה
travailler: travailler=לעבוד; travaille=עובד; travaillez=עובדים; travaillé=עבדתי
trembler: tremblait=רעד
très: très=מאוד
triste: triste=עצוב
trois: trois=שלושה
troisième: troisième=שלישי, שלישית
trop: trop=יותר מדי
trouver: trouve=מוצא; trouvé=מצאתי
tu: tu=אתה, את
tutoyer: tutoyer=לדבר ב״אתה״
type: type=טיפוס
un: un=אחד; une=אחת
utiliser: utilisé=השתמשתי
vélo: vélo=אופניים
venir: venir=לבוא; viens=בוא, בא; vient=בא; vienne=שיבוא; vienn(ent)=באים; venus=באנו
verre: verre=כוס
vert: vert=ירוק
viande: viande=בשר
victor-hugo: victor-hugo=ויקטור הוגו
vieux: vieux=זקן; vieille=זקנה, ישנה
village: village=כפר
vin: vin=יין
vingt: vingt=עשרים
vivre: vit=חי, גר
voilà: voilà=הנה
voir: voir=לראות; vois=רואה; voit=רואה; vu=ראתה; vue=ראתה
voisin: voisin=שכן; voisins=שכנים; voisine=שכנה; voisines=שכנות
voiture: voiture=מכונית
voix: voix=קול
votre: votre=שלך, שלכם; vos=שלכם
vouloir: veux=רוצה; veut=רוצה; voulais=רציתי; voulu=רציתי, ניסיתי; voulez=רוצים; voudrais=הייתי רוצה
vous: vous=אתם, אתה (בנימוס)
voyage: voyage=נסיעה
voyageur: voyageur=נוסע
vraiment: vraiment=באמת
y: y=לשם, שם
yeux: yeux=עיניים
`

export const normalizeFrench = (word: string): string => word.toLowerCase().replaceAll('’', "'")

export interface WordForm {
  lemma: string
  glossL1: string
  /** With the silent letters of the word when it stands alone. */
  marked: string
}

const forms = new Map<string, WordForm>()

const add = (lemma: string, marked: string, glossL1: string) => {
  const form = markedText(marked).text
  if (!forms.has(form)) forms.set(form, { lemma, glossL1, marked })
}

for (const line of TABLE.trim().split('\n')) {
  const at = line.indexOf(': ')
  for (const entry of line.slice(at + 2).split('; ')) {
    const [marked, glossL1] = entry.split('=') as [string, string]
    add(line.slice(0, at), marked, glossL1)
  }
}

/** Without the article that says its gender: `la lune` is met wherever `lune` is. */
export const withoutArticle = (text: string) => text.replace(/^(?:l'|(?:le|la|les|un|une) )/, '')

for (const { text, meaningL1 } of lexiconSources) {
  const word = withoutArticle(text)
  if (/^[\p{L}-]+$/u.test(word)) add(word, word, meaningL1)
}

export const wordForm = (word: string): WordForm | undefined => forms.get(normalizeFrench(word))

/** Every word of the table and of the lexicon, for a verdict on the pack's own texts. */
export const knownLemmas: ReadonlySet<string> = new Set([...forms.values()].map(({ lemma }) => lemma))

/**
 * What the spelling of a German word leaves open: where its parts meet, and which part is stressed.
 * `|` is a border that nobody sees (`aus|flug`), `·` one that learners are shown because the parts
 * explain the word (`haupt·bahnhof`), and `'` stands before a stressed syllable that is not the
 * first one. After `=` comes a respelling for words that are not said the German way.
 */

/**
 * Long words that their parts explain: `Haupt·bahnhof` and the meaning of each part. The last part
 * is the thing itself and gives the article. A word like `Löwenzahn`, a flower, never stands here.
 */
const COMPOUNDS = `
Kranken·versicherungs·karte: {krank} חולה + {die Versicherung} ביטוח + {die Karte} כרטיס
Sehens·würdig·keiten: {sehen} לראות + {würdig} ראוי + {-keiten} סיומת ברבים
Haupt·bahnhof: {Haupt-} ראשי + {der Bahnhof} תחנת רכבת
Arbeits·zimmer: {die Arbeit} עבודה + {das Zimmer} חדר
Kranken·haus: {krank} חולה + {das Haus} בית
Haus·tür: {das Haus} בית + {die Tür} דלת
Haus·schlüssel: {das Haus} בית + {der Schlüssel} מפתח
Wohnungs·tür: {die Wohnung} דירה + {die Tür} דלת
Geburts·tag: {die Geburt} לידה + {der Tag} יום
Früh·stück: {früh} מוקדם + {das Stück} חתיכה
Fahr·rad: {fahren} לנסוע + {das Rad} גלגל
Fahr·karte: {fahren} לנסוע + {die Karte} כרטיס
Bürger·amt: {der Bürger} אזרח + {das Amt} משרד ממשלתי
Brief·kasten: {der Brief} מכתב + {der Kasten} תיבה
Kühl·schrank: {kühl} קריר + {der Schrank} ארון
Wasch·maschine: {waschen} לכבס + {die Maschine} מכונה
Hand·schuh: {die Hand} יד + {der Schuh} נעל
Hand·schuhe: {die Hand} יד + {die Schuhe} נעליים
Apfel·kuchen: {der Apfel} תפוח + {der Kuchen} עוגה
Speise·karte: {die Speise} מאכל + {die Karte} כרטיס
Wohn·zimmer: {wohnen} לגור + {das Zimmer} חדר
Mittags·pause: {der Mittag} צהריים + {die Pause} הפסקה
Straßen·bahn: {die Straße} רחוב + {die Bahn} רכבת
Haus·nummer: {das Haus} בית + {die Nummer} מספר
Tür·schild: {die Tür} דלת + {das Schild} שלט
Küchen·tisch: {die Küche} מטבח + {der Tisch} שולחן
Kaffee·haus: {der Kaffee} קפה + {das Haus} בית
Wochen·ende: {die Woche} שבוע + {das Ende} סוף
`

interface Compound {
  /** `Haupt·bahnhof` */
  dotted: string
  partsL1: string
}

const compounds = new Map<string, Compound>(
  COMPOUNDS.trim().split('\n').map((line) => {
    const [dotted, partsL1] = line.split(': ') as [string, string]
    return [dotted.toLowerCase().replaceAll('·', ''), { dotted, partsL1 }]
  }),
)

/** Parts of a word that its parts explain, or nothing. */
export const compoundOf = (word: string): Compound | undefined => compounds.get(word.toLowerCase())

/** The same text with a middle dot inside every long word that its parts explain. */
export const withDots = (text: string): string => text.replace(/\p{L}+/gu, (word) => compoundOf(word)?.dotted ?? word)

const MARKED = `
aktuell aktu'ell
allein al'lein
angerufen an|ge|rufen
anrufen an|rufen
anfangen an|fangen
ankommen an|kommen
apotheke apo'theke
april a'pril
aufgeräumt auf|ge|räumt
aufgemacht auf|ge|macht
aufmachen auf|machen
aufräumen auf|räumen
aufstehen auf|stehen
aufzug auf|zug
august au'gust
ausflug aus|flug
ausgang aus|gang
ausgeben aus|geben
ausmachen aus|machen
aussteigen aus|steigen
einsteigen ein|steigen
eingang ein|gang
einkaufen ein|kaufen
einladen ein|laden
balkon bal'kon =bal'kong
bahnhof bahn|hof
banane ba'nane
berlin ber'lin
billion bil'lion =bil'jon
million mil'lion =mil'jon
millionen mil'lionen =mil'jonen
bisschen biss|chen
büro bü'ro
café ca'fé =ka'fee
chef chef =scheff
chefin chefin =scheffin
chuzpe chuzpe =Xutzpe
computer com'puter =kom'pjuter
cousin cou'sin =ku'seng
danach da'nach
daheim da'heim
damit da'mit
dahin da'hin
deshalb des'halb
direkt di'rekt
egal e'gal
elektriker e'lektriker
entschuldigung ent|'schuldigung
eventuell eventu'ell =ewentu'ell
fabrik fa'brik
familie fa'milie =fa'milje
fernseher fern|seher
geradeaus gerade|'aus
giraffe gi'raffe
gymnasium gym'nasium =güm'nasium
handy handy =hendi
handys handys =hendis
herein he'rein
hierher hier|'her
hinauf hin'auf
hotel ho'tel
idee i'dee
jahrhundert jahr|'hundert
jeans jeans =dschiens
job job =dschob
journalist journalist =Gurna'list
journalistin journalistin =Gurna'listin
kartoffel kar'toffel
kartoffeln kar'toffeln
kollege kol'lege
kollegin kol'legin
kollegen kol'legen
konzert kon'zert
kredit kre'dit
erdäpfel erd|äpfel
löwenzahn löwen|zahn
maschine ma'schine
milliarde mil'liarde =mil'jarde
minute mi'nute
minuten mi'nuten
mitkommen mit|kommen
mitgebracht mit|ge|bracht
mitbringen mit|bringen
mitnehmen mit|nehmen
mitternacht mitter|nacht
moment mo'ment
musik mu'sik
nachbar nach|bar
nachbarin nach|barin
nachbarn nach|barn
nachmittag nach|mittag
nachricht nach|richt
nachrichten nach|richten
natürlich na'tür|lich
november no'vember =no'wember
oktober ok'tober
papier pa'pier
papiere pa'piere
paradeiser para'deiser
person per'son
personen per'sonen
polizei poli'zei
präsident präsi'dent
präteritum prä'teritum
privat pri'vat =pri'wat
problem pro'blem
probleme pro'bleme
programm pro'gramm
regal re'gal
restaurant restau'rant =resto'rang
rezept re'zept
roman ro'man
salat sa'lat
schokolade schoko'lade
sekunde se'kunde
sekunden se'kunden
sensibel sen'sibel
september sep'tember
service service =sörwis
sofort so'fort
sowieso sowie'so
student stu'dent
studentin stu'dentin
studieren stu'dieren
sympathisch sym'pathisch =süm'pathisch
team team =tiem
telefon tele'fon
termin ter'min
termine ter'mine
theater the'ater
toilette toi'lette =toa'lette
toiletten toi'letten =toa'letten
tomate to'mate
tomaten to'maten
tourist tou'rist =tu'rist
touristen tou'risten =tu'risten
trainer trainer =trener
überall über|'all
umziehen um|ziehen
universität universi'tät =uniwersi'tät
unterschrift unter|schrift
unterschreiben unter|'schreiben
unterwegs unter|'wegs
velo velo =welo
video video =wideo
vielleicht viel'leicht
visum visum =wisum
vase vase =wase
vormittag vor|mittag
vorbei vor'bei
vorname vor|name
vorstellen vor|stellen
warum wa'rum
weihnachten weih|nachten
wieso wie'so
wohin wo'hin
woher wo'her
zigarette ziga'rette
zufrieden zu'frieden
zuhause zu'hause
zumachen zu|machen
zugemacht zu|ge|macht
zurück zu'rück
zusammen zu'sammen
’n ’n =en
auf’m auf’m =aufem
auf’n auf’n =aufen
mit’m mit’m =mittem
’s ’s =es
merci merci =merssi
melange melange =melanG
machst machst =maXst
freiheit frei|heit
häuschen häus|chen
museum mu'se|um
rathaus rat|haus
feierabend feier|abend
apfelstrudel apfel|strudel
einspänner ein|spänner
woher wo|'her
tierarzt tier|arzt
ablehnte ab|lehnte
grüezi grüezi =grüätzi
servus servus =serwus
olivier olivier =o'liwje
mittwoch mitt|woch
donnerstag donners|tag
dienstag diens|tag
samstag sams|tag
montag mon|tag
freitag frei|tag
sonntag sonn|tag
geburt ge|'burt
verkäuferin ver|'käuferin
wiedersehen wieder|sehen
mahlzeit mahl|zeit
handtuch hand|tuch
dachboden dach|boden
bahnsteig bahn|steig
hausmeister haus|meister
bäckerei bäcke'rei
konditorei kondito'rei
sonnabend sonn|abend
`

interface Spelling {
  marks: string
  said?: string
}

const table = new Map<string, Spelling>(
  MARKED.trim().split('\n').map((line) => {
    const [word, marks, said] = line.split(' ') as [string, string, string?]
    return [word, { marks, ...(said && { said: said.slice(1) }) }]
  }),
)

/** Beginnings that are never stressed. */
export const WEAK_PREFIX = /^(?:be|ge|ver|er|zer|ent|emp)$/
const PREFIXED = /^(be|ge|ver|zer|ent|emp|er)(?=[^aeiouäöü]?[^aeiouäöü]*[aeiouäöü])/
/** Words that only look as if they had one. */
const NOT_PREFIXED =
  /^(?:be(?:id|in|rg|rl|tt|ss|st[en]?$|ste[nrs]?$|cher|sen|ten|tet|i)|ge(?:b(?:e|en)$|be[nr]?$|ben|gen|h(?:e|en|t|st)?$|hen|ht|ld|lb|rn|st(?:ern|e)|ig|schenk_|nf|is)|er(?:$|st|d|n|b|k_|z)|ente|ver(?:s$|se))/
/** Foreign endings take the stress, with the consonant before them. */
const LATE_STRESS = /(?<=[aeiouäöü].*)()([^aeiouäöü|]?ier(?:en|e|t|te|ten)|tion(?:en)?|tät(?:en)?|ment)$/
const SUFFIX = /(?<=[aeiouäöü].*[^aeiouäöü])(?=(?:lich|lein|keit|heit|schaft|nis|sam|ling|los|bar)(?:e[nrsm]?|en)?$)|(?<=[aeiouäöü][dtfgmnrbk])(?=chen$)/g

/** `einundzwanzig`: one, and, twenty. */
const INVERTED = /^(ein|zwei|drei|vier|fünf|sechs|sieben|acht|neun)und(\p{L}+ßig|\p{L}+zig)$/u

function guessed(word: string): string {
  if (INVERTED.test(word)) return word.replace(INVERTED, '$1|und|$2')
  const borders = word.replace(SUFFIX, '|')
  if (LATE_STRESS.test(word)) return borders.replace(LATE_STRESS, "$1'$2")
  return NOT_PREFIXED.test(word) ? borders : borders.replace(PREFIXED, '$1|')
}

/** The word in small letters with its borders, its stress, and how it is said if that differs. */
export function spellingOf(word: string): Spelling {
  const lower = word.toLowerCase().replace(/'/g, '’')
  const known = table.get(lower)
  if (known) return known
  const compound = compounds.get(lower)
  if (!compound) return { marks: guessed(lower) }
  const parts = compound.dotted.toLowerCase().split('·').map(spellingOf)
  // Only the first part keeps its stress.
  const join = (texts: string[]) => texts.map((text, i) => (i ? text.replace("'", '') : text)).join('·')
  const isRespelled = parts.some(({ said }) => said)
  return {
    marks: join(parts.map(({ marks }) => marks)),
    ...(isRespelled && { said: join(parts.map(({ marks, said }) => said ?? marks)) }),
  }
}

/** All entries of the two tables, for a check that marks never change a letter. */
export const markedWords: readonly (readonly [word: string, marks: string])[] = [
  ...[...table].map(([word, { marks }]) => [word, marks] as const),
  ...[...compounds].map(([word, { dotted }]) => [word, dotted.toLowerCase()] as const),
]


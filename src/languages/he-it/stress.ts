/**
 * Where the stress falls. Print marks it only on a last vowel (`città`); otherwise the default is
 * the syllable before the last. The marks are those of Italian dictionaries, and the listening
 * layer shows them.
 */

/** Stressed before or after the default place. Checked against an independent phonemizer. */
const ELSEWHERE = `
àbito accèndere accòmodi àlberi andàrsene arrìvano aspèttano àbitano bellìssima bùttale càmera cantàvano cavàrsela
chièdere chièderle chilòmetri cìnema còmodo còstano costàvano domènica dódici fàcile fàrcela figùrati fotogràfica
fràgola lìbera lìbero màcchina màcchine màschera mèdico méttere métterci moltìssimo mòrbida mòrbido mùsica nàpoli
nùmero olimpìadi pàrlano passàvano pècora pèrdere perìcolo piàcciono pìccola pìccoli pìccolo pochìssimo possìbile
pràtico prèndere prèndersela pròssima psicòlogo quattórdici quìndici rìdono sàbato sciòpero scrìvere scrìvono sédici
sensìbile sèrvono sìano simpàtici sòlito tàvolo telèfono terrìbile trédici ùndici vìsita vìvono vògliono
signór
`

/** Two vowels side by side that are two syllables. */
const SPLIT_VOWELS = `
bugìa dùe farmacìa ìo librerìa marìa mìa mìo paùra sìa stìa sùa sùo tùa tùe tùo ventidùe vìa zìa zìi zìo
`

/** In the default place. They are here for `é` or `è`, `ó` or `ò`, which no rule gives. */
const OPEN_OR_CLOSED = `
adèsso aeropòrto albèrgo allóra anèllo apèrta apèrto arrivedérci ascólto aspètta attésa attualménte avére avéte avéva
avévo balcóne bibliotèca bicchière biciclétta bigliétto bisógna buonaséra buongiórno canzóne canzóni capélli cappèllo
carézza cassétto castèllo colazióne collòquio commésso contròllo cornétto corréva davvéro diciannòve diciassètte
diciòtto documénto dolóre dottóre enòrme facéva favóre finalménte finèstra fratèllo genitóri idèa impòrta inglése
insième insómma invéce lavóro lezióne limóne martèllo mezzanòtte miglióre minèstra moménto musèo negòzio nipóte
ombrèllo orològio paése parènti paròla paziènza permésso persóna persóne problèma problèmi qualcòsa raccónto ragióne
registrazióne ripòrta rispónde rumóre salóne sapére secóndo signóra signóre silènzio sorèlla sorèlle spaghétti staséra
stazióne studènte studènti tristézza uccèllo vagóne vedére velóce ventòtto volérci
`

/** Marked forms where print has one spelling for two words. The commoner one comes first. */
export const HOMOGRAPHS = [
  ['ancóra', 'àncora'],
  ['sùbito', 'subìto'],
  ['lèggere', 'leggère'],
  ['capitàno', 'càpitano'],
  ['prìncipi', 'princìpi'],
] as const

const INNER_MARKS: Readonly<Record<string, string>> = { à: 'a', è: 'e', é: 'e', ì: 'i', ò: 'o', ó: 'o', ù: 'u' }

/** As printed: a mark stays only on the last letter. */
export const printed = (text: string) =>
  text.replace(/[àèéìòóù](?=\p{L})/giu, (letter) => {
    const plain = INNER_MARKS[letter.toLowerCase()]!
    return letter === letter.toLowerCase() ? plain : plain.toUpperCase()
  })

const marks = new Map(
  [...[ELSEWHERE, SPLIT_VOWELS, OPEN_OR_CLOSED].flatMap((words) => words.trim().split(/\s+/)), ...HOMOGRAPHS.map(([first]) => first)].map((word) => [printed(word), word]),
)

const hasMark = (word: string) => /[àèéìòóù]/i.test(word)

/** The word with its stress mark, where the default would be wrong. Keeps capitals. */
export function stressed(word: string): string {
  if (hasMark(word)) return word
  const marked = marks.get(word.toLowerCase())
  if (!marked) return word
  return [...marked].map((letter, i) => (word[i] === word[i]!.toLowerCase() ? letter : letter.toUpperCase())).join('')
}

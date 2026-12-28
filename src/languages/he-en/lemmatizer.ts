/**
 * Lightweight, deterministic English lemmatizer: irregular table, then suffix rules.
 *
 * It aims at common learner vocabulary, not full coverage. Comparatives other than the
 * irregular ones keep their own form, and ambiguous forms resolve to one fixed lemma.
 */

const words = (list: string) => list.trim().split(/\s+/)

/** `lemma: inflected forms` */
const IRREGULAR_FORMS: Record<string, string> = {
  // Verbs
  be: 'am is are was were been being',
  have: 'has had',
  do: 'does did done',
  go: 'goes went gone',
  become: 'became',
  begin: 'began begun',
  break: 'broke broken',
  bring: 'brought',
  build: 'built',
  buy: 'bought',
  catch: 'caught',
  choose: 'chose chosen',
  come: 'came',
  die: 'dying',
  draw: 'drew drawn',
  drink: 'drank drunk',
  drive: 'drove driven',
  eat: 'ate eaten',
  fall: 'fell fallen',
  feed: 'fed',
  feel: 'felt',
  fight: 'fought',
  find: 'found',
  fly: 'flew flown',
  forget: 'forgot forgotten',
  forgive: 'forgave forgiven',
  freeze: 'froze frozen',
  get: 'got gotten',
  give: 'gave given',
  grow: 'grew grown',
  hang: 'hung',
  hear: 'heard',
  hide: 'hid hidden',
  hold: 'held',
  keep: 'kept',
  know: 'knew known',
  lead: 'led',
  leave: 'left',
  lend: 'lent',
  lie: 'lying',
  lose: 'lost',
  make: 'made',
  mean: 'meant',
  meet: 'met',
  pay: 'paid',
  ride: 'rode ridden',
  ring: 'rang rung',
  run: 'ran',
  say: 'said',
  see: 'saw seen',
  sell: 'sold',
  send: 'sent',
  shake: 'shook shaken',
  shoot: 'shot',
  sing: 'sang sung',
  sit: 'sat',
  sleep: 'slept',
  speak: 'spoke spoken',
  spend: 'spent',
  stand: 'stood',
  steal: 'stole stolen',
  swim: 'swam swum',
  take: 'took taken',
  teach: 'taught',
  tell: 'told',
  think: 'thought',
  throw: 'threw thrown',
  tie: 'tying',
  understand: 'understood',
  wake: 'woke woken',
  wear: 'wore worn',
  win: 'won',
  write: 'wrote written',
  // Nouns
  child: 'children',
  foot: 'feet',
  goose: 'geese',
  half: 'halves',
  knife: 'knives',
  loaf: 'loaves',
  man: 'men',
  mouse: 'mice',
  shelf: 'shelves',
  thief: 'thieves',
  tooth: 'teeth',
  wife: 'wives',
  wolf: 'wolves',
  woman: 'women',
  analysis: 'analyses',
  crisis: 'crises',
  // Plurals the -s rules would get wrong
  ache: 'aches',
  bonus: 'bonuses',
  bus: 'buses',
  campus: 'campuses',
  cookie: 'cookies',
  focus: 'focuses',
  gas: 'gases',
  headache: 'headaches',
  menu: 'menus',
  movie: 'movies',
  quiz: 'quizzes',
  shoe: 'shoes',
  toe: 'toes',
  virus: 'viruses',
  // Comparison and articles
  a: 'an',
  good: 'better best',
  bad: 'worse worst',
}

/** Base forms that only look inflected. */
const INVARIANT = words(`
  always perhaps sometimes besides afterwards towards yes gas its news series species
  lens canvas atlas chaos clothes thanks christmas pants jeans scissors
  yours ours hers theirs whereas physics politics economics mathematics
  nothing something anything everything morning evening during ceiling wedding pudding sibling
  hundred sacred naked wicked embed shed bed red sled
`)

/** Verb stems, as left after removing -ed/-ing, that the general rules would get wrong. */
const STEM_EXCEPTIONS: Record<string, string> = {
  // Double consonant belongs to the word
  ...Object.fromEntries(words('add err').map((w) => [w, w])),
  // Doubled -l/-z is only spelling
  controll: 'control',
  travell: 'travel',
  cancell: 'cancel',
  patroll: 'patrol',
  compell: 'compel',
  excell: 'excel',
  labell: 'label',
  modell: 'model',
  quizz: 'quiz',
  panick: 'panic',
  // No silent -e
  ...Object.fromEntries(words('focus bias pilot debut murmur').map((w) => [w, w])),
  // Silent -e
  ...Object.fromEntries(
    words(`
      creat recreat invit unit excit ignit recit complet delet compet
      ignor explor restor ador interfer
      arrang rearrang chang exchang challeng rang plung
      breath bath sooth persuad guid escap shap landscap welcom
      postpon compil reconcil schedul consol wast tast past hast
    `).map((stem) => [stem, `${stem}e`]),
  ),
}

const IRREGULAR = new Map<string, string>([
  ...INVARIANT.map((word): [string, string] => [word, word]),
  ...Object.entries(IRREGULAR_FORMS).flatMap(([lemma, forms]) => [
    [lemma, lemma] as [string, string],
    ...words(forms).map((form): [string, string] => [form, lemma]),
  ]),
])

const IRREGULAR_CONTRACTIONS = new Map([
  ["won't", 'will'],
  ["can't", 'can'],
  ["shan't", 'shall'],
  ["ain't", 'be'],
])

const HAS_VOWEL = /[aeiouy]/

/** Doubling added by the suffix; -ff, -ll, -ss and -zz normally belong to the word. */
const DOUBLED_CONSONANT = /([bdgmnprt])\1$/

/** One-syllable consonant–vowel–consonant stem: undoubled means a silent -e (`hop` → hope). */
const SHORT_STEM = /^(?:[^aeiou]*qu|[^aeiou]*)[aeiouy][^aeiouwxy]$/

/** Longer stems whose ending implies a silent -e. */
const SILENT_E_ENDING = new RegExp(
  [
    '[cuvz]', // danc-, argu-, lov-, amaz-
    '[^s]s', // caus-, clos-
    '[^n]g', // manag-, charg- (but not bring)
    '[^aeioulrw]l', // handl-, settl-
    '[^eo]at', // operat- (but not treat, float)
    '[^aeo]ut', // contribut-
    '[^aeiou]ot', // promot-
    '[^aeo]ir', // requir-
    '[^aeiou]ur', // measur-
    '[^aeiou]ar', // prepar-
    '[^aeiou]in', // imagin-
    '[^aeiou][aiou]d', // decid-, includ-
    '[^aeiou][um]m', // assum-
    '[^aeiou]ib', // describ-
    '[^aeiou]om', // overcom-
    '[^aeiou][aio]k', // mistak-, provok-
  ]
    .map((ending) => `${ending}$`)
    .join('|'),
)

/** Restores the base verb from a stem left after removing -ed/-ing. */
function restoreStem(stem: string): string {
  const exception = STEM_EXCEPTIONS[stem]
  if (exception) return exception
  if (DOUBLED_CONSONANT.test(stem)) return stem.slice(0, -1)
  if (/(?:ff|ll|ss|zz)$/.test(stem)) return stem
  if (SHORT_STEM.test(stem) || SILENT_E_ENDING.test(stem)) return `${stem}e`
  return stem
}

function stripRegularSuffix(word: string): string {
  if (word.endsWith('ied')) return word.length > 4 ? `${word.slice(0, -3)}y` : word.slice(0, -1)
  if (/(?:gr|fr|t)eed$/.test(word)) return word.slice(0, -1) // agreed, freed, guaranteed
  if (word.endsWith('ed') && !word.endsWith('eed')) {
    const stem = word.slice(0, -2)
    return HAS_VOWEL.test(stem) ? restoreStem(stem) : word
  }
  if (word.endsWith('ing')) {
    const stem = word.slice(0, -3)
    return HAS_VOWEL.test(stem) ? restoreStem(stem) : word
  }
  if (word.endsWith('ies')) return word.length > 4 ? `${word.slice(0, -3)}y` : word.slice(0, -1)
  if (/(?:ss|sh|ch|x|zz|o)es$/.test(word)) return word.slice(0, -2)
  if (word.length > 2 && /[^siu]s$/.test(word)) return word.slice(0, -1)
  return word
}

/** Contractions reduce to their first word: `don't` → do, `it's` → it, `I've` → i. */
function stripContraction(word: string): string {
  const irregular = IRREGULAR_CONTRACTIONS.get(word)
  if (irregular) return irregular
  return word.replace(/n't$|'(?:s|m|d|re|ve|ll)$/, '')
}

export function lemmatizeEnglish(token: string): string {
  const word = stripContraction(token.toLowerCase().replace(/[‘’]/g, "'"))
  return IRREGULAR.get(word) ?? stripRegularSuffix(word)
}

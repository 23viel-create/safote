import { syllablesOf } from '../syllables'

/** Short words that lean on their neighbours and carry no beat of their own. */
const CLITICS = new Set(
  `der die das den dem des ein eine einen einem einer eines ’n ’ne ’nen am im ins zum zur vom beim an auf in zu mit von bei für um
  und oder aber denn dass ob wenn als ich du er sie es wir ihr mich dich sich uns mir dir ihm man ist is war hat hab habe sind bin
  bist mal ja doch halt so da`.split(/\s+/),
)

/** Marks the stressed syllable of every word that carries a beat, for imitation. */
export const markBeats = (text: string): string =>
  text.replace(/’?\p{L}+(?:’\p{L}+)*/gu, (word) => {
    if (CLITICS.has(word.toLowerCase())) return word
    const { syllables, stressed } = syllablesOf(word)
    return syllables.map((syllable, i) => (i === stressed ? `*${syllable}*` : syllable)).join('')
  })

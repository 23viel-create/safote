import type { SpokenForm } from '../../../engine/types'
import { WORD, composeLetters } from '../letters'
import { type Dialect, hebrewSound, withoutSoundMarks } from '../sounds'
import { lexiconSources } from './lexiconSources'
import { TABLE } from './wordTable'

export interface WordForm {
  lemma: string
  glossL1: string
  /** In phonetic spelling, with the marks of `sounds.ts`. */
  marked: string
  /** Spelled as in Hebrew, so that the print does not say how it sounds. */
  isLoshnKoydesh: boolean
}

const forms = new Map<string, WordForm>()

/** `שבת[שאַבעס]`: what is printed, and how it sounds where the print does not say. */
function parseWord(source: string) {
  const [, print, sound] = /^([^[]+)(?:\[([^\]]+)\])?$/.exec(source) ?? []
  if (print === undefined) throw new Error(`"${source}" is no word`)
  return {
    print: composeLetters(withoutSoundMarks(print)),
    marked: composeLetters(sound ?? print.replaceAll('־', '')),
    isLoshnKoydesh: sound !== undefined,
  }
}

function add(source: string, lemma: string, glossL1: string) {
  const { print, marked, isLoshnKoydesh } = parseWord(source)
  if (!forms.has(print)) forms.set(print, { lemma, glossL1, marked, isLoshnKoydesh })
}

for (const line of TABLE.trim().split('\n')) {
  const at = line.indexOf(': ')
  for (const entry of line.slice(at + 2).split('; ')) {
    const [form, glossL1] = entry.split('=') as [string, string]
    add(form, composeLetters(line.slice(0, at)), glossL1)
  }
}

const ARTICLE = new RegExp(`^(?:${composeLetters('דער|די|דאָס|אַ')}) `, 'u')

/** A noun without its article, any other single word as it is, and nothing for a phrase. */
export function headwordOf(marked: string): string | null {
  const source = composeLetters(marked).replace(ARTICLE, '')
  return source.includes(' ') ? null : parseWord(source).print
}

for (const { marked, meaningL1 } of lexiconSources) {
  const headword = headwordOf(marked)
  if (headword !== null) {
    add(composeLetters(marked).split(' ').at(-1)!, headword, meaningL1)
  }
}

export const wordForm = (word: string): WordForm | undefined => forms.get(composeLetters(word))

/** Every word of the table and of the lexicon, for a verdict on the pack's own texts. */
export const knownLemmas: ReadonlySet<string> = new Set([...forms.values()].map(({ lemma }) => lemma))

/** What the screen shows: no marks and no pronunciation. */
export const printed = (text: string) => composeLetters(withoutSoundMarks(text.replace(/\[[^\]]*\]/g, '')))

/** The phonetic spelling of a word. */
export function markedWord(word: string): string {
  const form = wordForm(word)
  if (!form) throw new Error(`"${word}" is missing in wordTable.ts`)
  return form.marked
}

const soundOfWord = (word: string, dialect: Dialect) => {
  const form = wordForm(word)
  if (!form) throw new Error(`"${word}" is missing in wordTable.ts`)
  return hebrewSound(form.marked, dialect, form.isLoshnKoydesh)
}

export const soundOfText = (text: string, dialect: Dialect = 'yivo'): string =>
  printed(text).replace(WORD, (word) => soundOfWord(word, dialect))

/** The Ashkenazi sound above a word from Hebrew. */
export const glossSound = (marked: string) => hebrewSound(marked, 'yivo', true)

/**
 * The listening layer of a text: both varieties, where they differ.
 *
 * @param dialect What the recording says.
 */
export function heardAs(text: string, dialect: Dialect = 'yivo'): SpokenForm {
  const [yivo, hasidic] = [soundOfText(text), soundOfText(text, 'hasidic')]
  return {
    spoken: printed(text),
    soundL1: dialect === 'yivo' ? yivo : hasidic,
    ...(yivo !== hasidic && {
      variants: [
        { labelL1: 'תקנית', soundL1: yivo },
        { labelL1: 'חסידית', soundL1: hasidic },
      ],
    }),
  }
}

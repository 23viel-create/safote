import type { SpokenForm } from '../../../engine/types'
import { type Dialect, LINK, soundOf } from '../sounds'

/**
 * Sources are written the way they are printed. Where speech shortens a word, both stand there,
 * joined by `=`: `Estou=Tô falando`. The screen shows the first, the voice says the second, and
 * the listening layer shows both. Joining words in one breath follows rules, so nobody marks it.
 */
const SHORTENED = /([\p{L}-]+)=([\p{L}-]+)/gu

export const written = (source: string) => source.replace(SHORTENED, '$1')
export const said = (source: string) => source.replace(SHORTENED, '$2')

/** A final `s`, `z` or `r` opens the next word, and the same vowel twice is said once. */
export const linked = (text: string) =>
  text
    .replace(/(?<=\p{L}[szr]) (?=h?[aeiouáàâãéêíóôõú])/giu, LINK)
    .replace(/(?<=\p{L}a|^a|[ ‿]a|à) (?=[aáàâ]\p{L}*)/giu, LINK)

/** The listening layer of a text, where speech and spelling part ways. In Portugal, always. */
export function heardIn(source: string, dialect?: Dialect): SpokenForm | undefined {
  const text = written(source)
  const spoken = linked(said(source))
  const isShortened = said(source) !== text
  if (spoken === text && dialect !== 'pt_pt') return undefined
  return { ...(isShortened && { standard: text }), spoken, soundL1: soundOf(spoken, dialect) }
}

import type { SpokenForm } from '../../../engine/types'
import { soundOf } from '../sounds'
import { markStress } from '../stress'

/**
 * Sources are written as they are printed. Where fast speech drops or changes a sound, both forms
 * stand there, joined by `=`: `omul=omu'`, `pe=pă`. The screen shows the first, the voice says the
 * second, and the listening layer shows both.
 */
const SHORTENED = /(\[?\p{L}+\]?)=(\p{L}+'?)/gu

export const written = (source: string) => source.replace(SHORTENED, '$1')
export const said = (source: string) => source.replace(SHORTENED, '$2')

/** What a voice gets: the dropped `l` leaves no sign. */
export const voiced = (source: string) => said(source).replace(/(?<=\p{L})'/gu, '')

/** The listening layer of a text: the stress, which print never shows, and the sound in Hebrew letters. */
export function heardIn(source: string): SpokenForm {
  const text = written(source)
  const spoken = said(source)
  return { ...(spoken !== text && { standard: text }), spoken: markStress(spoken), soundL1: soundOf(spoken) }
}

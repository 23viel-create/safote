import type { SpokenForm } from '../../../engine/types'
import { type Dialect, soundOf } from '../sounds'
import { withDots } from '../spelling'

/**
 * Sources are written the way they are printed. Where speech shortens a word, both stand there,
 * joined by `=`, and `_` holds two words together: `Hast_du=Haste Zeit?` The screen shows the
 * first, the voice says the second, and the listening layer shows both.
 */
const SHORTENED = /([\p{L}’_]+)=([\p{L}’_]+)/gu

const pick = (source: string, which: '$1' | '$2') => source.replace(SHORTENED, which).replaceAll('_', ' ')
export const written = (source: string) => pick(source, '$1')
export const said = (source: string) => pick(source, '$2')

/** The listening layer of a text: how it sounds, and where long words come apart. */
export function heardIn(source: string, dialect?: Dialect): SpokenForm {
  const text = written(source)
  const spoken = said(source)
  return { ...(spoken !== text && { standard: text }), spoken: withDots(spoken), soundL1: soundOf(spoken, dialect) }
}

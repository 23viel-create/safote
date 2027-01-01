import type { SpokenForm } from '../../../engine/types'
import { DOUBLING, soundOf } from '../sounds'
import { printed as withoutInnerMarks } from '../stress'
import { markStress } from '../stressMarks'

/**
 * Sources are written as they are printed. `+` joins two words where the speaker doubles the
 * consonant between them (`a+casa`), as people do from Tuscany down to the south. Only the texts
 * that are about that have it, because the voices do not do it by themselves.
 */
const JOINED = /(\p{L}+)\+(\p{L}+)/gu

const plain = (text: string) => text.replaceAll(DOUBLING, ' ')

/** What the screen shows. */
export const written = (source: string) => plain(withoutInnerMarks(source))

/** How people write it when they imitate the sound: `a ccasa`. */
const imitated = (source: string) => source.replace(JOINED, (_, first: string, second: string) => `${first} ${second[0]}${second}`)

/** Written as one word with a double consonant, the voices really make it long. */
export const voiced = (source: string) =>
  source.replace(JOINED, (_, first: string, second: string) =>
    `${withoutInnerMarks(`${first.replace(/^h/i, '')}a`).slice(0, -1)}${second[0]}${second}`,
  )

export const DOUBLING_NOTE_L1 = 'ככה ברומא ובדרום. בצפון כמעט לא מאריכים, ומבינים אתכם בלי זה.'

/** The listening layer: the stress that print hides, and the sound in Hebrew letters. */
export function heardIn(source: string): SpokenForm {
  const isJoined = source.includes(DOUBLING)
  return {
    ...(isJoined && { standard: plain(source) }),
    spoken: markStress(isJoined ? imitated(source) : source),
    soundL1: soundOf(source),
    ...(isJoined && { noteL1: DOUBLING_NOTE_L1 }),
  }
}

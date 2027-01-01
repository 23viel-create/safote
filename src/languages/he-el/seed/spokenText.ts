import type { SpokenForm } from '../../../engine/types'
import { JOINT, soundOf } from '../sounds'

/**
 * Sources are written as they are printed, contractions included (`μου 'πε`). `+` joins two words
 * where Athenians give the second its voice (`τον+πατέρα`). Only texts that are about that have
 * it, because one of the two voices does not do it by itself.
 */
const JOINED = /(\p{L}*)ν\+(τσ|[πτκ])(\p{L}+)/gu
const VOICED: Readonly<Record<string, readonly [end: string, start: string]>> = {
  π: ['μ', 'μπ'], τ: ['ν', 'ντ'], κ: ['γ', 'γκ'], τσ: ['ν', 'τζ'],
}

/** What the screen shows. */
export const written = (source: string) => source.replaceAll(JOINT, ' ').normalize('NFC')

/** How people write it when they imitate the sound: `τομ μπατέρα`. */
const imitated = (source: string) =>
  source.replace(JOINED, (_, first: string, stop: string, rest: string) => `${first}${VOICED[stop]![0]} ${VOICED[stop]![1]}${rest}`)

/** The short forms of everyday speech, and what stands in a schoolbook. */
const FULL_FORMS: readonly (readonly [RegExp, string])[] = [
  [/(?<=\p{L}) 'πε(?!\p{L})/gu, ' είπε'],
  [/(?<=\p{L}) 'πες(?!\p{L})/gu, ' είπες'],
  [/(?<=\p{L}) 'πα(?!\p{L})/gu, ' είπα'],
  [/(?<=\p{L}) 'ρθ(ω|εις|ει|ουμε|ουν)(?!\p{L})/gu, ' έρθ$1'],
  [/(?<=\p{L}) 'ναι(?!\p{L})/gu, ' είναι'],
  [/(?<=\p{L}) 'σαι(?!\p{L})/gu, ' είσαι'],
  [/(?<=\p{L}) 'μαι(?!\p{L})/gu, ' είμαι'],
  [/(?<=\p{L}) 'χ(ω|εις|ει|ουμε|ετε|ουν)(?!\p{L})/gu, ' έχ$1'],
  [/(?<=\p{L}) 'φερε(?!\p{L})/gu, ' έφερε'],
  [/(?<!\p{L})κάν'ς/gu, 'κάνεις'],
  [/(?<!\p{L})([Κκ])ι (?=[αεηιουωάέήίόύώ])/gu, '$1αι '],
]
const inFull = (text: string) => FULL_FORMS.reduce((result, [pattern, full]) => result.replace(pattern, full), text)

/** With an apostrophe inside a word the voices stop there, and without an accent they do not. */
export const voiced = (source: string) =>
  source
    .replace(JOINED, (_, first: string, stop: string, rest: string) => `${first}${VOICED[stop]![1]}${rest}`)
    .replaceAll(JOINT, ' ')
    .replace(/κάν'ς/gu, 'κανς')
    .normalize('NFC')

export const VOICING_NOTE_L1 = 'בדיבור רגיל באתונה. בדיבור מוקפד אומרים כל מילה לבד, וגם זה נכון.'

/** The listening layer: what the words become in speech, and the sound in Hebrew letters. */
export function heardIn(source: string): SpokenForm {
  const isJoined = source.includes(JOINT)
  const standard = inFull(written(source))
  return {
    ...((isJoined || standard !== written(source)) && { standard }),
    spoken: isJoined ? written(imitated(source)) : written(source),
    soundL1: soundOf(source),
    ...(isJoined && { noteL1: VOICING_NOTE_L1 }),
  }
}

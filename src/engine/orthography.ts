import type { LexicalUnit, OrthographyAid } from './types'

/**
 * Letters that are written but not heard. They look lighter at first and take on the ordinary
 * color step by step, so that in the end the page looks like any other.
 */

/** How much lighter silent letters are: clearly, a little, or not at all. */
export type SilentFade = 'light' | 'partial' | 'none'

/** @param step 1 is the first meeting. */
export function fadeForExposure(aid: OrthographyAid | undefined, step: number): SilentFade {
  if (aid !== 'silent_letter_fade' || step >= 5) return 'none'
  return step >= 3 ? 'partial' : 'light'
}

export function fadeForPass(aid: OrthographyAid | undefined, pass: 1 | 2 | 3): SilentFade {
  if (aid !== 'silent_letter_fade' || pass === 3) return 'none'
  return pass === 2 ? 'partial' : 'light'
}

/** Which meeting with a word this is: its introduction, and then every review. */
export const exposureOf = ({ introducedAtIso, fsrs }: Pick<LexicalUnit, 'introducedAtIso' | 'fsrs'>) =>
  introducedAtIso === null ? 1 : fsrs.reps + 2

export interface SilentText {
  text: string
  /** Positions of silent letters in `text`, in UTF-16 units and in order. */
  silentIndices: number[]
}

/** Reads `gran(d)`: silent letters stand in round brackets, which are not part of the text. */
export function parseSilentMarkup(marked: string): SilentText {
  const silentIndices: number[] = []
  let text = ''
  let isSilent = false
  for (const char of marked) {
    if (char === '(' || char === ')') {
      if (isSilent === (char === '(')) throw new Error(`Unbalanced brackets in "${marked}"`)
      isSilent = char === '('
      continue
    }
    if (isSilent) for (let i = 0; i < char.length; i++) silentIndices.push(text.length + i)
    text += char
  }
  if (isSilent) throw new Error(`Unbalanced brackets in "${marked}"`)
  return { text, silentIndices }
}

export interface SilentSegment {
  text: string
  isSilent: boolean
}

/** Splits a text where silent letters begin and end. Together the parts are the exact text. */
export function splitSilent(text: string, silentIndices: readonly number[] = []): SilentSegment[] {
  const silent = new Set(silentIndices)
  const segments: SilentSegment[] = []
  let from = 0
  for (let i = 1; i <= text.length; i++) {
    if (i < text.length && silent.has(i) === silent.has(from)) continue
    segments.push({ text: text.slice(from, i), isSilent: silent.has(from) })
    from = i
  }
  return text === '' ? [] : segments
}

/** The positions inside one part of a text, counted from the start of that part. */
export const silentWithin = (
  silentIndices: readonly number[] = [],
  start: number,
  length: number,
): number[] =>
  silentIndices.filter((i) => i >= start && i < start + length).map((i) => i - start)

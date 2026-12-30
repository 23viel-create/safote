import type { LexicalUnit, OrthographyAid } from './types'

/**
 * What the spelling hides: letters that are written but not heard look lighter at first, and
 * letters that are said long carry a mark. Both fade step by step, so that in the end the page
 * looks like any other.
 */

/** How much the letters stand out: clearly, a little, or not at all. */
export type SilentFade = 'light' | 'partial' | 'none'

const hasFade = (aid: OrthographyAid | undefined) => aid !== undefined && aid !== 'none'

/** @param step 1 is the first meeting. */
export function fadeForExposure(aid: OrthographyAid | undefined, step: number): SilentFade {
  if (!hasFade(aid) || step >= 5) return 'none'
  return step >= 3 ? 'partial' : 'light'
}

export function fadeForPass(aid: OrthographyAid | undefined, pass: 1 | 2 | 3): SilentFade {
  if (!hasFade(aid) || pass === 3) return 'none'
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

/** The letters of a text that the aid of its language is about. */
export const aidedIndices = ({
  silentIndices,
  geminateIndices,
}: {
  silentIndices?: readonly number[]
  geminateIndices?: readonly number[]
}): readonly number[] | undefined => silentIndices ?? geminateIndices

/** Writes letters that sound the same in one way, for comparing answers. */
export function foldLetters(text: string, equivalentLetters: readonly string[] = []): string {
  if (equivalentLetters.length === 0) return text
  return [...text]
    .map((letter) => equivalentLetters.find((set) => set.includes(letter))?.[0] ?? letter)
    .join('')
}

/** `variant`: another letter with the same sound, which is a slip of spelling and no mistake. */
export type LetterMatch = 'same' | 'variant' | 'different'

export function matchLetter(
  typed: string | undefined,
  expected: string,
  equivalentLetters?: readonly string[],
): LetterMatch {
  if (typed === expected) return 'same'
  if (typed === undefined || typed === '') return 'different'
  return foldLetters(typed, equivalentLetters) === foldLetters(expected, equivalentLetters)
    ? 'variant'
    : 'different'
}

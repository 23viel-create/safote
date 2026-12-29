import type { LanguagePack } from './types'

/** Combining acute accent, written after the stressed vowel in texts for learners. */
export const STRESS_MARK = '\u0301'

/** Everything but the stress marks stays, also letters that carry another mark of their own. */
export const stripStress = (text: string): string => text.replaceAll(STRESS_MARK, '')

export const hasStressMark = (text: string): boolean => text.includes(STRESS_MARK)

const WORD = /([\p{L}\p{M}\p{N}]+(?:-[\p{L}\p{M}\p{N}]+)*)/u

/** Splits text so that words stand at the odd positions, and all that is between them at the even ones. */
export const splitWords = (text: string): string[] => text.split(WORD)

/**
 * The stress marks that a reading pass still shows: all of them, then only those that
 * `keepsMark` asks for, then none, as in ordinary print.
 *
 * @param keepsMark Receives a word without its mark, in the case it has in the text.
 */
export function fadeStress(
  text: string,
  pass: 1 | 2 | 3,
  policy: LanguagePack['stressPolicy'],
  keepsMark: (word: string) => boolean,
): string {
  if (policy !== 'progressive_fade' || pass === 1) return text
  if (pass === 3) return stripStress(text)
  return splitWords(text)
    .map((part, i) => {
      if (i % 2 === 0) return part
      const bare = stripStress(part)
      return keepsMark(bare) ? part : bare
    })
    .join('')
}

/** Words that new material or a second reading of the same letters makes worth marking. */
export function marksToKeep(
  { lemmatize, stressHomographs = [] }: Pick<LanguagePack, 'lemmatize' | 'stressHomographs'>,
  targetLemmas: ReadonlySet<string>,
): (word: string) => boolean {
  const homographs = new Set(stressHomographs)
  return (word) => homographs.has(word.toLowerCase()) || targetLemmas.has(lemmatize(word))
}

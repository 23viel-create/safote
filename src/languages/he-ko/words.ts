import { containsLemmaRun } from '../../engine/lemmas'
import { lexiconSources } from './seed/lexiconSources'
import { type WordEntry, wordTable } from './seed/wordTable'
import { blockOf, isSyllable } from './sounds'

/**
 * Korean words between two spaces: a noun with its particles, or a verb with its endings. Nouns
 * are taken apart here, by rule; the forms of verbs are listed in `wordTable.ts`.
 */

/** Amounts such as `1,500` are one word. */
const TOKEN_PATTERN = /\d+(?:[.,:]\d+)*|[\p{L}\p{M}]+/gu

export const tokenizeKorean = (text: string): string[] => text.match(TOKEN_PATTERN) ?? []

/** What a particle needs before it: a closed syllable, an open one, or anything. */
type After = 'closed' | 'open' | 'any'

/** `particle after meaning`. An open syllable or ㄹ comes before `로`. */
const PARTICLES: readonly (readonly [string, After, string])[] = [
  ['은', 'closed', 'לגבי'], ['는', 'open', 'לגבי'], ['이', 'closed', 'מי או מה'], ['가', 'open', 'מי או מה'],
  ['을', 'closed', 'את'], ['를', 'open', 'את'], ['에', 'any', 'ב־, ל־ (מקום, זמן)'], ['에서', 'any', 'ב־ (פעולה), מ־'],
  ['에게', 'any', 'ל־ (אדם)'], ['한테', 'any', 'ל־ (אדם)'], ['께', 'any', 'ל־ (בכבוד)'], ['께서', 'any', 'מי (בכבוד)'],
  ['하고', 'any', 'עם, ו־'], ['와', 'open', 'עם, ו־'], ['과', 'closed', 'עם, ו־'], ['의', 'any', 'של'], ['도', 'any', 'גם'],
  ['만', 'any', 'רק'], ['부터', 'any', 'החל מ־'], ['까지', 'any', 'עד'], ['로', 'open', 'ל־, באמצעות'],
  ['으로', 'closed', 'ל־, באמצעות'], ['보다', 'any', 'יותר מ־'], ['나', 'open', 'כל כך הרבה'], ['쯤', 'any', 'בערך'],
  ['들', 'any', 'רבים'], ['예요', 'open', 'הוא, היא'], ['이에요', 'closed', 'הוא, היא'], ['입니다', 'any', 'הוא, היא (רשמי)'],
  ['였어요', 'open', 'היה'], ['이었어요', 'closed', 'היה'], ['였어', 'open', 'היה (לקרובים)'], ['이세요', 'any', 'הוא (בכבוד)'], ['이네요', 'closed', 'הוא, מתברר'],
  ['인데', 'any', 'הוא, ו־'], ['라고', 'open', 'ציטוט'], ['이라고', 'closed', 'ציטוט'], ['인지', 'any', 'אם הוא'], ['이거든요', 'closed', 'כי הוא'], ['요', 'any', 'נימוס'],
]

const endsClosed = (text: string) => {
  const last = text.at(-1)!
  return isSyllable(last) && blockOf(last).coda !== ''
}
const fits = (stem: string, particle: string, after: After) => {
  if (particle === '로' && endsClosed(stem)) return blockOf(stem.at(-1)!).coda === 'ㄹ'
  if (particle === '으로' && blockOf(stem.at(-1)!).coda === 'ㄹ') return false
  return after === 'any' || (after === 'closed') === endsClosed(stem)
}

export interface AnalyzedWord extends WordEntry {
  /** The noun and its particles, each with its meaning, when there are any. */
  partsL1?: string
}

const MAX_PARTICLES = 3

function takeApart(word: string, left: number): { stem: string; entry: WordEntry; parts: string[] } | null {
  const whole = wordTable.get(word)
  if (whole) return { stem: word, entry: whole, parts: [] }
  if (left === 0) return null
  // The longest particle first: `에서` before `서`.
  for (const [particle, after, meaning] of [...PARTICLES].sort((a, b) => b[0].length - a[0].length)) {
    if (word.length <= particle.length || !word.endsWith(particle)) continue
    const stem = word.slice(0, -particle.length)
    if (!fits(stem, particle, after)) continue
    const rest = takeApart(stem, left - 1)
    if (rest?.entry.isNoun) return { ...rest, parts: [...rest.parts, `{${particle}} ${meaning}`] }
  }
  return null
}

/** The word of the pack that a written word belongs to, or `null`. */
export function analyze(word: string): AnalyzedWord | null {
  const found = takeApart(word, MAX_PARTICLES)
  if (!found) return null
  const { stem, entry, parts } = found
  return {
    ...entry,
    ...(parts.length > 0 && { partsL1: [`{${stem}} ${entry.glossL1}`, ...parts].join(' + ') }),
  }
}

export const lemmaOf = (word: string): string => analyze(word)?.lemma ?? word

const lemmasIn = (text: string) => tokenizeKorean(text).map(lemmaOf)
const units = lexiconSources.map(({ id, text }) => ({ id, lemmas: lemmasIn(text) }))

/** The core words that a text uses, in any form. */
export const unitIdsIn = (text: string): string[] => {
  const lemmas = lemmasIn(text)
  return units.filter((unit) => containsLemmaRun(lemmas, unit.lemmas)).map(({ id }) => id)
}

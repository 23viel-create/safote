import type { LanguagePack } from './types'

export function toLemmas(text: string, pack: LanguagePack): string[] {
  return pack.tokenize(text).map((token) => pack.lemmatize(token))
}

/** Whether `needle` occurs in `lemmas` as an unbroken run. */
export function containsLemmaRun(lemmas: readonly string[], needle: readonly string[]): boolean {
  if (needle.length === 0) return false
  return lemmas.some((_, start) => needle.every((lemma, i) => lemmas[start + i] === lemma))
}

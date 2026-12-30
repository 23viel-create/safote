import type { TextToken } from '../../../engine/types'
import { WORD, composeLetters } from '../letters'
import { lexiconSources } from './lexiconSources'
import { glossSound, headwordOf, wordForm } from './wordForms'

/** The first unit leads where two share a spelling, such as `זון`. */
const unitIdByLemma = new Map<string, string>()
for (const { id, marked } of lexiconSources) {
  const headword = headwordOf(marked)
  if (headword !== null && !unitIdByLemma.has(headword)) unitIdByLemma.set(headword, id)
}

/**
 * A text word by word, with all that stands between the words. Only words that are spelled as in
 * Hebrew carry their sound: the others already say it.
 */
export function tokensOf(text: string): TextToken[] {
  const composed = composeLetters(text)
  const tokens: TextToken[] = []
  let end = 0
  for (const match of composed.matchAll(WORD)) {
    if (match.index > end) tokens.push({ surface: composed.slice(end, match.index) })
    const [surface] = match
    end = match.index + surface.length
    const form = wordForm(surface)
    const unitId = form && unitIdByLemma.get(form.lemma)
    tokens.push({
      surface,
      ...(form?.isLoshnKoydesh && { ruby: glossSound(form.marked) }),
      ...(unitId !== undefined && { unitId }),
    })
  }
  if (end < composed.length) tokens.push({ surface: composed.slice(end) })
  return tokens
}

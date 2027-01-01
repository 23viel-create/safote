import { stripStress } from '../../engine/stress'
import type { WordExplanation } from '../types'
import { rootNoteOf } from './seed/rootNotes'
import { glossOf, lemmaOf, normalizeUkrainian } from './seed/wordForms'
import { heardAs } from './sounds'

const MAX_NOTES = 2

/** Where a Hebrew or Russian ear would expect something else. At most two notes, the rarest first. */
export function pronunciationNote(stressed: string): string | null {
  const word = stressed.toLowerCase()
  const bare = stripStress(word)
  const notes: string[] = []
  if (bare.includes('ʼ')) notes.push('הגרש עוצר: אחריו שומעים י׳ ברורה.')
  if (bare.includes('щ')) notes.push('{щ} היא שני צלילים: ״שְׁצ׳״.')
  if (bare.endsWith('ться')) notes.push('{ться} נשמע ״צְיַה״.')
  if (bare.includes('ґ')) notes.push('{ґ} היא ג׳ קשה, כמו ב״גן״.')
  if (/г/.test(bare)) notes.push('{г} היא ה׳ עמוקה וקולית, לא ג׳.')
  if (bare.length > 1 && /[бджз]$/.test(bare)) notes.push(`ה-{${bare.at(-1)}} בסוף נשארת קולית.`)
  if (word.includes('\u0301') && /о(?!\u0301)/.test(word)) notes.push('גם {о} בלי הטעמה נשארת ״אוֹ״.')
  return notes.length > 0 ? notes.slice(0, MAX_NOTES).join(' ') : null
}

/** What a tap on a word of a story shows, by the word with its stress mark. */
export function explainWord(stressed: string): WordExplanation | null {
  const glossL1 = glossOf(stressed)
  if (glossL1 === undefined) return null
  const partsL1 = rootNoteOf(lemmaOf(normalizeUkrainian(stressed)) ?? '')
  return {
    glossL1,
    noteL1: pronunciationNote(stressed),
    heard: heardAs(stressed),
    ...(partsL1 && { partsL1 }),
  }
}

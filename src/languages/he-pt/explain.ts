import type { WordExplanation } from '../types'
import { wordForm } from './seed/wordForms'
import { qualityNote, soundOf } from './sounds'

/** Where the letters could mislead someone who reads them as in Spanish or English. In this order. */
const NOTES: readonly (readonly [RegExp, string])[] = [
  [/^(?:tá|tô|cê|tão|pra|pro|né|vamo)$/, 'צורה של דיבור. בכתב רשמי היא מלאה.'],
  [/^(?:táx|fix|sex[ou]|complex)/, 'כאן {x} היא קס.'],
  [/^(?:próxim|máxim|troux)/, 'כאן {x} היא ס׳. לזכור בעל פה.'],
  [/^exe|^exa/, 'כאן {x} היא ז׳.'],
  [/x(?=[aeiou])/, '{x} היא שׁ׳.'],
  [/tch/, 'כאן, ורק כאן, צ׳.'],
  [/ch/, '{ch} היא שׁ׳, אף פעם לא צ׳.'],
  [/ão|õe|ãe|ã/, 'התנועה עוברת כולה באף, בלי נ׳ בסוף.'],
  [/[aeiouáéêíóôú][mn](?:s?$|[^aeiouáàâãéêíóôõúhmn])/, '{m} ו-{n} כאן רק שולחות את התנועה לאף. הפה לא נסגר.'],
  [/lh/, '{lh} היא לְי.'],
  [/nh/, '{nh} היא נְי.'],
  [/^r|rr/, 'ח׳ עברית רכה.'],
  [/l(?:$|[^aeiouáàâãéêíóôõúh])/, 'ה-{l} כאן נשמעת כמו {w}.'],
  [/t(?=i|es?$)|d(?=i|es?$)/, 'לפני אִי, {t} היא צ׳ ו-{d} היא דְז׳.'],
  [/^h/, '{h} לא נשמעת.'],
]
const MAX_NOTES = 2

/** What the letters do not give away. At most two notes. */
export function soundNote(word: string): string | null {
  const lower = word.toLowerCase()
  const notes = NOTES.flatMap(([pattern, noteL1]) => (pattern.test(lower) ? [noteL1] : []))
  return notes.length > 0 ? notes.slice(0, MAX_NOTES).join(' ') : null
}

/** What a tap on a word of a story shows. The sound is that of Brazil, which learners speak. */
export function explainWord(word: string): WordExplanation | null {
  const form = wordForm(word)
  if (!form) return null
  const noteL1 = qualityNote(word)
  return {
    glossL1: form.glossL1,
    noteL1: soundNote(word),
    heard: { spoken: word.toLowerCase(), soundL1: soundOf(word), ...(noteL1 && { noteL1 }) },
  }
}

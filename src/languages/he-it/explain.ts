import type { WordExplanation } from '../types'
import { soundOf } from './sounds'
import { markStress } from './stressMarks'
import { wordForm } from './seed/wordForms'

/** Where the letters could mislead someone who reads them as in English or Hebrew. In this order. */
const NOTES: readonly (readonly [RegExp, string])[] = [
  [/ch/, '{ch} היא ק׳, אף פעם לא צ׳.'],
  [/gh/, '{gh} היא ג׳ רגילה.'],
  [/gli/, '{gli} היא לְי רכה. ה-{g} לא נשמעת.'],
  [/gn/, '{gn} היא נְי, כמו ב״קניון״.'],
  [/sc[eiì]/, '{sc} לפני {e} או {i} היא שׁ׳.'],
  [/cc[eiì]|(?<!s)c[eiì]/, 'כאן {c} היא צ׳.'],
  [/g[eiì]/, 'כאן {g} היא ג׳ עם גרש.'],
  [/([bcdfglmnprstvz])\1|cq/, 'עיצור כפול: עוצרים עליו רגע לפני שממשיכים.'],
]
const MAX_NOTES = 2

/** What print does not show, and what the letters do not give away. At most two notes. */
export function soundNote(word: string): string | null {
  const lower = word.toLowerCase()
  const notes: string[] = []
  const marked = markStress(lower)
  if (marked !== lower) notes.push(`ההטעמה: {${marked}}. בדפוס אין סימן.`)
  else if (/[àèéìòù]$/.test(lower) && lower.length > 2) notes.push('הסימן מראה שההטעמה בסוף.')
  for (const [pattern, noteL1] of NOTES) if (pattern.test(lower)) notes.push(noteL1)
  return notes.length > 0 ? notes.slice(0, MAX_NOTES).join(' ') : null
}

/** What a tap on a word of a story shows. */
export function explainWord(word: string): WordExplanation | null {
  const form = wordForm(word)
  if (!form) return null
  const soundL1 = soundOf(word)
  return {
    glossL1: form.glossL1,
    noteL1: soundNote(word),
    ...(soundL1 && { heard: { spoken: markStress(word.toLowerCase()), soundL1 } }),
  }
}

import type { WordExplanation } from '../types'
import { soundOf } from './sounds'
import { markStress } from './stress'
import { rolesOf } from './syllables'
import { wordForm } from './seed/wordForms'

/** Where the letters could mislead someone who reads them as in English or Hebrew. In this order. */
const NOTES: readonly (readonly [RegExp, string])[] = [
  [/^(?:eu|el|ea|ei|ele|este|ești|e|eram|erai|era|erau)$/, 'נשמע עם י׳ בהתחלה, שלא כותבים.'],
  [/ch[ei]/, '{ch} היא ק׳, אף פעם לא צ׳.'],
  [/gh[ei]/, '{gh} היא ג׳ רגילה.'],
  [/c[ei]/, 'כאן {c} היא צ׳.'],
  [/g[ei]/, 'כאן {g} היא ג׳ עם גרש.'],
  [/[âî]/, '{â} ו-{î} הן אותו צליל: אי עמוקה, עם הלשון לאחור.'],
  [/ț/, '{ț} היא צ.'],
  [/ș/, '{ș} היא שׁ׳.'],
  [/j/, '{j} היא ז׳.'],
]
const MAX_NOTES = 2
const WHISPERED_L1 = 'ה-{i} בסוף היא רק לחישה.'

/** What the letters do not give away. At most two notes. */
export function soundNote(word: string): string | null {
  const lower = word.toLowerCase()
  const notes = [
    ...(rolesOf(lower).at(-1) === 'whisper' && !/[cgș]i$/.test(lower) ? [WHISPERED_L1] : []),
    ...NOTES.flatMap(([pattern, noteL1]) => (pattern.test(lower) ? [noteL1] : [])),
  ]
  return notes.length > 0 ? notes.slice(0, MAX_NOTES).join(' ') : null
}

/** What a tap on a word of a story shows. `n-am` has a row of its own, or else the meaning of its parts. */
export function explainWord(word: string): WordExplanation | null {
  const whole = wordForm(word)?.glossL1
  const parts = word.split('-').map((part) => wordForm(part)?.glossL1)
  const glossL1 = whole ?? (parts.every((part) => part !== undefined) ? parts.join(' + ') : null)
  if (!glossL1) return null
  return { glossL1, noteL1: soundNote(word), heard: { spoken: markStress(word.toLowerCase()), soundL1: soundOf(word) } }
}

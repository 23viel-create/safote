import type { WordExplanation } from '../types'
import { rootSplit } from './morphology'
import { wordForm } from './seed/wordForms'
import { soundOf } from './sounds'
import { endsInStop, normalize, syllablesOf } from './tuldik'

/** Where the letters could mislead a Hebrew speaker. Checked in this order. */
const NOTES: readonly (readonly [RegExp, string])[] = [
  [/^ng$/, 'נאמרת ״נַנגֿ״, בדיוק כמו {nang}.'],
  [/^mga$/, 'סימן הרבים. נאמרת ״מַנגַֿה״.'],
  [/^ng./, '{ng} בתחילת מילה: הסוף של ״סינג״, ומיד תנועה.'],
  [/-(?=[aeiou])/, 'במקף עוצרים לרגע בגרון.'],
  [/ts/, '{ts} היא צ׳.'],
  [/dy|j/, 'כאן ג׳.'],
]

/** What the letters do not give away, or `null`. */
export function soundNote(word: string): string | null {
  const key = normalize(word)
  const notes = NOTES.filter(([pattern]) => pattern.test(key)).map(([, noteL1]) => noteL1)
  const marked = wordForm(key)?.marked
  if (marked && endsInStop(marked) && syllablesOf(key).length > 1) notes.push('בסוף עוצרים בגרון.')
  return notes.length > 0 ? notes.slice(0, 2).join(' ') : null
}

/** `שורש {kain}: {k[in][a]kain}`, for a form that is built from another word of the table. */
export function partsOfWord(word: string): string | undefined {
  const form = wordForm(word)
  const split = form && rootSplit(form.marked, form.lemma)
  return split ? `שורש {${form.lemma}}: {${split}}` : undefined
}

/** What a tap on a word of a story shows. */
export function explainWord(word: string): WordExplanation | null {
  const form = wordForm(word)
  if (!form) return null
  const partsL1 = partsOfWord(word)
  return {
    glossL1: form.glossL1,
    noteL1: soundNote(word),
    heard: { spoken: form.marked, soundL1: soundOf(form.marked) },
    ...(partsL1 && { partsL1 }),
  }
}

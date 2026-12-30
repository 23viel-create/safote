import type { WordExplanation } from '../types'
import { heardAs, wordForm } from './seed/wordForms'

const SIGHT_WORD_NOTE = 'הכתיב מעברית: מזהים את המילה במבט, ואומרים אותה בהגייה אשכנזית.'

/** What a tap on a word of a story shows. */
export function explainWord(word: string): WordExplanation | null {
  const form = wordForm(word)
  return (
    form && {
      glossL1: form.glossL1,
      noteL1: form.isLoshnKoydesh ? SIGHT_WORD_NOTE : null,
      heard: heardAs(word),
    }
  ) ?? null
}

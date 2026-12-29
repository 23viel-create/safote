import { STRESS_MARK, stripStress } from '../../engine/stress'
import type { WordExplanation } from '../types'
import { glossOf } from './seed/wordForms'

/** Words that are not said the way they are written, whatever the rules say. */
const EXCEPTIONS: Readonly<Record<string, string>> = {
  что: 'ה-{ч} נשמעת כאן שׁ.',
  конечно: 'ה-{ч} נשמעת כאן שׁ.',
  сегодня: 'ה-{г} נשמעת כאן ו׳.',
  его: 'ה-{г} נשמעת כאן ו׳.',
  него: 'ה-{г} נשמעת כאן ו׳.',
  ничего: 'ה-{г} נשמעת כאן ו׳.',
  первого: 'ה-{г} נשמעת כאן ו׳.',
  здравствуйте: 'ה-{в} הראשונה לא נשמעת.',
  чувство: 'ה-{в} הראשונה לא נשמעת.',
  счастье: 'הצירוף {сч} נשמע {щ}.',
  мужчина: 'הצירוף {жч} נשמע {щ}.',
  пожалуйста: 'ה-{й} נבלעת בדיבור.',
}

const VOICELESS: Readonly<Record<string, string>> = {
  б: 'פּ׳', в: 'פ׳ רפה', г: 'ק׳', д: 'ט׳', ж: 'שׁ', з: 'ס׳',
}

const MAX_NOTES = 2

/**
 * How a word sounds where that differs from its letters: an unstressed vowel, a voiced letter
 * that loses its voice, a soft ending. One word gives at most two notes, the rarest first.
 */
export function pronunciationNote(stressed: string): string | null {
  const word = stressed.toLowerCase()
  const bare = stripStress(word)
  const notes: string[] = []
  const exception = EXCEPTIONS[bare]
  if (exception) notes.push(exception)

  const last = bare.at(-1)!
  if (bare.length > 1 && VOICELESS[last]) {
    notes.push(`ה-{${last}} בסוף נשמעת ${VOICELESS[last]}.`)
  }
  const devoiced = /([бвгджз])[пфкшстхцчщ]/.exec(bare)?.[1]
  if (devoiced && !exception) notes.push(`ה-{${devoiced}} נשמעת כאן ${VOICELESS[devoiced]}.`)

  // Only a marked word says which of its vowels are weak; in `ё` the letter itself is the mark.
  if (word.includes(STRESS_MARK) || word.includes('ё')) {
    if (/о(?!\u0301)/.test(word)) notes.push('{о} בלי הטעמה נשמעת ״אַ״.')
    // An ending keeps more of its sound, so only what comes before the stress is named.
    const weak = /([ея])(?!\u0301)[^\u0301ё]*(?:\u0301|ё)/.exec(word)
    if (weak && !/^[ея]\u0301/.test(word)) {
      notes.push(`{${weak[1]}} לפני ההטעמה נשמעת קרוב ל״אִי״.`)
    }
  }
  if (bare.endsWith('ь')) notes.push('{ь} בסוף: העיצור שלפניו רך.')
  return notes.length > 0 ? notes.slice(0, MAX_NOTES).join(' ') : null
}

/** What a tap on a word of a story shows, by the word with its stress mark. */
export function explainWord(stressed: string): WordExplanation | null {
  const glossL1 = glossOf(stressed)
  return glossL1 === undefined ? null : { glossL1, noteL1: pronunciationNote(stressed) }
}

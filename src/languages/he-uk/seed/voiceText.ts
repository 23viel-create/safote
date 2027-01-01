import { stripStress } from '../../../engine/stress'

/**
 * What the two voices are given to read. None of this is ever displayed.
 *
 * - They get no stress marks: before a soft sign a mark makes them read its name aloud
 *   (`лежа́ть` becomes "lezhat, myaky znak"), and in `дорога́` they ignore it.
 * - Of two words with the same letters they know one. `замо́к` and `орга́н` work with the mark. In
 *   the others the stressed vowel is written twice, which makes it longer, as stress does.
 * - At the start of a word they say `ґ` like `г`. With an apostrophe after it they close it.
 */
const STRESSED_WORDS: Readonly<Record<string, string>> = {
  'замо́к': 'замо́к',
  'за́мок': 'за́мок',
  'орга́н': 'орга́н',
  'о́рган': 'о́рган',
  'атла́с': 'атла́с',
  'а́тлас': 'а́тлас',
  'доро́га': 'доро́ога',
  'дорога́': 'дорога́а',
  'плачу́': 'плачу́у',
  'пла́чу': 'пла́ачу',
  'брати́': 'брати́и',
  'бра́ти': 'бра́ати',
  'мука́': 'мука́а',
  'му́ка': 'му́ука',
}

export const voiceText = (text: string): string =>
  (STRESSED_WORDS[text] ?? stripStress(text))
    .replace(/(^|[\s«])([ґҐ])(?=\p{L})/gu, "$1$2'")
    .replaceAll('ʼ', "'")

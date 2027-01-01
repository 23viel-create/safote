import type { SentenceRules } from './types'

/**
 * Signs that end a sentence in every language that uses them: Latin, Chinese and Japanese,
 * Arabic, Ethiopic (1362, 1367), Devanagari (0964, 0965) and the Greek question mark of its own
 * (037E). Greek is normally typed with `;`, which elsewhere stands inside a sentence, so only
 * the rules of a pack can add that one.
 */
export const SENTENCE_SIGNS = '.!?…。！？؟\\u1362\\u1367\\u0964\\u0965\\u037e'
const CLOSERS = '"\'”’」』)\\]'

const escaped = (signs = '') => signs.replace(/[\]\\^-]/g, '\\$&')

/** The end of a text that is also the end of a sentence. */
export const sentenceEndPattern = ({ terminators, closers }: SentenceRules = {}): RegExp =>
  new RegExp(`[${SENTENCE_SIGNS}${escaped(terminators)}][${CLOSERS}${escaped(closers)}]*$`, 'u')

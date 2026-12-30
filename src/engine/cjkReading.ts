import { exposureOf } from './orthography'
import { SCRIPT_RECALLS_FOR_CUTOFF, type RecallMode, recordScriptRecall } from './transliteration'
import type { LanguagePack, LexicalUnit, ReadingSpeedUnit, SpacingAid, TextToken } from './types'

/**
 * Reading scripts that are printed without spaces. Two supports are there at first and then go
 * away: room between the words, and the pronunciation above them. Texts say themselves where
 * each word ends (`TextToken`), so nothing here has to look words up.
 */

export type ReadingPass = 1 | 2 | 3

/** Room after a word in each reading pass, in em. The last is ordinary print. */
const WORD_GAP_EM: Readonly<Record<ReadingPass, number>> = { 1: 0.38, 2: 0.18, 3: 0 }

export const wordGapEm = (aid: SpacingAid | undefined, pass: ReadingPass): number =>
  aid === 'fading_word_spaces' ? WORD_GAP_EM[pass] : 0

/** What stands between two words or phrases when a text is put together. */
export const wordSeparator = ({
  spacingAid,
  isUnspaced = spacingAid === 'fading_word_spaces',
}: Pick<LanguagePack, 'spacingAid' | 'isUnspaced'>): '' | ' ' => (isUnspaced ? '' : ' ')

/** How well a word is known: its meetings so far, and its successful recalls. */
export interface WordFamiliarity {
  /** 1 is the first meeting. */
  exposure: number
  recalls: number
}

export const familiarityOf = (
  unit: Pick<LexicalUnit, 'introducedAtIso' | 'fsrs' | 'nativeScriptRecalls' | 'firstAutomatedIso'>,
): WordFamiliarity => ({
  exposure: exposureOf(unit),
  recalls: unit.firstAutomatedIso ? SCRIPT_RECALLS_FOR_CUTOFF : (unit.nativeScriptRecalls ?? 0),
})

const NEW_WORD: WordFamiliarity = { exposure: 1, recalls: 0 }
/** Later meetings do without the pronunciation in the second pass and in a flash. */
const LAST_SUPPORTED_EXPOSURE = 2

/** Recalled often enough to be read without help, which from then on would only distract. */
export const isReadAlone = ({ recalls }: WordFamiliarity): boolean =>
  recalls >= SCRIPT_RECALLS_FOR_CUTOFF

/**
 * Whether the pronunciation stands above a word. In the first pass every word that is not yet
 * read alone has it, in the second only words that are still new, and in the third none.
 */
export function showsRuby(
  aid: LanguagePack['rubyAid'],
  pass: ReadingPass,
  word: WordFamiliarity = NEW_WORD,
): boolean {
  if (aid !== 'fading_ruby' || pass === 3 || isReadAlone(word)) return false
  return pass === 1 || word.exposure <= LAST_SUPPORTED_EXPOSURE
}

/** The same when a single word is asked about: only in its first two meetings. */
export const showsRubyInRecall = (aid: LanguagePack['rubyAid'], word: WordFamiliarity): boolean =>
  showsRuby(aid, 2, word)

/** Notes a recall in the fade of whichever support the pack has. A miss changes nothing. */
export function recordReadingRecall(
  pack: Pick<LanguagePack, 'scriptPolicy' | 'rubyAid'>,
  unit: LexicalUnit,
  recall: { isCorrect: boolean; mode: RecallMode },
): LexicalUnit {
  return recordScriptRecall(
    pack.rubyAid === 'fading_ruby' ? 'audio_first_transliteration_fade' : pack.scriptPolicy,
    unit,
    recall,
  )
}

const READING_CHARACTER = /[\p{L}\p{N}]/gu

/** Characters that are read: letters, syllable signs and digits, without punctuation or spaces. */
export const countCharacters = (text: string): number => text.match(READING_CHARACTER)?.length ?? 0

/** Length of a text in the unit that its reading speed is given in. */
export const countReadingUnits = (
  text: string,
  { readingSpeedUnit, tokenize }: { readingSpeedUnit: ReadingSpeedUnit; tokenize(text: string): string[] },
): number => (readingSpeedUnit === 'cpm' ? countCharacters(text) : tokenize(text).length)

export const joinTokens = (tokens: readonly TextToken[]): string =>
  tokens.map(({ surface }) => surface).join('')

/** Whether there may be room after a token: only between two words, never beside punctuation. */
export function isBeforeWord(tokens: readonly TextToken[], index: number): boolean {
  const isWord = (token: TextToken | undefined) =>
    token !== undefined && countCharacters(token.surface) > 0
  return isWord(tokens[index]) && isWord(tokens[index + 1])
}

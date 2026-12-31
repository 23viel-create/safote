import { countCharacters } from './cjkReading'
import { toLemmas } from './lemmas'
import { splitWords } from './stress'
import type { LanguagePack, LexicalUnit, PhraseChunk } from './types'

/**
 * The checks at the end of a story. All of them are answered inside the text or with one touch,
 * and graded on the device.
 */

/** The three checks: a word, a sentence that proves something, and the meaning. */
export const STORY_CHECK_COUNT = 3
export const MEANING_OPTION_COUNT = 3

/** A piece of a phrase: a word that can be pointed at, or what stands between two words. */
export interface StoryPart {
  text: string
  /** Position of the word in the whole story; `null` for spaces and punctuation. */
  word: number | null
}

export interface StoryWords {
  /** For each phrase, all of its text in order. */
  parts: readonly (readonly StoryPart[])[]
  /** For each word of the story, its dictionary forms. */
  lemmas: readonly (readonly string[])[]
  /** For each word of the story, the phrase it stands in. */
  phraseOf: readonly number[]
}

/** Splits a story into words that can be pointed at, in any script. */
export function splitStoryWords(
  phrases: readonly Pick<PhraseChunk, 'text' | 'tokens'>[],
  pack: Pick<LanguagePack, 'tokenize' | 'lemmatize'>,
): StoryWords {
  const lemmas: string[][] = []
  const phraseOf: number[] = []
  const parts = phrases.map(({ text, tokens }, phrase) => {
    const pieces = tokens
      ? tokens.map(({ surface }) => ({ text: surface, isWord: countCharacters(surface) > 0 }))
      : splitWords(text).map((piece, i) => ({ text: piece, isWord: i % 2 === 1 }))
    return pieces
      .filter((piece) => piece.text !== '')
      .map((piece): StoryPart => {
        if (!piece.isWord) return { text: piece.text, word: null }
        lemmas.push(toLemmas(piece.text, pack as LanguagePack))
        phraseOf.push(phrase)
        return { text: piece.text, word: lemmas.length - 1 }
      })
  })
  return { parts, lemmas, phraseOf }
}

/** The words of the story that are the unit, or belong to it when it has several words. */
export function findUnitWords(
  { lemmas, phraseOf }: Pick<StoryWords, 'lemmas' | 'phraseOf'>,
  unitText: string,
  pack: Pick<LanguagePack, 'tokenize' | 'lemmatize'>,
): number[] {
  const needle = toLemmas(unitText, pack as LanguagePack)
  if (needle.length === 0) return []
  // One written word may hold several dictionary words, so they are laid out in one row.
  const row = lemmas.flatMap((words, word) => words.map((lemma) => ({ lemma, word })))
  const found = new Set<number>()
  for (let start = 0; start + needle.length <= row.length; start++) {
    const run = row.slice(start, start + needle.length)
    const isMatch =
      run.every(({ lemma }, i) => lemma === needle[i]) &&
      // A phrase is linked to its units, so a match across two phrases is chance.
      phraseOf[run[0]!.word] === phraseOf[run.at(-1)!.word]
    if (isMatch) for (const { word } of run) found.add(word)
  }
  return [...found].sort((a, b) => a - b)
}

export interface WordHunt {
  unitId: string
  /** Every word of the story that is a right answer. */
  words: readonly number[]
}

/** Lower means less familiar. */
const familiarity = (unit: LexicalUnit): readonly number[] => [
  unit.stage === 'automated' || unit.firstAutomatedIso !== null ? 1 : 0,
  unit.introducedAtIso === null ? 0 : 1,
  unit.fsrs.stability,
  -(unit.tier ?? 1),
]

/**
 * The word to look for: the least familiar one that the story practices. New words come first,
 * then those that memory holds least, and the harder of two equals. When everything is known it
 * is still the weakest, so the same state always gives the same word.
 */
export function selectWordHunt(
  phrases: readonly Pick<PhraseChunk, 'text' | 'tokens' | 'unitIds'>[],
  units: readonly LexicalUnit[],
  pack: Pick<LanguagePack, 'tokenize' | 'lemmatize'>,
  /** What the question shows. Words that share a meaning are both right. */
  meaningOf: (unitId: string) => string | undefined,
  story: StoryWords = splitStoryWords(phrases, pack),
): WordHunt | null {
  const linked = [...new Set(phrases.flatMap(({ unitIds }) => unitIds))]
  const found = linked.flatMap((id) => {
    const unit = units.find((candidate) => candidate.id === id)
    const words = unit && meaningOf(id) ? findUnitWords(story, unit.text, pack) : []
    return unit && words.length > 0 ? [{ unit, words, rank: familiarity(unit) }] : []
  })
  // Two units on exactly the same words, such as "is" and "is not", cannot be told apart here.
  const isClear = ({ unit, words }: (typeof found)[number]) =>
    !found.some(
      (other) => String(other.words) === String(words) && meaningOf(other.unit.id) !== meaningOf(unit.id),
    )
  const clear = found.filter(isClear)
  const candidates = clear.length > 0 ? clear : found
  const [first] = candidates.sort((a, b) => {
    const at = a.rank.findIndex((value, i) => value !== b.rank[i])
    return at < 0 ? a.words[0]! - b.words[0]! : a.rank[at]! - b.rank[at]!
  })
  if (!first) return null
  const meaning = meaningOf(first.unit.id)
  const same = candidates.filter(({ unit }) => meaningOf(unit.id) === meaning)
  return {
    unitId: first.unit.id,
    words: [...new Set(same.flatMap(({ words }) => words))].sort((a, b) => a - b),
  }
}

export const isWordFound = ({ words }: WordHunt, tappedWord: number): boolean =>
  words.includes(tappedWord)

export const isSentenceLocated = (
  { correctSentenceIndex }: { correctSentenceIndex: number },
  tappedSentence: number,
): boolean => tappedSentence === correctSentenceIndex

export const isMeaningChosen = (
  { correctIndex }: { correctIndex: number },
  chosen: number,
): boolean => chosen === correctIndex

/** The share of checks that were right, and whether the story counts as understood. */
export function gradeStory(
  results: readonly boolean[],
  { thresholds }: Pick<LanguagePack, 'thresholds'>,
): { ratio: number; passed: boolean } {
  const ratio = results.length === 0 ? 0 : results.filter(Boolean).length / results.length
  return { ratio, passed: results.length > 0 && ratio >= thresholds.comprehensionGateMin }
}

/** Nobody reads this many times faster than a pass is meant to take. */
const MIN_PASS_SHARE = 0.45

/**
 * How long a pass over a story takes at the very least, so that it is read and not clicked
 * away. Generous on purpose: it stops a skip, never a fast reader.
 */
export const minPassMs = (naturalMs: number): number => Math.max(0, naturalMs) * MIN_PASS_SHARE

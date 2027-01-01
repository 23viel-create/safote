import type { StoryCheck } from '../engine/types'
import type { SeedPack } from './types'

/** The two checks that a pack writes for one story, in L1. */
export interface StoryCheckSource {
  /** A fact that exactly one sentence of the story proves, and the position of that sentence. */
  locate: readonly [prompt: string, sentenceIndex: number]
  /** A question about the meaning, three plausible answers, the right one, and why. */
  choice: readonly [
    prompt: string,
    options: readonly [string, string, string],
    correctIndex: 0 | 1 | 2,
    explanationL1: string,
  ]
}

/** Checks of all stories of a pack, by id of the passage. A dialogue has none. */
export type StoryCheckSources = Readonly<Record<string, StoryCheckSource>>

export function storyChecksOf(sources: StoryCheckSources, passageId: string): StoryCheck[] {
  const source = sources[passageId]
  if (!source) return []
  const [locatePrompt, correctSentenceIndex] = source.locate
  const [prompt, options, correctIndex, explanationL1] = source.choice
  return [
    {
      type: 'locate_sentence',
      id: `${passageId}-locate`,
      prompt: locatePrompt,
      correctSentenceIndex,
    },
    { type: 'meaning_choice', id: `${passageId}-meaning`, prompt, options, correctIndex, explanationL1 },
  ]
}

/** What the question about a word shows; `undefined` for a word that a story must not ask for. */
export const huntMeaning =
  ({ catalog, unclearInStories, huntedInStories }: Pick<SeedPack, 'catalog' | 'unclearInStories' | 'huntedInStories'>) =>
  (unitId: string): string | undefined =>
    unclearInStories?.includes(unitId) || huntedInStories?.includes(unitId) === false ? undefined : catalog[unitId]?.meaningL1

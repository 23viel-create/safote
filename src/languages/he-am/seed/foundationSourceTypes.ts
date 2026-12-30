import type {
  FoundationBlock,
  FoundationBuildItem,
  FoundationCard,
  FoundationExample,
  SoundPickItem,
} from '../../types'
import { soundOfText } from './wordForms'

type ExampleSource = Omit<FoundationExample, 'audioUrl'>
type SoundPickSource = Omit<SoundPickItem, 'id' | 'audioUrl'>

/** Texts may pick the second reading of a word with `#` (see `wordForms.ts`). */
export interface FoundationSource extends Omit<FoundationCard, 'order' | 'explanationBlocks' | 'drills'> {
  explanationBlocks: readonly (Omit<FoundationBlock, 'examples'> & {
    examples: readonly ExampleSource[]
  })[]
  drills: readonly (SoundPickSource | Omit<FoundationBuildItem, 'id'>)[]
}

export const hear = (word: string, options: readonly string[]): SoundPickSource => ({
  type: 'sound_pick',
  promptL1: 'מה שמעתם?',
  word,
  options,
  answer: options.indexOf(word),
})

export const build = (
  cueL1: string,
  frame: string,
  tiles: readonly string[],
  ...answer: string[]
): FoundationSource['drills'][number] => ({
  type: 'slot_build',
  cueL1,
  frame,
  tiles,
  acceptedVariants: [answer],
})

export const example = (target: string, glossL1: string): ExampleSource => ({ target, glossL1 })

/** An example whose sound is the point of the card. */
export const said = (target: string, glossL1: string): ExampleSource => ({
  target,
  glossL1,
  soundL1: soundOfText(target.replace(/[[\]]/g, '')),
})

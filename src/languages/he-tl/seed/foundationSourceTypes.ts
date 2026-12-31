import type {
  FoundationBlock,
  FoundationBuildItem,
  FoundationCard,
  FoundationExample,
  SoundPickItem,
} from '../../types'
import { soundOf } from '../sounds'
import { plain } from '../tuldik'

interface ExampleSource extends Omit<FoundationExample, 'audioUrl'> {
  /** What is said, with the marks that the screen does not show. */
  spoken: string
}

export interface FoundationSource extends Omit<FoundationCard, 'order' | 'explanationBlocks' | 'drills'> {
  explanationBlocks: readonly (Omit<FoundationBlock, 'examples'> & {
    examples: readonly ExampleSource[]
  })[]
  drills: readonly (Omit<SoundPickItem, 'id' | 'audioUrl'> | Omit<FoundationBuildItem, 'id'>)[]
}

export const hear = (word: string, options: readonly string[]): FoundationSource['drills'][number] => ({
  type: 'sound_pick',
  promptL1: 'מה שמעתם?',
  word,
  options,
  answer: options.findIndex((option) => option === word || option === plain(word)),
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

const withoutBrackets = (text: string) => text.replace(/[[\]]/g, '')

/** As it is printed. */
export const example = (target: string, glossL1: string): ExampleSource => ({
  target: plain(target),
  spoken: withoutBrackets(target),
  glossL1,
})

/** An example whose sound is the point: with its marks, and in Hebrew letters. */
export const said = (target: string, glossL1: string): ExampleSource => ({
  target,
  spoken: withoutBrackets(target),
  glossL1,
  soundL1: soundOf(withoutBrackets(target)),
})

import type {
  FoundationBlock,
  FoundationBuildItem,
  FoundationCard,
  FoundationExample,
  SoundPickItem,
} from '../../types'

type ExampleSource = Omit<FoundationExample, 'audioUrl'>

/** Korean texts may carry the marks of `sounds.ts`, which are never displayed. */
export interface FoundationSource extends Omit<FoundationCard, 'order' | 'explanationBlocks' | 'drills'> {
  explanationBlocks: readonly (Omit<FoundationBlock, 'examples'> & {
    examples: readonly ExampleSource[]
  })[]
  drills: readonly (Omit<SoundPickItem, 'id' | 'audioUrl'> | Omit<FoundationBuildItem, 'id'>)[]
}

export const hear = (
  word: string,
  options: readonly string[],
  promptL1 = 'מה שמעתם?',
): FoundationSource['drills'][number] => ({
  type: 'sound_pick',
  promptL1,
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

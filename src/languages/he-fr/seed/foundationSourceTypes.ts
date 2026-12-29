import type {
  FoundationBlock,
  FoundationBuildItem,
  FoundationCard,
  FoundationExample,
  SoundPickItem,
} from '../../types'

export interface FoundationSource extends Omit<FoundationCard, 'order' | 'explanationBlocks' | 'drills'> {
  explanationBlocks: readonly (Omit<FoundationBlock, 'examples'> & {
    examples: readonly Omit<FoundationExample, 'audioUrl'>[]
  })[]
  drills: readonly (SoundPickSource | Omit<FoundationBuildItem, 'id'>)[]
}

type SoundPickSource = Omit<SoundPickItem, 'id' | 'audioUrl'>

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

export const example = (target: string, glossL1: string, soundL1?: string) => ({
  target,
  glossL1,
  ...(soundL1 && { soundL1 }),
})

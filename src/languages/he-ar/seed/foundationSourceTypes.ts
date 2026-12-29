import type {
  FoundationBlock,
  FoundationBuildItem,
  FoundationCard,
  FoundationExample,
  SoundPickItem,
} from '../../types'

/** `clip` names a recording that is not simply this text in the voice of the city. */
interface ExampleSource extends Omit<FoundationExample, 'audioUrl'> {
  clip?: string
}

export interface FoundationSource extends Omit<FoundationCard, 'order' | 'explanationBlocks' | 'drills'> {
  explanationBlocks: readonly (Omit<FoundationBlock, 'examples'> & {
    examples: readonly ExampleSource[]
  })[]
  drills: readonly (
    | (Omit<SoundPickItem, 'id' | 'audioUrl'> & { clip?: string })
    | Omit<FoundationBuildItem, 'id'>
  )[]
}

type DrillSource = FoundationSource['drills'][number]

export const hear = (word: string, options: readonly string[], clip?: string): DrillSource => ({
  type: 'sound_pick',
  promptL1: 'איזו מילה שמעתם?',
  word,
  options,
  answer: options.indexOf(word),
  clip,
})

export const build = (
  cueL1: string,
  frame: string,
  tiles: readonly string[],
  ...answer: string[]
): DrillSource => ({ type: 'slot_build', cueL1, frame, tiles, acceptedVariants: [answer] })

export const change = (
  cueL1: string,
  source: string,
  frame: string,
  tiles: readonly string[],
  ...answer: string[]
): DrillSource => ({ type: 'transform', cueL1, source, frame, tiles, acceptedVariants: [answer] })

/** Clips of قلب as four communities say it; also listed in `seedHvpt.ts`. */
export const qalb = (dialect: string) => `hvpt/qalb-${dialect}`

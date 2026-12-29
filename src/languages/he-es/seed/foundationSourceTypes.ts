import type {
  FoundationBlock,
  FoundationBuildItem,
  FoundationCard,
  FoundationExample,
  SoundPickItem,
} from '../../types'
import { type Dialect, soundOf } from '../sounds'

interface ExampleSource extends Omit<FoundationExample, 'audioUrl'> {
  /** Who says it. Absent means Latin America. */
  dialect?: Dialect
}

export interface FoundationSource extends Omit<FoundationCard, 'order' | 'explanationBlocks' | 'drills'> {
  explanationBlocks: readonly (Omit<FoundationBlock, 'examples'> & {
    examples: readonly ExampleSource[]
  })[]
  drills: readonly (SoundPickSource | Omit<FoundationBuildItem, 'id'>)[]
}

type SoundPickSource = Omit<SoundPickItem, 'id' | 'audioUrl'> & { dialect?: Dialect }

export const hear = (word: string, options: readonly string[], dialect?: Dialect): SoundPickSource => ({
  type: 'sound_pick',
  promptL1: 'מה שמעתם?',
  word,
  options,
  answer: options.indexOf(word),
  ...(dialect && { dialect }),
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

/** An example whose sound is the point: `los‿amigos`, or a word as another region says it. */
export const said = (target: string, glossL1: string, dialect?: Dialect): ExampleSource => ({
  target,
  glossL1,
  soundL1: soundOf(target.replace(/[[\]]/g, ''), dialect),
  ...(dialect && { dialect }),
})

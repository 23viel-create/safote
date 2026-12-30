import type {
  FoundationBlock,
  FoundationBuildItem,
  FoundationCard,
  FoundationExample,
  SoundPickItem,
} from '../../types'
import { composeLetters } from '../letters'
import type { Dialect } from '../sounds'
import { soundOfText } from './wordForms'

type ExampleSource = Omit<FoundationExample, 'audioUrl'> & { dialect?: Dialect }
type SoundPickSource = Omit<SoundPickItem, 'id' | 'audioUrl'> & { dialect?: Dialect }

export interface FoundationSource extends Omit<FoundationCard, 'order' | 'explanationBlocks' | 'drills'> {
  explanationBlocks: readonly (Omit<FoundationBlock, 'examples'> & {
    examples: readonly ExampleSource[]
  })[]
  drills: readonly (SoundPickSource | Omit<FoundationBuildItem, 'id'>)[]
}

export const hear = (word: string, options: readonly string[], dialect?: Dialect): SoundPickSource => ({
  type: 'sound_pick',
  promptL1: dialect === 'hasidic' ? 'כך אומרים בחסידית. איזו מילה זו?' : 'מה שמעתם?',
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

/** An example whose sound is the point of the card. */
export const said = (target: string, glossL1: string, dialect?: Dialect): ExampleSource => ({
  target,
  glossL1,
  soundL1: soundOfText(target.replace(/[[\]]/g, ''), dialect),
  ...(dialect && { dialect }),
})

/** A text of a card as it is stored: brackets around the part to notice, letters in one spelling. */
export const printedCard = (text: string) => composeLetters(text)

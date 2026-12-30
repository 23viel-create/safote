import type { EnforcementTier } from '../../../engine/types'
import type { FoundationBlock, FoundationBuildItem, FoundationCard, SoundPickItem } from '../../types'

export type FoundationDrillSource =
  | Omit<SoundPickItem, 'id' | 'audioUrl'>
  | Omit<FoundationBuildItem, 'id'>

export interface FoundationSource extends Omit<FoundationCard, 'order' | 'drills'> {
  drills: readonly FoundationDrillSource[]
}

/** `options` stand as they are heard, with points. */
export const hear = (word: string, options: readonly string[]): FoundationDrillSource => ({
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
): FoundationDrillSource => ({ type: 'slot_build', cueL1, frame, tiles, acceptedVariants: [answer] })

/** Examples are `text=note`, with points where the ear needs them and the point in brackets. */
export const block = (
  ruleL1: string,
  enforcementTier: EnforcementTier | null,
  ...examples: readonly string[]
): FoundationBlock => ({
  ruleL1,
  ...(enforcementTier && { enforcementTier }),
  examples: examples.map((line) => {
    const [target, glossL1] = line.split('=')
    return { target: target!, glossL1: glossL1! }
  }),
})

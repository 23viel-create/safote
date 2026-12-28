import { createFsrsState } from '../../../engine/fsrs'
import type { LexicalUnit } from '../../../engine/types'
import { seedCatalog } from './seedCatalog'

interface SeedUnit {
  id: string
  text: string
  trap: string
  /** Presumed familiar to the starter profile, so it can be drilled immediately. */
  known: boolean
}

const known = (id: string, trap: string, text = id): SeedUnit => ({ id, text, trap, known: true })
const target = (id: string, trap: string, text = id): SeedUnit => ({ id, text, trap, known: false })

/** Starter profile: an intermediate learner who has stopped progressing. */
export const seedUnits: readonly SeedUnit[] = [
  known('quite', 'vowel_choice'),
  target('quiet', 'vowel_choice'),
  known('live', 'vowel_choice'),
  known('leave', 'vowel_choice'),
  known('through', 'vowel_choice'),
  target('though', 'vowel_choice'),
  known('desert', 'vowel_choice'),
  target('dessert', 'vowel_choice'),
  known('effect', 'vowel_choice'),
  target('affect', 'vowel_choice'),
  known('bit', 'silent_e'),
  target('bite', 'silent_e'),
  known('lose', 'silent_e'),
  target('loose', 'silent_e'),
  known('hope', 'silent_e'),
  known('whole', 'silent_e'),
  known('listen-to', 'preposition', 'listen to'),
  known('wait-for', 'preposition', 'wait for'),
  known('look-for', 'preposition', 'look for'),
  known('interested-in', 'preposition', 'interested in'),
  known('good-at', 'preposition', 'good at'),
  known('think-about', 'preposition', 'think about'),
  target('depend-on', 'preposition', 'depend on'),
  known('pay-attention-to', 'calque', 'pay attention to'),
  known('turn-on-the-light', 'calque', 'turn on the light'),
  known('take-a-break', 'calque', 'take a break'),
  known('make-a-mistake', 'calque', 'make a mistake'),
  known('spend-time', 'calque', 'spend time'),
  target('make-a-decision', 'calque', 'make a decision'),
]

export function createSeedUnits(now: Date): LexicalUnit[] {
  return seedUnits.map(({ id, text, trap, known: isKnown }) => ({
    id,
    pairId: 'he-en',
    text,
    glossL1: seedCatalog[id]!.meaningL1,
    transferTrapTag: trap,
    introducedAtIso: isKnown ? now.toISOString() : null,
    fsrs: createFsrsState(),
    recentRtMs: [],
    recentOutcomes: [],
    meanRtMs: null,
    cvrt: null,
    stage: isKnown ? 'declarative' : 'target_i_plus_1',
    firstAutomatedIso: null,
  }))
}

import { createFsrsState } from '../../../engine/fsrs'
import type { LexicalUnit } from '../../../engine/types'
import { lexiconSources } from './lexiconSources'
import { seedCatalog } from './seedCatalog'

interface SeedUnit {
  id: string
  text: string
  trap: string
  /** Presumed familiar to the starter profile, so it can be drilled immediately. */
  known: boolean
  tier: number
}

const known = (id: string, trap: string, text = id): SeedUnit => ({
  id,
  text,
  trap,
  known: true,
  tier: 1,
})
const target = (id: string, trap: string, text = id, tier = 1): SeedUnit => ({
  id,
  text,
  trap,
  known: false,
  tier,
})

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
  // Added in Milestone 4.10. The number is the difficulty tier, which orders introductions.
  known('friend', 'vowel_choice'),
  known('weather', 'vowel_choice'),
  known('piece', 'vowel_choice'),
  known('plan', 'vowel_choice'),
  known('plane', 'silent_e'),
  known('choose', 'vowel_choice'),
  known('clothes', 'vowel_choice'),
  known('enough', 'vowel_choice'),
  known('beautiful', 'vowel_choice'),
  known('believe', 'vowel_choice'),
  known('receive', 'vowel_choice'),
  known('island', 'vowel_choice'),
  known('ask-for', 'preposition', 'ask for'),
  known('pay-for', 'preposition', 'pay for'),
  known('arrive-at', 'preposition', 'arrive at'),
  known('afraid-of', 'preposition', 'afraid of'),
  known('worry-about', 'preposition', 'worry about'),
  known('miss-the-bus', 'calque', 'miss the bus'),
  known('have-a-good-time', 'calque', 'have a good time'),
  known('catch-a-cold', 'calque', 'catch a cold'),
  target('borrow', 'calque', 'borrow', 1),
  target('lend', 'calque', 'lend', 1),
  target('cute', 'silent_e', 'cute', 1),
  target('guess', 'vowel_choice', 'guess', 1),
  target('guest', 'vowel_choice', 'guest', 1),
  target('advice', 'silent_e', 'advice', 2),
  target('advise', 'silent_e', 'advise', 2),
  target('peace', 'vowel_choice', 'peace', 2),
  target('whether', 'vowel_choice', 'whether', 2),
  target('prize', 'silent_e', 'prize', 2),
  target('remind', 'calque', 'remind', 2),
  target('belong-to', 'preposition', 'belong to', 2),
  target('proud-of', 'preposition', 'proud of', 2),
  target('take-care-of', 'calque', 'take care of', 2),
  target('do-homework', 'calque', 'do homework', 2),
  target('appointment', 'calque', 'appointment', 2),
  target('comfortable', 'vowel_choice', 'comfortable', 2),
  target('breath', 'vowel_choice', 'breath', 3),
  target('breathe', 'silent_e', 'breathe', 3),
  target('receipt', 'vowel_choice', 'receipt', 3),
  target('succeed-in', 'preposition', 'succeed in', 3),
  target('actually', 'calque', 'actually', 3),
  target('eventually', 'calque', 'eventually', 3),
  target('sympathetic', 'calque', 'sympathetic', 3),
  target('convenient', 'vowel_choice', 'convenient', 3),
  target('embarrassed', 'vowel_choice', 'embarrassed', 3),
  // Added in Milestone 5.2.
  ...lexiconSources.map(({ id, trap, text, tier }) => target(id, trap, text, tier)),
]

export function createSeedUnits(now: Date): LexicalUnit[] {
  return seedUnits.map(({ id, text, trap, tier, known: isKnown }) => ({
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
    tier,
    firstAutomatedIso: null,
  }))
}

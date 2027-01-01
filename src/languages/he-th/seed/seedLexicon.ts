import { createFsrsState } from '../../../engine/fsrs'
import type { LexicalUnit } from '../../../engine/types'
import type { UnitLearningMetadata } from '../../types'
import { audioUrl } from './audioPaths'
import { type LexiconEntry, lexiconSources } from './lexiconSources'
import { print } from './thaiText'

export const wordPath = (id: string) => `words/${id}`

/** Nothing is presumed known. */
export const createSeedUnits = (): LexicalUnit[] =>
  lexiconSources.map((entry) => ({
    id: entry.id,
    pairId: 'he-th',
    text: entry.text,
    glossL1: entry.meaningL1,
    transferTrapTag: entry.trap,
    introducedAtIso: null,
    fsrs: createFsrsState(),
    recentRtMs: [],
    recentOutcomes: [],
    meanRtMs: null,
    cvrt: null,
    stage: 'target_i_plus_1',
    tier: entry.tier,
    firstAutomatedIso: null,
  }))

/**
 * Letters that are taken for one another: by a loop or a tail, or because Hebrew has one sound for
 * both. Never two letters of one class with one sound, such as `พ` and `ภ`.
 */
const LOOK_ALIKES = [
  'กถภ', 'กขค', 'ขชซ', 'คดต', 'ตดท', 'บปพ', 'ปบผ', 'ผฝพ', 'พฟผ', 'ภกถ', 'ฟพฝ', 'ฝผฟ', 'มนห', 'นมง', 'งนย',
  'ยบล', 'ลสน', 'รธว', 'วรง', 'สลซ', 'ศคส', 'ซชส', 'ชซจ', 'จชง', 'ฉชจ', 'ถกต', 'ทตห', 'ธรท', 'หทม', 'อฮว', 'ญยน', 'ณนม',
]

/** Up to three letters to offer beside the missing one. */
export function rivalsOf(letter: string): string[] {
  const group = LOOK_ALIKES.find(([first]) => first === letter) ?? LOOK_ALIKES.find((other) => other.includes(letter)) ?? ''
  const more = LOOK_ALIKES.filter((other) => other !== group && other.includes(letter)).join('')
  return [...new Set(group + more)].filter((other) => other !== letter).slice(0, 3)
}

/** The blank is the first consonant with what stands on it: its class opens the word and sets the tone. */
export function letterSlots({ text }: Pick<LexiconEntry, 'text'>) {
  const clusters = text.match(/\P{M}\p{M}*/gu)!
  const slot = clusters.findIndex((cluster) => rivalsOf(cluster[0]!).length > 0)
  return {
    slots: clusters.map((cluster, i) => (i === slot ? '_' : cluster)).join(''),
    rivals: rivalsOf(clusters[slot]![0]!),
  }
}

export const seedCatalog: Readonly<Record<string, UnitLearningMetadata>> = Object.fromEntries(
  lexiconSources.map((entry) => {
    const { slots, rivals } = letterSlots(entry)
    return [
      entry.id,
      {
        meaningL1: entry.meaningL1,
        tipL1: entry.tipL1,
        exampleSentence: print(entry.example),
        vowelSlots: slots,
        semanticCategories: entry.categories,
        semanticAnswer: entry.answer,
        audioUrl: audioUrl(wordPath(entry.id)),
        heard: entry.heard,
        slotRivals: rivals,
      },
    ]
  }),
)

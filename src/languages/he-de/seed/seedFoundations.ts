import type { FoundationCard } from '../../types'
import type { Dialect } from '../sounds'
import { audioUrl } from './audioPaths'
import { foundationAudioPath, foundationSources } from './foundationSources'
import { hideAnswer } from '../../shared/tileOrder'

const clip = (text: string, dialect?: Dialect) => audioUrl(foundationAudioPath(text, dialect))

export const seedFoundations: readonly FoundationCard[] = foundationSources.map(
  (source, index) => ({
    ...source,
    order: index + 1,
    explanationBlocks: source.explanationBlocks.map((block) => ({
      ...block,
      examples: block.examples.map(({ dialect, ...example }) => ({
        ...example,
        audioUrl: clip(example.target, dialect),
      })),
    })),
    drills: source.drills.map((drill, i) => {
      const id = `${source.id}-${i + 1}`
      if (drill.type !== 'sound_pick') return { ...hideAnswer(drill), id }
      const { dialect, ...item } = drill
      return { ...item, id, audioUrl: clip(item.word, dialect) }
    }),
  }),
)

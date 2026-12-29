import type { FoundationCard } from '../../types'
import { audioUrl } from './audioPaths'
import { foundationAudioPath, foundationSources } from './foundationSources'
import { hideAnswer } from '../../shared/tileOrder'

export const seedFoundations: readonly FoundationCard[] = foundationSources.map(
  (source, index) => ({
    ...source,
    order: index + 1,
    explanationBlocks: source.explanationBlocks.map((block) => ({
      ...block,
      examples: block.examples.map(({ clip, ...example }) => ({
        ...example,
        audioUrl: audioUrl(foundationAudioPath(example.target, clip)),
      })),
    })),
    drills: source.drills.map((drill, i) => {
      const id = `${source.id}-${i + 1}`
      if (drill.type !== 'sound_pick') return { ...hideAnswer(drill), id }
      const { clip, ...pick } = drill
      return { ...pick, id, audioUrl: audioUrl(foundationAudioPath(drill.word, clip)) }
    }),
  }),
)

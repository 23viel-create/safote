import type { FoundationCard } from '../../types'
import { hideAnswer } from '../../shared/tileOrder'
import { audioUrl } from './audioPaths'
import { print } from './japaneseText'
import { foundationAudioPath, foundationSources } from './foundationSources'

const clip = (text: string) => audioUrl(foundationAudioPath(text))

export const seedFoundations: readonly FoundationCard[] = foundationSources.map(
  (source, index) => ({
    ...source,
    order: index + 1,
    explanationBlocks: source.explanationBlocks.map((block) => ({
      ...block,
      examples: block.examples.map((example) => ({
        ...example,
        target: print(example.target),
        audioUrl: clip(example.target),
      })),
    })),
    drills: source.drills.map((drill, i) => {
      const id = `${source.id}-${i + 1}`
      if (drill.type === 'sound_pick') return { ...drill, id, audioUrl: clip(drill.word) }
      return {
        ...hideAnswer({
          ...drill,
          frame: print(drill.frame),
          tiles: drill.tiles.map(print),
          acceptedVariants: drill.acceptedVariants.map((answer) => answer.map(print)),
        }),
        id,
      }
    }),
  }),
)

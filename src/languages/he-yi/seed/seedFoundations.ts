import type { FoundationCard } from '../../types'
import type { Dialect } from '../sounds'
import { audioUrl } from './audioPaths'
import { foundationAudioPath, foundationSources } from './foundationSources'
import { hideAnswer } from '../../shared/tileOrder'
import { printedCard as printed } from './foundationSourceTypes'

const clip = (text: string, dialect?: Dialect) => audioUrl(foundationAudioPath(text, dialect))

export const seedFoundations: readonly FoundationCard[] = foundationSources.map(
  (source, index) => ({
    ...source,
    order: index + 1,
    explanationBlocks: source.explanationBlocks.map((block) => ({
      ...block,
      examples: block.examples.map(({ dialect, ...example }) => ({
        ...example,
        target: printed(example.target),
        audioUrl: clip(example.target, dialect),
      })),
    })),
    drills: source.drills.map((drill, i) => {
      const id = `${source.id}-${i + 1}`
      if (drill.type !== 'sound_pick') {
        return {
          ...hideAnswer({
            ...drill,
            frame: printed(drill.frame),
            tiles: drill.tiles.map(printed),
            acceptedVariants: drill.acceptedVariants.map((variant) => variant.map(printed)),
          }),
          id,
        }
      }
      const { dialect, ...item } = drill
      return {
        ...item,
        id,
        word: printed(item.word),
        options: item.options.map(printed),
        audioUrl: clip(item.word, dialect),
      }
    }),
  }),
)

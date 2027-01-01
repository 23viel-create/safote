import type { FoundationCard } from '../../types'
import { hideAnswer } from '../../shared/tileOrder'
import { audioUrl } from './audioPaths'
import { foundationAudioPath, foundationSources } from './foundationSources'
import { print } from './thaiText'

const clip = (source: string) => audioUrl(foundationAudioPath(source))

/** Answers in Hebrew keep their spaces. */
const shown = (text: string) => (/[א-ת]/.test(text) ? text : print(text))

export const seedFoundations: readonly FoundationCard[] = foundationSources.map((source, index) => ({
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
    if (drill.type === 'sound_pick') {
      return { ...drill, id, word: print(drill.word), options: drill.options.map(print), audioUrl: clip(drill.word) }
    }
    return {
      ...hideAnswer({
        ...drill,
        frame: print(drill.frame),
        tiles: drill.tiles.map(shown),
        acceptedVariants: drill.acceptedVariants.map((answer) => answer.map(shown)),
      }),
      id,
    }
  }),
}))

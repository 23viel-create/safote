import type { FoundationCard } from '../../types'
import { hideAnswer } from '../../shared/tileOrder'
import { audioUrl } from './audioPaths'
import { foundationAudioPath, foundationSources } from './foundationSources'
import { written } from './spokenText'

const clip = (target: string) => audioUrl(foundationAudioPath(target))

export const seedFoundations: readonly FoundationCard[] = foundationSources.map((source, index) => ({
  ...source,
  order: index + 1,
  explanationBlocks: source.explanationBlocks.map((block) => ({
    ...block,
    examples: block.examples.map((example) => ({
      ...example,
      target: written(example.target),
      audioUrl: clip(example.target),
    })),
  })),
  drills: source.drills.map((drill, i) => {
    const id = `${source.id}-${i + 1}`
    return drill.type === 'sound_pick' ? { ...drill, id, audioUrl: clip(drill.word) } : { ...hideAnswer(drill), id }
  }),
}))

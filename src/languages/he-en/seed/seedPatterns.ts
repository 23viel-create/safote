import type { SentencePatternItem } from '../../types'
import { audioUrl } from './audioPaths'
import { patternImitationPath, patternIntroPath, patternSources } from './patternSources'

export const seedPatterns: readonly SentencePatternItem[] = patternSources.map((source) => ({
  ...source,
  intro: { ...source.intro, audioUrl: audioUrl(patternIntroPath(source.id)) },
  drills: source.drills.map((drill, i) => ({ ...drill, id: `${source.id}-slot-${i + 1}` })),
  imitations: source.imitations.map((item, i) => ({
    ...item,
    id: `${source.id}-eit-${i + 1}`,
    audioUrl: audioUrl(patternImitationPath(source.id, i)),
  })),
}))

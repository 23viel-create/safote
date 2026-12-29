import type { DailySessionLog, ReadingPassage } from './types'

/** How a session log records which passage was read. */
export const passageBlock = (passageId: string) => `passage:${passageId}`

export const isDialogue = ({ kind }: Pick<ReadingPassage, 'kind'>) => kind === 'dialogue'

/**
 * Passages open at a stage. For reading, texts take the place of dialogues as soon as there
 * are any: until then, a dialogue is what a learner who cannot read yet listens to.
 */
export function openPassages(
  passages: readonly ReadingPassage[],
  currentStage: number,
  use: 'reading' | 'speaking',
): ReadingPassage[] {
  const open = passages.filter(({ fromStage = 1 }) => fromStage <= currentStage)
  const texts = open.filter((passage) => !isDialogue(passage))
  return use === 'reading' && texts.length > 0 ? texts : open
}

/** Verified fluency passages, least-read first; ties keep their order. */
export function orderPassages(
  passages: readonly ReadingPassage[],
  logs: readonly DailySessionLog[],
  minCoverage: number,
): ReadingPassage[] {
  const timesRead = (passage: ReadingPassage) =>
    logs.filter((log) => log.completedBlocks.includes(passageBlock(passage.id))).length
  return passages
    .filter((passage) => passage.verifiedCoverage >= minCoverage)
    .sort((a, b) => timesRead(a) - timesRead(b))
}

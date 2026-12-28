import type { DailySessionLog, ReadingPassage } from '../../engine/types'

/** How a session log records which passage was read. */
export const passageBlock = (passageId: string) => `passage:${passageId}`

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

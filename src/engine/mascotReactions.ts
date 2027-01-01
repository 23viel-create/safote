/**
 * When the companion is glad and when it consoles, and how it keeps from repeating itself. The
 * words and the drawing belong to the interface; here are only the decisions.
 */
export type MascotState =
  | 'idle_guide'
  | 'happy'
  | 'celebrate'
  | 'miss_encourage'
  | 'sad_encourage'

/** Lines, and small variations of the pose, for each state that reacts to something. */
export const REACTIONS_PER_STATE = 5

/** From this share of right answers on, an exercise is passed. */
export const PASS_RATIO = 0.7

/**
 * Picks one of `count` reactions, never the one before it. `random` is in [0, 1).
 *
 * @param last The previous pick, or `null` for the first one.
 */
export function pickReaction(count: number, last: number | null, random: number): number {
  if (count <= 1) return 0
  if (last === null) return Math.min(count - 1, Math.floor(random * count))
  // One of the others: skipping over the last one keeps all of them equally likely.
  const pick = Math.min(count - 2, Math.floor(random * (count - 1)))
  return pick >= last ? pick + 1 : pick
}

export interface ReactionPicker {
  next(state: MascotState): number
}

/** Remembers the last reaction of every state for as long as it lives. */
export function createReactionPicker(
  random: () => number,
  count = REACTIONS_PER_STATE,
): ReactionPicker {
  const last = new Map<MascotState, number>()
  return {
    next(state) {
      const pick = pickReaction(count, last.get(state) ?? null, random())
      last.set(state, pick)
      return pick
    },
  }
}

export interface DrillOutcome {
  /** Any track, stage or count of automated words went up. */
  hasProgress: boolean
  /** Something was completed, not only skipped. */
  isEarned: boolean
  /** Items that were answered, and how many of them were right. */
  answered: number
  correct: number
  /** A story was read and understood, or speech was recorded and accepted. */
  isVerified: boolean
}

export interface DrillEnding {
  mood: MascotState
  hasFireworks: boolean
}

/** At least the share of right answers that passes; `false` when nothing was answered. */
export const isPassed = ({ answered, correct }: Pick<DrillOutcome, 'answered' | 'correct'>) =>
  answered > 0 && correct / answered >= PASS_RATIO

/**
 * How an exercise ends. It consoles only when nothing rose and the answers did not pass. A passed
 * review that moved no level is a good review, and so is an exercise that asked nothing.
 * Fireworks need progress, and an exercise that was passed or verified.
 */
export function endingOf(outcome: DrillOutcome): DrillEnding {
  if (!outcome.isEarned) return { mood: 'idle_guide', hasFireworks: false }
  if (!outcome.hasProgress) {
    const isMissed = outcome.answered > 0 && !isPassed(outcome)
    return { mood: isMissed ? 'sad_encourage' : 'happy', hasFireworks: false }
  }
  const hasFireworks = isPassed(outcome) || outcome.isVerified
  return { mood: hasFireworks ? 'celebrate' : 'happy', hasFireworks }
}

export interface ContrastAccuracy {
  attempts: number
  correct: number
  /** Set once the pair was told apart reliably, and never removed. */
  isPassed?: true
}

const PASS_ATTEMPTS = 8
const PASS_ACCURACY = 0.8

/** Whether a sound pair has ever been told apart reliably. Later errors do not undo it. */
export const isContrastPassed = ({ attempts, correct, isPassed }: ContrastAccuracy): boolean =>
  isPassed === true || (attempts >= PASS_ATTEMPTS && correct / attempts >= PASS_ACCURACY)

/** Accuracy by contrast pair id, e.g. `live-leave`. */
export type HvptAccuracy = Readonly<Record<string, ContrastAccuracy>>

export function recordHvptAnswer(
  accuracy: HvptAccuracy,
  contrastId: string,
  isCorrect: boolean,
): HvptAccuracy {
  const previous = accuracy[contrastId] ?? { attempts: 0, correct: 0 }
  const next: ContrastAccuracy = {
    attempts: previous.attempts + 1,
    correct: previous.correct + (isCorrect ? 1 : 0),
  }
  const isPassed = isContrastPassed(previous) || isContrastPassed(next)
  return { ...accuracy, [contrastId]: isPassed ? { ...next, isPassed } : next }
}

/** Keeps even a mastered pair in rotation. */
const MIN_WEIGHT = 0.1

/**
 * Selection weight: the estimated error rate plus a floor. The estimate starts from one
 * error in four imaginary trials, so a new pair ranks in the middle and a single lucky or
 * unlucky answer changes little.
 */
export function contrastWeight(accuracy: ContrastAccuracy | undefined): number {
  const { attempts, correct } = accuracy ?? { attempts: 0, correct: 0 }
  return MIN_WEIGHT + (attempts - correct + 1) / (attempts + 4)
}

/**
 * Draws pairs at random, weaker ones with higher probability. No pair repeats before all
 * of them have appeared, so variety is kept within a session.
 */
export function selectContrasts<T extends { id: string }>(
  pairs: readonly T[],
  accuracy: HvptAccuracy,
  count: number,
  random: () => number,
): T[] {
  const selected: T[] = []
  let remaining = [...pairs]
  while (selected.length < count && pairs.length > 0) {
    if (remaining.length === 0) remaining = [...pairs]
    const weights = remaining.map(({ id }) => contrastWeight(accuracy[id]))
    let point = random() * weights.reduce((sum, weight) => sum + weight, 0)
    const index = weights.findIndex((weight) => (point -= weight) < 0)
    selected.push(...remaining.splice(index < 0 ? remaining.length - 1 : index, 1))
  }
  return selected
}

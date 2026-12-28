export interface ContrastAccuracy {
  attempts: number
  correct: number
}

/** Accuracy by contrast pair id, e.g. `live-leave`. */
export type HvptAccuracy = Readonly<Record<string, ContrastAccuracy>>

export function recordHvptAnswer(
  accuracy: HvptAccuracy,
  contrastId: string,
  isCorrect: boolean,
): HvptAccuracy {
  const { attempts, correct } = accuracy[contrastId] ?? { attempts: 0, correct: 0 }
  return {
    ...accuracy,
    [contrastId]: { attempts: attempts + 1, correct: correct + (isCorrect ? 1 : 0) },
  }
}

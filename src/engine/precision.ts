/**
 * Questions for people who already speak the language: whole words or whole sentences to choose
 * between. What they ask about, and every word of them, comes from the pack.
 */

export type PrecisionKind = 'vocabulary' | 'norm' | 'myth' | 'spelling' | 'punctuation'

export interface WholeWordChoice {
  /** The question, in L1. */
  promptL1: string
  /** A sentence that the answer completes at `___`, or one to judge. */
  sentence?: string
  options: readonly string[]
  answer: number
}

export interface PrecisionCheck extends WholeWordChoice {
  id: string
  kind: PrecisionKind
  /** The unit that a right answer shows to be known. */
  unitId?: string
}

type Random = () => number

function shuffle<T>(items: readonly T[], random: Random): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[result[i], result[j]] = [result[j]!, result[i]!]
  }
  return result
}

/** The same question with its options in another order. */
export function mixOptions<T extends WholeWordChoice>(choice: T, random: Random): T {
  const right = choice.options[choice.answer]!
  const options = shuffle(choice.options, random)
  return { ...choice, options, answer: options.indexOf(right) }
}

/** So many questions of each kind, drawn at random; the kinds keep the order of `counts`. */
export function drawPrecisionChecks(
  pool: readonly PrecisionCheck[],
  counts: Readonly<Partial<Record<PrecisionKind, number>>>,
  random: Random,
): PrecisionCheck[] {
  return (Object.entries(counts) as [PrecisionKind, number][]).flatMap(([kind, count]) =>
    shuffle(
      pool.filter((check) => check.kind === kind),
      random,
    )
      .slice(0, count)
      .map((check) => mixOptions(check, random)),
  )
}

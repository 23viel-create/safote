import { type ReactNode, createContext, useCallback, useContext, useMemo, useState } from 'react'
import type { PatternStep } from '../patterns/buildPatternSteps'
import type { DrillStep } from '../warmup/buildDrillSteps'

export type StoryCheckKind = 'find_word' | 'locate_sentence' | 'meaning_choice'

/** One item that went wrong, with all that is needed to ask it again. */
export type MissedItem =
  | { kind: 'drill'; step: DrillStep }
  | { kind: 'pattern'; step: PatternStep }
  | { kind: 'foundation'; cardId: string; itemId: string }
  | { kind: 'story'; passageId: string; check: StoryCheckKind }

export interface SessionResults {
  answered: number
  correct: number
  /** A story was understood, or speech was recorded and accepted. */
  isVerified: boolean
  missed: readonly MissedItem[]
}

export const NO_RESULTS: SessionResults = {
  answered: 0,
  correct: 0,
  isVerified: false,
  missed: [],
}

const isSameItem = (a: MissedItem, b: MissedItem) => JSON.stringify(a) === JSON.stringify(b)

export const withAnswer = (
  results: SessionResults,
  isCorrect: boolean,
  item?: MissedItem,
): SessionResults => ({
  ...results,
  answered: results.answered + 1,
  correct: results.correct + (isCorrect ? 1 : 0),
  missed:
    isCorrect || !item || results.missed.some((other) => isSameItem(other, item))
      ? results.missed
      : [...results.missed, item],
})

interface ResultsRecorder {
  /** Counts one answer. The item is kept only if it went wrong. */
  record(isCorrect: boolean, item?: MissedItem): void
  verify(): void
}

/** Outside a session nothing is counted. */
const ResultsContext = createContext<ResultsRecorder>({
  record: () => undefined,
  verify: () => undefined,
})

export const useSessionResults = () => useContext(ResultsContext)

/** Collects the results of an exercise; they end with the screen and are stored nowhere. */
export function useResultsCollector() {
  const [results, setResults] = useState(NO_RESULTS)
  const recorder = useMemo<ResultsRecorder>(
    () => ({
      record: (isCorrect, item) => setResults((current) => withAnswer(current, isCorrect, item)),
      verify: () => setResults((current) => ({ ...current, isVerified: true })),
    }),
    [],
  )
  return { results, recorder }
}

export const ResultsProvider = ResultsContext.Provider

/** Names the item on the screen, so that the exercise inside only says whether it went well. */
export function ItemScope({ item, children }: { item: MissedItem; children: ReactNode }) {
  const { record, verify } = useSessionResults()
  const recordItem = useCallback((isCorrect: boolean) => record(isCorrect, item), [record, item])
  const scoped = useMemo(() => ({ record: recordItem, verify }), [recordItem, verify])
  return <ResultsContext value={scoped}>{children}</ResultsContext>
}

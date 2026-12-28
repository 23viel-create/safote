import { createContext, useContext, useEffect } from 'react'

/** Receives how much of the current block is done, 0..1. Outside a session nothing listens. */
export const SessionProgressContext = createContext<(ratio: number) => void>(() => undefined)

export function useReportProgress(ratio: number) {
  const report = useContext(SessionProgressContext)
  useEffect(() => {
    report(ratio)
  }, [report, ratio])
}

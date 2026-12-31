import { useEffect, useState } from 'react'
import { isAutomatedBrowser } from '../../platform'

/** Whether this much time has passed since it was first set. `null` has not begun yet. */
export function useMinimumTime(ms: number | null): boolean {
  const [isOver, setIsOver] = useState(isAutomatedBrowser)
  useEffect(() => {
    if (ms === null || isAutomatedBrowser()) return
    const timer = setTimeout(() => setIsOver(true), ms)
    return () => clearTimeout(timer)
  }, [ms])
  return isOver
}

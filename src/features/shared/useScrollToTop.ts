import { useEffect } from 'react'

/** Returns to the top of the page whenever `key` changes. */
export function useScrollToTop(key: unknown) {
  useEffect(() => {
    // Braces matter: newer browsers return a promise here, which is not an effect cleanup.
    window.scrollTo(0, 0)
  }, [key])
}

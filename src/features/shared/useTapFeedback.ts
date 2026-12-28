import { type MouseEvent, useCallback } from 'react'
import { feedbackService } from '../../platform'

const CONTROLS = 'button, summary, [role="button"], input[type="checkbox"], input[type="radio"]'

/**
 * Click handler for the app's root: every control answers with a soft tap. It listens to
 * clicks, not presses, so that scrolling past a button stays silent. Answer buttons opt out
 * with `data-own-feedback`, because they respond with the result instead.
 */
export function useTapFeedback() {
  return useCallback((event: MouseEvent) => {
    const control = (event.target as Element).closest(CONTROLS)
    if (control && !control.hasAttribute('data-own-feedback')) feedbackService.tap()
  }, [])
}

import { useSyncExternalStore } from 'react'
import { appUpdateService } from '../platform'

/**
 * Offers a new version, on the tabs only and so never during practice. It lies over the end of the
 * page, whose scrolling room grows with it, so nothing moves when it appears.
 */
export function UpdateBanner() {
  const status = useSyncExternalStore(appUpdateService.subscribe, appUpdateService.getStatus)
  return (
    <div role="status">
      {status === 'available' && (
        <>
          <div className="h-18" />
          <div className="px-safe fixed inset-x-0 bottom-(--bottom-nav-space) z-10">
            <button
              type="button"
              data-update-banner
              onClick={appUpdateService.apply}
              className="touch-target focus-ring mx-auto mb-2 block w-full max-w-md rounded-xl border border-accent bg-elevated px-4 py-2 text-sm font-semibold text-accent"
            >
              זמינה גרסה חדשה של האפליקציה — לחץ לעדכון
            </button>
          </div>
        </>
      )}
    </div>
  )
}

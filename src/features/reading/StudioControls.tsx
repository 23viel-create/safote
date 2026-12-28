import type { ReactNode } from 'react'

/** Controls that stay within thumb reach while the passage scrolls. */
export function StudioControls({ children }: { children: ReactNode }) {
  return (
    <div className="sticky bottom-0 z-20 -mx-5 mt-auto -mb-5 border-t border-line bg-canvas px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <div className="flex flex-col gap-3">{children}</div>
    </div>
  )
}

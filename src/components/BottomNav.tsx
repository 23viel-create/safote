import type { ReactNode } from 'react'
import { useActivePack } from './ActivePackContext'
import { UpdateBanner } from './UpdateBanner'
import { Icon, type IconName } from './icons'

/** The four top-level screens. */
export type TabId = 'practice' | 'letters' | 'foundations' | 'dashboard'

const TABS: { id: TabId; label: string; icon: IconName }[] = [
  { id: 'practice', label: 'תרגול', icon: 'practice' },
  { id: 'letters', label: 'אותיות', icon: 'letters' },
  { id: 'foundations', label: 'יסודות', icon: 'foundations' },
  { id: 'dashboard', label: 'התקדמות', icon: 'progress' },
]

interface TabScreenProps {
  active: TabId
  onSelect: (tab: TabId) => void
  children: ReactNode
}

/** A top-level screen with the fixed bar below it. Drills are never inside one. */
export function TabScreen({ active, onSelect, children }: TabScreenProps) {
  const { copyL1 } = useActivePack().scriptSystem
  return (
    <div className="above-bottom-nav flex flex-1 flex-col">
      {children}
      <UpdateBanner />
      <nav
        aria-label="ניווט ראשי"
        data-bottom-nav
        className="px-safe pb-safe fixed inset-x-0 bottom-0 z-20 h-(--bottom-nav-space) border-t border-line bg-elevated"
      >
        <ul className="mx-auto grid h-full max-w-md grid-cols-4">
          {TABS.map(({ id, label, icon }) => (
            <li key={id} className="grid">
              <button
                type="button"
                aria-current={id === active ? 'page' : undefined}
                onClick={() => onSelect(id)}
                className="group touch-target flex flex-col items-center justify-center gap-0.5 rounded-xl text-xs text-muted transition-colors duration-140 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent aria-[current=page]:font-bold aria-[current=page]:text-accent"
              >
                <span className="rounded-full px-4 py-0.5 transition-colors duration-140 group-active:bg-tint group-aria-[current=page]:bg-tint">
                  <Icon name={icon} />
                </span>
                {(id === 'letters' && copyL1?.tabL1) || label}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}

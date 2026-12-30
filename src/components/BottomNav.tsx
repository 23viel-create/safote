import type { ReactNode } from 'react'
import { TargetText } from './TargetText'
import { UpdateBanner } from './UpdateBanner'
import { Icon, type IconName } from './icons'
import { useLanguageInfo } from './useLanguageInfo'

/** The four top-level screens. */
export type TabId = 'practice' | 'letters' | 'foundations' | 'dashboard'

/** The letters tab shows a letter of the active language instead of an icon. */
const TABS: { id: TabId; label: string; icon?: IconName }[] = [
  { id: 'practice', label: 'מסך ראשי', icon: 'home' },
  { id: 'letters', label: 'אותיות' },
  { id: 'foundations', label: 'יסודות', icon: 'foundations' },
  { id: 'dashboard', label: 'מסך אישי', icon: 'user' },
]

interface TabScreenProps {
  active: TabId
  onSelect: (tab: TabId) => void
  /** The bar on top, the same on every tab. */
  header: ReactNode
  children: ReactNode
}

/** A top-level screen with the fixed bar below it. Drills are never inside one. */
export function TabScreen({ active, onSelect, header, children }: TabScreenProps) {
  const { scriptGlyph, scriptTabLabel } = useLanguageInfo()
  return (
    <div className="above-bottom-nav flex flex-1 flex-col">
      {header}
      <div key={active} className="animate-enter flex flex-1 flex-col">
        {children}
      </div>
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
                className="group touch-target flex flex-col items-center justify-center gap-1 rounded-xl text-xs whitespace-nowrap text-muted transition-colors duration-140 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent aria-[current=page]:font-bold aria-[current=page]:text-lang"
              >
                <span className="grid h-7 w-14 place-items-center rounded-full transition-[background-color,transform] duration-160 group-active:scale-[0.98] group-active:bg-tint group-aria-[current=page]:bg-lang-tint">
                  {icon ? (
                    <Icon name={icon} />
                  ) : (
                    <span aria-hidden="true" data-script-glyph className="flex h-7 items-center text-xl leading-none font-semibold">
                      <TargetText>{scriptGlyph}</TargetText>
                    </span>
                  )}
                </span>
                {(id === 'letters' && scriptTabLabel) || label}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}

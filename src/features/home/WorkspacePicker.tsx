import { useState } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { Icon } from '../../components/icons'
import { LanguageDialog } from './LanguageDialog'

/** Shows the active language, and switches the whole workspace to another one. */
export function WorkspacePicker() {
  const { displayNameL1 } = useActivePack()
  const [isOpen, setIsOpen] = useState(false)
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={`שפת הלימוד: ${displayNameL1}`}
        onClick={() => setIsOpen(true)}
        // The visible pill is slimmer than the area that can be pressed.
        className="touch-target focus-ring flex shrink-0 items-center rounded-full"
      >
        <span className="flex items-center gap-1 rounded-full border border-line bg-surface py-1.5 ps-3 pe-2 text-sm font-semibold whitespace-nowrap max-[359px]:ps-2 max-[359px]:pe-1">
          {displayNameL1}
          <Icon name="down" className="size-4 text-muted" />
        </span>
      </button>
      {isOpen && <LanguageDialog onClose={() => setIsOpen(false)} />}
    </>
  )
}

import { useState } from 'react'
import { LanguageFlag } from '../../components/LanguageFlag'
import { Icon } from '../../components/icons'
import { useLanguageInfo } from '../../components/useLanguageInfo'
import { LanguageDialog } from './LanguageDialog'

/** The flag of the active language. It switches the whole workspace to another one. */
export function WorkspacePicker() {
  const { displayNameL1, flagId } = useLanguageInfo()
  const [isOpen, setIsOpen] = useState(false)
  const label = `שפה פעילה: ${displayNameL1} — החלפת שפה`
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={label}
        title={label}
        onClick={() => setIsOpen(true)}
        className="touch-target pressable focus-ring -ms-1.5 flex shrink-0 items-center gap-1 rounded-xl px-1.5 active:bg-tint"
      >
        <LanguageFlag flagId={flagId} className="size-7" />
        <Icon name="down" className="size-4 text-muted" />
      </button>
      {isOpen && <LanguageDialog onClose={() => setIsOpen(false)} />}
    </>
  )
}

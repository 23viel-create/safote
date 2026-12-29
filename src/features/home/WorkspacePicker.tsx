import { useEffect, useRef, useState } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { Icon } from '../../components/icons'
import { listLanguagePacks } from '../../languages'
import { usePreferences } from '../settings/PreferencesContext'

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
        className="touch-target focus-ring -my-2 flex items-center rounded-full"
      >
        <span className="flex items-center gap-1 rounded-full border border-line bg-surface py-1 ps-3 pe-2 text-sm whitespace-nowrap max-[359px]:ps-2 max-[359px]:pe-1 max-[359px]:text-xs">
          {displayNameL1}
          <Icon name="down" className="size-4 text-muted" />
        </span>
      </button>
      {isOpen && <WorkspaceDialog onClose={() => setIsOpen(false)} />}
    </>
  )
}

function WorkspaceDialog({ onClose }: { onClose: () => void }) {
  const { pairId: activeId } = useActivePack()
  const { setActivePairId } = usePreferences()
  const packs = listLanguagePacks()
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  const choose = (pairId: string) => {
    onClose()
    if (pairId !== activeId) setActivePairId(pairId)
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="workspace-heading"
      onClose={onClose}
      className="mx-auto mt-auto mb-0 w-full max-w-md rounded-t-2xl bg-elevated p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-ink backdrop:bg-black/50"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 id="workspace-heading" className="text-xl font-bold">
          איזו שפה לומדים?
        </h2>
        <button
          type="button"
          onClick={onClose}
          className="touch-target focus-ring text-sm text-accent"
        >
          סגירה
        </button>
      </div>
      <p className="mt-1 text-sm text-muted">
        לכל שפה רמה, מילים ותוכנית משלה. מעבר לשפה אחרת לא משנה דבר בשפה הזאת.
      </p>
      <ul className="mt-4 flex flex-col gap-2">
        {packs.map(({ pairId, displayNameL1 }) => (
          <li key={pairId}>
            <button
              type="button"
              aria-pressed={pairId === activeId}
              onClick={() => choose(pairId)}
              className="touch-target pressable focus-ring flex w-full items-center justify-between rounded-xl border border-line bg-surface px-4 py-3 text-start font-semibold aria-pressed:border-accent"
            >
              {displayNameL1}
              {pairId === activeId && <Icon name="check" className="size-5 text-accent" />}
            </button>
          </li>
        ))}
      </ul>
      {packs.length === 1 && (
        <p className="mt-3 text-sm text-muted">שפות נוספות יופיעו כאן כשיתווספו.</p>
      )}
    </dialog>
  )
}

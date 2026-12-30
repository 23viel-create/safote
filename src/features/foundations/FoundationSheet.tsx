import { useEffect, useRef } from 'react'
import { MixedText } from '../../components/MixedText'
import { CloseButton, PrimaryButton } from '../../components/buttons'
import type { FoundationCard } from '../../languages'
import { FoundationReference } from './FoundationReference'

/** A card opened from within a drill. The drill waits underneath, exactly as it was. */
export function FoundationSheet({ card, onClose }: { card: FoundationCard; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="sheet-heading"
      onClose={onClose}
      className="mx-auto mt-auto mb-0 max-h-[88dvh] w-full max-w-md flex-col rounded-t-2xl bg-elevated text-ink backdrop:bg-black/50 open:flex"
    >
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5">
        <div className="mb-2 flex items-start justify-between gap-3">
          <h2 id="sheet-heading" className="text-xl font-bold">
            <MixedText>{card.titleL1}</MixedText>
          </h2>
          <CloseButton onClick={onClose} className="-mt-2 -me-2 shrink-0" />
        </div>
        <FoundationReference card={card} />
      </div>
      <div className="border-t border-line px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <PrimaryButton className="w-full" onClick={onClose}>
          חזרה לתרגול
        </PrimaryButton>
      </div>
    </dialog>
  )
}

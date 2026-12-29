import { useEffect, useRef } from 'react'
import { MixedText } from '../../components/MixedText'
import { PrimaryButton } from '../../components/buttons'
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
        <h2 id="sheet-heading" className="mb-2 text-xl font-bold">
          <MixedText>{card.titleL1}</MixedText>
        </h2>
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

interface ScreenHeaderProps {
  title: string
  closeLabel: string
  /** No button without it. */
  onClose?: () => void
}

export function ScreenHeader({ title, closeLabel, onClose }: ScreenHeaderProps) {
  return (
    <header className="flex min-h-18 items-center justify-between gap-3 py-3">
      <h1 className="font-bold">{title}</h1>
      {onClose && (
        <button type="button" onClick={onClose} className="touch-target text-sm text-accent">
          {closeLabel}
        </button>
      )}
    </header>
  )
}

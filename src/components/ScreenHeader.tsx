import type { ReactNode } from 'react'
import { IconButton } from './buttons'
import { Icon } from './icons'

interface ScreenHeaderProps {
  title: string
  closeLabel?: string
  /** No back button without it. */
  onClose?: () => void
  /** 0..1, shown as a hairline. */
  progress?: number
  /** Shown at the far end. */
  action?: ReactNode
}

export function ScreenHeader({ title, closeLabel, onClose, progress, action }: ScreenHeaderProps) {
  return (
    <header className="mb-4">
      <div className="flex h-14 items-center gap-1">
        {onClose && (
          <IconButton aria-label={closeLabel ?? 'חזרה'} onClick={onClose} className="-ms-3">
            <Icon name="back" />
          </IconButton>
        )}
        <h1 className="min-w-0 truncate font-semibold">{title}</h1>
        {action && <div className="ms-auto -me-3 flex shrink-0 items-center">{action}</div>}
      </div>
      {progress !== undefined && (
        <div
          role="progressbar"
          aria-label="התקדמות"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
          className="-mx-5 h-0.5 bg-line"
        >
          <div
            className="h-full bg-accent transition-[width] duration-160 ease-out"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
      )}
    </header>
  )
}

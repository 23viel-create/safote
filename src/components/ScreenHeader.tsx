import type { ReactNode } from 'react'
import { LanguageFlag } from './LanguageFlag'
import { CloseButton, IconButton } from './buttons'
import { Icon } from './icons'
import { useLanguageInfo } from './useLanguageInfo'

interface ScreenHeaderProps {
  title: string
  closeLabel?: string
  /** No way out here without it. */
  onClose?: () => void
  /** 0..1. An exercise shows it in place of the title, and is left with ✕ rather than Back. */
  progress?: number
  /** Shown at the far end. */
  action?: ReactNode
}

/** Top of every screen that is not a tab. The flag tells which language this is. */
export function ScreenHeader({ title, closeLabel, onClose, progress, action }: ScreenHeaderProps) {
  const { flagId } = useLanguageInfo()
  const isExercise = progress !== undefined
  return (
    <header className="mb-3 flex h-16 items-center gap-2">
      {onClose &&
        (isExercise ? (
          <CloseButton label={closeLabel ?? 'יציאה'} onClick={onClose} className="-ms-3" />
        ) : (
          <IconButton aria-label={closeLabel ?? 'חזרה'} onClick={onClose} className="-ms-3">
            <Icon name="back" />
          </IconButton>
        ))}
      <h1 className={isExercise ? 'sr-only' : 'min-w-0 truncate text-lg font-bold'}>{title}</h1>
      {isExercise && (
        <div
          role="progressbar"
          aria-label="התקדמות"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
          className="h-2.5 min-w-0 flex-1 overflow-hidden rounded-full bg-line"
        >
          <div
            className="h-full rounded-full bg-lang transition-[width] duration-200 ease-out"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
      )}
      <div className="ms-auto flex shrink-0 items-center gap-1">
        <LanguageFlag flagId={flagId} />
        {action && <div className="-me-3 flex items-center">{action}</div>}
      </div>
    </header>
  )
}

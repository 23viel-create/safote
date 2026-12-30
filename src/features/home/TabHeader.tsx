import { IconButton } from '../../components/buttons'
import { Icon } from '../../components/icons'
import { useCoach } from '../learner/useCoach'
import { WorkspacePicker } from './WorkspacePicker'

interface TabHeaderProps {
  onOpenProgress: () => void
  onOpenSettings: () => void
}

/** The same on all four tabs: language, stage and settings. */
export function TabHeader({ onOpenProgress, onOpenSettings }: TabHeaderProps) {
  const { currentStage, nextStage } = useCoach().snapshot
  return (
    <div data-tab-header className="flex h-16 items-center gap-2">
      <WorkspacePicker />
      <button
        type="button"
        onClick={onOpenProgress}
        className="touch-target pressable focus-ring flex items-center rounded-full"
      >
        {/* The visible pill is slimmer than the area that can be pressed. */}
        <span className="rounded-full bg-lang-tint px-3 py-1 text-sm font-semibold text-lang tabular-nums">
          שלב {currentStage}
        </span>
        <span className="sr-only">
          {nextStage === null ? ', השלב האחרון' : ''}, למסך האישי
        </span>
      </button>
      <IconButton aria-label="הגדרות" onClick={onOpenSettings} className="ms-auto -me-3 shrink-0">
        <Icon name="settings" />
      </IconButton>
    </div>
  )
}

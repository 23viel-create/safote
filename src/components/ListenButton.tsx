import { PlayingBars } from './PlayingBars'
import { Icon } from './icons'

interface ListenButtonProps {
  isPlaying: boolean
  /** The recording did not start by itself, so this press is the first one. */
  hasFailed: boolean
  onListen: () => void
  size?: 'medium' | 'large'
}

const SIZES = {
  medium: { button: 'size-24 gap-2', bars: 'h-7', icon: 'size-5' },
  large: { button: 'size-32 gap-3', bars: 'h-9', icon: 'size-6' },
}

/** The round button at the center of a listening exercise. */
export function ListenButton({ isPlaying, hasFailed, onListen, size = 'large' }: ListenButtonProps) {
  const label = hasFailed ? 'להשמיע' : 'להשמיע שוב'
  const { button, bars, icon } = SIZES[size]
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onListen}
      className={`pressable focus-ring card flex flex-col items-center justify-center rounded-full active:bg-tint ${button}`}
    >
      <PlayingBars isPlaying={isPlaying} className={bars} />
      <Icon name={hasFailed ? 'play' : 'replay'} className={`${icon} text-muted`} />
    </button>
  )
}

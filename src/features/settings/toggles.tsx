import { IconButton } from '../../components/buttons'
import { Icon } from '../../components/icons'
import { usePreferences } from './PreferencesContext'

export function SoundToggle() {
  const { isSoundOn, setSoundOn } = usePreferences()
  return (
    <IconButton
      aria-label="צלילי ממשק"
      aria-pressed={isSoundOn}
      onClick={() => setSoundOn(!isSoundOn)}
    >
      <Icon name={isSoundOn ? 'soundOn' : 'soundOff'} />
    </IconButton>
  )
}

/** One switch, shown in the settings and on the progress screen. */
export function AdvancedModeSwitch() {
  const { advancedMetricsMode, setAdvancedMetricsMode } = usePreferences()
  return (
    <Switch
      title="מצב מתקדם (נתונים יבשים)"
      note="מדדים גולמיים וספים מדויקים"
      isOn={advancedMetricsMode}
      onChange={setAdvancedMetricsMode}
    />
  )
}

/** Whether the browser's own recognizer may check spoken words. */
export function SpeechCheckSwitch() {
  const { isSpeechCheckOnline, setSpeechCheckOnline } = usePreferences()
  return (
    <Switch
      title="זיהוי מילים בדיבור"
      note="דרך שירות של הדפדפן, כשיש רשת. ההקלטה עשויה להישלח אליו. בלי זה הבדיקה נעשית רק במכשיר, לפי קצב ואורך."
      isOn={isSpeechCheckOnline}
      onChange={setSpeechCheckOnline}
    />
  )
}

export function StoryIntroSwitch() {
  const { isStoryIntroSkipped, setStoryIntroSkipped } = usePreferences()
  return (
    <Switch
      title="הסבר לפני סיפור"
      note="כרטיס קצר לפני המעבר הראשון"
      isOn={!isStoryIntroSkipped}
      onChange={(isOn) => setStoryIntroSkipped(!isOn)}
    />
  )
}

function Switch({
  title,
  note,
  isOn,
  onChange,
}: {
  title: string
  note: string
  isOn: boolean
  onChange: (isOn: boolean) => void
}) {
  return (
    <label className="touch-target flex cursor-pointer items-center justify-between gap-3">
      <span>
        <span className="block font-semibold">{title}</span>
        <span className="block text-sm text-muted">{note}</span>
      </span>
      <input
        type="checkbox"
        role="switch"
        checked={isOn}
        onChange={(event) => onChange(event.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className="relative h-7 w-12 shrink-0 rounded-full border-2 border-edge bg-elevated outline-offset-2 transition-colors duration-140 peer-checked:border-accent peer-checked:bg-accent peer-focus-visible:outline-2 peer-focus-visible:outline-accent after:absolute after:start-1 after:top-1 after:size-4 after:rounded-full after:bg-edge after:transition-transform after:duration-140 peer-checked:after:translate-x-5 peer-checked:after:bg-on-accent rtl:peer-checked:after:-translate-x-5"
      />
    </label>
  )
}

import { useState } from 'react'
import { MascotMonkey } from '../../components/MascotMonkey'
import { PrimaryButton } from '../../components/buttons'
import { usePreferences } from '../settings/PreferencesContext'

/** What the exercise is good for, before the first pass. Can be left out for the next times. */
export function StoryIntro({ onStart }: { onStart: () => void }) {
  const { setStoryIntroSkipped } = usePreferences()
  const [isLast, setIsLast] = useState(false)
  return (
    <section
      data-story-intro
      className="flex flex-1 flex-col items-center justify-center gap-5 text-center"
    >
      <MascotMonkey mood="idle_guide" className="size-32" />
      <h2 className="text-2xl font-bold">קוראים סיפור ביחד</h2>
      <p className="card max-w-sm rounded-3xl p-5 text-lg leading-relaxed">
        קוראים את המילים יחד עם הקריין כדי שהמוח יחבר צליל למילה ויאיץ קריאה ואוצר מילים. 3 מעברים
        קצרים, ובסוף 3 בדיקות הבנה.
      </p>
      <PrimaryButton
        className="w-full max-w-sm text-lg"
        onClick={() => {
          if (isLast) setStoryIntroSkipped(true)
          onStart()
        }}
      >
        יאללה, מתחילים
      </PrimaryButton>
      <label className="touch-target flex cursor-pointer items-center gap-2.5 text-sm text-muted">
        <input
          type="checkbox"
          checked={isLast}
          onChange={(event) => setIsLast(event.target.checked)}
          className="size-5 accent-(--accent)"
        />
        דלג על ההסבר בפעמים הבאות
      </label>
    </section>
  )
}

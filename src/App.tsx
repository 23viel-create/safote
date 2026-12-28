import { useState } from 'react'
import { useActivePack } from './components/ActivePackContext'
import { TargetText } from './components/TargetText'
import type { SessionMode } from './engine/types'
import { type StorageHealth, useStorageHealth } from './features/shell/useStorageHealth'
import { aiService } from './platform'

// Ranges use a hyphen: an en dash would display reversed (2–1) in RTL text.
const MODES: { mode: SessionMode; title: string; detail: string }[] = [
  { mode: 'full', title: 'מסלול מלא', detail: '15 דק׳' },
  { mode: 'receptive_only', title: 'יום רגוע', detail: 'קריאה והאזנה, 5-7 דק׳' },
  { mode: 'micro', title: 'רק רגע', detail: '1-2 דק׳' },
]

const BLOCKS: Record<SessionMode, { title: string; detail: string }[]> = {
  full: [
    { title: 'חימום', detail: 'שליפה פעילה · 3 דק׳' },
    { title: 'קריאה חוזרת', detail: 'טקסט מלא בצירופים, בליווי שמע · 7 דק׳' },
    { title: 'חזרה בקול', detail: 'משפטים קצרים בעקבות הקלטה · 2 דק׳' },
    { title: 'דיבור בסבבים', detail: 'אותו סיפור, בכל פעם בפחות זמן · 3 דק׳' },
  ],
  receptive_only: [
    { title: 'קריאה בצירופים', detail: 'טקסט מלא בליווי שמע' },
    { title: 'האזנה חוזרת', detail: 'אותו קטע, בלי משימות' },
  ],
  micro: [{ title: 'תרגול בזק', detail: 'כמה מילים או הבחנה בין צלילים' }],
}

const HEALTH: Record<StorageHealth, { text: string; dot: string }> = {
  checking: { text: 'בודק אחסון מקומי…', dot: 'bg-muted' },
  ready: { text: 'האחסון המקומי מוכן', dot: 'bg-accent' },
  unavailable: { text: 'האחסון המקומי אינו זמין. ההתקדמות לא תישמר.', dot: 'bg-alert' },
}

export default function App() {
  const pack = useActivePack()
  const health = useStorageHealth()
  const [mode, setMode] = useState<SessionMode>('full')

  return (
    <div className="px-safe pt-safe pb-safe mx-auto flex min-h-dvh max-w-md flex-col bg-surface">
      <header className="flex flex-wrap items-center justify-between gap-3 py-5">
        <h1 className="text-xl font-bold">
          שפות — <bdi lang="en">Safote</bdi>
        </h1>
        <span className="rounded-full bg-tint px-3 py-1 text-sm text-accent">
          {pack.displayNameL1}
        </span>
      </header>

      <main className="flex flex-1 flex-col gap-8 pb-8">
        <fieldset>
          <legend className="mb-3 font-semibold">איך היום?</legend>
          <div className="grid grid-cols-3 gap-2">
            {MODES.map((option) => (
              <label
                key={option.mode}
                className="touch-target flex cursor-pointer flex-col rounded-xl border border-line px-3 py-3 has-checked:border-accent has-checked:bg-tint has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
              >
                <input
                  type="radio"
                  name="session-mode"
                  className="sr-only"
                  checked={mode === option.mode}
                  onChange={() => setMode(option.mode)}
                />
                <span className="font-semibold">{option.title}</span>
                <span className="text-sm text-muted">{option.detail}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <section aria-labelledby="blocks-heading">
          <h2 id="blocks-heading" className="mb-1 font-semibold">
            מה בתוכנית
          </h2>
          <ul className="divide-y divide-line">
            {BLOCKS[mode].map((block) => (
              <li key={block.title} className="flex items-center justify-between gap-4 py-3">
                <div>
                  <p>{block.title}</p>
                  <p className="text-sm text-muted">{block.detail}</p>
                </div>
                <span className="shrink-0 text-sm text-muted">בקרוב</span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="sample-heading">
          <h2 id="sample-heading" className="mb-2 font-semibold">
            משפט לדוגמה
          </h2>
          <TargetText as="p" className="border-s-2 border-accent ps-4 text-lg leading-relaxed">
            Take your time, and read it again.
          </TargetText>
          <p className="mt-3 text-muted">
            הביטוי <TargetText className="text-ink">“take your time!”</TargetText> פירושו: בלי לחץ.
          </p>
        </section>
      </main>

      <footer role="status" className="border-t border-line py-4 text-sm text-muted">
        <p className="flex items-center gap-2">
          <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ${HEALTH[health].dot}`} />
          {HEALTH[health].text}
        </p>
        {health === 'ready' && aiService === null && <p>מצב אופליין פעיל (ללא מפתח AI)</p>}
      </footer>
    </div>
  )
}

import { type ReactNode, useState } from 'react'
import { HomeScreen } from './features/home/HomeScreen'
import { LearnerProvider } from './features/learner/LearnerContext'
import { type Launch, SessionScreen } from './features/session/SessionScreen'

function Notice({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="m-auto text-center text-muted">
      {children}
    </p>
  )
}

export default function App() {
  const [launch, setLaunch] = useState<Launch | null>(null)

  return (
    <div className="px-safe pt-safe pb-safe mx-auto flex min-h-dvh max-w-md flex-col bg-surface">
      <LearnerProvider
        loading={<Notice>טוען…</Notice>}
        failure={
          <Notice>
            האחסון במכשיר אינו זמין, ולכן אי אפשר לשמור התקדמות. נסו לצאת ממצב גלישה פרטית.
          </Notice>
        }
      >
        {launch ? (
          <SessionScreen launch={launch} onExit={() => setLaunch(null)} />
        ) : (
          <HomeScreen onLaunch={setLaunch} />
        )}
      </LearnerProvider>
    </div>
  )
}

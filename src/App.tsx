import { type ReactNode, useEffect, useState } from 'react'
import { HomeScreen } from './features/home/HomeScreen'
import { LearnerProvider } from './features/learner/LearnerContext'
import { type Launch, SessionScreen } from './features/session/SessionScreen'
import { SettingsDrawer } from './features/settings/SettingsDrawer'
import { navigationService } from './platform'

/** Everything above Home. Each one is a history entry, so Back always returns to Home. */
type Route = { screen: 'session'; launch: Launch } | { screen: 'settings' }

const currentRoute = () => navigationService.current() as Route | null

function Notice({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="m-auto text-center text-muted">
      {children}
    </p>
  )
}

export default function App() {
  const [route, setRoute] = useState<Route | null>(null)

  useEffect(() => navigationService.subscribe(() => setRoute(currentRoute())), [])

  const open = (next: Route) => {
    navigationService.push(next)
    setRoute(next)
  }

  const goHome = () => {
    // Rendering Home at once removes the button, so a double tap cannot go back twice.
    setRoute(null)
    navigationService.back()
  }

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
        {route?.screen === 'session' ? (
          <SessionScreen launch={route.launch} onExit={goHome} />
        ) : (
          <HomeScreen
            onLaunch={(launch) => open({ screen: 'session', launch })}
            onOpenSettings={() => open({ screen: 'settings' })}
          />
        )}
        {route?.screen === 'settings' && <SettingsDrawer onClose={goHome} />}
      </LearnerProvider>
    </div>
  )
}

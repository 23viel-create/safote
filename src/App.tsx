import { type ReactNode, useEffect, useRef, useState } from 'react'
import { CustomPassages } from './features/customPassage/CustomPassages'
import { DashboardScreen } from './features/dashboard/DashboardScreen'
import { HomeScreen } from './features/home/HomeScreen'
import { useLearner } from './features/learner/LearnerContext'
import { WorkspaceProvider } from './features/learner/WorkspaceProvider'
import { Diagnostic } from './features/onboarding/Diagnostic'
import { WeeklyProbe } from './features/probe/WeeklyProbe'
import { type Launch, SessionScreen } from './features/session/SessionScreen'
import { PreferencesProvider } from './features/settings/PreferencesContext'
import { SettingsDrawer } from './features/settings/SettingsDrawer'
import { useTapFeedback } from './features/shared/useTapFeedback'
import { navigationService } from './platform'

/** Everything above Home. Each one is a history entry, so Back leads down to Home. */
type Route =
  | { screen: 'session'; launch: Launch }
  | { screen: 'settings' | 'diagnostic' | 'probe' | 'dashboard' | 'customPassages' }

const currentRoute = () => navigationService.current() as Route | null

function Notice({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="m-auto text-center text-muted">
      {children}
    </p>
  )
}

export default function App() {
  const giveTapFeedback = useTapFeedback()
  return (
    <div
      onClick={giveTapFeedback}
      className="px-safe pt-safe pb-safe mx-auto flex min-h-dvh max-w-md flex-col"
    >
      <PreferencesProvider>
        <WorkspaceProvider
          loading={<Notice>טוען…</Notice>}
          failure={
            <Notice>
              האחסון במכשיר אינו זמין, ולכן אי אפשר לשמור התקדמות. נסו לצאת ממצב גלישה פרטית.
            </Notice>
          }
        >
          <Screens />
        </WorkspaceProvider>
      </PreferencesProvider>
    </div>
  )
}

function Screens() {
  const { isOnboarded, completeOnboarding, probes } = useLearner()
  const [route, setRoute] = useState<Route | null>(null)
  /** Going back is asynchronous, so a double tap must not go back twice. */
  const isLeavingRef = useRef(false)

  useEffect(
    () =>
      navigationService.subscribe(() => {
        isLeavingRef.current = false
        setRoute(currentRoute())
      }),
    [],
  )

  const open = (next: Route) => {
    navigationService.push(next)
    setRoute(next)
  }

  const goBack = () => {
    if (isLeavingRef.current) return
    isLeavingRef.current = true
    navigationService.back()
  }

  const measure = () => open({ screen: probes.length === 0 ? 'diagnostic' : 'probe' })
  const startFirstSession = () => {
    // Replaces the diagnostic, so that Back leads home.
    navigationService.replace({ screen: 'session', launch: { mode: 'micro' } } satisfies Route)
    setRoute(currentRoute())
  }
  const openCustomPassages = () => open({ screen: 'customPassages' })

  switch (route?.screen) {
    case 'session':
      return <SessionScreen launch={route.launch} onExit={goBack} />
    case 'diagnostic':
      return <Diagnostic exitLabel="לא עכשיו" onExit={goBack} onDone={startFirstSession} />
    case 'probe':
      return <WeeklyProbe onClose={goBack} />
    case 'dashboard':
      return (
        <DashboardScreen
          onClose={goBack}
          onMeasure={measure}
          onOpenCustomPassages={openCustomPassages}
        />
      )
    case 'customPassages':
      return <CustomPassages onClose={goBack} />
  }

  if (!isOnboarded) {
    return (
      <Diagnostic
        exitLabel="דלג להתחלה מהירה"
        onExit={completeOnboarding}
        onDone={() => {
          completeOnboarding()
          open({ screen: 'session', launch: { mode: 'micro' } })
        }}
      />
    )
  }

  return (
    <>
      <HomeScreen
        onLaunch={(launch) => open({ screen: 'session', launch })}
        onMeasure={measure}
        onOpenDashboard={() => open({ screen: 'dashboard' })}
        onOpenCustomPassages={openCustomPassages}
        onOpenSettings={() => open({ screen: 'settings' })}
      />
      {route?.screen === 'settings' && <SettingsDrawer onClose={goBack} />}
    </>
  )
}

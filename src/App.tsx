import { type ReactNode, useEffect, useRef, useState } from 'react'
import { CustomPassages } from './features/customPassage/CustomPassages'
import { DashboardScreen } from './features/dashboard/DashboardScreen'
import { FoundationScreen } from './features/foundations/FoundationScreen'
import { FoundationSheet } from './features/foundations/FoundationSheet'
import { FoundationsScreen } from './features/foundations/FoundationsScreen'
import { HomeScreen } from './features/home/HomeScreen'
import { useLearner } from './features/learner/LearnerContext'
import { WorkspaceProvider } from './features/learner/WorkspaceProvider'
import { Diagnostic } from './features/onboarding/Diagnostic'
import { WeeklyProbe } from './features/probe/WeeklyProbe'
import { type Launch, SessionScreen } from './features/session/SessionScreen'
import { PreferencesProvider } from './features/settings/PreferencesContext'
import { SettingsDrawer } from './features/settings/SettingsDrawer'
import { useTapFeedback } from './features/shared/useTapFeedback'
import { TrackScreen } from './features/tracks/TrackScreen'
import type { TrackId } from './engine/types'
import { navigationService } from './platform'

/** Everything above Home. Each one is a history entry, so Back leads down to Home. */
type Route =
  /** `sheetCardId`: a foundation card over the running session. */
  | { screen: 'session'; launch: Launch; sheetCardId?: string }
  | { screen: 'track'; trackId: TrackId }
  | { screen: 'foundation'; cardId: string }
  | { screen: 'foundations' | 'settings' | 'diagnostic' | 'probe' | 'dashboard' | 'customPassages' }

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
  const { isOnboarded, completeOnboarding, probes, seed } = useLearner()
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

  const replace = (next: Route) => {
    navigationService.replace(next)
    setRoute(next)
  }

  const measure = () => open({ screen: probes.length === 0 ? 'diagnostic' : 'probe' })
  // Replaces the diagnostic, so that Back leads home.
  const startFirstSession = () => replace({ screen: 'session', launch: { mode: 'micro' } })
  const openCard = (cardId: string) => open({ screen: 'foundation', cardId })
  const openTrack = (trackId: TrackId) => open({ screen: 'track', trackId })
  const openCustomPassages = () => open({ screen: 'customPassages' })

  switch (route?.screen) {
    case 'session': {
      const sheetCard = seed.foundations.find(({ id }) => id === route.sheetCardId)
      return (
        <>
          <SessionScreen
            launch={route.launch}
            onExit={goBack}
            onOpenCard={(sheetCardId) => open({ ...route, sheetCardId })}
          />
          {sheetCard && <FoundationSheet card={sheetCard} onClose={goBack} />}
        </>
      )
    }
    case 'track': {
      const { trackId } = route
      return (
        <TrackScreen
          trackId={trackId}
          onPractice={() =>
            open({ screen: 'session', launch: { mode: 'micro', track: trackId } })
          }
          onOpenCard={openCard}
          onClose={goBack}
        />
      )
    }
    case 'foundations':
      return <FoundationsScreen onOpenCard={openCard} onClose={goBack} />
    case 'foundation':
      return (
        <FoundationScreen
          key={route.cardId}
          cardId={route.cardId}
          // Cards follow each other in one place, so Back always leads to the list.
          onOpenCard={(cardId) => replace({ screen: 'foundation', cardId })}
          onClose={goBack}
        />
      )
    case 'diagnostic':
      return <Diagnostic exitLabel="לא עכשיו" onExit={goBack} onDone={startFirstSession} />
    case 'probe':
      return <WeeklyProbe onClose={goBack} />
    case 'dashboard':
      return (
        <DashboardScreen
          onClose={goBack}
          onMeasure={measure}
          onOpenTrack={openTrack}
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
        onOpenTrack={openTrack}
        onOpenFoundations={() => open({ screen: 'foundations' })}
        onOpenDashboard={() => open({ screen: 'dashboard' })}
        onOpenCustomPassages={openCustomPassages}
        onOpenSettings={() => open({ screen: 'settings' })}
      />
      {route?.screen === 'settings' && <SettingsDrawer onClose={goBack} />}
    </>
  )
}

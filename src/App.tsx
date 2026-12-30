import { type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { useActivePack } from './components/ActivePackContext'
import { type TabId, TabScreen } from './components/BottomNav'
import { PrimaryButton } from './components/buttons'
import { CustomPassages } from './features/customPassage/CustomPassages'
import { DashboardScreen } from './features/dashboard/DashboardScreen'
import { FoundationScreen } from './features/foundations/FoundationScreen'
import { FoundationSheet } from './features/foundations/FoundationSheet'
import { FoundationsScreen } from './features/foundations/FoundationsScreen'
import { HomeScreen } from './features/home/HomeScreen'
import { useLearner } from './features/learner/LearnerContext'
import { WorkspaceProvider } from './features/learner/WorkspaceProvider'
import { StageJumpScreen } from './features/assessments/StageJumpScreen'
import { Diagnostic } from './features/onboarding/Diagnostic'
import { LetterPractice, type LetterPracticeTarget } from './features/letters/LetterPractice'
import { LettersScreen } from './features/letters/LettersScreen'
import { SymbolSheet } from './features/letters/SymbolSheet'
import { WeeklyProbe } from './features/probe/WeeklyProbe'
import { type Launch, SessionScreen } from './features/session/SessionScreen'
import { ScaffoldProvider } from './features/scaffold/ScaffoldProvider'
import { PreferencesProvider } from './features/settings/PreferencesContext'
import { SettingsDrawer } from './features/settings/SettingsDrawer'
import { useTapFeedback } from './features/shared/useTapFeedback'
import { TrackScreen } from './features/tracks/TrackScreen'
import type { TrackId } from './engine/types'
import { appUpdateService, navigationService } from './platform'

/**
 * Everything above Home. Each one is a history entry, so Back leads down to Home. The tabs
 * `letters`, `foundations` and `dashboard` take each other's place, one step above Home.
 */
type Route =
  /** `sheetCardId`: a foundation card over the running session. */
  | { screen: 'session'; launch: Launch; sheetCardId?: string }
  | { screen: 'track'; trackId: TrackId }
  | { screen: 'foundation'; cardId: string }
  /** `symbolId`: its sheet over the grid. `isDetail`: opened from a track, so it leads back there. */
  | { screen: 'letters'; symbolId?: string; isDetail?: boolean }
  | { screen: 'letterPractice'; target: LetterPracticeTarget }
  | {
      screen:
        | 'foundations'
        | 'settings'
        | 'diagnostic'
        | 'probe'
        | 'stageJump'
        | 'dashboard'
        | 'customPassages'
    }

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
  // Nothing can be started in the moment before the reload, so that it never cuts practice short.
  const isUpdating =
    useSyncExternalStore(appUpdateService.subscribe, appUpdateService.getStatus) === 'applying'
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
          packFailure={
            <div role="alert" className="m-auto flex flex-col gap-4 text-center">
              <p className="text-muted">
                השפה הזאת לא נטענה. ייתכן שהאפליקציה התעדכנה בינתיים. ההתקדמות שמורה.
              </p>
              <PrimaryButton onClick={() => navigationService.reload()}>לפתוח מחדש</PrimaryButton>
            </div>
          }
        >
          <ScaffoldProvider>
            {isUpdating ? <Notice>מעדכנים את האפליקציה…</Notice> : <Screens />}
          </ScaffoldProvider>
        </WorkspaceProvider>
      </PreferencesProvider>
    </div>
  )
}

function Screens() {
  const { isOnboarded, completeOnboarding, probes, seed } = useLearner()
  const { symbols } = useActivePack().scriptSystem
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

  const openTab = (from: TabId, to: TabId) => {
    if (isLeavingRef.current) return
    if (from === to) window.scrollTo({ top: 0 })
    else if (to === 'practice') goBack()
    else if (from === 'practice') open({ screen: to })
    else replace({ screen: to })
  }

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
          onOpenLetters={() => open({ screen: 'letters', isDetail: true })}
          onClose={goBack}
        />
      )
    }
    case 'letters': {
      const symbol = symbols.find(({ id }) => id === route.symbolId)
      const { isDetail } = route
      const screen = (
        <LettersScreen
          onOpenSymbol={(symbolId) => open({ screen: 'letters', isDetail, symbolId })}
          onPractice={(groupId) => open({ screen: 'letterPractice', target: { groupId } })}
          onClose={isDetail ? goBack : undefined}
        />
      )
      return (
        <>
          {isDetail ? (
            screen
          ) : (
            <TabScreen active="letters" onSelect={(tab) => openTab('letters', tab)}>
              {screen}
            </TabScreen>
          )}
          {symbol && (
            <SymbolSheet
              symbol={symbol}
              // Takes the place of the sheet, so that Back leads to the grid.
              onPractice={() =>
                replace({ screen: 'letterPractice', target: { symbolId: symbol.id } })
              }
              onClose={goBack}
            />
          )}
        </>
      )
    }
    case 'letterPractice':
      return <LetterPractice target={route.target} onClose={goBack} />
    case 'stageJump':
      return (
        <StageJumpScreen
          // Takes the place of the test, so that Back leads home.
          onPractice={(track) =>
            replace({ screen: 'session', launch: { mode: 'micro', track } })
          }
          onClose={goBack}
        />
      )
    case 'foundations':
      return (
        <TabScreen active="foundations" onSelect={(tab) => openTab('foundations', tab)}>
          <FoundationsScreen onOpenCard={openCard} />
        </TabScreen>
      )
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
        <TabScreen active="dashboard" onSelect={(tab) => openTab('dashboard', tab)}>
          <DashboardScreen
            onMeasure={measure}
            onRediagnose={() => open({ screen: 'diagnostic' })}
            onOpenStageJump={() => open({ screen: 'stageJump' })}
            onOpenTrack={openTrack}
            onOpenCustomPassages={openCustomPassages}
          />
        </TabScreen>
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
      <TabScreen active="practice" onSelect={(tab) => openTab('practice', tab)}>
        <HomeScreen
          onLaunch={(launch) => open({ screen: 'session', launch })}
          onMeasure={measure}
          onOpenProgress={() => openTab('practice', 'dashboard')}
          onOpenCustomPassages={openCustomPassages}
          onOpenSettings={() => open({ screen: 'settings' })}
        />
      </TabScreen>
      {route?.screen === 'settings' && (
        <SettingsDrawer
          onRediagnose={() => replace({ screen: 'diagnostic' })}
          onClose={goBack}
        />
      )}
    </>
  )
}

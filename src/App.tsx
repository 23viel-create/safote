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
import { TabHeader } from './features/home/TabHeader'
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
  | {
      screen: 'session'
      launch: Launch
      sheetCardId?: string
      /** Counts sessions that follow each other in one place, so that each starts afresh. */
      run?: number
    }
  | { screen: 'track'; trackId: TrackId }
  | { screen: 'foundation'; cardId: string }
  /** `symbolId`: its sheet over the grid. `isDetail`: opened from a track, so it leads back there. */
  | { screen: 'letters'; symbolId?: string; isDetail?: boolean }
  | { screen: 'letterPractice'; target: LetterPracticeTarget }
  /** The settings lie over the tab that they were opened from. */
  | { screen: 'settings'; over: TabId }
  | {
      screen:
        | 'foundations'
        | 'diagnostic'
        | 'probe'
        | 'stageJump'
        | 'dashboard'
        | 'customPassages'
    }

const currentRoute = () => navigationService.current() as Route | null

/** The tab on screen, also below the settings; `null` on every other screen. */
function tabOf(route: Route | null): TabId | null {
  switch (route?.screen) {
    case undefined:
      return 'practice'
    case 'settings':
      return route.over
    case 'letters':
      return route.isDetail ? null : 'letters'
    case 'foundations':
    case 'dashboard':
      return route.screen
    default:
      return null
  }
}

/** A switch of language keeps the tab. Anything else there belongs to the other language. */
function initialRoute(): Route | null {
  const route = currentRoute()
  if (tabOf(route) === null) return null
  return route?.screen === 'letters' ? { screen: 'letters' } : route
}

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
  const [route, setRoute] = useState<Route | null>(initialRoute)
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

  const symbolSheet = (symbolId: string | undefined) => {
    const symbol = symbols.find(({ id }) => id === symbolId)
    return (
      symbol && (
        <SymbolSheet
          symbol={symbol}
          // Takes the place of the sheet, so that Back leads to the grid.
          onPractice={() => replace({ screen: 'letterPractice', target: { symbolId: symbol.id } })}
          onClose={goBack}
        />
      )
    )
  }
  const lettersScreen = (isDetail: boolean) => (
    <LettersScreen
      onOpenSymbol={(symbolId) =>
        open({ screen: 'letters', symbolId, ...(isDetail && { isDetail }) })
      }
      onPractice={(groupId) => open({ screen: 'letterPractice', target: { groupId } })}
      onClose={isDetail ? goBack : undefined}
    />
  )
  const tabContent = (tab: TabId) => {
    switch (tab) {
      case 'practice':
        return (
          <HomeScreen
            onLaunch={(launch) => open({ screen: 'session', launch })}
            onMeasure={measure}
            onOpenCustomPassages={openCustomPassages}
          />
        )
      case 'letters':
        return lettersScreen(false)
      case 'foundations':
        return <FoundationsScreen onOpenCard={openCard} />
      case 'dashboard':
        return (
          <DashboardScreen
            onMeasure={measure}
            onRediagnose={() => open({ screen: 'diagnostic' })}
            onOpenStageJump={() => open({ screen: 'stageJump' })}
            onOpenTrack={openTrack}
            onOpenCustomPassages={openCustomPassages}
          />
        )
    }
  }

  switch (route?.screen) {
    case 'session': {
      const sheetCard = seed.foundations.find(({ id }) => id === route.sheetCardId)
      return (
        <>
          <SessionScreen
            key={route.run ?? 0}
            launch={route.launch}
            onExit={goBack}
            onNext={(launch) => replace({ screen: 'session', launch, run: (route.run ?? 0) + 1 })}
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
    case 'letters':
      // Without `isDetail` it is a tab, below.
      if (!route.isDetail) break
      return (
        <>
          {lettersScreen(true)}
          {symbolSheet(route.symbolId)}
        </>
      )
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
    case 'customPassages':
      return <CustomPassages onClose={goBack} />
  }

  const tab = tabOf(route) ?? 'practice'
  return (
    <>
      {tab === 'practice' && !isOnboarded ? (
        <Diagnostic
          exitLabel="דלג להתחלה מהירה"
          onExit={completeOnboarding}
          onDone={() => {
            completeOnboarding()
            open({ screen: 'session', launch: { mode: 'micro' } })
          }}
        />
      ) : (
        <TabScreen
          active={tab}
          onSelect={(to) => openTab(tab, to)}
          header={
            <TabHeader
              onOpenProgress={() => openTab(tab, 'dashboard')}
              onOpenSettings={() => open({ screen: 'settings', over: tab })}
            />
          }
        >
          {tabContent(tab)}
        </TabScreen>
      )}
      {route?.screen === 'letters' && symbolSheet(route.symbolId)}
      {route?.screen === 'settings' && (
        <SettingsDrawer
          onRediagnose={() => replace({ screen: 'diagnostic' })}
          onClose={goBack}
        />
      )}
    </>
  )
}

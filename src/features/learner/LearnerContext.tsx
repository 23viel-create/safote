import {
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { createFoundationProgress } from '../../engine/foundations'
import { type HvptAccuracy, recordHvptAnswer } from '../../engine/hvpt'
import { createLetterProgress } from '../../engine/letters'
import type { PassageExposures } from '../../engine/probeSchedule'
import type {
  AssessmentRecord,
  CustomPassage,
  DailySessionLog,
  FoundationLessonProgress,
  LanguagePack,
  LetterProgress,
  LexicalUnit,
  ReadingPassage,
  SentencePatternProgress,
  SessionMode,
  WeeklyTransferProbe,
} from '../../engine/types'
import type { SeedPack } from '../../languages'
import { AI_KEY_SETTING, type AIService, createAIService, storageService } from '../../platform'
import { seedLearner } from './seedLearner'

interface LearnerData {
  units: readonly LexicalUnit[]
  /** Learned from an older pack that taught them. Never practiced again, and still counted. */
  retired: { units: readonly LexicalUnit[]; patterns: readonly SentencePatternProgress[] }
  /** Sentence patterns, in teaching order. */
  patterns: readonly SentencePatternProgress[]
  /** Foundation cards that were opened, practiced or marked as known. */
  foundations: readonly FoundationLessonProgress[]
  /** Symbols of the script that were introduced or tested out of. */
  letters: readonly LetterProgress[]
  /** Levels and attempts from checks; `null` before the first result worth keeping. */
  assessment: AssessmentRecord | null
  passages: readonly ReadingPassage[]
  probes: readonly WeeklyTransferProbe[]
  sessionLogs: readonly DailySessionLog[]
  hvptAccuracy: HvptAccuracy
  /** Chosen pace of the silent-reading pacer, in the pack's `readingSpeedUnit`. */
  pacerSpeed: number
  /** When each probe passage was last shown. */
  probeExposures: PassageExposures
  /** Verified texts generated for this learner, newest first. */
  customPassages: readonly CustomPassage[]
  /** The first-run diagnostic was completed or skipped. */
  isOnboarded: boolean
  /** `null` unless the user has saved a key of their own. */
  ai: AIService | null
}

const pacerSpeedSetting = (pairId: string) => `${pairId}:pacerSpeed`
const exposuresSetting = (pairId: string) => `${pairId}:probeExposures`
const customPassagesSetting = (pairId: string) => `${pairId}:customPassages`
const onboardedSetting = (pairId: string) => `${pairId}:isOnboarded`

export interface Learner extends LearnerData {
  seed: SeedPack
  /** A write failed, so progress may be missing after a reload. */
  hasSaveError: boolean
  /** Applies a pure update to the latest version of a unit and persists the result. */
  updateUnit(id: string, update: (unit: LexicalUnit) => LexicalUnit): void
  /** The same for a sentence pattern. */
  updatePattern(
    id: string,
    update: (pattern: SentencePatternProgress) => SentencePatternProgress,
  ): void
  /** The same for a foundation card, which gets a record on its first change. */
  updateFoundation(
    id: string,
    update: (progress: FoundationLessonProgress) => FoundationLessonProgress,
  ): void
  /** The same for a symbol of the script, which gets a record on its first change. */
  updateLetter(id: string, update: (progress: LetterProgress) => LetterProgress): void
  saveAssessment(record: AssessmentRecord): void
  recordHvpt(contrastId: string, isCorrect: boolean): void
  setPacerSpeed(speed: number): void
  saveProbe(probe: WeeklyTransferProbe): void
  markProbePassageShown(passageId: string, now: Date): void
  addCustomPassage(passage: CustomPassage): void
  completeOnboarding(): void
  /** Saves the key on this device only; `null` deletes it. */
  setAiKey(key: string | null): void
  /** @param stageBefore Position on the stage scale when the session began. */
  logSession(
    mode: SessionMode,
    completedBlocks: string[],
    startedAt: Date,
    stageBefore: number,
  ): void
}

const LearnerContext = createContext<Learner | null>(null)

export function useLearner(): Learner {
  const learner = useContext(LearnerContext)
  if (!learner) throw new Error('useLearner must be used inside LearnerProvider')
  return learner
}

async function loadLearner(
  { pairId, pacerSpeed: { initial } }: LanguagePack,
  seed: SeedPack,
): Promise<LearnerData> {
  await storageService.init()
  await seedLearner(storageService, pairId, seed, new Date())
  const { settings } = storageService
  const [
    units,
    storedPatterns,
    foundations,
    letters,
    assessment,
    passages,
    probes,
    sessionLogs,
    hvptAccuracy,
    pacerSpeed,
    probeExposures,
    customPassages,
    isOnboarded,
    aiKey,
  ] = await Promise.all([
    storageService.lexicalUnits.list(pairId),
    storageService.patterns.list(pairId),
    storageService.foundations.list(pairId),
    storageService.letters.list(pairId),
    storageService.trackFloors.get(pairId),
    storageService.passages.list(pairId),
    storageService.probes.list(pairId),
    storageService.sessionLogs.list(pairId),
    storageService.hvptAccuracy.get(pairId),
    settings.get<number>(pacerSpeedSetting(pairId)),
    settings.get<PassageExposures>(exposuresSetting(pairId)),
    settings.get<CustomPassage[]>(customPassagesSetting(pairId)),
    settings.get<boolean>(onboardedSetting(pairId)),
    settings.get<string>(AI_KEY_SETTING),
  ])
  const isInSeed = ({ id }: LexicalUnit) => seed.catalog[id] !== undefined
  return {
    units: units.filter(isInSeed),
    retired: {
      units: units.filter((unit) => !isInSeed(unit)),
      patterns: storedPatterns.filter(({ id }) => !seed.patterns.some((item) => item.id === id)),
    },
    // Storage sorts by id. A pattern that is no longer in the seed has no content to show.
    patterns: seed.patterns.flatMap(({ id }) => storedPatterns.find((p) => p.id === id) ?? []),
    foundations,
    letters,
    assessment,
    passages,
    probes,
    sessionLogs,
    hvptAccuracy,
    pacerSpeed: pacerSpeed ?? initial,
    probeExposures: probeExposures ?? {},
    customPassages: customPassages ?? [],
    // Someone who already practiced before the diagnostic existed is not a first-time user.
    isOnboarded: isOnboarded ?? (probes.length > 0 || sessionLogs.length > 0),
    ai: createAIService(aiKey ?? null),
  }
}

interface LearnerProviderProps {
  /** Content of the active language. */
  seed: SeedPack
  children: ReactNode
  loading: ReactNode
  /** Shown when local storage is unavailable. */
  failure: ReactNode
}

export function LearnerProvider({ seed, children, loading, failure }: LearnerProviderProps) {
  const pack = useActivePack()
  const { pairId } = pack
  const [data, setData] = useState<LearnerData | null>(null)
  const [hasFailed, setHasFailed] = useState(false)
  const [hasSaveError, setHasSaveError] = useState(false)
  // Latest units, so that quick successive updates never build on a stale render.
  const unitsRef = useRef(new Map<string, LexicalUnit>())
  const patternsRef = useRef<readonly SentencePatternProgress[]>([])
  const foundationsRef = useRef<readonly FoundationLessonProgress[]>([])
  const lettersRef = useRef<readonly LetterProgress[]>([])
  const hvptRef = useRef<HvptAccuracy>({})

  useEffect(() => {
    let active = true
    loadLearner(pack, seed).then(
      (loaded) => {
        if (!active) return
        unitsRef.current = new Map(loaded.units.map((unit) => [unit.id, unit]))
        patternsRef.current = loaded.patterns
        foundationsRef.current = loaded.foundations
        lettersRef.current = loaded.letters
        hvptRef.current = loaded.hvptAccuracy
        setData(loaded)
      },
      (error: unknown) => {
        console.error('Could not load learner data', error)
        if (active) setHasFailed(true)
      },
    )
    return () => {
      active = false
    }
  }, [pack, seed])

  const persist = useCallback((write: Promise<void>) => {
    write.catch((error: unknown) => {
      console.error('Could not save progress', error)
      setHasSaveError(true)
    })
  }, [])

  const updateUnit = useCallback<Learner['updateUnit']>(
    (id, update) => {
      const current = unitsRef.current.get(id)
      if (!current) throw new Error(`Unknown unit "${id}"`)
      const next = update(current)
      if (next === current) return
      unitsRef.current.set(id, next)
      setData((previous) => previous && { ...previous, units: [...unitsRef.current.values()] })
      persist(storageService.lexicalUnits.put(next))
    },
    [persist],
  )

  const updatePattern = useCallback<Learner['updatePattern']>(
    (id, update) => {
      const current = patternsRef.current.find((pattern) => pattern.id === id)
      if (!current) throw new Error(`Unknown pattern "${id}"`)
      const next = update(current)
      if (next === current) return
      const patterns = patternsRef.current.map((pattern) => (pattern === current ? next : pattern))
      patternsRef.current = patterns
      setData((previous) => previous && { ...previous, patterns })
      persist(storageService.patterns.put(next))
    },
    [persist],
  )

  const updateFoundation = useCallback<Learner['updateFoundation']>(
    (id, update) => {
      const stored = foundationsRef.current.find((entry) => entry.id === id)
      const current = stored ?? createFoundationProgress(id, pairId, new Date())
      const next = update(current)
      if (next === current) return
      const foundations = [...foundationsRef.current.filter((entry) => entry !== stored), next]
      foundationsRef.current = foundations
      setData((previous) => previous && { ...previous, foundations })
      persist(storageService.foundations.put(next))
    },
    [pairId, persist],
  )

  const updateLetter = useCallback<Learner['updateLetter']>(
    (id, update) => {
      const stored = lettersRef.current.find((entry) => entry.id === id)
      const current = stored ?? createLetterProgress(id, pairId, new Date())
      const next = update(current)
      if (next === current) return
      const letters = [...lettersRef.current.filter((entry) => entry !== stored), next]
      lettersRef.current = letters
      setData((previous) => previous && { ...previous, letters })
      persist(storageService.letters.put(next))
    },
    [pairId, persist],
  )

  const saveAssessment = useCallback<Learner['saveAssessment']>(
    (assessment) => {
      setData((previous) => previous && { ...previous, assessment })
      persist(storageService.trackFloors.put(assessment))
    },
    [persist],
  )

  const recordHvpt = useCallback<Learner['recordHvpt']>(
    (contrastId, isCorrect) => {
      const hvptAccuracy = recordHvptAnswer(hvptRef.current, contrastId, isCorrect)
      hvptRef.current = hvptAccuracy
      setData((previous) => previous && { ...previous, hvptAccuracy })
      persist(storageService.hvptAccuracy.put(pairId, hvptAccuracy))
    },
    [pairId, persist],
  )

  const setPacerSpeed = useCallback<Learner['setPacerSpeed']>(
    (pacerSpeed) => {
      setData((previous) => previous && { ...previous, pacerSpeed })
      persist(storageService.settings.set(pacerSpeedSetting(pairId), pacerSpeed))
    },
    [pairId, persist],
  )

  const saveProbe = useCallback<Learner['saveProbe']>(
    (probe) => {
      setData((previous) => previous && { ...previous, probes: [...previous.probes, probe] })
      persist(storageService.probes.put(probe))
    },
    [persist],
  )

  const probeExposures = data?.probeExposures
  const markProbePassageShown = useCallback<Learner['markProbePassageShown']>(
    (passageId, now) => {
      const next = { ...probeExposures, [passageId]: now.toISOString() }
      setData((previous) => previous && { ...previous, probeExposures: next })
      persist(storageService.settings.set(exposuresSetting(pairId), next))
    },
    [pairId, persist, probeExposures],
  )

  const customPassages = data?.customPassages
  const addCustomPassage = useCallback<Learner['addCustomPassage']>(
    (passage) => {
      const next = [passage, ...(customPassages ?? [])]
      setData((previous) => previous && { ...previous, customPassages: next })
      persist(storageService.settings.set(customPassagesSetting(pairId), next))
    },
    [pairId, persist, customPassages],
  )

  const completeOnboarding = useCallback(() => {
    setData((previous) => previous && { ...previous, isOnboarded: true })
    persist(storageService.settings.set(onboardedSetting(pairId), true))
  }, [pairId, persist])

  const setAiKey = useCallback<Learner['setAiKey']>(
    (key) => {
      setData((previous) => previous && { ...previous, ai: createAIService(key) })
      const { settings } = storageService
      persist(key ? settings.set(AI_KEY_SETTING, key) : settings.delete(AI_KEY_SETTING))
    },
    [persist],
  )

  const logSession = useCallback<Learner['logSession']>(
    (mode, completedBlocks, startedAt, stageBefore) => {
      const dateIso = startedAt.toISOString()
      const log: DailySessionLog = {
        id: dateIso,
        pairId,
        dateIso,
        mode,
        completedBlocks,
        durationSec: Math.round((Date.now() - startedAt.getTime()) / 1000),
        stageBefore,
      }
      setData((previous) => previous && { ...previous, sessionLogs: [...previous.sessionLogs, log] })
      persist(storageService.sessionLogs.put(log))
    },
    [pairId, persist],
  )

  const learner = useMemo(
    () =>
      data && {
        ...data,
        seed,
        hasSaveError,
        updateUnit,
        updatePattern,
        updateFoundation,
        updateLetter,
        saveAssessment,
        recordHvpt,
        setPacerSpeed,
        saveProbe,
        markProbePassageShown,
        addCustomPassage,
        completeOnboarding,
        setAiKey,
        logSession,
      },
    [
      data,
      seed,
      hasSaveError,
      updateUnit,
      updatePattern,
      updateFoundation,
      updateLetter,
      saveAssessment,
      recordHvpt,
      setPacerSpeed,
      saveProbe,
      markProbePassageShown,
      addCustomPassage,
      completeOnboarding,
      setAiKey,
      logSession,
    ],
  )

  if (hasFailed) return failure
  if (!learner) return loading
  return <LearnerContext value={learner}>{children}</LearnerContext>
}

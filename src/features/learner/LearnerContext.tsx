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
import { type HvptAccuracy, recordHvptAnswer } from '../../engine/hvpt'
import type {
  DailySessionLog,
  LanguagePack,
  LexicalUnit,
  ReadingPassage,
  SessionMode,
  WeeklyTransferProbe,
} from '../../engine/types'
import { type SeedPack, getSeedPack } from '../../languages'
import { type AIService, createAIService, storageService } from '../../platform'
import { seedLearner } from './seedLearner'

interface LearnerData {
  units: readonly LexicalUnit[]
  passages: readonly ReadingPassage[]
  probes: readonly WeeklyTransferProbe[]
  sessionLogs: readonly DailySessionLog[]
  hvptAccuracy: HvptAccuracy
  /** Chosen pace of the silent-reading pacer, in the pack's `readingSpeedUnit`. */
  pacerSpeed: number
  /** `null` unless the user has saved a key of their own. */
  ai: AIService | null
}

const AI_KEY_SETTING = 'geminiApiKey'
const pacerSpeedSetting = (pairId: string) => `${pairId}:pacerSpeed`

export interface Learner extends LearnerData {
  seed: SeedPack
  /** A write failed, so progress may be missing after a reload. */
  hasSaveError: boolean
  /** Applies a pure update to the latest version of a unit and persists the result. */
  updateUnit(id: string, update: (unit: LexicalUnit) => LexicalUnit): void
  recordHvpt(contrastId: string, isCorrect: boolean): void
  setPacerSpeed(speed: number): void
  /** Saves the key on this device only; `null` deletes it. */
  setAiKey(key: string | null): void
  logSession(mode: SessionMode, completedBlocks: string[], startedAt: Date): void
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
  const [units, passages, probes, sessionLogs, hvptAccuracy, pacerSpeed, aiKey] = await Promise.all([
    storageService.lexicalUnits.list(pairId),
    storageService.passages.list(pairId),
    storageService.probes.list(pairId),
    storageService.sessionLogs.list(pairId),
    storageService.hvptAccuracy.get(pairId),
    storageService.settings.get<number>(pacerSpeedSetting(pairId)),
    storageService.settings.get<string>(AI_KEY_SETTING),
  ])
  return {
    units,
    passages,
    probes,
    sessionLogs,
    hvptAccuracy,
    pacerSpeed: pacerSpeed ?? initial,
    ai: createAIService(aiKey ?? null),
  }
}

interface LearnerProviderProps {
  children: ReactNode
  loading: ReactNode
  /** Shown when local storage is unavailable. */
  failure: ReactNode
}

export function LearnerProvider({ children, loading, failure }: LearnerProviderProps) {
  const pack = useActivePack()
  const { pairId } = pack
  const seed = getSeedPack(pairId)
  const [data, setData] = useState<LearnerData | null>(null)
  const [hasFailed, setHasFailed] = useState(false)
  const [hasSaveError, setHasSaveError] = useState(false)
  // Latest units, so that quick successive updates never build on a stale render.
  const unitsRef = useRef(new Map<string, LexicalUnit>())
  const hvptRef = useRef<HvptAccuracy>({})

  useEffect(() => {
    let active = true
    loadLearner(pack, seed).then(
      (loaded) => {
        if (!active) return
        unitsRef.current = new Map(loaded.units.map((unit) => [unit.id, unit]))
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

  const setAiKey = useCallback<Learner['setAiKey']>(
    (key) => {
      setData((previous) => previous && { ...previous, ai: createAIService(key) })
      const { settings } = storageService
      persist(key ? settings.set(AI_KEY_SETTING, key) : settings.delete(AI_KEY_SETTING))
    },
    [persist],
  )

  const logSession = useCallback<Learner['logSession']>(
    (mode, completedBlocks, startedAt) => {
      const dateIso = startedAt.toISOString()
      const log: DailySessionLog = {
        id: dateIso,
        pairId,
        dateIso,
        mode,
        completedBlocks,
        durationSec: Math.round((Date.now() - startedAt.getTime()) / 1000),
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
        recordHvpt,
        setPacerSpeed,
        setAiKey,
        logSession,
      },
    [data, seed, hasSaveError, updateUnit, recordHvpt, setPacerSpeed, setAiKey, logSession],
  )

  if (hasFailed) return failure
  if (!learner) return loading
  return <LearnerContext value={learner}>{children}</LearnerContext>
}

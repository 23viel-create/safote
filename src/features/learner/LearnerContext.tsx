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
import type {
  DailySessionLog,
  LexicalUnit,
  ReadingPassage,
  SessionMode,
  WeeklyTransferProbe,
} from '../../engine/types'
import { type SeedPack, getSeedPack } from '../../languages'
import { storageService } from '../../platform'
import { seedLearner } from './seedLearner'

interface LearnerData {
  units: readonly LexicalUnit[]
  passages: readonly ReadingPassage[]
  probes: readonly WeeklyTransferProbe[]
  sessionLogs: readonly DailySessionLog[]
}

export interface Learner extends LearnerData {
  seed: SeedPack
  /** A write failed, so progress may be missing after a reload. */
  hasSaveError: boolean
  /** Applies a pure update to the latest version of a unit and persists the result. */
  updateUnit(id: string, update: (unit: LexicalUnit) => LexicalUnit): void
  logSession(mode: SessionMode, completedBlocks: string[], startedAt: Date): void
}

const LearnerContext = createContext<Learner | null>(null)

export function useLearner(): Learner {
  const learner = useContext(LearnerContext)
  if (!learner) throw new Error('useLearner must be used inside LearnerProvider')
  return learner
}

async function loadLearner(pairId: string, seed: SeedPack): Promise<LearnerData> {
  await storageService.init()
  await seedLearner(storageService, pairId, seed, new Date())
  const [units, passages, probes, sessionLogs] = await Promise.all([
    storageService.lexicalUnits.list(pairId),
    storageService.passages.list(pairId),
    storageService.probes.list(pairId),
    storageService.sessionLogs.list(pairId),
  ])
  return { units, passages, probes, sessionLogs }
}

interface LearnerProviderProps {
  children: ReactNode
  loading: ReactNode
  /** Shown when local storage is unavailable. */
  failure: ReactNode
}

export function LearnerProvider({ children, loading, failure }: LearnerProviderProps) {
  const { pairId } = useActivePack()
  const seed = getSeedPack(pairId)
  const [data, setData] = useState<LearnerData | null>(null)
  const [hasFailed, setHasFailed] = useState(false)
  const [hasSaveError, setHasSaveError] = useState(false)
  // Latest units, so that quick successive updates never build on a stale render.
  const unitsRef = useRef(new Map<string, LexicalUnit>())

  useEffect(() => {
    let active = true
    loadLearner(pairId, seed).then(
      (loaded) => {
        if (!active) return
        unitsRef.current = new Map(loaded.units.map((unit) => [unit.id, unit]))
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
  }, [pairId, seed])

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
    () => data && { ...data, seed, hasSaveError, updateUnit, logSession },
    [data, seed, hasSaveError, updateUnit, logSession],
  )

  if (hasFailed) return failure
  if (!learner) return loading
  return <LearnerContext value={learner}>{children}</LearnerContext>
}

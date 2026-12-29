import { useActivePack } from '../../components/ActivePackContext'
import { assessDiagnostic, computeMonotonicPromotion } from '../../engine/assessments'
import { type UnitCheck, scoreDiagnostic } from '../../engine/diagnostic'
import { createFoundationProgress, markFoundationTestedOut } from '../../engine/foundations'
import { basicSymbolIds, markLettersTestedOut } from '../../engine/letters'
import type { ProgressionSnapshot } from '../../engine/levels'
import type { ReadingMeasurement, SemanticTrial } from '../../engine/probe'
import { getProbeStatus } from '../../engine/probeSchedule'
import type { WeeklyTransferProbe } from '../../engine/types'
import { useLearner } from '../learner/LearnerContext'
import { useCoach } from '../learner/useCoach'

export interface DiagnosticOutcome {
  probe: WeeklyTransferProbe
  before: ProgressionSnapshot
  after: ProgressionSnapshot
}

/**
 * Saves a diagnostic, first or repeated: the probe, where words start, the letters it showed
 * to be known, and any level above the one that practice had reached. Nothing goes down.
 */
export function useApplyDiagnostic() {
  const pack = useActivePack()
  const learner = useLearner()
  const { snapshot: before, snapshotWith } = useCoach()

  return (
    reading: ReadingMeasurement,
    trials: readonly SemanticTrial[],
    checks: readonly UnitCheck[],
  ): DiagnosticOutcome => {
    const { units, letters, foundations, probes, assessment } = learner
    const now = new Date()
    const { nextWeekNumber: weekNumber } = getProbeStatus(probes, now)
    const { baseline: probe, updatedUnits } = scoreDiagnostic({
      pack,
      units,
      reading,
      trials,
      checks,
      now,
      weekNumber,
    })
    for (const unit of updatedUnits) learner.updateUnit(unit.id, () => unit)
    learner.saveProbe(probe)

    const { assessedTrackLevels, isScriptKnown } = assessDiagnostic({
      pack,
      currentStage: before.currentStage,
      probe,
      trials,
      spelling: { correct: checks.filter(({ isCorrect }) => isCorrect).length, total: checks.length },
    })
    const { scriptSystem } = pack
    const testedLetters = isScriptKnown
      ? markLettersTestedOut(basicSymbolIds(scriptSystem), letters, pack.pairId, now)
      : []
    const testedCards = isScriptKnown
      ? scriptSystem.basicCardIds.map((id) =>
          markFoundationTestedOut(
            foundations.find((entry) => entry.id === id) ??
              createFoundationProgress(id, pack.pairId, now),
            now,
          ),
        )
      : []
    for (const entry of testedLetters) learner.updateLetter(entry.id, () => entry)
    for (const entry of testedCards) learner.updateFoundation(entry.id, () => entry)

    // The promotion starts from what the check has just added, or that would count twice.
    const isIn = (list: readonly { id: string }[], id: string) => list.some((e) => e.id === id)
    const saved = {
      probes: [...probes, probe],
      letters: [...letters.filter(({ id }) => !isIn(testedLetters, id)), ...testedLetters],
      foundations: [...foundations.filter(({ id }) => !isIn(testedCards, id)), ...testedCards],
    }
    const { record, raised } = computeMonotonicPromotion(
      snapshotWith(saved),
      assessedTrackLevels,
      { record: assessment, now },
    )
    if (raised.length > 0) learner.saveAssessment(record)
    return {
      probe,
      before,
      after: snapshotWith({ ...saved, assessment: raised.length > 0 ? record : assessment }),
    }
  }
}

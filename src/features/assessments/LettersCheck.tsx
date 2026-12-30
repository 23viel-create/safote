import { useState } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { PrimaryButton } from '../../components/buttons'
import { type LetterDrill, buildLetterCheck } from '../../engine/letters'
import { useLearner } from '../learner/LearnerContext'
import { type LetterChoiceDrill, LetterTask } from '../letters/LetterTask'
import { SpellingChecks } from '../onboarding/SpellingChecks'

const LETTER_ITEMS = 8
const SPELLING_ITEMS = 6

const isChoice = (drill: LetterDrill): drill is LetterChoiceDrill => drill.kind !== 'letter_intro'

export interface CheckScore {
  correct: number
  total: number
}

/** Letters by ear, then a few words with letters to complete. */
export function LettersCheck({ onDone }: { onDone: (score: CheckScore) => void }) {
  const { scriptSystem } = useActivePack()
  const { seed } = useLearner()
  const [hasStarted, setHasStarted] = useState(false)
  const [drills] = useState(() =>
    buildLetterCheck(scriptSystem, LETTER_ITEMS, Math.random).filter(isChoice),
  )
  const [unitIds] = useState(() =>
    [...seed.spellingCheckUnitIds]
      .map((id) => ({ id, rank: Math.random() }))
      .sort((a, b) => a.rank - b.rank)
      .slice(0, SPELLING_ITEMS)
      .map(({ id }) => id),
  )
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState<CheckScore>({ correct: 0, total: 0 })
  const drill = drills[index]

  if (!hasStarted) {
    return (
      <section className="flex flex-1 flex-col gap-4">
        <h2 className="text-xl font-bold">{scriptSystem.copyL1?.titleL1 ?? 'אותיות'} לפי שמיעה</h2>
        <p>תשמעו מילה, ותבחרו מה חסר בה. {drills.length} מילים קצרות.</p>
        <PrimaryButton className="mt-auto" onClick={() => setHasStarted(true)}>
          להתחיל
        </PrimaryButton>
      </section>
    )
  }

  if (!drill) {
    return (
      <SpellingChecks
        unitIds={unitIds}
        onDone={(checks) =>
          onDone({
            correct: score.correct + checks.filter(({ isCorrect }) => isCorrect).length,
            total: score.total + checks.length,
          })
        }
      />
    )
  }

  const symbol = scriptSystem.symbols.find(({ id }) => id === drill.symbolId)!
  return (
    <>
      <p className="mb-4 text-sm text-muted">
        {index + 1} מתוך {drills.length}
      </p>
      <LetterTask
        key={index}
        drill={drill}
        symbol={symbol}
        group={scriptSystem.groups.find(({ id }) => id === symbol.groupId)!}
        isCheck
        onDone={(isAnswered, isCorrect) => {
          if (isAnswered) {
            setScore({ correct: score.correct + (isCorrect ? 1 : 0), total: score.total + 1 })
          }
          setIndex(index + 1)
        }}
      />
    </>
  )
}

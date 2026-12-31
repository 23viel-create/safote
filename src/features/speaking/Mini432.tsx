import { useState } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { isDialogue } from '../../engine/passageOrder'
import type { ReadingPassage } from '../../engine/types'
import { feedbackService } from '../../platform'
import { estimateFluency, segmentSpeech } from '../../engine/vad'
import { useReportProgress } from '../session/SessionProgress'
import { useSessionResults } from '../session/SessionResults'
import { ItemVerdict } from '../shared/ItemVerdict'
import { useRecorder } from '../shared/useRecorder'
import { useScrollToTop } from '../shared/useScrollToTop'
import { CalibrationPause } from './CalibrationPause'
import { FluencySummary, type RoundResult } from './FluencySummary'
import { hasSpeech } from './judgeSpeech'
import { type RoundTake, SpeakingRound } from './SpeakingRound'

/** The same story three times, with less time each round. */
const ROUNDS = [
  { seconds: 90, hint: 'ספרו במילים שלכם. מילות המפתח רק מזכירות את הסדר.' },
  { seconds: 60, hint: 'אותו סיפור, קצת פחות זמן. אין צורך להספיק הכול.' },
  { seconds: 45, hint: 'פעם אחרונה. תנו למילים לזרום.' },
]

/** A dialogue is short, and so are its rounds. */
const DIALOGUE_ROUNDS = [
  { seconds: 45, hint: 'שחקו את שני הצדדים, במילים שלכם.' },
  { seconds: 30, hint: 'אותה שיחה, קצת יותר מהר.' },
  { seconds: 20, hint: 'פעם אחרונה. תנו למילים לזרום.' },
]

interface Mini432Props {
  passage: ReadingPassage
  onFinish: () => void
  onSkip: () => void
}

export function Mini432({ passage, onFinish, onSkip }: Mini432Props) {
  // Lives as long as the block, so every round stays playable until the summary is closed.
  const recorder = useRecorder()
  const [results, setResults] = useState<RoundResult[]>([])
  const [isCalibrated, setIsCalibrated] = useState(false)
  /** Rounds in which nothing was heard; each is simply taken again. */
  const [silentCount, setSilentCount] = useState(0)
  const [isLastSilent, setIsLastSilent] = useState(false)
  const { verify } = useSessionResults()
  const roundIndex = results.length
  const { speakingRoundSeconds } = useActivePack()
  const rounds = isDialogue(passage)
    ? DIALOGUE_ROUNDS
    : ROUNDS.map((round, i) => ({ ...round, seconds: speakingRoundSeconds?.[i] ?? round.seconds }))
  const round = rounds[roundIndex]

  useScrollToTop(`${roundIndex}-${isCalibrated}`)
  useReportProgress(roundIndex / (rounds.length + 1))

  const addTake = (take: RoundTake) => {
    const { recording } = take
    const isSilent =
      recording !== null &&
      !hasSpeech({ samples: recording.pcmSamples, sampleRate: recording.sampleRate })
    setIsLastSilent(isSilent)
    if (isSilent) {
      feedbackService.miss()
      return setSilentCount(silentCount + 1)
    }
    const fluency = recording && estimateFluency(recording.pcmSamples, recording.sampleRate)
    const segments = recording ? segmentSpeech(recording.pcmSamples, recording.sampleRate) : []
    setResults((previous) => [...previous, { ...take, fluency, segments }])
  }

  if (!round) {
    const finish = () => {
      // Whether the story was right is not checked, only that it was really told aloud.
      if (results.every(({ recording }) => recording !== null)) verify()
      onFinish()
    }
    return <FluencySummary results={results} onDone={finish} />
  }

  if (roundIndex === 1 && !isCalibrated) {
    return (
      <CalibrationPause
        passage={passage}
        recording={results[0]?.recording ?? null}
        onContinue={() => setIsCalibrated(true)}
      />
    )
  }

  return (
    <SpeakingRound
      key={`${roundIndex}-${silentCount}`}
      title={`סבב ${roundIndex + 1} מתוך ${rounds.length}`}
      seconds={round.seconds}
      hint={round.hint}
      prompt={passage.speakingPromptL1}
      cues={passage.speakingCues}
      recorder={recorder}
      notice={
        isLastSilent && <ItemVerdict isCorrect={false} isBrief title="לא נשמע דיבור ברור — נסה שוב" />
      }
      onFinish={addTake}
      onSkip={onSkip}
    />
  )
}

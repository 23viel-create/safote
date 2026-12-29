import { useState } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { PrimaryButton, SecondaryButton } from '../../components/buttons'
import { MIN_PROBE_SPEECH_SEC } from '../../engine/probe'
import {
  type FluencyEstimate,
  type SpeechAnalysis,
  analyzeSpeech,
  detectedSpeechSec,
  joinAnalyses,
  withFluency,
} from '../../engine/vad'
import { useRecorder } from '../shared/useRecorder'
import { SpeakingRound, type RoundTake } from '../speaking/SpeakingRound'

const SECONDS = 60
const EXTRA_SECONDS = 30

/** Free speech for a minute at most. Calls back with `null` when speech was skipped or not recorded. */
export function SpeechStep({
  title = 'סיכום בקול',
  prompt = 'ספרו מה קרה בסיפור שקראתם, ומה חשבתם עליו.',
  onDone,
}: {
  title?: string
  /** The task, in L1. */
  prompt?: string
  onDone: (fluency: FluencyEstimate | null) => void
}) {
  const { uiCopy } = useActivePack()
  const recorder = useRecorder()
  const [analysis, setAnalysis] = useState<SpeechAnalysis | null>(null)
  const [takeCount, setTakeCount] = useState(0)
  /** The last take left too little speech, and the learner has not chosen what to do yet. */
  const [isTooShort, setIsTooShort] = useState(false)

  const addTake = ({ isRecorded, recording }: RoundTake) => {
    if (!isRecorded) return onDone(null)
    const latest = recording && analyzeSpeech(recording.pcmSamples, recording.sampleRate)
    const joined = analysis && latest ? joinAnalyses(analysis, latest) : (latest ?? analysis)
    if (joined && detectedSpeechSec(joined) >= MIN_PROBE_SPEECH_SEC) {
      return onDone(withFluency(joined))
    }
    setAnalysis(joined)
    setTakeCount(takeCount + 1)
    setIsTooShort(true)
  }

  if (isTooShort) {
    return (
      <section className="flex flex-1 flex-col gap-4">
        <h2 className="text-xl font-bold">עוד קצת, וזה מספיק</h2>
        <p>
          {analysis
            ? `נקלטו כ-${Math.floor(detectedSpeechSec(analysis))} שניות דיבור. כדי שהמדידה תהיה אמינה צריך לפחות ${MIN_PROBE_SPEECH_SEC}.`
            : `לא נקלט דיבור. כדי שהמדידה תהיה אמינה צריך לפחות ${MIN_PROBE_SPEECH_SEC} שניות.`}
        </p>
        <p className="text-muted">מה שכבר אמרתם נשמר, ואפשר פשוט להמשיך מאותה נקודה.</p>
        <PrimaryButton className="mt-auto" onClick={() => setIsTooShort(false)}>
          להוסיף עוד קצת
        </PrimaryButton>
        <SecondaryButton onClick={() => onDone(null)}>לסיים בלי מדידת דיבור</SecondaryButton>
      </section>
    )
  }

  return (
    <SpeakingRound
      key={takeCount}
      title={takeCount === 0 ? title : 'ממשיכים'}
      seconds={takeCount === 0 ? SECONDS : EXTRA_SECONDS}
      hint={uiCopy.speakHintL1}
      prompt={prompt}
      recorder={recorder}
      onFinish={addTake}
      skipLabel="לסיים בלי מדידת דיבור"
      onSkip={() => onDone(null)}
    />
  )
}

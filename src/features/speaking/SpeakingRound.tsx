import { type ReactNode, useEffect, useRef, useState } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { useScaffold } from '../../components/ScaffoldContext'
import { ScaffoldedText } from '../../components/ScaffoldedText'
import { PrimaryButton, SecondaryButton } from '../../components/buttons'
import type { AudioRecording } from '../../platform'
import { LevelWave } from '../shared/LevelWave'
import { MicProblem } from '../shared/MicProblem'
import type { Recorder } from '../shared/useRecorder'
import { CountdownRing } from './CountdownRing'

export interface RoundTake {
  elapsedSec: number
  /** Whether recording was attempted; it can still fail and leave `recording` empty. */
  isRecorded: boolean
  /** `null` when the round was spoken without a recording. */
  recording: AudioRecording | null
}

interface SpeakingRoundProps {
  title: string
  seconds: number
  hint: string
  /** The task, in L1. */
  prompt: string
  /** Brief L2 keywords, if any. */
  cues?: readonly string[]
  recorder: Recorder
  /** Shown until the round begins. */
  notice?: ReactNode
  onFinish: (take: RoundTake) => void
  skipLabel?: string
  onSkip: () => void
}

export function SpeakingRound({
  title,
  seconds,
  hint,
  prompt,
  cues = [],
  recorder,
  notice,
  onFinish,
  skipLabel = 'לדלג על הדיבור',
  onSkip,
}: SpeakingRoundProps) {
  const [phase, setPhase] = useState<'ready' | 'speaking' | 'done'>('ready')
  const [remaining, setRemaining] = useState(seconds)
  const startedAtRef = useRef(0)
  const isRecordedRef = useRef(false)
  const { problem, status } = recorder
  const { targetDir } = useActivePack()
  const { expectsScript } = useScaffold()

  const begin = async (withRecording: boolean) => {
    if (withRecording && !(await recorder.start())) return
    isRecordedRef.current = withRecording
    startedAtRef.current = performance.now()
    setPhase('speaking')
  }

  const finish = async () => {
    // The button and the clock may both end the round; only the first one counts.
    setPhase('done')
    const elapsedSec = Math.min(seconds, (performance.now() - startedAtRef.current) / 1000)
    const recording = isRecordedRef.current ? await recorder.stop() : null
    onFinish({ elapsedSec, isRecorded: isRecordedRef.current, recording })
  }
  const finishRef = useRef(finish)
  useEffect(() => {
    finishRef.current = finish
  })

  useEffect(() => {
    if (phase !== 'speaking') return
    const timer = setInterval(() => {
      const left = seconds - (performance.now() - startedAtRef.current) / 1000
      setRemaining(Math.max(0, left))
      if (left > 0) return
      clearInterval(timer)
      void finishRef.current()
    }, 200)
    return () => clearInterval(timer)
  }, [phase, seconds])

  return (
    <section className="flex flex-1 flex-col gap-5">
      <div>
        <h2 className="text-xl font-bold">{title}</h2>
        <p className="mt-1 text-muted">{hint}</p>
      </div>
      <p className="font-semibold">{prompt}</p>
      <div dir={targetDir}>
        <ul className="flex flex-wrap gap-2">
          {cues.map((cue) => (
            <li key={cue} className="rounded-full bg-tint px-4 py-2 text-lg">
              <ScaffoldedText text={cue} mode={expectsScript ? 'with_script' : 'sound_only'} />
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center gap-5 py-2">
        <CountdownRing
          remainingSec={remaining}
          totalSec={seconds}
          isRunning={phase === 'speaking'}
        />
        <LevelWave recorder={recorder} />
      </div>

      {phase === 'ready' && notice}
      {phase === 'ready' && <MicProblem problem={problem} />}
      {phase !== 'ready' ? (
        <PrimaryButton disabled={phase === 'done'} onClick={() => void finish()}>
          סיימתי
        </PrimaryButton>
      ) : (
        <>
          <PrimaryButton
            disabled={status !== 'idle'}
            onClick={() => void begin(problem === null)}
          >
            {problem ? 'לדבר בלי הקלטה' : 'להתחיל לדבר'}
          </PrimaryButton>
          <div className="flex gap-3">
            {problem && (
              <SecondaryButton className="flex-1" onClick={() => void begin(true)}>
                לנסות שוב להקליט
              </SecondaryButton>
            )}
            <SecondaryButton className="flex-1" onClick={onSkip}>
              {skipLabel}
            </SecondaryButton>
          </div>
        </>
      )}
    </section>
  )
}

import { useMemo, useState } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { StressedText } from '../../components/StressedText'
import { PrimaryButton } from '../../components/buttons'
import { wordSeparator } from '../../engine/cjkReading'
import { soundMarkup, splitSentences } from '../../engine/prosody'
import type { ReadingPassage } from '../../engine/types'
import { usePhraseView } from '../scaffold/PhraseLine'
import { useReportProgress } from '../session/SessionProgress'
import { useSessionResults } from '../session/SessionResults'
import { SpeakingCheck, type SpeakingOutcome } from '../speaking/SpeakingCheck'
import { useScrollToTop } from '../shared/useScrollToTop'

/** A forgotten recording ends by itself. */
const MAX_RECORDING_MS = 15_000

interface MicroShadowingProps {
  passage: ReadingPassage
  onFinish: () => void
  onSkip: () => void
}

/** Imitating the rhythm of a few sentences. Each is checked on the spot, and nothing is stored. */
export function MicroShadowing({ passage, onFinish, onSkip }: MicroShadowingProps) {
  const pack = useActivePack()
  const { uiCopy } = pack
  const viewOf = usePhraseView()
  const sentences = useMemo(() => {
    const all = splitSentences(passage.phrases, pack.sentenceRules)
    return passage.shadowingSentenceIndices.flatMap((index) => all[index] ?? [])
  }, [passage, pack])
  const [index, setIndex] = useState(0)
  const { record, verify } = useSessionResults()

  useScrollToTop(index)
  useReportProgress(sentences.length > 0 ? index / sentences.length : 0)

  const separator = wordSeparator(pack)
  const target = useMemo(() => {
    const sentence = sentences[index]
    return (
      sentence && {
        text: sentence.phrases.map(({ text }) => text).join(separator),
        clip: { url: passage.audioUrl, startMs: sentence.startMs, endMs: sentence.endMs },
      }
    )
  }, [sentences, index, separator, passage.audioUrl])

  const sentence = sentences[index]
  if (!sentence || !target) {
    return (
      <section className="flex flex-1 flex-col justify-center gap-6 text-center">
        <p>אין בקטע הזה משפטים לחזרה בקול.</p>
        <PrimaryButton onClick={onSkip}>להמשיך</PrimaryButton>
      </section>
    )
  }

  const views = sentence.phrases.map(viewOf)
  const view = views.includes('sound_only')
    ? 'sound_only'
    : views.includes('with_sound')
      ? 'with_sound'
      : 'script'
  const markup = sentence.phrases.map((phrase) => phrase.prosodyMarkup ?? phrase.text).join(separator)

  const next = (outcome: SpeakingOutcome) => {
    if (outcome !== 'unchecked') record(true)
    if (outcome === 'verified') verify()
    if (index + 1 < sentences.length) setIndex(index + 1)
    else onFinish()
  }

  return (
    <section className="flex flex-1 flex-col gap-3">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-sm text-muted">
          משפט {index + 1} מתוך {sentences.length}
        </p>
        <button type="button" onClick={onSkip} className="touch-target -my-3 text-sm text-accent">
          לדלג על החלק הזה
        </button>
      </div>
      <p className="text-muted">
        {uiCopy.stressHintL1}
      </p>

      <SpeakingCheck
        key={index}
        target={target}
        maxRecordingMs={MAX_RECORDING_MS}
        canJoinModel
        onDone={next}
      >
        <div className="card rounded-2xl p-5 leading-relaxed">
          {view !== 'sound_only' && <StressedText markup={markup} className="text-2xl" />}
          {view !== 'script' && (
            <StressedText
              markup={sentence.phrases.map(soundMarkup).join(' ')}
              isSound
              className={view === 'sound_only' ? 'text-2xl' : 'mt-2 text-base'}
            />
          )}
        </div>
      </SpeakingCheck>
    </section>
  )
}

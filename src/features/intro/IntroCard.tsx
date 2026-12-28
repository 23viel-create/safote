import { useEffect } from 'react'
import { SecondaryButton } from '../../components/buttons'
import { MixedText } from '../../components/MixedText'
import { TargetText } from '../../components/TargetText'
import { markUnitIntroduced } from '../../engine/fsrs'
import type { LexicalUnit } from '../../engine/types'
import { useLearner } from '../learner/LearnerContext'
import { useClipPlayer } from '../shared/useClipPlayer'
import { LetterTiles } from '../warmup/LetterTiles'
import { buildTiles } from '../warmup/tileModel'

/** Errorless Intro: everything stays visible and the only response possible is the right one. */
export function IntroCard({ unit, onDone }: { unit: LexicalUnit; onDone: () => void }) {
  const { seed, updateUnit } = useLearner()
  const { play } = useClipPlayer()
  const metadata = seed.catalog[unit.id]!
  // The letters to notice are the ones the spelling drill will ask for.
  const missing = [...unit.text].filter((_, i) => metadata.vowelSlots[i] === '_').join('')
  const words = buildTiles(metadata.vowelSlots, missing)

  useEffect(() => {
    void play([metadata.audioUrl])
  }, [play, metadata.audioUrl])

  const confirm = () => {
    updateUnit(unit.id, (current) => markUnitIntroduced(current, new Date()))
    onDone()
  }

  return (
    <section className="flex flex-1 flex-col gap-6">
      <h2 className="text-muted">מילה חדשה. אין מה לנחש, רק להכיר.</h2>
      <div>
        <p className="text-2xl font-semibold">{metadata.meaningL1}</p>
        <p className="mt-2 leading-relaxed">
          <MixedText>{metadata.tipL1}</MixedText>
        </p>
      </div>
      <TargetText as="p" className="border-s-2 border-accent ps-4 font-reading text-lg leading-relaxed">
        {metadata.exampleSentence}
      </TargetText>
      <SecondaryButton onClick={() => void play([metadata.audioUrl])}>להשמיע שוב</SecondaryButton>
      <button
        type="button"
        onClick={confirm}
        className="pressable focus-ring mt-auto flex min-h-48 flex-col items-center justify-center rounded-2xl border-2 border-accent bg-surface px-4 py-5 [&>span]:w-full"
      >
        <span className="sr-only">
          <TargetText>{unit.text}</TargetText>
        </span>
        <span aria-hidden="true" className="block">
          <LetterTiles words={words} emphasis="slots" />
        </span>
        <span className="mt-3 block text-sm text-accent">הקישו על המילה כדי להמשיך</span>
      </button>
    </section>
  )
}

import { useEffect } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { SpokenLine } from '../../components/SpokenLine'
import { SpokenSound } from '../../components/SpokenSound'
import { ScaffoldedText } from '../../components/ScaffoldedText'
import { packLabels } from '../../components/packLabels'
import { TierBadge } from '../../components/TierBadge'
import { ReplayButton } from '../../components/buttons'
import { MixedText } from '../../components/MixedText'
import { TargetText } from '../../components/TargetText'
import { markUnitIntroduced } from '../../engine/fsrs'
import { aidedIndices } from '../../engine/orthography'
import type { LexicalUnit } from '../../engine/types'
import { useLearner } from '../learner/LearnerContext'
import { UnitText, useUnitScript } from '../scaffold/UnitText'
import { useClipPlayer } from '../shared/useClipPlayer'
import { useSilentFade } from '../shared/useSilentFade'
import { useTaughtText } from '../shared/useTaughtText'
import { LetterTiles } from '../warmup/LetterTiles'
import { buildTiles, hiddenLetters } from '../warmup/tileModel'
import { DialectNote } from '../shared/DialectNote'

/** Errorless Intro: everything stays visible and the only response possible is the right one. */
export function IntroCard({ unit, onDone }: { unit: LexicalUnit; onDone: () => void }) {
  const { seed, updateUnit } = useLearner()
  const { play } = useClipPlayer()
  const pack = useActivePack()
  const { scriptPolicy, rubyAid = 'none', targetDir } = pack
  const metadata = seed.catalog[unit.id]!
  const text = useTaughtText()(unit)
  const fade = useSilentFade(unit)
  // The letters to notice are the ones the spelling drill will ask for.
  const words = buildTiles(metadata.vowelSlots, hiddenLetters(metadata.vowelSlots, text))
  const { showsScript } = useUnitScript(unit, 'intro')
  const isScaffolded = scriptPolicy !== 'native_only' || rubyAid !== 'none' || metadata.wholeWord !== undefined

  useEffect(() => {
    void play([metadata.audioUrl])
  }, [play, metadata.audioUrl])

  const confirm = () => {
    updateUnit(unit.id, (current) => markUnitIntroduced(current, new Date()))
    onDone()
  }

  return (
    <section className="flex flex-1 flex-col gap-6">
      <h2 className="text-muted">{packLabels(pack).newUnit}</h2>
      <div>
        <TierBadge tier={metadata.enforcementTier} className="-ms-2.5 mb-2" />
        <p className="text-2xl font-semibold">{metadata.meaningL1}</p>
        <p className="mt-2 leading-relaxed">
          <MixedText>{metadata.tipL1}</MixedText>
        </p>
        {metadata.partsL1 && (
          <p data-parts className="mt-2 rounded-xl bg-tint px-3 py-2">
            <MixedText>{metadata.partsL1}</MixedText>
          </p>
        )}
      </div>
      {/* The bar runs along the side where the example begins. */}
      <div dir={targetDir} className="border-s-2 border-accent ps-4 text-lg leading-relaxed">
        <ScaffoldedText
          text={metadata.exampleSentence}
          mode={showsScript ? 'with_script' : 'sound_only'}
          className="font-reading"
        />
      </div>
      <ReplayButton onClick={() => void play([metadata.audioUrl])} />
      <button
        type="button"
        onClick={confirm}
        className="pressable focus-ring mt-auto flex min-h-48 flex-col items-center justify-center rounded-2xl border-2 border-accent bg-surface px-4 py-5 [&>span]:w-full"
      >
        {isScaffolded ? (
          <UnitText unit={unit} moment="intro" className="text-4xl font-bold" />
        ) : (
          <>
            <span className="sr-only">
              <TargetText>{text}</TargetText>
            </span>
            <span aria-hidden="true" className="block">
              <LetterTiles
                words={words}
                emphasis="slots"
                aided={{ indices: aidedIndices(metadata), fade }}
              />
            </span>
          </>
        )}
        {metadata.heard &&
          (metadata.heard.standard === undefined && metadata.heard.avoid === undefined ? (
            <span className="mt-2 block text-muted">
              נשמע: <SpokenSound heard={metadata.heard} />
            </span>
          ) : (
            <span className="mt-2 block text-base">
              <SpokenLine heard={metadata.heard} />
            </span>
          ))}
        <DialectNote audioUrl={metadata.audioUrl} />
        <span className="mt-3 block text-sm text-accent">הקישו על המילה כדי להמשיך</span>
      </button>
    </section>
  )
}

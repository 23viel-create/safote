import { useEffect } from 'react'
import { MixedText } from '../../components/MixedText'
import { TargetText } from '../../components/TargetText'
import type { ScriptSymbol } from '../../engine/types'
import { useClipPlayer } from '../shared/useClipPlayer'
import { GlyphPair } from './GlyphPair'
import { RoleList } from './RoleList'

/** Errorless: everything is in view, and the only response possible is the right one. */
export function LetterIntro({ symbol, onDone }: { symbol: ScriptSymbol; onDone: () => void }) {
  const { play, playingUrl } = useClipPlayer()
  const anchor = symbol.roles[0]!.audioUrl

  useEffect(() => {
    void play([anchor])
  }, [play, anchor])

  return (
    <section className="flex flex-1 flex-col gap-4">
      <h2 className="text-muted">
        <MixedText>{symbol.nameL1}</MixedText>. אין מה לנחש, רק להכיר.
      </h2>
      <RoleList
        roles={symbol.roles}
        playingUrl={playingUrl}
        onPlay={(audioUrl) => void play([audioUrl])}
      />
      <p className="leading-relaxed">
        <MixedText>{symbol.hebrewContrastL1}</MixedText>
      </p>
      <button
        type="button"
        onClick={onDone}
        className="pressable focus-ring mt-auto flex min-h-36 flex-col items-center justify-center rounded-2xl border-2 border-accent bg-surface px-4 py-4"
      >
        <TargetText className="font-reading text-6xl leading-none font-semibold">
          <GlyphPair symbol={symbol} />
        </TargetText>
        <span className="mt-3 text-sm text-accent">הקישו כאן כדי להמשיך</span>
      </button>
    </section>
  )
}

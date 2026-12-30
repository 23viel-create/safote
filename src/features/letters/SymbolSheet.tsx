import { useEffect, useRef } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { MixedText } from '../../components/MixedText'
import { TargetText } from '../../components/TargetText'
import { PrimaryButton } from '../../components/buttons'
import type { ScriptSymbol } from '../../engine/types'
import { useLearner } from '../learner/LearnerContext'
import { RawValue } from '../progress/RawValue'
import { usePreferences } from '../settings/PreferencesContext'
import { useClipPlayer } from '../shared/useClipPlayer'
import { GlyphPair } from './GlyphPair'
import { RoleList } from './RoleList'
import { statusText } from './symbolText'

interface SymbolSheetProps {
  symbol: ScriptSymbol
  onPractice: () => void
  onClose: () => void
}

/** One symbol: what it does, where the L1 gets in the way, and a way to practice it. */
export function SymbolSheet({ symbol, onPractice, onClose }: SymbolSheetProps) {
  const { letters } = useLearner()
  const { scriptSystem } = useActivePack()
  const { advancedMetricsMode } = usePreferences()
  const { play, playingUrl, hasFailed } = useClipPlayer()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const progress = letters.find(({ id }) => id === symbol.id)
  // A combination is written with several letters, so it is not called one.
  const { isNumerals: isNumeral, symbolNounL1 } =
    scriptSystem.groups.find(({ id }) => id === symbol.groupId) ?? {}
  const noun = symbolNounL1 ?? (isNumeral ? 'הספרה הזו' : symbol.glyph.length > 1 ? 'הצירוף הזה' : 'האות הזו')

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="symbol-heading"
      onClose={onClose}
      className="mx-auto mt-auto mb-0 max-h-[92dvh] w-full max-w-md flex-col rounded-t-2xl bg-elevated text-ink backdrop:bg-black/50 open:flex"
    >
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="symbol-heading">
              <TargetText className="font-reading text-6xl leading-none font-semibold">
                <GlyphPair symbol={symbol} />
              </TargetText>
              <span className="mt-2 block font-semibold">
                <MixedText>{symbol.nameL1}</MixedText>
              </span>
            </h2>
            <p className="text-sm text-muted">{statusText(progress)}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="touch-target focus-ring -mt-2 -me-2 shrink-0 rounded-xl px-2 text-sm text-accent"
          >
            סגירה
          </button>
        </div>
        {symbol.forms && (
          <ul className="grid grid-cols-[repeat(auto-fit,minmax(4.5rem,1fr))] gap-2">
            {symbol.forms.map(({ labelL1, glyph, noteL1, isItalic }) => (
              <li
                key={labelL1}
                className="flex flex-col items-center rounded-xl bg-tint px-1.5 py-2 text-center text-sm"
              >
                <TargetText
                  className={`font-reading text-2xl leading-normal ${isItalic ? 'italic' : ''}`}
                >
                  {glyph}
                </TargetText>
                <span>{labelL1}</span>
                {noteL1 && <span className="text-xs leading-tight text-muted">
                    <MixedText>{noteL1}</MixedText>
                  </span>}
              </li>
            ))}
          </ul>
        )}
        <section>
          <h3 className="mb-2 font-bold">
            {isNumeral ? 'באיזה מספר היא מופיעה' : `מה ${noun} עושה בדיוק`}
          </h3>
          <RoleList
            roles={symbol.roles}
            playingUrl={playingUrl}
            onPlay={(audioUrl) => void play([audioUrl])}
          />
        </section>
        {hasFailed && (
          <p role="status" className="text-sm text-muted">
            ההקלטה לא נטענה. אפשר להמשיך גם בלעדיה.
          </p>
        )}
        <aside className="rounded-2xl bg-tint p-4">
          <h3 className="text-sm text-muted">איפה עברית מבלבלת כאן</h3>
          <p className="mt-1 leading-relaxed">
            <MixedText>{symbol.hebrewContrastL1}</MixedText>
          </p>
        </aside>
        {advancedMetricsMode && (
          <RawValue>
            {`${progress?.status ?? 'unseen'} · ${progress?.correctCount ?? 0}/${progress?.attempts ?? 0} · [${(progress?.recentOutcomes ?? []).map((ok) => (ok ? 1 : 0)).join('')}]`}
          </RawValue>
        )}
      </div>
      <div className="border-t border-line px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <PrimaryButton className="w-full" onClick={onPractice}>
          תרגל את {noun}
        </PrimaryButton>
      </div>
    </dialog>
  )
}

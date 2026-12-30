import { useActivePack } from '../../components/ActivePackContext'
import { MixedText } from '../../components/MixedText'
import { ScreenHeader } from '../../components/ScreenHeader'
import { TargetText } from '../../components/TargetText'
import { PrimaryButton } from '../../components/buttons'
import { isLetterDone, letterMasteryRatio } from '../../engine/letters'
import type { LetterProgress, ScriptSymbol } from '../../engine/types'
import { useLearner } from '../learner/LearnerContext'
import { SoundToggle } from '../settings/toggles'
import { useScrollToTop } from '../shared/useScrollToTop'
import { GlyphPair } from './GlyphPair'
import { SymbolMatrix } from './SymbolMatrix'
import { statusText } from './symbolText'

interface LettersScreenProps {
  onOpenSymbol: (symbolId: string) => void
  /** Without a group, practice starts with whatever is weakest or new. */
  onPractice: (groupId?: string) => void
  /** Shows a way back. Without it the screen is a tab. */
  onClose?: () => void
}

/** The whole script at a glance, by group, with how far each symbol has come. */
export function LettersScreen({ onOpenSymbol, onPractice, onClose }: LettersScreenProps) {
  const { scriptSystem, scriptLayout = 'cards' } = useActivePack()
  const { groups, symbols, copyL1 } = scriptSystem
  const { letters } = useLearner()
  useScrollToTop('letters')
  const title = copyL1?.titleL1 ?? 'אותיות'
  const progressOf = (id: string) => letters.find((entry) => entry.id === id)
  const doneIn = (list: readonly ScriptSymbol[]) =>
    list.filter(({ id }) => isLetterDone(progressOf(id))).length

  return (
    <>
      {onClose ? (
        <ScreenHeader title={title} onClose={onClose} closeLabel="חזרה" action={<SoundToggle />} />
      ) : (
        <h1 className="mt-2 mb-2 text-2xl font-bold">{title}</h1>
      )}
      <main className="flex flex-1 flex-col gap-7">
        <p className="text-muted">
          {copyL1?.introL1 ?? 'הקישו על אות כדי לשמוע אותה, ולראות בדיוק מה היא עושה.'} {doneIn(symbols)} מתוך{' '}
          {symbols.length} כבר אצלכם.
        </p>
        {groups.map(({ id, titleL1, descriptionL1 }) => {
          const members = symbols.filter(({ groupId }) => groupId === id)
          const tiles =
            scriptLayout === 'abugida_matrix'
              ? members.filter(({ rowFamilyId }) => rowFamilyId === undefined)
              : members
          return (
            <section key={id} aria-labelledby={`group-${id}`}>
              <div className="flex items-center justify-between gap-3">
                <h2 id={`group-${id}`} className="text-lg font-bold">
                  <MixedText>{titleL1}</MixedText>{' '}
                  <span className="text-sm font-normal whitespace-nowrap text-muted tabular-nums">
                    {doneIn(members)} מתוך {members.length}
                  </span>
                </h2>
                <button
                  type="button"
                  aria-label={`תרגל ${titleL1.replace(/[{}]/g, '')}`}
                  onClick={() => onPractice(id)}
                  className="touch-target focus-ring -me-2 shrink-0 rounded-xl px-2 text-sm text-accent"
                >
                  תרגול
                </button>
              </div>
              <p className="text-sm text-muted">
                <MixedText>{descriptionL1}</MixedText>
              </p>
              {scriptLayout === 'abugida_matrix' && (
                <SymbolMatrix symbols={members} progressOf={progressOf} onOpen={onOpenSymbol} />
              )}
              <TargetText
                as="div"
                className="mt-3 grid grid-cols-5 gap-2 max-[359px]:grid-cols-4"
              >
                {tiles.map((symbol) => (
                  <SymbolTile
                    key={symbol.id}
                    symbol={symbol}
                    progress={progressOf(symbol.id)}
                    onOpen={() => onOpenSymbol(symbol.id)}
                  />
                ))}
              </TargetText>
            </section>
          )
        })}
        <div className="sticky bottom-(--bottom-nav-space,0px) -mx-5 mt-auto border-t border-line bg-canvas px-5 pt-3 pb-4">
          <PrimaryButton className="w-full" onClick={() => onPractice()}>
            {copyL1?.practiceL1 ?? 'תרגל אותיות'}
          </PrimaryButton>
        </div>
      </main>
    </>
  )
}

function SymbolTile({
  symbol,
  progress,
  onOpen,
}: {
  symbol: ScriptSymbol
  progress: LetterProgress | undefined
  onOpen: () => void
}) {
  const { l1Code, l1Dir } = useActivePack()
  return (
    <button
      type="button"
      onClick={onOpen}
      data-symbol={symbol.id}
      className="touch-target pressable focus-ring relative h-16 overflow-hidden card rounded-xl font-reading text-xl font-semibold"
    >
      {/* Rises from the bottom as the symbol settles in. */}
      <span
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 bg-highlight"
        style={{ height: `${letterMasteryRatio(progress) * 100}%` }}
      />
      <span className="relative"><GlyphPair symbol={symbol} /></span>
      <span lang={l1Code} dir={l1Dir} className="sr-only">
        , {statusText(progress)}
      </span>
    </button>
  )
}

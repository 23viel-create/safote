import type { CSSProperties } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { MixedText } from '../../components/MixedText'
import { TargetText } from '../../components/TargetText'
import { letterMasteryRatio } from '../../engine/letters'
import type { LetterProgress, ScriptSymbol } from '../../engine/types'
import { statusText } from './symbolText'

/** A narrow column for the sound of the row, and one for each vowel. */
const ROW = 'grid grid-cols-[1.75rem_repeat(var(--columns),minmax(0,1fr))] items-center'

interface SymbolMatrixProps {
  /** Symbols of one group. Those without a family are left out. */
  symbols: readonly ScriptSymbol[]
  progressOf: (symbolId: string) => LetterProgress | undefined
  onOpen: (symbolId: string) => void
}

/**
 * A script in which every consonant changes its shape with the vowel after it: one row for each
 * consonant, one column for each vowel. Rows that change in the same way stand together, so that
 * the rule can be seen instead of learning every sign on its own.
 */
export function SymbolMatrix({ symbols, progressOf, onOpen }: SymbolMatrixProps) {
  const { l1Code, l1Dir, scriptSystem } = useActivePack()
  const { rowFamilies = [], rowHeadsL1 = [] } = scriptSystem
  const style = { '--columns': rowHeadsL1.length } as CSSProperties
  return rowFamilies.map(({ id, titleL1, noteL1 }) => {
    const rows = symbols.filter(({ rowFamilyId }) => rowFamilyId === id)
    if (rows.length === 0) return null
    return (
      <div key={id} data-row-family={id} className="mt-4">
        <h3 className="font-semibold">{titleL1}</h3>
        <p className="text-sm text-muted">
          <MixedText isPlain>{noteL1}</MixedText>
        </p>
        <TargetText as="div" className="mt-2 flex flex-col gap-1.5">
          <div style={style} aria-hidden="true" className={`${ROW} text-center text-xs text-muted`}>
            <span />
            {rowHeadsL1.map((head, i) => (
              <span key={head} lang={l1Code} dir={l1Dir} className="font-l1">
                {i + 1}
                <span className="block text-sm">{head}</span>
              </span>
            ))}
          </div>
          {rows.map((symbol) => (
            <button
              key={symbol.id}
              type="button"
              style={style}
              data-symbol={symbol.id}
              onClick={() => onOpen(symbol.id)}
              className={`${ROW} touch-target pressable focus-ring relative min-h-12 overflow-hidden rounded-xl border border-line bg-surface text-center font-reading text-xl font-semibold`}
            >
              {/* Fills up as the row settles in. */}
              <span
                aria-hidden="true"
                className="absolute inset-y-0 start-0 bg-highlight"
                style={{ width: `${letterMasteryRatio(progressOf(symbol.id)) * 100}%` }}
              />
              <span lang={l1Code} dir={l1Dir} className="relative font-l1 text-sm font-normal">
                {symbol.rowLabelL1}
              </span>
              {symbol.forms?.map(({ glyph }, i) => (
                <span key={i} className="relative">
                  {glyph}
                </span>
              ))}
              <span lang={l1Code} dir={l1Dir} className="sr-only">
                , {statusText(progressOf(symbol.id))}
              </span>
            </button>
          ))}
        </TargetText>
      </div>
    )
  })
}

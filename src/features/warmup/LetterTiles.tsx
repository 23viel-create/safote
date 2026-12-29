import type { CSSProperties } from 'react'
import { TargetText } from '../../components/TargetText'
import type { LetterTile } from './tileModel'

interface LetterTilesProps {
  words: readonly (readonly LetterTile[])[]
  /**
   * What stands out: the slot typed into next, while a field in the same `group` has focus, or
   * the slots themselves, to point out which letters to remember.
   */
  emphasis?: 'next' | 'slots'
  /** One entry per letter, spaces excluded, once the answer has been checked. */
  marks?: readonly boolean[]
}

const GAP_REM = 0.25
const MAX_TILE_REM = 2.75

/** A word as letter tiles, in the target language's direction. The longest word sets the size. */
export function LetterTiles({ words, emphasis, marks }: LetterTilesProps) {
  const longest = Math.max(...words.map((word) => word.length))
  const style = {
    '--tile': `min(${MAX_TILE_REM}rem, calc((100cqw - ${(longest - 1) * GAP_REM}rem) / ${longest}))`,
  } as CSSProperties
  let letterIndex = 0

  return (
    <TargetText as="div" className="@container w-full">
      <div style={style} className="flex flex-wrap justify-center gap-x-4 gap-y-2">
        {words.map((word, wordIndex) => (
          <div key={wordIndex} className="flex gap-1">
            {word.map((tile, i) => {
              const isCorrect = marks?.[letterIndex++]
              return <Tile key={i} tile={tile} emphasis={emphasis} isCorrect={isCorrect} />
            })}
          </div>
        ))}
      </div>
    </TargetText>
  )
}

function Tile({
  tile: { char, isSlot, isNext },
  emphasis,
  isCorrect,
}: {
  tile: LetterTile
  emphasis: LetterTilesProps['emphasis']
  isCorrect: boolean | undefined
}) {
  const look = !isSlot
    ? 'border-transparent bg-tint'
    : isCorrect === false
      ? 'border-warn bg-elevated text-warn'
      : isCorrect
        ? 'border-success bg-elevated text-success'
        : emphasis === 'slots'
          ? 'border-accent bg-elevated text-accent'
          : emphasis === 'next' && isNext
          ? 'border-line bg-elevated group-has-[input:focus]:border-accent'
          : char
            ? 'border-edge bg-elevated'
            : 'border-line bg-surface'
  return (
    <span
      className={`grid h-[max(2.25rem,calc(var(--tile)*1.15))] w-(--tile) place-items-center rounded-lg border-2 text-[min(1.6rem,calc(var(--tile)*0.8))] leading-none font-bold transition-colors duration-140 ${look}`}
    >
      {/* Remounting on a new letter restarts the pop. */}
      <span key={char} className={isSlot && char ? 'animate-pop' : ''}>
        {char}
      </span>
    </span>
  )
}

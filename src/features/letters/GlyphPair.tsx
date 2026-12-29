import type { ScriptSymbol } from '../../engine/types'
import { glyphPair } from './symbolText'

/** Both forms next to each other, and an italic that looks like another letter beside them. */
export function GlyphPair({ symbol }: { symbol: ScriptSymbol }) {
  const trap = symbol.forms?.find(({ isTrap }) => isTrap)
  if (!trap) return glyphPair(symbol)
  return (
    <>
      {glyphPair(symbol)} <span className="italic">{trap.glyph}</span>
    </>
  )
}

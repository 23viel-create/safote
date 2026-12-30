import type { SilentFade } from '../engine/orthography'

interface GeminateLettersProps {
  text: string
  /** Positions in `text` of letters that are said long. */
  indices?: readonly number[]
  fade: SilentFade
}

/**
 * Text inside `<TargetText>` with a mark above every letter that is said long. The mark is drawn
 * and not written, because the fonts of many devices misplace the character for it; the text
 * itself stays as it is printed.
 */
export function GeminateLetters({ text, indices, fade }: GeminateLettersProps) {
  if (!indices?.length || fade === 'none') return text
  let at = 0
  return [...text].map((letter) => {
    const position = at
    at += letter.length
    return indices.includes(position) ? (
      <span key={position} data-geminate={fade} className="geminate">
        {letter}
      </span>
    ) : (
      letter
    )
  })
}

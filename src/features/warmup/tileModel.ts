export interface LetterTile {
  /** Empty while a slot waits for its letter. */
  char: string
  /** A letter the learner supplies, rather than one that is given. */
  isSlot: boolean
  /** The slot that the next typed letter fills. */
  isNext: boolean
}

/** Letters, each with the marks written on it. */
export const splitLetters = (text: string): string[] => text.match(/\P{M}\p{M}*/gu) ?? []

/** A letter without its marks: what the learner is asked for. */
export const baseLetter = (letter: string) => letter.replace(/\p{M}/gu, '')

/** The letters behind the blanks, in order. A skeleton has one `_` for a letter and its marks. */
export function hiddenLetters(slots: string, text: string): string[] {
  const letters = splitLetters(text)
  return splitLetters(slots).flatMap((slot, i) => (slot === '_' ? letters[i]! : []))
}

/** Tiles for each word of a skeleton such as `l__k ___`. */
export function buildTiles(slots: string, typed: string | readonly string[]): LetterTile[][] {
  let slotIndex = 0
  return slots.split(' ').map((word) =>
    splitLetters(word).map((char) => {
      if (char !== '_') return { char, isSlot: false, isNext: false }
      const index = slotIndex++
      return { char: typed[index] ?? '', isSlot: true, isNext: index === typed.length }
    }),
  )
}

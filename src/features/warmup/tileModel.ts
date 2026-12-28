export interface LetterTile {
  /** Empty while a slot waits for its letter. */
  char: string
  /** A letter the learner supplies, rather than one that is given. */
  isSlot: boolean
  /** The slot that the next typed letter fills. */
  isNext: boolean
}

export const countSlots = (slots: string) => slots.split('_').length - 1

/** Puts the typed letters into the blanks, in order. */
export function fillSlots(slots: string, typed: string): string {
  let next = 0
  return slots.replace(/_/g, (blank) => typed[next++] ?? blank)
}

/** Tiles for each word of a skeleton such as `l__k ___`. */
export function buildTiles(slots: string, typed: string): LetterTile[][] {
  let slotIndex = 0
  return slots.split(' ').map((word) =>
    [...word].map((char) => {
      if (char !== '_') return { char, isSlot: false, isNext: false }
      const index = slotIndex++
      return { char: typed[index] ?? '', isSlot: true, isNext: index === typed.length }
    }),
  )
}

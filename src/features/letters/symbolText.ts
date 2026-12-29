import type { LetterProgress, ScriptSymbol } from '../../engine/types'

/** Both forms next to each other, as on a classroom wall: `A a`. */
export const glyphPair = ({ glyph, secondaryGlyph }: ScriptSymbol) =>
  secondaryGlyph ? `${glyph} ${secondaryGlyph}` : glyph

const STATUS: Record<LetterProgress['status'], string> = {
  unseen: 'עוד לא תרגלתם',
  introduced: 'בתרגול',
  mastered: 'אצלכם',
  tested_out: 'ידוע מהאבחון',
}

export const statusText = (progress: LetterProgress | undefined) =>
  STATUS[progress?.status ?? 'unseen']

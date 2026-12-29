import { type SilentFade, splitSilent } from '../engine/orthography'

const INK: Record<SilentFade, string> = {
  light: 'text-silent',
  partial: 'text-silent-partial',
  none: '',
}

interface SilentLettersProps {
  text: string
  /** Positions in `text` of letters that are not heard. */
  silentIndices?: readonly number[]
  fade: SilentFade
  /** For an explanation: the silent letters are also underlined, whatever the fade. */
  isExplained?: boolean
}

/** Text inside `<TargetText>` whose silent letters are lighter than the rest. */
export function SilentLetters({ text, silentIndices, fade, isExplained }: SilentLettersProps) {
  if (!silentIndices?.length || (fade === 'none' && !isExplained)) return text
  return splitSilent(text, silentIndices).map(({ text: part, isSilent }, i) =>
    isSilent ? (
      <span
        key={i}
        data-silent={fade}
        className={`transition-colors duration-160 ${INK[fade]} ${
          isExplained ? 'underline decoration-dotted decoration-2 underline-offset-4' : ''
        }`}
      >
        {part}
      </span>
    ) : (
      part
    ),
  )
}

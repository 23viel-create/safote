import type { SilentFade } from '../engine/orthography'
import { useActivePack } from './ActivePackContext'
import { GeminateLetters } from './GeminateLetters'
import { SilentLetters } from './SilentLetters'

interface AidedLettersProps {
  text: string
  /** Positions in `text` that the pack's `orthographyAid` is about (`aidedIndices`). */
  indices?: readonly number[]
  fade: SilentFade
  /** For an explanation: the letters are pointed out whatever the fade. */
  isExplained?: boolean
}

/** Text inside `<TargetText>` that shows what its spelling hides, for as long as that helps. */
export function AidedLetters({ text, indices, fade, isExplained }: AidedLettersProps) {
  const { orthographyAid } = useActivePack()
  return orthographyAid === 'gemination_fade' ? (
    <GeminateLetters text={text} indices={indices} fade={isExplained ? 'light' : fade} />
  ) : (
    <SilentLetters text={text} silentIndices={indices} fade={fade} isExplained={isExplained} />
  )
}

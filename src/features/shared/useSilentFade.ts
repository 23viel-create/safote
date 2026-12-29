import { useState } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { type SilentFade, exposureOf, fadeForExposure } from '../../engine/orthography'
import type { LexicalUnit } from '../../engine/types'

/** How light a unit's silent letters are. Stays the same after the answer, which counts as a meeting. */
export function useSilentFade(unit: LexicalUnit): SilentFade {
  const { orthographyAid } = useActivePack()
  const [fade] = useState(() => fadeForExposure(orthographyAid, exposureOf(unit)))
  return fade
}

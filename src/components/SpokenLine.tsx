import type { SpokenForm } from '../engine/types'
import { SpokenSound } from './SpokenSound'
import { TargetText } from './TargetText'

/** How a text is really said: next to the dictionary's form if there is one, and in L1 letters. */
export function SpokenLine({ heard }: { heard: SpokenForm }) {
  const { standard, spoken, noteL1 } = heard
  return (
    <>
      {/* The line follows the interface, so that both lines start on the same side. */}
      <p>
        <TargetText className="font-reading">
          {standard !== undefined && (
            <>
              <span className="text-muted">{standard}</span>
              <span aria-hidden="true"> → </span>
            </>
          )}
          {spoken}
        </TargetText>
      </p>
      <p className="text-muted">
        <SpokenSound heard={heard} />
      </p>
      {noteL1 !== undefined && <p className="text-sm text-muted">{noteL1}</p>}
    </>
  )
}

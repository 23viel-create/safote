import type { PassNumber } from './PassageText'

const LABELS: Record<PassNumber, string> = { 1: '1.0x', 2: '1.12x', 3: 'שקט' }

/** Where this reading stands among the passes. */
export function PassMarker({ pass, count = 3 }: { pass: PassNumber; count?: 2 | 3 }) {
  return (
    <ol aria-label="סבבי קריאה" className="flex gap-1.5 text-sm">
      {([1, 2, 3] as const).slice(0, count).map((number) => (
        <li
          key={number}
          aria-current={number === pass ? 'step' : undefined}
          className={`rounded-full px-3 py-1 transition-colors duration-160 ${
            number === pass ? 'bg-lang-tint font-semibold text-lang' : 'text-muted'
          }`}
        >
          <bdi>{LABELS[number]}</bdi>
        </li>
      ))}
    </ol>
  )
}

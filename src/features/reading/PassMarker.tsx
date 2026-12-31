import type { PassNumber } from './PassageText'

const LABELS: Record<PassNumber, string> = { 1: '1.0x', 2: '1.12x', 3: 'שקט' }

const STORY_TITLES: Record<PassNumber, string> = {
  1: 'קריאה משותפת עם הקריין',
  2: 'האצת עיניים ברצף',
  3: 'קריאה עצמאית ללא עזרים',
}

const DIALOGUE_TITLES: Record<PassNumber, string> = {
  1: 'הקשבה ומעקב אחרי השורות',
  2: 'אותה שיחה, קצת יותר מהר',
  3: '',
}

/** What this pass is for, in one line. */
export function PassBanner({ pass, isTalk }: { pass: PassNumber; isTalk: boolean }) {
  return (
    <h2 data-pass-banner className="leading-snug font-bold">
      מעבר {pass}: {(isTalk ? DIALOGUE_TITLES : STORY_TITLES)[pass]}
    </h2>
  )
}

/** Where this reading stands among the passes. */
export function PassMarker({ pass, count = 3 }: { pass: PassNumber; count?: 2 | 3 }) {
  return (
    <ol aria-label="מעברי הקריאה" className="flex gap-1.5 text-sm">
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

import type { PackLabels } from '../../components/packLabels'
import type { ProgressDelta } from '../../engine/progressDelta'
import type { SessionGains } from './summarizeSession'

export interface DeltaText {
  before: string
  after: string
  gain: string
}

/**
 * Two numbers and their difference, with as few decimals as show a change. Both are rounded
 * down, so nothing looks reached before it is, and the difference is that of the numbers shown.
 * `null` when the change is too small to be shown at all.
 */
function pair(from: number, to: number, decimals: readonly number[], suffix = ''): DeltaText | null {
  for (const digits of decimals) {
    const scale = 10 ** digits
    const [a, b] = [from, to].map((value) => Math.floor(value * scale + 1e-6)) as [number, number]
    if (b > a) {
      const show = (value: number) => `${(value / scale).toFixed(digits)}${suffix}`
      return { before: show(a), after: show(b), gain: `+${show(b - a)}` }
    }
  }
  return null
}

export function deltaText(delta: ProgressDelta): DeltaText | null {
  const { kind, from, to } = delta
  switch (kind) {
    case 'new_stage':
      return { before: `שלב ${from}`, after: `שלב ${to}`, gain: `+${to - from}` }
    case 'stage_progress':
      return pair(from * 100, to * 100, [0, 1], '%')
    case 'track':
      return pair(from, to, [1, 2])
    case 'automated_words':
      return pair(from, to, [0])
  }
}

const counted = (count: number, [one, many]: readonly [string, string]) =>
  count === 0 ? [] : [count === 1 ? one : `${count} ${many}`]

/** What was practiced, in words. Empty when nothing was. */
export const gainsText = (
  { strengthened, introduced, practicedPatternIds }: SessionGains,
  labels: Pick<PackLabels, 'strengthened' | 'introduced'>,
): string[] => [
  ...counted(strengthened.length, labels.strengthened),
  ...counted(introduced.length, labels.introduced),
  ...counted(practicedPatternIds.length, ['תבנית משפט אחת', 'תבניות משפט']),
]

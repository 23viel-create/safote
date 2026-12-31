import type { CSSProperties } from 'react'
import type { MascotState } from '../engine/mascotReactions'

/** Small variations of every pose: how the head leans, and where the eyes go. */
const POSES = [
  { tilt: '-5deg', look: '0' },
  { tilt: '5deg', look: '1px' },
  { tilt: '-2deg', look: '-1px' },
  { tilt: '7deg', look: '0' },
  { tilt: '-7deg', look: '1px' },
] as const

/** An arm from the shoulder, and the hand at its end. */
const ARMS: Record<MascotState, readonly [near: Arm, far: Arm]> = {
  idle_guide: [
    { path: 'M41 84C30 88 26 98 30 106', hand: [31, 107] },
    // One hand under the chin: it is curious.
    { path: 'M79 84C90 86 92 76 82 72', hand: [80, 71] },
  ],
  happy: [
    { path: 'M41 84C29 86 25 78 27 70', hand: [27, 68] },
    { path: 'M79 84C91 86 95 78 93 70', hand: [93, 68] },
  ],
  celebrate: [
    { path: 'M41 84C18 78 8 58 7 38', hand: [7, 35] },
    { path: 'M79 84C102 78 112 58 113 38', hand: [113, 35] },
  ],
  miss_encourage: [
    { path: 'M41 84C30 88 26 98 30 106', hand: [31, 107] },
    // An open hand towards the learner.
    { path: 'M79 84C90 90 99 88 103 80', hand: [105, 78] },
  ],
  sad_encourage: [
    { path: 'M41 84C33 94 42 101 54 99', hand: [56, 99] },
    { path: 'M79 84C87 94 78 101 66 99', hand: [64, 99] },
  ],
}

interface Arm {
  path: string
  hand: readonly [x: number, y: number]
}

const MOUTHS: Record<MascotState, string> = {
  idle_guide: 'M53 61Q60 66 67 61',
  happy: 'M49 58Q60 75 71 58Q60 62 49 58Z',
  celebrate: 'M48 57Q60 79 72 57Q60 60 48 57Z',
  miss_encourage: 'M52 61Q61 67 69 60',
  sad_encourage: 'M53 64Q60 60 67 64',
}

const BROWS: Record<MascotState, readonly [string, string]> = {
  idle_guide: ['M43 33Q48 30 53 32', 'M67 31Q72 28 77 31'],
  happy: ['M43 32Q48 28 53 31', 'M67 31Q72 28 77 32'],
  celebrate: ['M43 30Q48 26 53 29', 'M67 29Q72 26 77 30'],
  // Only one is raised.
  miss_encourage: ['M43 34Q48 32 53 33', 'M67 30Q72 25 78 29'],
  sad_encourage: ['M43 35Q48 31 53 30', 'M67 30Q72 31 77 35'],
}

interface MascotMonkeyProps {
  mood: MascotState
  /** 0 to 4: which variation of the pose. */
  variant?: number
  /** Sets the size, which is square. */
  className?: string
}

/**
 * The companion, drawn in a few shapes and moved by CSS alone. Its scarf has the color of the
 * language. Decorative: what it means is always written next to it.
 */
export function MascotMonkey({ mood, variant = 0, className = 'size-24' }: MascotMonkeyProps) {
  const { tilt, look } = POSES[variant % POSES.length]!
  const [near, far] = ARMS[mood]
  const isLaughing = mood === 'happy' || mood === 'celebrate'
  const isSad = mood === 'sad_encourage'
  return (
    <svg
      viewBox="0 0 120 120"
      aria-hidden="true"
      data-mood={mood}
      data-variant={variant}
      style={{ '--pose-tilt': tilt, '--pose-look': look } as CSSProperties}
      className={`monkey shrink-0 overflow-visible ${className}`}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g className="monkey-whole">
        <path
          className="monkey-tail fill-none stroke-monkey-shade"
          strokeWidth="5"
          d="M82 108C104 110 110 96 101 90C95 86 90 93 96 96"
        />
        <g className="monkey-body">
          <ellipse cx="48" cy="112" rx="11" ry="5.5" className="fill-monkey-shade" />
          <ellipse cx="72" cy="112" rx="11" ry="5.5" className="fill-monkey-shade" />
          <ellipse cx="60" cy="94" rx="23" ry="20" className="fill-monkey-fur" />
          <ellipse cx="60" cy="98" rx="13.5" ry="13" className="fill-monkey-face" />
        </g>
        {[near, far].map(({ path, hand: [x, y] }, i) => (
          <g key={i} className="monkey-arm">
            <path d={path} strokeWidth="8" className="fill-none stroke-monkey-fur" />
            <circle cx={x} cy={y} r="5" className="fill-monkey-face" />
          </g>
        ))}
        <path
          data-scarf
          d="M40 76Q60 88 80 76L78 83Q69 87 64 87L60 97L55 87Q48 86 42 83Z"
          className="fill-lang"
        />
        <g className="monkey-head">
          {[24, 96].map((x, i) => (
            // Sad ears hang.
            <g key={x} transform={isSad ? `translate(${i === 0 ? 1 : -1} 9)` : undefined}>
              <g className={`monkey-ear ${i === 1 ? 'monkey-ear-far' : ''}`}>
                <ellipse cx={x} cy="44" rx="12" ry={isSad ? 10 : 13} className="fill-monkey-fur" />
                <ellipse cx={x} cy="44" rx="6.5" ry={isSad ? 5 : 7.5} className="fill-monkey-face" />
              </g>
            </g>
          ))}
          <path d="M54 12Q58 3 63 9Q70 4 68 13Z" className="fill-monkey-shade" />
          <ellipse cx="60" cy="44" rx="35" ry="34" className="fill-monkey-fur" />
          <path
            d="M60 27C68 18 85 24 84 39C84 46 80 49 81 56C81 69 71 74 60 74S39 69 39 56C40 49 36 46 36 39C35 24 52 18 60 27Z"
            className="fill-monkey-face"
          />
          {BROWS[mood].map((d) => (
            <path key={d} d={d} strokeWidth="2.4" className="fill-none stroke-monkey-shade" />
          ))}
          <g className="monkey-eyes">
            {isLaughing ? (
              [48, 72].map((x) => (
                <path
                  key={x}
                  d={`M${x - 5} 43Q${x} 35 ${x + 5} 43`}
                  strokeWidth="3.4"
                  className="fill-none stroke-monkey-line"
                />
              ))
            ) : (
              <g className="monkey-pupils">
                {[48, 72].map((x) => (
                  <g key={x}>
                    <ellipse cx={x} cy="42" rx="4.6" ry={isSad ? 5 : 5.8} className="fill-monkey-line" />
                    <circle cx={x + 1.6} cy="39.6" r="1.6" className="fill-monkey-face" />
                  </g>
                ))}
              </g>
            )}
          </g>
          <circle cx="42" cy="53" r="4" className="fill-monkey-blush" opacity="0.55" />
          <circle cx="78" cy="53" r="4" className="fill-monkey-blush" opacity="0.55" />
          <path
            d="M57 51.5Q60 54.5 63 51.5"
            strokeWidth="2.4"
            className="fill-none stroke-monkey-shade"
          />
          <path
            d={MOUTHS[mood]}
            strokeWidth="2.6"
            className={`stroke-monkey-line ${isLaughing ? 'fill-monkey-line' : 'fill-none'}`}
          />
        </g>
      </g>
    </svg>
  )
}

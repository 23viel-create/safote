import type { ReactNode } from 'react'
import type { FlagId } from '../languages'

/** Equal bands from top to bottom, or from left to right. */
const bands = (colors: readonly string[], isUpright = false) =>
  colors.map((fill, i) => {
    const size = 24 / colors.length
    return isUpright ? (
      <rect key={i} x={i * size} width={size + 0.1} height="24" fill={fill} />
    ) : (
      <rect key={i} y={i * size} width="24" height={size + 0.1} fill={fill} />
    )
  })

/** A five-pointed star. `turn` is in degrees. */
function Star({ x, y, r, turn = 0, fill }: { x: number; y: number; r: number; turn?: number; fill: string }) {
  const points = Array.from({ length: 10 }, (_, i) => {
    const angle = ((i * 36 - 90 + turn) * Math.PI) / 180
    const length = i % 2 === 0 ? r : r * 0.4
    return `${(x + length * Math.cos(angle)).toFixed(2)},${(y + length * Math.sin(angle)).toFixed(2)}`
  })
  return <polygon points={points.join(' ')} fill={fill} />
}

/** A letter in gold on a plain ground, for a language that no single country stands for. */
const emblem = (ground: string, letter: ReactNode) => (
  <>
    <rect width="24" height="24" fill={ground} />
    <rect x="2" y="2" width="20" height="20" rx="4.5" fill="none" stroke="#e3bd62" strokeWidth="0.9" />
    {letter}
  </>
)

/**
 * Real flags have colors of their own, so these are the only literal colors in the components.
 * Letters are outlines, not text, and look the same on every device. To add a country, add its
 * id in `languages/manifest.ts` and its drawing here.
 */
export const FLAGS: Readonly<Record<FlagId, ReactNode>> = {
  gb: (
    <>
      <rect width="24" height="24" fill="#1f3a7a" />
      <path d="M0 0l24 24M24 0L0 24" stroke="#fff" strokeWidth="5" />
      <path d="M0 0l24 24M24 0L0 24" stroke="#c8202f" strokeWidth="1.8" />
      <path d="M12 0v24M0 12h24" stroke="#fff" strokeWidth="7.6" />
      <path d="M12 0v24M0 12h24" stroke="#c8202f" strokeWidth="4.4" />
    </>
  ),
  ru: bands(['#ffffff', '#2b4fa8', '#d1302c']),
  fr: bands(['#26479b', '#ffffff', '#dc3340'], true),
  es: (
    <>
      <rect width="24" height="24" fill="#c0202b" />
      <rect y="6" width="24" height="12" fill="#f6c02c" />
    </>
  ),
  cn: (
    <>
      <rect width="24" height="24" fill="#d8261c" />
      <Star x={8} y={9.5} r={5} fill="#fbdc3c" />
      <Star x={15.5} y={4.6} r={1.7} turn={25} fill="#fbdc3c" />
      <Star x={18.4} y={8} r={1.7} turn={45} fill="#fbdc3c" />
      <Star x={18.4} y={12.2} r={1.7} fill="#fbdc3c" />
      <Star x={15.5} y={15.4} r={1.7} turn={20} fill="#fbdc3c" />
    </>
  ),
  jp: (
    <>
      <rect width="24" height="24" fill="#ffffff" />
      <circle cx="12" cy="12" r="6.4" fill="#c31938" />
    </>
  ),
  et: (
    <>
      {bands(['#1c8a3c', '#fbd52c', '#d6242c'])}
      <circle cx="12" cy="12" r="6" fill="#1e56b0" />
      <Star x={12} y={12.3} r={4.4} fill="#fbd52c" />
    </>
  ),
  il: (
    <>
      <rect width="24" height="24" fill="#ffffff" />
      <path d="M0 4.4h24M0 19.6h24" stroke="#1f4fa8" strokeWidth="3" />
      <path d="M12 7.4l4 6.9H8zM12 16.6l-4-6.9h8z" fill="none" stroke="#1f4fa8" strokeWidth="1.1" />
    </>
  ),
  arabic: emblem(
    '#17694a',
    <path
      fill="#f0cd78"
      d="M12.36 19.25Q10.9 19.25 9.83 18.73Q8.77 18.2 8.19 17.23Q7.61 16.26 7.61 14.95Q7.61 12.93 9.01 11.42Q8.41 11.14 7.95 10.68Q7.5 10.22 7.27 9.72Q7.05 9.22 7.05 8.75Q7.05 8.19 7.26 7.54Q7.48 6.9 7.86 6.31Q8.24 5.72 8.71 5.33Q9.4 4.75 10.17 4.75Q10.82 4.75 11.53 5.18Q12.24 5.61 13.01 6.49L12.62 7.24Q12.06 7.01 11.57 6.91Q11.08 6.81 10.65 6.81Q10 6.81 9.49 6.95Q8.97 7.09 8.38 7.4Q8.43 8.41 9.06 9.09Q9.68 9.76 10.75 10.02Q11.57 9.53 12.47 9.13Q13.36 8.73 14.37 8.39Q14.58 8.69 14.58 9.35Q14.58 9.74 14.42 10.05Q14.26 10.36 13.91 10.6Q13.76 10.71 13.42 10.87Q13.08 11.03 12.58 11.23Q10.95 11.87 10.15 12.39Q9.35 12.92 8.95 13.53Q8.77 13.83 8.66 14.17Q8.56 14.5 8.56 14.84Q8.56 15.91 9.54 16.5Q10.52 17.1 12.39 17.1Q12.77 17.1 13.16 17.07Q13.55 17.05 13.96 16.99Q14.35 16.93 15.05 16.79Q15.74 16.65 16.71 16.43L16.95 17.21Q15.34 18.2 14.14 18.73Q12.93 19.25 12.36 19.25Z"
    />,
  ),
  yiddish: emblem(
    '#35327f',
    <path
      fill="none"
      stroke="#f0cd78"
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M8 7.4h2.2v4.4M13.8 7.4H16v4.4M8.2 16.6h7.6"
    />,
  ),
}

/** The flag of a language. Decorative: the control or heading around it says which one it is. */
export function LanguageFlag({ flagId, className = 'size-6' }: { flagId: FlagId; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      data-flag={flagId}
      className={`${className} shrink-0 overflow-hidden rounded-[27%]`}
    >
      {FLAGS[flagId]}
      {/* Keeps white parts apart from a light page, and dark ones from a dark page. */}
      <rect
        x="0.5"
        y="0.5"
        width="23"
        height="23"
        rx="6"
        fill="none"
        className="stroke-edge"
        strokeOpacity="0.55"
      />
    </svg>
  )
}

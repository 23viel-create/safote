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
 * Letters are outlines, not text, and look the same on every device. All 21 planned languages
 * have theirs, simplified to what can be told at the size of a letter.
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
  ph: (
    <>
      <rect width="24" height="12.1" fill="#1f4aa8" />
      <rect y="12" width="24" height="12" fill="#c8202f" />
      <path d="M0 0l15 12L0 24z" fill="#ffffff" />
      <circle cx="5.2" cy="12" r="2" fill="#f6c02c" />
      <path
        d="M5.2 8v8M1.2 12h8M2.4 9.2l5.6 5.6M8 9.2l-5.6 5.6"
        stroke="#f6c02c"
        strokeWidth="0.9"
        strokeLinecap="round"
      />
      <Star x={1.8} y={4.4} r={1.2} fill="#f6c02c" />
      <Star x={1.8} y={19.6} r={1.2} fill="#f6c02c" />
      <Star x={12} y={12} r={1.2} turn={90} fill="#f6c02c" />
    </>
  ),
  ua: bands(['#2b62b8', '#fbd52c']),
  br: (
    <>
      <rect width="24" height="24" fill="#158a43" />
      <path d="M12 3.4L22 12 12 20.6 2 12z" fill="#fbd52c" />
      <circle cx="12" cy="12" r="4.6" fill="#22408f" />
      <path d="M7.6 10.9q4.8-.5 8.7 2.7" fill="none" stroke="#ffffff" strokeWidth="1" />
    </>
  ),
  it: bands(['#1c8a4a', '#ffffff', '#cf2b37'], true),
  de: bands(['#1c1c1c', '#d1202c', '#f6c02c']),
  ro: bands(['#22408f', '#fbd52c', '#cf2030'], true),
  gr: (
    <>
      {bands(['#2563b0', '#fff', '#2563b0', '#fff', '#2563b0', '#fff', '#2563b0', '#fff', '#2563b0'])}
      <rect width="13.4" height="13.4" fill="#2563b0" />
      <path d="M6.7 0v13.4M0 6.7h13.4" stroke="#ffffff" strokeWidth="2.7" />
    </>
  ),
  th: (
    <>
      <rect width="24" height="24" fill="#cc2436" />
      <rect y="4" width="24" height="16" fill="#ffffff" />
      <rect y="8" width="24" height="8" fill="#2b2f66" />
    </>
  ),
  kr: (
    <>
      <rect width="24" height="24" fill="#ffffff" />
      <g transform="rotate(33.7 12 12)">
        <circle cx="12" cy="12" r="5" fill="#1f4a9c" />
        <path d="M7 12a5 5 0 0 1 10 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 0-5 0z" fill="#cf2b3a" />
      </g>
      <g stroke="#1c1c1c" strokeWidth="1">
        <path d="M2.7 7.1l2.8-4.2M4.1 8l2.8-4.2M5.5 8.9l2.8-4.2" />
        <path d="M15.7 19.3l2.8-4.2M17.1 20.2l2.8-4.2M18.5 21.1l2.8-4.2" />
        <path d="M15.7 4.7l1.1 1.7M17.4 7.2l1.1 1.7M17.1 3.8l1.1 1.7M18.8 6.3l1.1 1.7M18.5 2.9l1.1 1.7M20.2 5.4l1.1 1.7" />
        <path d="M2.7 16.9l2.8 4.2M4.1 16l1.1 1.7M5.8 18.5l1.1 1.7M5.5 15.1l2.8 4.2" />
      </g>
    </>
  ),
  in: (
    <>
      {bands(['#f3902f', '#ffffff', '#1c8a3c'])}
      <circle cx="12" cy="12" r="3" fill="none" stroke="#22408f" strokeWidth="0.8" />
      <path
        d="M12 9v6M9 12h6M9.9 9.9l4.2 4.2M14.1 9.9l-4.2 4.2"
        stroke="#22408f"
        strokeWidth="0.45"
      />
    </>
  ),
  er: (
    <>
      <rect width="24" height="12.1" fill="#2f9e4f" />
      <rect y="12" width="24" height="12" fill="#3f86cf" />
      <path d="M0 0l24 12L0 24z" fill="#d6242c" />
      <circle cx="7.4" cy="12" r="3.7" fill="none" stroke="#f6c02c" strokeWidth="1" />
      <path d="M7.4 14.4V9.8M7.4 12.4L5.9 11M7.4 12.4L8.9 11" stroke="#f6c02c" strokeWidth="0.9" strokeLinecap="round" />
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

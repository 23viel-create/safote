const PATHS = {
  soundOn: 'M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11',
  soundOff: 'M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5',
  settings: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4M9 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4',
  back: 'M15 5l-7 7 7 7',
  down: 'M6 9.5l6 6 6-6',
  erase: 'M9 6h11v12H9l-5.5-6zM12 9.5l5 5M17 9.5l-5 5',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  close: 'M6 6l12 12M18 6L6 18',
  practice: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17M10 8.5v7l5.5-3.5z',
  /** The letter alef: the interface is in Hebrew whatever the language. */
  letters: 'M6.5 5l11 14M7 19c-.6-4 .6-6.6 3.2-8.8M17 5c.6 3.6-.6 6-3.2 8.2',
  foundations: 'M12 4l8.5 4.25L12 12.5 3.5 8.25zM3.5 12.25L12 16.5l8.5-4.25M3.5 16L12 20.25 20.5 16',
  progress: 'M5 19.5v-5M12 19.5v-9.5M19 19.5v-15',
} as const

export type IconName = keyof typeof PATHS

interface IconProps {
  name: IconName
  className?: string
}

/** Decorative: the control around it carries the name. */
export function Icon({ name, className = 'size-6' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      // These have a direction, and follow the interface: "back" points right in RTL.
      className={`${className} shrink-0 ${['back', 'erase', 'practice', 'progress'].includes(name) ? 'rtl:-scale-x-100' : ''}`}
    >
      <path d={PATHS[name]} />
    </svg>
  )
}

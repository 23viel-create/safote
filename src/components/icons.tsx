const PATHS = {
  soundOn: 'M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11',
  soundOff: 'M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5',
  settings: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4M9 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4',
  back: 'M15 5l-7 7 7 7',
  down: 'M6 9.5l6 6 6-6',
  erase: 'M9 6h11v12H9l-5.5-6zM12 9.5l5 5M17 9.5l-5 5',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  close: 'M6 6l12 12M18 6L6 18',
  home: 'M4 11l8-7 8 7v8.5a1 1 0 0 1-1 1h-4.5V14h-5v6.5H5a1 1 0 0 1-1-1z',
  user: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4.5 20.5c.6-4 3.6-6 7.5-6s6.9 2 7.5 6',
  foundations: 'M12 4l8.5 4.25L12 12.5 3.5 8.25zM3.5 12.25L12 16.5l8.5-4.25M3.5 16L12 20.25 20.5 16',
  play: 'M8 5.5v13l10.5-6.5z',
  pause: 'M8.5 6v12M15.5 6v12',
  replay: 'M5 4.5V10h5.5M5.4 10a7.5 7.5 0 1 1-.9 4.5',
  /** A dial, for anything that sets a pace. */
  speed: 'M4.8 17.5a8.5 8.5 0 1 1 14.4 0M12 14l-3.5-4.5',
  hint: 'M9.5 18.5h5M10.5 21h3M12 3.5a6 6 0 0 0-3.5 10.9c.7.5 1 1.2 1 2.1h5c0-.9.3-1.6 1-2.1A6 6 0 0 0 12 3.5',
  peek: 'M3 12s3.2-6 9-6 9 6 9 6-3.2 6-9 6-9-6-9-6M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5',
  download: 'M12 4v10.5M7.5 10.5L12 15l4.5-4.5M5 19.5h14',
  verified: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17M8.5 12.5L11 15l4.5-5',
  info: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17M12 11v5M12 8v.01',
  next: 'M9 5l7 7-7 7',
  ear: 'M7 9.5a5 5 0 1 1 10 0c0 3-2.5 3.8-3 6.3-.4 2.2-1.6 3.7-3.5 3.7a3 3 0 0 1-3-3M9.8 9.7a2.3 2.3 0 0 1 4.5.2c0 1.4-1.6 1.7-1.6 3.1',
  mic: 'M12 3.5a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0v-5a3 3 0 0 0-3-3M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5',
  book: 'M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5M12 6.5v13',
  blocks: 'M4 5h7v6H4zM14.5 5H20v6h-5.5zM4 14.5h5.5v5H4zM13 14.5h7v5h-7z',
  chat: 'M5 5h14a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 16h-7l-4.5 4v-4H5a1.5 1.5 0 0 1-1.5-1.5v-8A1.5 1.5 0 0 1 5 5',
  checkup: 'M8.5 5H6a1 1 0 0 0-1 1v13.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-2.5M9 3.5h6V7H9zM8.5 13.5L11 16l4.5-5',
  plus: 'M12 5v14M5 12h14',
  bolt: 'M13 3.5L5.5 13.5H11l-1 7 7.5-10H12z',
  pencil: 'M4.5 19.5l1-4L16 5l3 3L8.5 18.5z',
} as const

export type IconName = keyof typeof PATHS

/** These have a direction: "back" points right in RTL. Media controls look the same everywhere. */
const FOLLOWS_INTERFACE: ReadonlySet<IconName> = new Set<IconName>(['back', 'next', 'erase', 'chat'])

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
      className={`${className} shrink-0 ${FOLLOWS_INTERFACE.has(name) ? 'rtl:-scale-x-100' : ''}`}
    >
      <path d={PATHS[name]} />
    </svg>
  )
}

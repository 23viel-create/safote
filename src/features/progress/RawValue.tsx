/** Technical figures, which always read from left to right. For Advanced Mode. */
export function RawValue({ children }: { children: string }) {
  return (
    <span dir="ltr" lang="en" className="mt-1 block text-start text-sm text-muted tabular-nums">
      {children}
    </span>
  )
}

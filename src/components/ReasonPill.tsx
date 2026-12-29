/** Why this item was chosen today, in a few words of L1. */
export function ReasonPill({ children }: { children: string }) {
  return (
    <p className="w-fit rounded-full bg-tint px-3 py-1 text-sm text-muted">
      <span className="sr-only">למה עכשיו: </span>
      {children}
    </p>
  )
}

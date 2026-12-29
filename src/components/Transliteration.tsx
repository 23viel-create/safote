import type { ReactNode } from 'react'
import { useActivePack } from './ActivePackContext'

/** How a target text sounds, in L1 letters. Isolated, because it may stand inside target text. */
export function Transliteration({
  children,
  as: Tag = 'span',
  className = '',
}: {
  children: ReactNode
  as?: 'span' | 'p'
  className?: string
}) {
  const { l1Code, l1Dir } = useActivePack()
  return (
    <Tag
      lang={l1Code}
      dir={l1Dir}
      data-transliteration
      className={`font-l1 ${className}`}
      style={{ unicodeBidi: 'isolate' }}
    >
      {children}
    </Tag>
  )
}

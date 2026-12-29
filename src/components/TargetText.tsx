import type { ReactNode } from 'react'
import type { TextDirection } from '../engine/types'
import { useActivePack } from './ActivePackContext'

interface TargetTextProps {
  children: ReactNode
  /** Inline (`span`) by default; use `p` or `div` for block content. */
  as?: 'span' | 'p' | 'div'
  /** Defaults to the active pack's target language. */
  lang?: string
  /** Defaults to the active pack's target direction. */
  dir?: TextDirection
  className?: string
}

/** Required wrapper for ALL target-language content, isolating it from the L1 UI direction. */
export function TargetText({ children, as: Tag = 'span', lang, dir, className }: TargetTextProps) {
  const pack = useActivePack()
  return (
    <Tag
      lang={lang ?? pack.l2Code}
      dir={dir ?? pack.targetDir}
      className={[pack.targetFontClass, className].filter(Boolean).join(' ') || undefined}
      style={{ unicodeBidi: 'isolate' }}
    >
      {children}
    </Tag>
  )
}

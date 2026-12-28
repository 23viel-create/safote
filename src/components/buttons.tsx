import type { ButtonHTMLAttributes } from 'react'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement>

const BASE =
  'touch-target rounded-xl px-5 py-3 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50'

export function PrimaryButton({ className = '', ...props }: ButtonProps) {
  return (
    <button type="button" className={`${BASE} bg-accent text-surface ${className}`} {...props} />
  )
}

export function SecondaryButton({ className = '', ...props }: ButtonProps) {
  return (
    <button
      type="button"
      className={`${BASE} border border-line bg-surface text-ink ${className}`}
      {...props}
    />
  )
}

/** Large answer button, sized for the thumb. */
export function ChoiceButton({
  state = 'idle',
  className = '',
  ...props
}: ButtonProps & { state?: 'idle' | 'correct' | 'incorrect' }) {
  const colors = {
    idle: 'border-line bg-surface',
    correct: 'border-accent bg-tint',
    incorrect: 'border-alert bg-surface',
  }[state]
  return (
    <button
      type="button"
      className={`${BASE} min-h-24 border-2 text-lg text-ink disabled:opacity-100 ${colors} ${className}`}
      {...props}
    />
  )
}

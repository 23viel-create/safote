import { type ButtonHTMLAttributes, type PointerEvent, useRef } from 'react'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement>

// Every button has a border, visible or not, so that swapping one for another never moves anything.
const BASE = 'touch-target pressable focus-ring rounded-xl border px-5 py-3 font-semibold'

export function PrimaryButton({ className = '', ...props }: ButtonProps) {
  return (
    <button
      type="button"
      className={`${BASE} border-transparent bg-accent text-on-accent disabled:opacity-45 ${className}`}
      {...props}
    />
  )
}

export function SecondaryButton({ className = '', ...props }: ButtonProps) {
  return (
    <button
      type="button"
      className={`${BASE} border-line bg-surface text-ink active:bg-tint disabled:opacity-45 ${className}`}
      {...props}
    />
  )
}

/** A square button that shows only an icon, so it needs a label. */
export function IconButton({ className = '', ...props }: ButtonProps & { 'aria-label': string }) {
  return (
    <button
      type="button"
      className={`touch-target pressable focus-ring grid place-items-center rounded-xl text-muted active:bg-tint ${className}`}
      {...props}
    />
  )
}

interface ChoiceButtonProps extends Omit<ButtonProps, 'onClick' | 'onPointerDown'> {
  state?: 'idle' | 'correct' | 'incorrect'
  /** Called the moment the button is pressed rather than released, to time the decision itself. */
  onChoose: () => void
}

/** Large answer button, sized for the thumb. */
export function ChoiceButton({
  state = 'idle',
  className = '',
  onChoose,
  ...props
}: ChoiceButtonProps) {
  const wasPressedRef = useRef(false)
  const colors = {
    idle: 'border-line bg-surface',
    correct: 'border-success bg-tint',
    incorrect: 'border-warn bg-surface',
  }[state]

  const press = (event: PointerEvent) => {
    if (event.button !== 0) return
    wasPressedRef.current = true
    onChoose()
  }
  /** Reached on its own from a keyboard or a screen reader; otherwise the press has counted. */
  const click = () => {
    if (!wasPressedRef.current) onChoose()
    wasPressedRef.current = false
  }

  return (
    <button
      type="button"
      data-own-feedback
      onPointerDown={press}
      onClick={click}
      className={`touch-target pressable focus-ring min-h-24 rounded-2xl border-2 px-3 py-3 text-lg font-semibold text-ink ${colors} ${className}`}
      {...props}
    />
  )
}

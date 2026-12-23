import React, { useRef, useState } from 'react'
import { cx } from '../../core/cx'

export interface PinInputProps {
  length?: number
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  onComplete?: (value: string) => void
  mask?: boolean
  disabled?: boolean
  className?: string
  'aria-label'?: string
}

export function PinInput({
  length = 6,
  value,
  defaultValue = '',
  onChange,
  onComplete,
  mask = false,
  disabled = false,
  className,
  'aria-label': ariaLabel = '验证码输入',
}: PinInputProps) {
  const isControlled = value !== undefined
  const [internal, setInternal] = useState(defaultValue.slice(0, length))
  const current = (isControlled ? value : internal).slice(0, length)
  const inputsRef = useRef<Array<HTMLInputElement | null>>([])

  const chars = Array.from({ length }, (_, i) => current[i] ?? '')

  const update = (nextChars: string[]) => {
    const next = nextChars.join('').slice(0, length)
    if (!isControlled) setInternal(next)
    onChange?.(next)
    if (next.length === length) onComplete?.(next)
  }

  return (
    <div role="group" aria-label={ariaLabel} className={cx('vl-pin', className)}>
      {chars.map((ch, idx) => (
        <input
          key={idx}
          ref={(el) => {
            inputsRef.current[idx] = el
          }}
          type={mask ? 'password' : 'text'}
          inputMode="numeric"
          disabled={disabled}
          aria-label={`第 ${idx + 1} 位`}
          value={ch}
          onFocus={(e) => e.currentTarget.select()}
          onChange={(e) => {
            const raw = e.target.value.replace(/\s+/g, '')
            if (!raw) {
              const next = [...chars]
              next[idx] = ''
              update(next)
              return
            }
            const next = [...chars]
            next[idx] = raw.slice(-1)
            update(next)
            if (idx < length - 1) inputsRef.current[idx + 1]?.focus()
          }}
          onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
            if (e.key === 'Backspace' && !chars[idx] && idx > 0) {
              e.preventDefault()
              const next = [...chars]
              next[idx - 1] = ''
              update(next)
              inputsRef.current[idx - 1]?.focus()
            } else if (e.key === 'ArrowLeft' && idx > 0) {
              inputsRef.current[idx - 1]?.focus()
            } else if (e.key === 'ArrowRight' && idx < length - 1) {
              inputsRef.current[idx + 1]?.focus()
            }
          }}
          onPaste={(e) => {
            const pasted = e.clipboardData.getData('text').replace(/\s+/g, '')
            if (!pasted) return
            e.preventDefault()
            const next = Array.from({ length }, (_, i) => pasted[i] ?? '')
            update(next)
            const focusIdx = Math.min(length - 1, pasted.length)
            inputsRef.current[focusIdx]?.focus()
          }}
          className="vl-pin__cell"
        />
      ))}
    </div>
  )
}

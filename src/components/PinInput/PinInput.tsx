import React, { useRef, useState } from 'react'
import { cx } from '../../core/cx'

export type PinInputSize = 'sm' | 'md' | 'lg'

export interface PinInputProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange'> {
  length?: number
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  onComplete?: (value: string) => void
  mask?: boolean
  /** 允许输入字母与数字（如邀请码/激活码）；默认仅允许数字 */
  alphanumeric?: boolean
  size?: PinInputSize
  error?: boolean | string
  disabled?: boolean
}

export const PinInput = React.forwardRef<HTMLDivElement, PinInputProps>(
  (
    {
      length = 6,
      value,
      defaultValue = '',
      onChange,
      onComplete,
      mask = false,
      alphanumeric = false,
      size = 'md',
      error,
      disabled = false,
      className,
      'aria-label': ariaLabel = '验证码输入',
      ...rest
    },
    forwardedRef,
  ) => {
    const hasError = Boolean(error)
    const isControlled = value !== undefined
    const [internal, setInternal] = useState(defaultValue.slice(0, length))
    const current = (isControlled ? value : internal).slice(0, length)
    const inputsRef = useRef<Array<HTMLInputElement | null>>([])

    const chars = Array.from({ length }, (_, i) => current[i] ?? '')
    const sanitize = (raw: string) =>
      alphanumeric ? raw.replace(/[^0-9a-zA-Z]/g, '') : raw.replace(/[^0-9]/g, '')

    const update = (nextChars: string[]) => {
      const next = nextChars.join('').slice(0, length)
      if (!isControlled) setInternal(next)
      onChange?.(next)
      if (next.length === length && nextChars.every((c) => c.length === 1)) {
        onComplete?.(next)
      }
    }

    return (
      <div
        {...rest}
        ref={forwardedRef}
        role="group"
        aria-label={ariaLabel}
        className={cx(
          'vl-pin',
          size !== 'md' && `vl-pin--${size}`,
          hasError && 'vl-pin--error',
          className,
        )}
      >
        {chars.map((ch, idx) => (
          <input
            key={idx}
            ref={(el) => {
              inputsRef.current[idx] = el
            }}
            type={mask ? 'password' : 'text'}
            inputMode={alphanumeric ? 'text' : 'numeric'}
            autoComplete="one-time-code"
            disabled={disabled}
            aria-invalid={hasError || undefined}
            aria-label={`第 ${idx + 1} 位`}
            value={ch}
            onFocus={(e) => e.currentTarget.select()}
            onChange={(e) => {
              const rawSpaceTrimmed = e.target.value.replace(/\s+/g, '')
              if (!rawSpaceTrimmed) {
                const next = [...chars]
                next[idx] = ''
                update(next)
                return
              }
              const clean = sanitize(rawSpaceTrimmed)
              if (!clean) return
              const next = [...chars]
              next[idx] = clean.slice(-1)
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
              const pasted = sanitize(e.clipboardData.getData('text'))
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
  },
)
PinInput.displayName = 'PinInput'

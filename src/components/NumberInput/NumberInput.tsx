import React, { useState } from 'react'
import { cx } from '../../core/cx'

export interface NumberInputProps {
  value?: number
  defaultValue?: number
  onChange?: (value: number) => void
  min?: number
  max?: number
  step?: number
  size?: 'sm' | 'md'
  disabled?: boolean
  id?: string
  className?: string
  'aria-label'?: string
}

function clamp(n: number, min?: number, max?: number): number {
  let out = n
  if (min !== undefined) out = Math.max(min, out)
  if (max !== undefined) out = Math.min(max, out)
  return Math.round(out * 1e6) / 1e6
}

export function NumberInput({
  value,
  defaultValue = 0,
  onChange,
  min,
  max,
  step = 1,
  size = 'md',
  disabled = false,
  id,
  className,
  'aria-label': ariaLabel = '数值输入',
}: NumberInputProps) {
  const isControlled = value !== undefined
  const [internal, setInternal] = useState(defaultValue)
  const current = isControlled ? value : internal
  const [draft, setDraft] = useState<string | null>(null)

  const commit = (next: number) => {
    const clamped = clamp(next, min, max)
    setDraft(null)
    if (!isControlled) setInternal(clamped)
    onChange?.(clamped)
  }

  const decDisabled = disabled || (min !== undefined && current <= min)
  const incDisabled = disabled || (max !== undefined && current >= max)

  return (
    <div
      className={cx(
        'vl-number',
        size === 'sm' && 'vl-number--sm',
        disabled && 'vl-number--disabled',
        className,
      )}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label="减少"
        disabled={decDisabled}
        className="vl-number__btn"
        onClick={() => commit(current - step)}
      >
        −
      </button>
      <input
        id={id}
        type="text"
        inputMode="decimal"
        role="spinbutton"
        aria-label={ariaLabel}
        aria-valuenow={current}
        aria-valuemin={min}
        aria-valuemax={max}
        disabled={disabled}
        value={draft ?? String(current)}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => {
          if (draft !== null) {
            const parsed = Number(draft.trim())
            if (Number.isFinite(parsed)) commit(parsed)
            setDraft(null)
          }
        }}
        onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
          if (e.key === 'ArrowUp') {
            e.preventDefault()
            commit(current + step)
          } else if (e.key === 'ArrowDown') {
            e.preventDefault()
            commit(current - step)
          } else if (e.key === 'Enter' && draft !== null) {
            const parsed = Number(draft.trim())
            if (Number.isFinite(parsed)) commit(parsed)
            setDraft(null)
          }
        }}
        className="vl-number__input"
      />
      <button
        type="button"
        tabIndex={-1}
        aria-label="增加"
        disabled={incDisabled}
        className="vl-number__btn"
        onClick={() => commit(current + step)}
      >
        +
      </button>
    </div>
  )
}

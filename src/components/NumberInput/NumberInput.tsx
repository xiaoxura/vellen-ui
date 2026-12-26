import React, { useCallback, useRef, useState } from 'react'
import { cx } from '../../core/cx'

export interface NumberInputProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    'value' | 'defaultValue' | 'onChange' | 'size' | 'prefix' | 'type' | 'min' | 'max' | 'step'
  > {
  value?: number
  defaultValue?: number
  onChange?: (value: number) => void
  min?: number
  max?: number
  step?: number
  /** 固定小数位数（如 precision={2} 显示 "12.50"） */
  precision?: number
  /** 数值框内前置符号或标签（如 "¥"、"$"） */
  prefix?: React.ReactNode
  /** 数值框内后置单位（如 "%"、"ms"、"GB"） */
  suffix?: React.ReactNode
  error?: boolean | string
  size?: 'sm' | 'md'
}

function clampAndRound(n: number, min?: number, max?: number, precision?: number): number {
  let out = n
  if (min !== undefined) out = Math.max(min, out)
  if (max !== undefined) out = Math.min(max, out)
  if (precision !== undefined && precision >= 0) {
    const factor = 10 ** Math.min(10, Math.trunc(precision))
    return Math.round(out * factor) / factor
  }
  return Math.round(out * 1e6) / 1e6
}

function formatNumber(n: number, precision?: number): string {
  if (precision !== undefined && precision >= 0) {
    return n.toFixed(Math.min(10, Math.trunc(precision)))
  }
  return String(n)
}

export const NumberInput = React.forwardRef<HTMLInputElement, NumberInputProps>(
  (
    {
      value,
      defaultValue = 0,
      onChange,
      min,
      max,
      step = 1,
      precision,
      prefix,
      suffix,
      placeholder,
      error,
      size = 'md',
      disabled = false,
      id,
      className,
      style,
      onBlur,
      onKeyDown,
      'aria-label': ariaLabel = '数值输入',
      'aria-invalid': ariaInvalid,
      ...inputProps
    },
    forwardedRef,
  ) => {
    const hasError = Boolean(error)
    const isControlled = value !== undefined
    const [internal, setInternal] = useState(() =>
      clampAndRound(defaultValue, min, max, precision),
    )
    const current = isControlled ? value : internal
    const [draft, setDraft] = useState<string | null>(null)
    const inputRef = useRef<HTMLInputElement | null>(null)

    const setMergedRef = useCallback(
      (node: HTMLInputElement | null) => {
        inputRef.current = node
        if (typeof forwardedRef === 'function') {
          forwardedRef(node)
        } else if (forwardedRef) {
          forwardedRef.current = node
        }
      },
      [forwardedRef],
    )

    const commit = (next: number) => {
      const clamped = clampAndRound(next, min, max, precision)
      setDraft(null)
      if (!isControlled) setInternal(clamped)
      onChange?.(clamped)
    }

    const decDisabled = disabled || (min !== undefined && current <= min)
    const incDisabled = disabled || (max !== undefined && current >= max)

    return (
      <div
        style={style}
        className={cx(
          'vl-number',
          size === 'sm' && 'vl-number--sm',
          hasError && 'vl-number--error',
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
        <div
          className="vl-number__field"
          onMouseDown={(e) => {
            if (!disabled && e.target !== inputRef.current) {
              e.preventDefault()
              inputRef.current?.focus()
            }
          }}
        >
          {prefix && <span className="vl-number__affix vl-number__affix--prefix">{prefix}</span>}
          <input
            {...inputProps}
            ref={setMergedRef}
            id={id}
            type="text"
            inputMode="decimal"
            role="spinbutton"
            placeholder={placeholder}
            aria-label={inputProps['aria-labelledby'] ? undefined : ariaLabel}
            aria-invalid={hasError ? true : ariaInvalid}
            aria-valuenow={current}
            aria-valuemin={min}
            aria-valuemax={max}
            disabled={disabled}
            value={draft ?? formatNumber(current, precision)}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={(e) => {
              if (draft !== null) {
                const parsed = Number(draft.trim())
                if (draft.trim() !== '' && Number.isFinite(parsed)) commit(parsed)
                setDraft(null)
              }
              onBlur?.(e)
            }}
            onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
              onKeyDown?.(e)
              if (e.defaultPrevented) return
              if (e.key === 'ArrowUp') {
                e.preventDefault()
                commit(current + step)
              } else if (e.key === 'ArrowDown') {
                e.preventDefault()
                commit(current - step)
              } else if (e.key === 'Enter' && draft !== null) {
                const parsed = Number(draft.trim())
                if (draft.trim() !== '' && Number.isFinite(parsed)) commit(parsed)
                setDraft(null)
              }
            }}
            className="vl-number__input"
          />
          {suffix && <span className="vl-number__affix vl-number__affix--suffix">{suffix}</span>}
        </div>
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
  },
)
NumberInput.displayName = 'NumberInput'

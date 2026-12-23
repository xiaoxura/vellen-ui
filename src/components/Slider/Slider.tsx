import React, { useState } from 'react'
import { cx } from '../../core/cx'

export interface SliderProps {
  min?: number
  max?: number
  step?: number
  value?: number
  defaultValue?: number
  onChange?: (value: number) => void
  disabled?: boolean
  id?: string
  name?: string
  className?: string
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  'data-testid'?: string
}

export const Slider = React.forwardRef<HTMLInputElement, SliderProps>(
  (
    {
      min = 0,
      max = 100,
      step = 1,
      value,
      defaultValue = min,
      onChange,
      disabled = false,
      id,
      name,
      className,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledBy,
      'aria-describedby': ariaDescribedBy,
      'data-testid': dataTestId,
    },
    ref,
  ) => {
    const isControlled = value !== undefined
    const [internal, setInternal] = useState(defaultValue)
    const current = isControlled ? value : internal

    const [focused, setFocused] = useState(false)
    const [dragging, setDragging] = useState(false)

    const span = max - min
    const rawPercent = span > 0 ? ((current - min) / span) * 100 : 0
    const percent = Math.min(100, Math.max(0, Number.isFinite(rawPercent) ? rawPercent : 0))

    return (
      <div
        className={cx(
          'vl-slider',
          disabled && 'vl-slider--disabled',
          (focused || dragging) && 'vl-slider--active',
          dragging && 'vl-slider--dragging',
          className,
        )}
      >
        <div aria-hidden="true" className="vl-slider__track">
          <div className="vl-slider__fill" style={{ width: `${percent}%` }} />
        </div>

        <div
          aria-hidden="true"
          className="vl-slider__thumb"
          style={{ left: `calc(${percent}% - ${(percent / 100) * 14}px)` }}
        />

        <input
          ref={ref}
          id={id}
          name={name}
          type="range"
          min={min}
          max={max}
          step={step}
          value={current}
          disabled={disabled}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          aria-describedby={ariaDescribedBy}
          data-testid={dataTestId}
          onChange={(e) => {
            const next = Number(e.target.value)
            if (!isControlled) setInternal(next)
            onChange?.(next)
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false)
            setDragging(false)
          }}
          onPointerDown={() => setDragging(true)}
          onPointerUp={() => setDragging(false)}
          onPointerCancel={() => setDragging(false)}
          className="vl-slider__native"
        />
      </div>
    )
  },
)
Slider.displayName = 'Slider'

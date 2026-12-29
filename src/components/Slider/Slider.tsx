import React, { useState } from 'react'
import { cx } from '../../core/cx'

export interface SliderProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    'value' | 'defaultValue' | 'onChange' | 'type' | 'min' | 'max' | 'step'
  > {
  min?: number
  max?: number
  step?: number
  value?: number
  defaultValue?: number
  onChange?: (value: number) => void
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
      className,
      style,
      onFocus,
      onBlur,
      onPointerDown,
      onPointerUp,
      onPointerCancel,
      ...inputProps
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
        style={style}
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
          style={{ left: `calc(${percent}% - ${(percent / 100) * 34}px)` }}
        />

        <input
          {...inputProps}
          ref={ref}
          type="range"
          min={min}
          max={max}
          step={step}
          value={current}
          disabled={disabled}
          onChange={(e) => {
            const next = Number(e.target.value)
            if (!isControlled) setInternal(next)
            onChange?.(next)
          }}
          onFocus={(e) => {
            setFocused(true)
            onFocus?.(e)
          }}
          onBlur={(e) => {
            setFocused(false)
            setDragging(false)
            onBlur?.(e)
          }}
          onPointerDown={(e) => {
            setDragging(true)
            onPointerDown?.(e)
          }}
          onPointerUp={(e) => {
            setDragging(false)
            onPointerUp?.(e)
          }}
          onPointerCancel={(e) => {
            setDragging(false)
            onPointerCancel?.(e)
          }}
          className="vl-slider__native"
        />
      </div>
    )
  },
)
Slider.displayName = 'Slider'

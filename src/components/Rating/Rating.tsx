import React, { useRef, useState } from 'react'
import { cx } from '../../core/cx'
import { StarIcon } from '../../core/icons'

export type RatingSize = 'sm' | 'md' | 'lg'

export interface RatingProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** Controlled score. Fractions (e.g. 4.6) render as partial stars in readOnly mode. */
  value?: number
  /** Uncontrolled initial score. */
  defaultValue?: number
  /** Fired with the new whole-star score (0 when cleared). */
  onValueChange?: (value: number) => void
  /** Number of stars. */
  max?: number
  size?: RatingSize
  /** Display only: renders as role="img" and supports fractional values. */
  readOnly?: boolean
  disabled?: boolean
  /** Clicking the currently selected star clears the score back to 0. */
  allowClear?: boolean
  /** Accessible name for each star button. */
  getItemLabel?: (score: number, max: number) => string
}

const SIZE_PX: Record<RatingSize, number> = { sm: 14, md: 20, lg: 26 }

const defaultItemLabel = (score: number) => `${score} 星`

export const Rating = React.forwardRef<HTMLDivElement, RatingProps>(
  (
    {
      value,
      defaultValue = 0,
      onValueChange,
      max = 5,
      size = 'md',
      readOnly = false,
      disabled = false,
      allowClear = true,
      getItemLabel,
      className,
      onPointerLeave,
      ...props
    },
    ref,
  ) => {
    const isControlled = value !== undefined
    const [internal, setInternal] = useState(defaultValue)
    const [hover, setHover] = useState<number | null>(null)
    const itemRefs = useRef<Array<HTMLButtonElement | null>>([])

    const count = Math.max(1, Math.floor(max))
    const current = Math.min(count, Math.max(0, isControlled ? value : internal))
    const selected = Math.round(current)
    const shown = hover ?? current
    const iconSize = SIZE_PX[size]
    const classes = cx(
      'vl-rating',
      `vl-rating--${size}`,
      readOnly && 'vl-rating--readonly',
      disabled && 'vl-rating--disabled',
      hover !== null && 'vl-rating--previewing',
      className,
    )

    const renderStar = (index: number) => {
      const fill = Math.min(1, Math.max(0, shown - index))
      return (
        <span
          className="vl-rating__glyph"
          style={{ '--vl-rating-fill': `${fill * 100}%` } as React.CSSProperties}
          aria-hidden="true"
        >
          <StarIcon size={iconSize} className="vl-rating__base" />
          <StarIcon size={iconSize} className="vl-rating__fill" />
        </span>
      )
    }

    if (readOnly) {
      const label = props['aria-label'] ?? `评分 ${Number(current.toFixed(1))} / ${count}`
      return (
        <div ref={ref} role="img" {...props} aria-label={label} className={classes}>
          {Array.from({ length: count }, (_, i) => (
            <span key={i} className="vl-rating__item">{renderStar(i)}</span>
          ))}
        </div>
      )
    }

    const commit = (next: number, focus = false) => {
      const clamped = Math.min(count, Math.max(0, next))
      if (!isControlled) setInternal(clamped)
      onValueChange?.(clamped)
      if (focus && clamped > 0) itemRefs.current[clamped - 1]?.focus()
    }

    const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, score: number) => {
      let next: number | null = null
      if (event.key === 'ArrowRight' || event.key === 'ArrowUp') next = Math.min(count, score + 1)
      else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') next = Math.max(1, score - 1)
      else if (event.key === 'Home') next = 1
      else if (event.key === 'End') next = count
      if (next === null) return
      event.preventDefault()
      setHover(null)
      commit(next, true)
    }

    const tabStop = selected > 0 ? selected : 1

    return (
      <div
        ref={ref}
        role="radiogroup"
        aria-disabled={disabled || undefined}
        {...props}
        className={classes}
        onPointerLeave={(event) => {
          onPointerLeave?.(event)
          setHover(null)
        }}
      >
        {Array.from({ length: count }, (_, i) => {
          const score = i + 1
          return (
            <button
              key={score}
              ref={(el) => {
                itemRefs.current[i] = el
              }}
              type="button"
              role="radio"
              aria-checked={selected === score}
              aria-label={(getItemLabel ?? defaultItemLabel)(score, count)}
              tabIndex={score === tabStop ? 0 : -1}
              disabled={disabled}
              className="vl-rating__item vl-focusable"
              data-active={score <= shown || undefined}
              onPointerEnter={() => {
                if (!disabled) setHover(score)
              }}
              onClick={() => {
                setHover(null)
                commit(allowClear && selected === score ? 0 : score)
              }}
              onKeyDown={(event) => handleKeyDown(event, score)}
            >
              {renderStar(i)}
            </button>
          )
        })}
      </div>
    )
  },
)
Rating.displayName = 'Rating'

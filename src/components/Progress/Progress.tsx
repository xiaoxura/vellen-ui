import React from 'react'
import { cx } from '../../core/cx'

export type ProgressTone = 'accent' | 'verified' | 'warning' | 'danger'

export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number
  max?: number
  label?: React.ReactNode
  showValue?: boolean
  tone?: ProgressTone
  size?: 'sm' | 'md'
}

export const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(
  (
    { value, max = 100, label, showValue = false, tone = 'accent', size = 'md', className, ...props },
    ref,
  ) => {
    const pct = Math.max(0, Math.min(100, max > 0 ? (value / max) * 100 : 0))
    return (
      <div
        ref={ref}
        className={cx(
          'vl-progress',
          tone !== 'accent' && `vl-progress--${tone}`,
          size === 'sm' && 'vl-progress--sm',
          className,
        )}
        {...props}
      >
      {(label || showValue) && (
        <div className="vl-progress__meta">
          {label && <span className="vl-progress__label">{label}</span>}
          {showValue && <span className="vl-progress__val">{Math.round(pct)}%</span>}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
        className="vl-progress__track"
      >
        <div className="vl-progress__fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
  },
)
Progress.displayName = 'Progress'

export interface ProgressRingProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Current value (0..max). */
  value: number
  max?: number
  /** Outer diameter in px. */
  size?: number
  /** Stroke thickness in px. */
  strokeWidth?: number
  tone?: ProgressTone
  /** Show the numeric value inside the center of the ring. */
  showValue?: boolean
  /** Accessible label for the progressbar role. */
  label?: string
  /** Optional custom center content overriding the numeric percentage. */
  children?: React.ReactNode
}

export const ProgressRing = React.forwardRef<HTMLDivElement, ProgressRingProps>(
  (
    {
      value,
      max = 100,
      size = 76,
      strokeWidth = 9,
      tone = 'accent',
      showValue = true,
      label,
      children,
      className,
      style,
      ...props
    },
    ref,
  ) => {
    const pct = Math.max(0, Math.min(100, max > 0 ? (value / max) * 100 : 0))
    const r = Math.max(4, (size - strokeWidth) / 2)
    const circumference = 2 * Math.PI * r
    const offset = circumference * (1 - pct / 100)

    return (
      <div
        ref={ref}
        role="progressbar"
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
        className={cx('vl-ring', tone !== 'accent' && `vl-ring--${tone}`, className)}
        style={{ width: size, height: size, ...style }}
        {...props}
      >
        <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} aria-hidden="true">
          <circle
            className="vl-ring__track"
            cx={size / 2}
            cy={size / 2}
            r={r}
            strokeWidth={strokeWidth}
          />
          <circle
            className="vl-ring__bar"
            cx={size / 2}
            cy={size / 2}
            r={r}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
        </svg>
        {(children !== undefined || showValue) && (
          <span className="vl-ring__value">{children ?? Math.round(pct)}</span>
        )}
      </div>
    )
  },
)
ProgressRing.displayName = 'ProgressRing'

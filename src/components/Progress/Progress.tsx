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

export interface SkeletonProps extends React.HTMLAttributes<HTMLSpanElement> {
  width?: number | string
  height?: number | string
  circle?: boolean
}

export const Skeleton = React.forwardRef<HTMLSpanElement, SkeletonProps>(
  ({ width = '100%', height = 14, circle = false, className, style, ...props }, ref) => (
    <span
      ref={ref}
      aria-hidden="true"
      className={cx('vl-skeleton', circle && 'vl-skeleton--circle', className)}
      style={{ width, height, ...style }}
      {...props}
    />
  ),
)
Skeleton.displayName = 'Skeleton'

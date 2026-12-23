import React from 'react'
import { cx } from '../../core/cx'

export type BadgeVariant =
  | 'default'
  | 'accent'
  | 'outline'
  | 'verified'
  | 'warning'
  | 'danger'
  | 'code'

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = 'default', ...props }, ref) => (
    <span ref={ref} className={cx('vl-badge', `vl-badge--${variant}`, className)} {...props} />
  ),
)
Badge.displayName = 'Badge'

export interface LiveDotProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: 'success' | 'accent' | 'warning'
  size?: 'sm' | 'md'
}

export function LiveDot({
  tone = 'success',
  size = 'sm',
  className,
  ...props
}: LiveDotProps) {
  return (
    <span
      aria-hidden="true"
      className={cx('vl-live-dot', `vl-live-dot--${tone}`, `vl-live-dot--${size}`, className)}
      {...props}
    >
      <span className="vl-live-dot__ring" />
      <span className="vl-live-dot__core" />
    </span>
  )
}

import React from 'react'
import { cx } from '../../core/cx'
import { SpinnerIcon } from '../../core/icons'

export type SpinnerSize = 'xs' | 'sm' | 'md' | 'lg'

const SIZE_PX: Record<SpinnerSize, number> = {
  xs: 12,
  sm: 15,
  md: 20,
  lg: 28,
}

export interface SpinnerProps extends React.HTMLAttributes<HTMLSpanElement> {
  size?: SpinnerSize
  label?: React.ReactNode
}

export const Spinner = React.forwardRef<HTMLSpanElement, SpinnerProps>(
  ({ size = 'md', label, className, ...props }, ref) => (
    <span ref={ref} role="status" aria-live="polite" className={cx('vl-spinner', className)} {...props}>
      <SpinnerIcon size={SIZE_PX[size]} />
      {label ? (
        <span className="vl-spinner__label">{label}</span>
      ) : (
        <span className="vl-sr-only">加载中</span>
      )}
    </span>
  ),
)
Spinner.displayName = 'Spinner'

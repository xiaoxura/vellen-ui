import React from 'react'
import { cx } from '../../core/cx'

export interface DividerProps extends React.HTMLAttributes<HTMLDivElement> {
  orientation?: 'horizontal' | 'vertical'
  label?: React.ReactNode
}

export const Divider = React.forwardRef<HTMLElement, DividerProps>(
  ({ orientation = 'horizontal', label, className, ...props }, ref) => {
    if (orientation === 'vertical') {
      return (
        <span
          ref={ref as React.Ref<HTMLSpanElement>}
          role="separator"
          aria-orientation="vertical"
          className={cx('vl-divider--vertical', className)}
          {...props}
        />
      )
    }

    return (
      <div
        ref={ref as React.Ref<HTMLDivElement>}
        role="separator"
        aria-orientation="horizontal"
        className={cx('vl-divider', !label && 'vl-divider--no-label', className)}
        {...props}
      >
        {label}
      </div>
    )
  },
)
Divider.displayName = 'Divider'

import React from 'react'
import { cx } from '../../core/cx'

export interface DividerProps extends React.HTMLAttributes<HTMLDivElement> {
  orientation?: 'horizontal' | 'vertical'
  label?: React.ReactNode
}

export function Divider({
  orientation = 'horizontal',
  label,
  className,
  ...props
}: DividerProps) {
  if (orientation === 'vertical') {
    return (
      <span
        role="separator"
        aria-orientation="vertical"
        className={cx('vl-divider--vertical', className)}
        {...props}
      />
    )
  }

  return (
    <div
      role="separator"
      aria-orientation="horizontal"
      className={cx('vl-divider', !label && 'vl-divider--no-label', className)}
      {...props}
    >
      {label}
    </div>
  )
}

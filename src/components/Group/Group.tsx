import React from 'react'
import { cx } from '../../core/cx'

export const Group = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cx('vl-group', className)} {...props} />
  ),
)
Group.displayName = 'Group'

export interface RowProps extends React.HTMLAttributes<HTMLDivElement> {
  label: React.ReactNode
  description?: React.ReactNode
  leading?: React.ReactNode
  control?: React.ReactNode
}

export const Row = React.forwardRef<HTMLDivElement, RowProps>(
  ({ label, description, leading, control, className, onClick, onKeyDown, ...props }, ref) => {
    const interactive = Boolean(onClick)
    return (
      <div
        ref={ref}
        role={interactive ? 'button' : undefined}
        tabIndex={interactive ? 0 : undefined}
        className={cx('vl-row', interactive && 'vl-row--interactive vl-focusable', className)}
        onClick={onClick}
        onKeyDown={
          interactive
            ? (e) => {
                onKeyDown?.(e)
                if (e.defaultPrevented) return
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  onClick?.(e as unknown as React.MouseEvent<HTMLDivElement>)
                }
              }
            : onKeyDown
        }
        {...props}
      >
      {leading && <span className="vl-row__lead">{leading}</span>}
      <span className="vl-row__main">
        <span className="vl-row__label">{label}</span>
        {description && <span className="vl-row__desc">{description}</span>}
      </span>
      {control && <span className="vl-row__control">{control}</span>}
    </div>
  )
  },
)
Row.displayName = 'Row'

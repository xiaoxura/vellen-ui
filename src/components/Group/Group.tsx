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

const NESTED_CONTROL_SELECTOR =
  'button, a, input, select, textarea, label, [role="button"], [role="switch"], [role="checkbox"], [role="combobox"]'

export const Row = React.forwardRef<HTMLDivElement, RowProps>(
  ({ label, description, leading, control, className, onClick, onKeyDown, ...props }, ref) => {
    const interactive = Boolean(onClick)
    return (
      <div
        {...props}
        ref={ref}
        role={interactive ? 'button' : undefined}
        tabIndex={interactive ? 0 : undefined}
        className={cx('vl-row', interactive && 'vl-row--interactive vl-focusable', className)}
        onClick={
          interactive
            ? (e) => {
                const nested = (e.target as HTMLElement | null)?.closest(NESTED_CONTROL_SELECTOR)
                if (nested && nested !== e.currentTarget) return
                onClick?.(e)
              }
            : undefined
        }
        onKeyDown={
          interactive
            ? (e) => {
                const nested = (e.target as HTMLElement | null)?.closest(NESTED_CONTROL_SELECTOR)
                if (nested && nested !== e.currentTarget) return
                onKeyDown?.(e)
                if (e.defaultPrevented) return
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  onClick?.(e as unknown as React.MouseEvent<HTMLDivElement>)
                }
              }
            : onKeyDown
        }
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

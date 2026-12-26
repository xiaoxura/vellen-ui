import React from 'react'
import { cx } from '../../core/cx'

export interface EmptyStateProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  icon?: React.ReactNode
  title: React.ReactNode
  description?: React.ReactNode
  action?: React.ReactNode
  compact?: boolean
}

export const EmptyState = React.forwardRef<HTMLDivElement, EmptyStateProps>(
  ({ icon, title, description, action, compact = false, className, ...props }, ref) => (
    <div
      ref={ref}
      className={cx('vl-empty', compact && 'vl-empty--compact', className)}
      {...props}
    >
      {icon && <div className="vl-empty__icon">{icon}</div>}
      <h3 className="vl-empty__title">{title}</h3>
      {description && <p className="vl-empty__desc">{description}</p>}
      {action && <div className="vl-empty__action">{action}</div>}
    </div>
  ),
)
EmptyState.displayName = 'EmptyState'

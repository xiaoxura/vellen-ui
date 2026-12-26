import React from 'react'
import { cx } from '../../core/cx'
import {
  AlertCircleIcon,
  AlertTriangleIcon,
  CheckCircleIcon,
  CloseIcon,
  InfoCircleIcon,
} from '../../core/icons'

export type AlertTone = 'info' | 'verified' | 'warning' | 'danger'

export interface AlertProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  tone?: AlertTone
  title?: React.ReactNode
  description?: React.ReactNode
  action?: React.ReactNode
  onClose?: () => void
  closeLabel?: string
}

const TONE_ICONS: Record<AlertTone, typeof InfoCircleIcon> = {
  info: InfoCircleIcon,
  verified: CheckCircleIcon,
  warning: AlertTriangleIcon,
  danger: AlertCircleIcon,
}

export const Alert = React.forwardRef<HTMLDivElement, AlertProps>(
  (
    {
      tone = 'info',
      title,
      description,
      action,
      onClose,
      closeLabel = '关闭提示',
      children,
      className,
      ...props
    },
    ref,
  ) => {
    const Icon = TONE_ICONS[tone]
    const role = tone === 'danger' || tone === 'warning' ? 'alert' : 'status'

    return (
      <div ref={ref} role={role} className={cx('vl-alert', `vl-alert--${tone}`, className)} {...props}>
      <span className="vl-alert__icon">
        <Icon size={16} />
      </span>
      <div className="vl-alert__body">
        {title && <div className="vl-alert__title">{title}</div>}
        {description && <div className="vl-alert__desc">{description}</div>}
        {children}
      </div>
      {(action || onClose) && (
        <div className="vl-alert__right">
          {action}
          {onClose && (
            <button
              type="button"
              aria-label={closeLabel}
              className="vl-alert__close vl-focusable"
              onClick={onClose}
            >
              <CloseIcon size={14} />
            </button>
          )}
        </div>
      )}
    </div>
  )
  },
)
Alert.displayName = 'Alert'

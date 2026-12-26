import React from 'react'
import { cx } from '../../core/cx'
import { CheckIcon, CloseIcon } from '../../core/icons'

export type StepStatus = 'wait' | 'current' | 'done' | 'error'

export interface StepItem {
  title: React.ReactNode
  description?: React.ReactNode
  status?: StepStatus
  disabled?: boolean
}

export interface StepsProps
  extends Omit<React.OlHTMLAttributes<HTMLOListElement>, 'onChange'> {
  items: readonly StepItem[]
  /** 0-indexed current step. */
  current?: number
  direction?: 'horizontal' | 'vertical'
  /** 传入后步骤支持点击与键盘跳转 */
  onChange?: (index: number) => void
}

export const Steps = React.forwardRef<HTMLOListElement, StepsProps>(
  ({ items, current = 0, direction = 'horizontal', onChange, className, ...rest }, ref) => {
  return (
    <ol
      ref={ref}
      className={cx('vl-steps', direction === 'vertical' && 'vl-steps--vertical', className)}
      {...rest}
    >
      {items.map((item, idx) => {
        const status: StepStatus =
          item.status ?? (idx < current ? 'done' : idx === current ? 'current' : 'wait')
        const isLast = idx === items.length - 1
        const clickable = Boolean(onChange && !item.disabled)

        const badgeNode = (
          <span className="vl-step__badge" aria-hidden="true">
            {status === 'done' ? (
              <CheckIcon size={13} strokeWidth={2.6} />
            ) : status === 'error' ? (
              <CloseIcon size={13} strokeWidth={2.6} />
            ) : (
              idx + 1
            )}
          </span>
        )

        const bodyNode = (
          <div className="vl-step__body">
            <div className="vl-step__title-row">
              <span className="vl-step__title">{item.title}</span>
              {!isLast && <span className="vl-step__line" aria-hidden="true" />}
            </div>
            {item.description && <div className="vl-step__desc">{item.description}</div>}
          </div>
        )

        return (
          <li
            key={idx}
            data-status={status}
            aria-current={status === 'current' ? 'step' : undefined}
            className={cx(
              'vl-step',
              clickable && 'vl-step--clickable',
              item.disabled && 'vl-step--disabled',
            )}
          >
            {onChange ? (
              <button
                type="button"
                disabled={item.disabled}
                className="vl-step__trigger vl-focusable"
                onClick={() => !item.disabled && onChange(idx)}
              >
                {badgeNode}
                {bodyNode}
              </button>
            ) : (
              <>
                {badgeNode}
                {bodyNode}
              </>
            )}
          </li>
        )
      })}
    </ol>
  )
  },
)
Steps.displayName = 'Steps'

import React from 'react'
import { cx } from '../../core/cx'
import { CheckIcon, CloseIcon } from '../../core/icons'

export type StepStatus = 'wait' | 'current' | 'done' | 'error'

export interface StepItem {
  title: React.ReactNode
  description?: React.ReactNode
  status?: StepStatus
}

export interface StepsProps {
  items: readonly StepItem[]
  /** 0-indexed current step. */
  current?: number
  direction?: 'horizontal' | 'vertical'
  className?: string
}

export function Steps({
  items,
  current = 0,
  direction = 'horizontal',
  className,
}: StepsProps) {
  return (
    <ol
      className={cx('vl-steps', direction === 'vertical' && 'vl-steps--vertical', className)}
    >
      {items.map((item, idx) => {
        const status: StepStatus =
          item.status ?? (idx < current ? 'done' : idx === current ? 'current' : 'wait')
        const isLast = idx === items.length - 1
        return (
          <li
            key={idx}
            data-status={status}
            aria-current={status === 'current' ? 'step' : undefined}
            className="vl-step"
          >
            <span className="vl-step__badge" aria-hidden="true">
              {status === 'done' ? (
                <CheckIcon size={13} strokeWidth={2.6} />
              ) : status === 'error' ? (
                <CloseIcon size={13} strokeWidth={2.6} />
              ) : (
                idx + 1
              )}
            </span>
            <div className="vl-step__body">
              <div className="vl-step__title-row">
                <span className="vl-step__title">{item.title}</span>
                {!isLast && <span className="vl-step__line" aria-hidden="true" />}
              </div>
              {item.description && <div className="vl-step__desc">{item.description}</div>}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

import React from 'react'
import { cx } from '../../core/cx'

export type TimelineTone = 'default' | 'accent' | 'verified' | 'warning' | 'danger'

export interface TimelineItem {
  id?: string
  title: React.ReactNode
  time?: React.ReactNode
  description?: React.ReactNode
  tone?: TimelineTone
}

export interface TimelineProps extends React.OlHTMLAttributes<HTMLOListElement> {
  items: readonly TimelineItem[]
}

export const Timeline = React.forwardRef<HTMLOListElement, TimelineProps>(
  ({ items, className, ...rest }, ref) => (
    <ol ref={ref} className={cx('vl-timeline', className)} {...rest}>
      {items.map((item, idx) => (
        <li
          key={item.id ?? idx}
          className={cx(
            'vl-timeline__item',
            item.tone && item.tone !== 'default' && `vl-timeline__item--${item.tone}`,
          )}
        >
          <div className="vl-timeline__rail" aria-hidden="true">
            <span className="vl-timeline__dot" />
            <span className="vl-timeline__line" />
          </div>
          <div className="vl-timeline__body">
            <div className="vl-timeline__head">
              <span className="vl-timeline__title">{item.title}</span>
              {item.time && <span className="vl-timeline__time">{item.time}</span>}
            </div>
            {item.description && <div className="vl-timeline__desc">{item.description}</div>}
          </div>
        </li>
      ))}
    </ol>
  ),
)
Timeline.displayName = 'Timeline'

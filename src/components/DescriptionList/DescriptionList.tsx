import React from 'react'
import { cx } from '../../core/cx'

export interface DescriptionItem {
  label: React.ReactNode
  value: React.ReactNode
}

export interface DescriptionListProps extends React.HTMLAttributes<HTMLDListElement> {
  items: readonly DescriptionItem[]
  columns?: 1 | 2 | 3
  variant?: 'bordered' | 'plain'
}

export const DescriptionList = React.forwardRef<HTMLDListElement, DescriptionListProps>(
  ({ items, columns = 2, variant = 'bordered', className, style, ...rest }, ref) => (
    <dl
      {...rest}
      ref={ref}
      className={cx('vl-dl', variant === 'plain' && 'vl-dl--plain', className)}
      style={{ ...style, '--vl-dl-cols': columns } as React.CSSProperties}
    >
      {items.map((item, idx) => (
        <div key={idx} className="vl-dl__item">
          <dt className="vl-dl__term">{item.label}</dt>
          <dd className="vl-dl__val">{item.value}</dd>
        </div>
      ))}
    </dl>
  ),
)
DescriptionList.displayName = 'DescriptionList'

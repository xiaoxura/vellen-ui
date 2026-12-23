import React from 'react'
import { cx } from '../../core/cx'

export interface DescriptionItem {
  label: React.ReactNode
  value: React.ReactNode
}

export interface DescriptionListProps {
  items: readonly DescriptionItem[]
  columns?: 1 | 2 | 3
  variant?: 'bordered' | 'plain'
  className?: string
}

export function DescriptionList({
  items,
  columns = 2,
  variant = 'bordered',
  className,
}: DescriptionListProps) {
  return (
    <dl
      className={cx('vl-dl', variant === 'plain' && 'vl-dl--plain', className)}
      style={{ '--vl-dl-cols': columns } as React.CSSProperties}
    >
      {items.map((item, idx) => (
        <div key={idx} className="vl-dl__item">
          <dt className="vl-dl__term">{item.label}</dt>
          <dd className="vl-dl__val">{item.value}</dd>
        </div>
      ))}
    </dl>
  )
}

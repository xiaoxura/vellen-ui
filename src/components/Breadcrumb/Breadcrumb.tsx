import React from 'react'
import { cx } from '../../core/cx'
import { ChevronRightIcon } from '../../core/icons'

export interface BreadcrumbItem {
  label: React.ReactNode
  href?: string
  onClick?: () => void
}

export interface BreadcrumbProps {
  items: readonly BreadcrumbItem[]
  separator?: React.ReactNode
  className?: string
  'aria-label'?: string
}

export function Breadcrumb({
  items,
  separator,
  className,
  'aria-label': ariaLabel = '面包屑导航',
}: BreadcrumbProps) {
  return (
    <nav aria-label={ariaLabel} className={cx('vl-breadcrumb', className)}>
      <ol className="vl-breadcrumb__list">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1
          return (
            <li key={idx} className="vl-breadcrumb__item">
              {isLast ? (
                <span aria-current="page" className="vl-breadcrumb__current">
                  {item.label}
                </span>
              ) : item.href ? (
                <a
                  href={item.href}
                  onClick={item.onClick}
                  className="vl-breadcrumb__link vl-focusable"
                >
                  {item.label}
                </a>
              ) : item.onClick ? (
                <button
                  type="button"
                  onClick={item.onClick}
                  className="vl-breadcrumb__link vl-focusable"
                  style={{ border: 0, background: 'transparent', cursor: 'pointer', font: 'inherit' }}
                >
                  {item.label}
                </button>
              ) : (
                <span className="vl-breadcrumb__link">{item.label}</span>
              )}

              {!isLast && (
                <span className="vl-breadcrumb__sep" aria-hidden="true">
                  {separator ?? <ChevronRightIcon size={13} />}
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

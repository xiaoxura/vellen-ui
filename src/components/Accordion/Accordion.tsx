import React, { useId, useState } from 'react'
import { cx } from '../../core/cx'
import { ChevronRightIcon } from '../../core/icons'

export interface AccordionItem {
  id: string
  title: React.ReactNode
  subtitle?: React.ReactNode
  content: React.ReactNode
  disabled?: boolean
}

export interface AccordionProps extends React.HTMLAttributes<HTMLDivElement> {
  items: readonly AccordionItem[]
  /** Allow multiple items to be open at once. Default: false. */
  multiple?: boolean
  defaultOpenIds?: string[]
  openIds?: string[]
  onOpenIdsChange?: (next: string[]) => void
  variant?: 'bordered' | 'plain'
}

export const Accordion = React.forwardRef<HTMLDivElement, AccordionProps>(
  (
    {
      items,
      multiple = false,
      defaultOpenIds = [],
      openIds,
      onOpenIdsChange,
      variant = 'bordered',
      className,
      ...rest
    },
    ref,
  ) => {
  const baseId = useId()
  const isControlled = openIds !== undefined
  const [internal, setInternal] = useState<string[]>(defaultOpenIds)
  const activeIds = isControlled ? openIds : internal

  const toggle = (id: string) => {
    const isOpen = activeIds.includes(id)
    let next: string[]
    if (isOpen) {
      next = activeIds.filter((item) => item !== id)
    } else {
      next = multiple ? [...activeIds, id] : [id]
    }
    if (!isControlled) setInternal(next)
    onOpenIdsChange?.(next)
  }

  return (
    <div
      ref={ref}
      className={cx('vl-accordion', variant === 'plain' && 'vl-accordion--plain', className)}
      {...rest}
    >
      {items.map((item) => {
        const isOpen = activeIds.includes(item.id)
        const triggerId = `${baseId}-trig-${item.id}`
        const panelId = `${baseId}-panel-${item.id}`
        return (
          <div key={item.id} className="vl-accordion__item">
            <button
              id={triggerId}
              type="button"
              disabled={item.disabled}
              aria-expanded={isOpen}
              aria-controls={panelId}
              className="vl-accordion__trigger vl-focusable"
              onClick={() => !item.disabled && toggle(item.id)}
            >
              <span className="vl-accordion__heading">
                <span>{item.title}</span>
                {item.subtitle && <span className="vl-accordion__subtitle">{item.subtitle}</span>}
              </span>
              <span className="vl-accordion__chevron" data-open={isOpen ? 'true' : undefined}>
                <ChevronRightIcon size={15} />
              </span>
            </button>
            <div
              id={panelId}
              role="region"
              aria-labelledby={triggerId}
              data-open={isOpen ? 'true' : undefined}
              className="vl-accordion__panel"
            >
              <div className="vl-accordion__inner">
                <div className="vl-accordion__content">{item.content}</div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
  },
)
Accordion.displayName = 'Accordion'

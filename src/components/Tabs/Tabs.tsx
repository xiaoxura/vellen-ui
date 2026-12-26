import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { cx } from '../../core/cx'

export interface TabItem<T extends string = string> {
  value: T
  label: React.ReactNode
  content?: React.ReactNode
  disabled?: boolean
}

export interface TabsProps<T extends string = string>
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange'> {
  items: ReadonlyArray<TabItem<T>>
  value?: T
  defaultValue?: T
  onValueChange?: (value: T) => void
  /** 标签栏右侧附加操作区域（如筛选按钮、链接或徽标） */
  extra?: React.ReactNode
  listClassName?: string
  panelClassName?: string
}

function TabsInner<T extends string = string>(
  {
    items,
    value,
    defaultValue,
    onValueChange,
    extra,
    className,
    listClassName,
    panelClassName,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    ...rest
  }: TabsProps<T>,
  forwardedRef: React.ForwardedRef<HTMLDivElement>,
) {
  const baseId = useId()
  const isControlled = value !== undefined
  const [internal, setInternal] = useState<T>(
    () => defaultValue ?? items.find((i) => !i.disabled)?.value ?? (items[0]?.value as T),
  )
  const activeValue = isControlled ? value : internal

  const listRef = useRef<HTMLDivElement | null>(null)
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([])
  const [bar, setBar] = useState({ x: 0, w: 0, ready: false })

  const measure = useCallback(() => {
    const idx = items.findIndex((i) => i.value === activeValue)
    const btn = idx >= 0 ? btnRefs.current[idx] : null
    if (!btn) return
    setBar({ x: btn.offsetLeft, w: btn.offsetWidth, ready: true })
  }, [items, activeValue])

  useLayoutEffect(() => {
    measure()
  }, [measure])

  useEffect(() => {
    const el = listRef.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => measure())
    ro.observe(el)
    return () => ro.disconnect()
  }, [measure])

  const select = (next: T) => {
    if (!isControlled) setInternal(next)
    onValueChange?.(next)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'Home' && e.key !== 'End') {
      return
    }
    e.preventDefault()
    const enabled = items.map((item, idx) => ({ item, idx })).filter((x) => !x.item.disabled)
    if (enabled.length === 0) return
    const pos = enabled.findIndex((x) => x.item.value === activeValue)
    let nextPos = pos >= 0 ? pos : 0
    if (e.key === 'ArrowRight') nextPos = (nextPos + 1) % enabled.length
    else if (e.key === 'ArrowLeft') nextPos = (nextPos - 1 + enabled.length) % enabled.length
    else if (e.key === 'Home') nextPos = 0
    else if (e.key === 'End') nextPos = enabled.length - 1
    const target = enabled[nextPos]
    if (!target) return
    select(target.item.value)
    btnRefs.current[target.idx]?.focus()
  }

  const activeItem = items.find((i) => i.value === activeValue)

  const listNode = (
    <div
      ref={listRef}
      role="tablist"
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      data-ready={bar.ready ? 'true' : undefined}
      className={cx('vl-tabs-list', extra !== undefined && 'vl-tabs-list--in-bar', listClassName)}
      style={
        {
          '--vl-tab-x': `${bar.x}px`,
          '--vl-tab-w': `${bar.w}px`,
        } as React.CSSProperties
      }
      onKeyDown={handleKeyDown}
    >
      <span className="vl-tabs-indicator" aria-hidden="true" />
      {items.map((item, idx) => {
        const selected = item.value === activeValue
        return (
          <button
            key={item.value}
            ref={(el) => {
              btnRefs.current[idx] = el
            }}
            id={`${baseId}-tab-${item.value}`}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            aria-controls={`${baseId}-panel-${item.value}`}
            disabled={item.disabled}
            className="vl-tabs-trigger vl-focusable"
            onClick={() => !item.disabled && select(item.value)}
          >
            {item.label}
          </button>
        )
      })}
    </div>
  )

  return (
    <div ref={forwardedRef} className={cx('vl-tabs', className)} {...rest}>
      {extra !== undefined ? (
        <div className="vl-tabs-bar">
          {listNode}
          <div className="vl-tabs-extra">{extra}</div>
        </div>
      ) : (
        listNode
      )}

      {activeItem && activeItem.content !== undefined && (
        <div
          id={`${baseId}-panel-${activeItem.value}`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${activeItem.value}`}
          className={cx('vl-tabs-panel', panelClassName)}
        >
          {activeItem.content}
        </div>
      )}
    </div>
  )
}

export const Tabs = React.forwardRef(TabsInner) as (<T extends string = string>(
  props: TabsProps<T> & React.RefAttributes<HTMLDivElement>,
) => React.ReactElement | null) & { displayName?: string }

Tabs.displayName = 'Tabs'

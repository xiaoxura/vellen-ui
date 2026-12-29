import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { cx } from '../../core/cx'
import { useMenuHighlight } from '../../core/menuHighlight'
import { useOverlayEscape } from '../../core/overlayStack'
import type { DropdownMenuEntry, DropdownMenuItem } from '../DropdownMenu/DropdownMenu'

export interface ContextMenuProps extends React.HTMLAttributes<HTMLDivElement> {
  items: readonly DropdownMenuEntry[]
  children: React.ReactNode
  menuClassName?: string
}

export const ContextMenu = React.forwardRef<HTMLDivElement, ContextMenuProps>(
  (
    {
      items,
      children,
      className,
      menuClassName,
      onContextMenu,
      onKeyDown,
      'aria-label': ariaLabel = '右键菜单',
      ...rest
    },
    ref,
  ) => {
  const menuId = useId()
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null)
  const [highlightIdx, setHighlightIdx] = useState(-1)
  const menuRef = useRef<HTMLDivElement | null>(null)
  const open = pos !== null

  const actionableItems = useMemo(
    () => items.filter((e): e is DropdownMenuItem => !e.kind || e.kind === 'item'),
    [items],
  )

  const close = useCallback(() => {
    setPos(null)
    setHighlightIdx(-1)
  }, [])

  useOverlayEscape(open, close)
  useMenuHighlight(menuRef, open, highlightIdx, pos)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: MouseEvent) => {
      if (menuRef.current?.contains(e.target as Node | null)) return
      close()
    }
    const onKeyDown = (e: KeyboardEvent) => {
      const len = actionableItems.length
      if (len === 0) return
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setHighlightIdx((prev) => {
          for (let s = 1; s <= len; s += 1) {
            const idx = (prev + s) % len
            if (!actionableItems[idx]?.disabled) return idx
          }
          return -1
        })
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setHighlightIdx((prev) => {
          const base = prev < 0 ? 0 : prev
          for (let s = 1; s <= len; s += 1) {
            const idx = (base - s + len) % len
            if (!actionableItems[idx]?.disabled) return idx
          }
          return -1
        })
      } else if (e.key === 'Enter' && highlightIdx >= 0 && actionableItems[highlightIdx]) {
        const target = actionableItems[highlightIdx]
        if (!target.disabled) {
          e.preventDefault()
          close()
          target.onSelect()
        }
      }
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('resize', close)
    }
  }, [open, highlightIdx, actionableItems, close])

  const openAt = useCallback(
    (rawX: number, rawY: number) => {
      const estW = 200
      const estH = items.length * 32 + 16
      const x = Math.max(8, Math.min(rawX, window.innerWidth - estW - 8))
      const y = Math.max(8, Math.min(rawY, window.innerHeight - estH - 8))
      setPos({ x, y })
      setHighlightIdx(actionableItems.findIndex((item) => !item.disabled))
    },
    [items.length, actionableItems],
  )

  const openFromElementCenter = useCallback(
    (el: HTMLElement) => {
      const rect = el.getBoundingClientRect()
      openAt(rect.left + rect.width / 2, rect.top + rect.height / 2)
    },
    [openAt],
  )

  const handleContextMenu = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault()
    if (e.clientX === 0 && e.clientY === 0) {
      const targetEl = (e.target instanceof HTMLElement ? e.target : null) ?? e.currentTarget
      openFromElementCenter(targetEl)
      return
    }
    openAt(e.clientX, e.clientY)
  }

  let cursor = -1

  return (
    <div
      {...rest}
      ref={ref}
      className={className}
      onContextMenu={(e) => {
        onContextMenu?.(e)
        if (!e.defaultPrevented) handleContextMenu(e)
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e)
        if (e.defaultPrevented) return
        if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) {
          e.preventDefault()
          const targetEl = (e.target instanceof HTMLElement ? e.target : null) ?? e.currentTarget
          openFromElementCenter(targetEl)
        }
      }}
    >
      {children}
      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            id={menuId}
            role="menu"
            aria-label={ariaLabel}
            className={cx('vl-menu vl-mh-list', menuClassName)}
            style={{ left: pos.x, top: pos.y }}
          >
            {items.map((entry, idx) => {
              if (entry.kind === 'separator') {
                return <div key={entry.id ?? `sep-${idx}`} role="separator" className="vl-menu__sep" />
              }
              if (entry.kind === 'label') {
                return (
                  <div key={entry.id ?? `lbl-${idx}`} className="vl-menu__label">
                    {entry.label}
                  </div>
                )
              }
              cursor += 1
              const myIdx = cursor
              return (
                <button
                  key={entry.id}
                  type="button"
                  role="menuitem"
                  disabled={entry.disabled}
                  data-highlighted={highlightIdx === myIdx ? 'true' : undefined}
                  className={cx('vl-menu__item', entry.danger && 'vl-menu__item--danger')}
                  onMouseEnter={() => !entry.disabled && setHighlightIdx(myIdx)}
                  onClick={() => {
                    if (entry.disabled) return
                    close()
                    entry.onSelect()
                  }}
                >
                  <span className="vl-menu__item-main">
                    {entry.icon && <span className="vl-menu__item-icon">{entry.icon}</span>}
                    <span>{entry.label}</span>
                  </span>
                  {entry.shortcut && <span className="vl-menu__shortcut">{entry.shortcut}</span>}
                </button>
              )
            })}
          </div>,
          document.body,
        )}
    </div>
  )
  },
)
ContextMenu.displayName = 'ContextMenu'

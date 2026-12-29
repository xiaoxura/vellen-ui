import React, {
  cloneElement,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react'
import { createPortal } from 'react-dom'
import { cx } from '../../core/cx'
import { useMenuHighlight } from '../../core/menuHighlight'
import { useOverlayEscape } from '../../core/overlayStack'
import { computeSelectMenuPosition, type SelectMenuPosition } from '../Select/selectUtils'

export interface DropdownMenuItem {
  kind?: 'item'
  id: string
  label: ReactNode
  icon?: ReactNode
  shortcut?: string
  danger?: boolean
  disabled?: boolean
  onSelect: () => void
}

export interface DropdownMenuSeparator {
  kind: 'separator'
  id?: string
}

export interface DropdownMenuLabel {
  kind: 'label'
  id?: string
  label: ReactNode
}

export type DropdownMenuEntry = DropdownMenuItem | DropdownMenuSeparator | DropdownMenuLabel

export interface DropdownMenuProps extends React.HTMLAttributes<HTMLDivElement> {
  trigger: ReactElement
  items: readonly DropdownMenuEntry[]
  align?: 'start' | 'end'
  menuClassName?: string
}

interface TriggerProps {
  ref?: Ref<HTMLElement>
  'aria-haspopup'?: string
  'aria-expanded'?: boolean
  'aria-controls'?: string
  onClick?: (e: React.MouseEvent<HTMLElement>) => void
  onKeyDown?: (e: React.KeyboardEvent<HTMLElement>) => void
}

function assignRef<T>(ref: Ref<T> | undefined, value: T | null): void {
  if (!ref) return
  if (typeof ref === 'function') ref(value)
  else (ref as MutableRefObject<T | null>).current = value
}

export const DropdownMenu = React.forwardRef<HTMLDivElement, DropdownMenuProps>(
  (
    {
      trigger,
      items,
      align = 'start',
      className,
      menuClassName,
      style,
      'aria-label': ariaLabel = '菜单',
      ...rest
    },
    forwardedRef,
  ) => {
    const menuId = useId()
    const [open, setOpen] = useState(false)
    const [highlightIdx, setHighlightIdx] = useState(-1)
    const [coords, setCoords] = useState<SelectMenuPosition | null>(null)

    const triggerRef = useRef<HTMLElement | null>(null)
    const menuRef = useRef<HTMLDivElement | null>(null)

    const setMergedMenuRef = useCallback(
      (node: HTMLDivElement | null) => {
        menuRef.current = node
        assignRef(forwardedRef, node)
      },
      [forwardedRef],
    )

  const actionableItems = useMemo(
    () => items.filter((e): e is DropdownMenuItem => !e.kind || e.kind === 'item'),
    [items],
  )

  const findNextEnabled = useCallback(
    (start: number, dir: 1 | -1): number => {
      const len = actionableItems.length
      if (len === 0) return -1
      for (let step = 1; step <= len; step += 1) {
        const idx = (start + dir * step + len) % len
        if (!actionableItems[idx]?.disabled) return idx
      }
      return -1
    },
    [actionableItems],
  )

  const closeMenu = useCallback((restoreFocus = false) => {
    setOpen(false)
    setHighlightIdx(-1)
    if (restoreFocus) triggerRef.current?.focus({ preventScroll: true })
  }, [])

  useOverlayEscape(open, () => closeMenu(true))
  useMenuHighlight(menuRef, open, highlightIdx, coords)

  const updatePosition = useCallback(() => {
    const trig = triggerRef.current
    if (!trig || typeof window === 'undefined') return
    const rect = trig.getBoundingClientRect()
    const menuEl = menuRef.current
    const measuredWidth = menuEl ? Math.max(menuEl.offsetWidth, 180) : 196
    const estimatedHeight = menuEl ? menuEl.offsetHeight : items.length * 32 + 12

    const adjustedRect =
      align === 'end'
        ? {
            top: rect.top,
            bottom: rect.bottom,
            left: Math.max(8, rect.right - measuredWidth),
            right: rect.right,
            width: measuredWidth,
            height: rect.height,
          }
        : rect

    const pos = computeSelectMenuPosition({
      triggerRect: adjustedRect,
      viewport: { width: window.innerWidth, height: window.innerHeight },
      estimatedHeight,
      measuredWidth,
      maxHeight: 320,
    })
    setCoords(pos)
  }, [align, items.length])

  useLayoutEffect(() => {
    if (!open) {
      setCoords(null)
      return
    }
    updatePosition()
  }, [open, updatePosition])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node | null
      if (!target) return
      if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) return
      closeMenu(false)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setHighlightIdx((prev) => findNextEnabled(prev, 1))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setHighlightIdx((prev) => findNextEnabled(prev < 0 ? 0 : prev, -1))
      } else if (e.key === 'Home') {
        e.preventDefault()
        setHighlightIdx(findNextEnabled(-1, 1))
      } else if (e.key === 'End') {
        e.preventDefault()
        setHighlightIdx(findNextEnabled(0, -1))
      } else if (e.key === 'Enter' && highlightIdx >= 0) {
        const target = actionableItems[highlightIdx]
        if (target && !target.disabled) {
          e.preventDefault()
          closeMenu(true)
          target.onSelect()
        }
      } else if (e.key === 'Tab') {
        closeMenu(false)
      }
    }
    const onReposition = () => updatePosition()

    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    window.addEventListener('resize', onReposition)
    window.addEventListener('scroll', onReposition, true)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('resize', onReposition)
      window.removeEventListener('scroll', onReposition, true)
    }
  }, [open, highlightIdx, actionableItems, findNextEnabled, closeMenu, updatePosition])

  if (!isValidElement<TriggerProps>(trigger)) return trigger

  const triggerProps = trigger.props
  const existingRef = (trigger as unknown as { ref?: Ref<HTMLElement> }).ref

  const clonedTrigger = cloneElement(trigger, {
    ref: (node: HTMLElement | null) => {
      triggerRef.current = node
      assignRef(existingRef, node)
    },
    'aria-haspopup': 'menu',
    'aria-expanded': open,
    'aria-controls': open ? menuId : undefined,
    onClick: (e: React.MouseEvent<HTMLElement>) => {
      triggerProps.onClick?.(e)
      if (open) closeMenu(false)
      else {
        setHighlightIdx(findNextEnabled(-1, 1))
        setOpen(true)
      }
    },
    onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => {
      triggerProps.onKeyDown?.(e)
      if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
        e.preventDefault()
        setHighlightIdx(e.key === 'ArrowDown' ? findNextEnabled(-1, 1) : findNextEnabled(0, -1))
        setOpen(true)
      }
    },
  })

  let actionCursor = -1

  const portal =
    open && typeof document !== 'undefined'
      ? createPortal(
          <div
            {...rest}
            ref={setMergedMenuRef}
            id={menuId}
            role="menu"
            aria-label={ariaLabel}
            className={cx(
              'vl-menu vl-mh-list',
              align === 'end' && 'vl-menu--end',
              coords?.openUp && 'vl-menu--up',
              className,
              menuClassName,
            )}
            style={
              coords
                ? {
                    ...style,
                    top: coords.top,
                    bottom: coords.bottom,
                    left: coords.left,
                    maxHeight: coords.maxHeight,
                  }
                : { ...style, visibility: 'hidden' }
            }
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
              actionCursor += 1
              const myIndex = actionCursor
              return (
                <button
                  key={entry.id}
                  type="button"
                  role="menuitem"
                  disabled={entry.disabled}
                  data-highlighted={highlightIdx === myIndex ? 'true' : undefined}
                  className={cx('vl-menu__item', entry.danger && 'vl-menu__item--danger')}
                  onMouseEnter={() => {
                    if (!entry.disabled) setHighlightIdx(myIndex)
                  }}
                  onClick={() => {
                    if (entry.disabled) return
                    closeMenu(true)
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
        )
      : null

  return (
    <>
      {clonedTrigger}
      {portal}
    </>
  )
  },
)
DropdownMenu.displayName = 'DropdownMenu'

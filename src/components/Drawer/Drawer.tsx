import React, { useCallback, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { cx } from '../../core/cx'
import { CloseIcon } from '../../core/icons'
import { useBodyScrollLock, useFocusTrap, useOverlayEscape } from '../../core/overlayStack'

export type DrawerSide = 'left' | 'right' | 'bottom'
export type DrawerSize = 'sm' | 'md' | 'lg' | 'xl'

export interface DrawerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  open: boolean
  onClose: () => void
  side?: DrawerSide
  size?: DrawerSize
  title?: React.ReactNode
  description?: React.ReactNode
  headerActions?: React.ReactNode
  footer?: React.ReactNode
  children: React.ReactNode
  preventClose?: boolean
  hideHeader?: boolean
  closeLabel?: string
  bodyClassName?: string
}

export const Drawer = React.forwardRef<HTMLDivElement, DrawerProps>(
  (
    {
      open,
      onClose,
      side = 'right',
      size = 'md',
      title,
      description,
      headerActions,
      footer,
      children,
      preventClose = false,
      hideHeader = false,
      closeLabel = '关闭抽屉',
      className,
      bodyClassName,
      'aria-labelledby': ariaLabelledBy,
      'aria-describedby': ariaDescribedBy,
      onMouseDown,
      ...rest
    },
    forwardedRef,
  ) => {
    const titleId = useId()
    const descId = useId()
    const panelRef = useRef<HTMLDivElement | null>(null)
    const dragStartRef = useRef<{ y: number; time: number } | null>(null)
    const [dragOffset, setDragOffset] = useState(0)
    const [dragging, setDragging] = useState(false)

    const setMergedRef = useCallback(
      (node: HTMLDivElement | null) => {
        panelRef.current = node
        if (typeof forwardedRef === 'function') forwardedRef(node)
        else if (forwardedRef) forwardedRef.current = node
      },
      [forwardedRef],
    )

  useOverlayEscape(open, onClose, preventClose)
  useBodyScrollLock(open)
  useFocusTrap(open, panelRef)

  if (!open || typeof document === 'undefined') return null

  const isBottom = side === 'bottom'

  const handleDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isBottom || preventClose) return
    dragStartRef.current = { y: e.clientY, time: Date.now() }
    setDragging(true)
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }

  const handleDragMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return
    const dy = Math.max(0, e.clientY - dragStartRef.current.y)
    setDragOffset(dy)
  }

  const handleDragEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return
    const dy = Math.max(0, e.clientY - dragStartRef.current.y)
    const dt = Math.max(1, Date.now() - dragStartRef.current.time)
    const velocity = dy / dt
    dragStartRef.current = null
    setDragging(false)
    setDragOffset(0)
    if (dy > 80 || (dy > 28 && velocity > 0.45)) {
      onClose()
    }
  }

  return createPortal(
    <div
      {...rest}
      className={cx('vl-drawer-backdrop', `vl-drawer-backdrop--${side}`)}
      onMouseDown={(e) => {
        onMouseDown?.(e)
        if (!e.defaultPrevented && e.target === e.currentTarget) {
          e.stopPropagation()
          if (!preventClose) onClose()
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby={ariaLabelledBy ?? (!hideHeader && title ? titleId : undefined)}
      aria-describedby={ariaDescribedBy ?? (!hideHeader && description ? descId : undefined)}
    >
      <div
        ref={setMergedRef}
        tabIndex={-1}
        data-dragging={dragging ? 'true' : undefined}
        style={
          isBottom && dragOffset > 0
            ? { transform: `translateY(${dragOffset}px)` }
            : undefined
        }
        className={cx(
          'vl-drawer-panel',
          `vl-drawer-panel--${side}`,
          `vl-drawer-panel--${size}`,
          className,
        )}
      >
        {isBottom && (
          <div
            className="vl-drawer__handle-bar"
            onPointerDown={handleDragStart}
            onPointerMove={handleDragMove}
            onPointerUp={handleDragEnd}
            onPointerCancel={handleDragEnd}
            aria-hidden="true"
          >
            <span className="vl-drawer__handle" />
          </div>
        )}
        {!hideHeader && (
          <div className="vl-drawer__header">
            <div style={{ minWidth: 0, flex: 1 }}>
              {title && (
                <h2 id={titleId} className="vl-drawer__title">
                  {title}
                </h2>
              )}
              {description && (
                <p id={descId} className="vl-drawer__description">
                  {description}
                </p>
              )}
            </div>
            <div className="vl-drawer__actions">
              {headerActions}
              <button
                type="button"
                disabled={preventClose}
                aria-label={closeLabel}
                onClick={() => !preventClose && onClose()}
                className="vl-drawer__close vl-focusable"
              >
                <CloseIcon size={16} />
              </button>
            </div>
          </div>
        )}

        <div className={cx('vl-drawer__body', bodyClassName)}>{children}</div>

        {footer && <div className="vl-drawer__footer">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
  },
)
Drawer.displayName = 'Drawer'

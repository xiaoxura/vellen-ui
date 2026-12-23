import React, { useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { cx } from '../../core/cx'
import { CloseIcon } from '../../core/icons'
import { useBodyScrollLock, useFocusTrap, useOverlayEscape } from '../../core/overlayStack'

export type DrawerSide = 'left' | 'right'
export type DrawerSize = 'sm' | 'md' | 'lg' | 'xl'

export interface DrawerProps {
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
  className?: string
  bodyClassName?: string
}

export function Drawer({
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
}: DrawerProps) {
  const titleId = useId()
  const descId = useId()
  const panelRef = useRef<HTMLDivElement | null>(null)

  useOverlayEscape(open, onClose, preventClose)
  useBodyScrollLock(open)
  useFocusTrap(open, panelRef)

  if (!open || typeof document === 'undefined') return null

  return createPortal(
    <div
      className={cx('vl-drawer-backdrop', `vl-drawer-backdrop--${side}`)}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          e.stopPropagation()
          if (!preventClose) onClose()
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby={!hideHeader && title ? titleId : undefined}
      aria-describedby={!hideHeader && description ? descId : undefined}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        className={cx(
          'vl-drawer-panel',
          `vl-drawer-panel--${side}`,
          `vl-drawer-panel--${size}`,
          className,
        )}
      >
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
}

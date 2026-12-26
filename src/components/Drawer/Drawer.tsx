import React, { useCallback, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { cx } from '../../core/cx'
import { CloseIcon } from '../../core/icons'
import { useBodyScrollLock, useFocusTrap, useOverlayEscape } from '../../core/overlayStack'

export type DrawerSide = 'left' | 'right'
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
  },
)
Drawer.displayName = 'Drawer'

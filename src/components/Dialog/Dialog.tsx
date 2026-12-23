import React, { useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { cx } from '../../core/cx'
import { CloseIcon } from '../../core/icons'
import { useBodyScrollLock, useFocusTrap, useOverlayEscape } from '../../core/overlayStack'

export type DialogSize = 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full'

export interface DialogProps {
  open: boolean
  onClose: () => void
  title?: React.ReactNode
  description?: React.ReactNode
  headerActions?: React.ReactNode
  footer?: React.ReactNode
  children: React.ReactNode
  className?: string
  bodyClassName?: string
  size?: DialogSize
  hideHeader?: boolean
  preventClose?: boolean
  disableBodyScroll?: boolean
  closeLabel?: string
  'aria-labelledby'?: string
}

export function Dialog({
  open,
  onClose,
  title,
  description,
  headerActions,
  footer,
  children,
  className,
  bodyClassName,
  size = 'md',
  hideHeader = false,
  preventClose = false,
  disableBodyScroll = false,
  closeLabel = '关闭',
  'aria-labelledby': ariaLabelledBy,
}: DialogProps) {
  const titleId = useId()
  const descId = useId()
  const panelRef = useRef<HTMLDivElement | null>(null)

  useOverlayEscape(open, onClose, preventClose)
  useBodyScrollLock(open)
  useFocusTrap(open, panelRef)

  if (!open || typeof document === 'undefined') return null

  return createPortal(
    <div
      className="vl-dialog-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          e.stopPropagation()
          if (!preventClose) onClose()
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby={ariaLabelledBy ?? (!hideHeader && title ? titleId : undefined)}
      aria-describedby={!hideHeader && description ? descId : undefined}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        className={cx('vl-dialog-panel', `vl-dialog-panel--${size}`, className)}
      >
        {!hideHeader && (
          <div className="vl-dialog__header">
            <div className="vl-dialog__heading">
              {title && (
                <h2 id={titleId} className="vl-dialog__title">
                  {title}
                </h2>
              )}
              {description && (
                <p id={descId} className="vl-dialog__description">
                  {description}
                </p>
              )}
            </div>
            <div className="vl-dialog__actions">
              {headerActions}
              <button
                type="button"
                disabled={preventClose}
                onClick={() => !preventClose && onClose()}
                aria-label={closeLabel}
                className="vl-dialog__close vl-focusable"
              >
                <CloseIcon size={16} />
              </button>
            </div>
          </div>
        )}

        <div
          className={cx(
            'vl-dialog__body',
            disableBodyScroll && 'vl-dialog__body--no-scroll',
            bodyClassName,
          )}
        >
          {children}
        </div>

        {footer && <div className="vl-dialog__footer">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}

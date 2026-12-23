import React, { useId, useSyncExternalStore } from 'react'
import { cx } from '../../core/cx'
import { AlertTriangleIcon, InfoCircleIcon } from '../../core/icons'
import { Button } from '../Button/Button'
import { Dialog } from '../Dialog/Dialog'

export interface ConfirmOptions {
  title: React.ReactNode
  description?: React.ReactNode
  confirmText?: string
  cancelText?: string
  danger?: boolean
}

interface ConfirmState {
  options: ConfirmOptions
  resolve: (accepted: boolean) => void
}

let activeConfirm: ConfirmState | null = null
const listeners = new Set<() => void>()

function emit() {
  for (const l of listeners) l()
}

function subscribe(l: () => void) {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}

function getSnapshot(): ConfirmState | null {
  return activeConfirm
}

/**
 * Imperative confirmation dialog returning a Promise<boolean>.
 * Mount <ConfirmViewport /> once near your app root (alongside <ToastViewport />).
 */
export function confirm(options: ConfirmOptions): Promise<boolean> {
  if (activeConfirm) {
    activeConfirm.resolve(false)
  }
  return new Promise<boolean>((resolve) => {
    activeConfirm = { options, resolve }
    emit()
  })
}

function settle(accepted: boolean) {
  const current = activeConfirm
  if (!current) return
  activeConfirm = null
  emit()
  current.resolve(accepted)
}

export function ConfirmViewport() {
  const titleId = useId()
  const state = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  if (!state) return null

  const {
    title,
    description,
    confirmText = '确认',
    cancelText = '取消',
    danger = false,
  } = state.options

  return (
    <Dialog
      open
      size="sm"
      hideHeader
      onClose={() => settle(false)}
      bodyClassName="vl-confirm__body"
      aria-labelledby={titleId}
    >
      <div className="vl-confirm__top">
        <span className={cx('vl-confirm__icon', danger && 'vl-confirm__icon--danger')}>
          {danger ? <AlertTriangleIcon size={17} /> : <InfoCircleIcon size={17} />}
        </span>
        <div className="vl-confirm__text">
          <h2 id={titleId} className="vl-confirm__title">
            {title}
          </h2>
          {description && <p className="vl-confirm__desc">{description}</p>}
        </div>
      </div>

      <div className="vl-confirm__actions">
        <Button size="sm" variant="secondary" onClick={() => settle(false)}>
          {cancelText}
        </Button>
        <Button size="sm" variant={danger ? 'danger' : 'primary'} onClick={() => settle(true)}>
          {confirmText}
        </Button>
      </div>
    </Dialog>
  )
}

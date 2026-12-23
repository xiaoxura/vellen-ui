import { useSyncExternalStore } from 'react'
import { cx } from '../../core/cx'
import {
  AlertCircleIcon,
  AlertTriangleIcon,
  CheckCircleIcon,
  CloseIcon,
  InfoCircleIcon,
} from '../../core/icons'

export type ToastType = 'success' | 'info' | 'warning' | 'error'

export interface ToastAction {
  label: string
  onClick: () => void
}

export interface ToastOptions {
  /** Auto-close duration in ms; 0 or Infinity keeps the toast open until dismissed. */
  duration?: number
  id?: string
  testId?: string
  action?: ToastAction
}

interface ToastItem {
  id: string
  type: ToastType
  message: string
  duration: number
  closing: boolean
  testId?: string
  action?: ToastAction
  lastTriggeredAt: number
}

interface TimerRecord {
  timerId: number | null
  remainingMs: number
  startedAt: number | null
  paused: boolean
}

const DEFAULT_DURATIONS: Record<ToastType, number> = {
  success: 3200,
  info: 3500,
  warning: 4500,
  error: 5500,
}

const MAX_VISIBLE_TOASTS = 4
const DEDUPE_WINDOW_MS = 800
const EXIT_ANIMATION_MS = 160

let items: ToastItem[] = []
let seq = 0
const listeners = new Set<() => void>()
const timers = new Map<string, TimerRecord>()
const removeTimers = new Map<string, number>()

function emitChange() {
  for (const listener of listeners) listener()
}

function clearAutoTimer(id: string) {
  const rec = timers.get(id)
  if (rec?.timerId !== null && rec?.timerId !== undefined) {
    window.clearTimeout(rec.timerId)
    rec.timerId = null
  }
}

function clearRemoveTimer(id: string) {
  const tid = removeTimers.get(id)
  if (tid !== undefined) {
    window.clearTimeout(tid)
    removeTimers.delete(id)
  }
}

function removeImmediately(id: string) {
  clearAutoTimer(id)
  clearRemoveTimer(id)
  timers.delete(id)
  const next = items.filter((item) => item.id !== id)
  if (next.length !== items.length) {
    items = next
    emitChange()
  }
}

function startCountdown(id: string, durationMs: number) {
  clearAutoTimer(id)
  if (typeof window === 'undefined' || !Number.isFinite(durationMs) || durationMs <= 0) {
    timers.delete(id)
    return
  }
  const now = Date.now()
  const timerId = window.setTimeout(() => dismissToast(id), durationMs)
  timers.set(id, { timerId, remainingMs: durationMs, startedAt: now, paused: false })
}

function pauseToast(id: string) {
  const rec = timers.get(id)
  if (!rec || rec.paused) return
  if (rec.timerId !== null) {
    window.clearTimeout(rec.timerId)
    rec.timerId = null
  }
  if (rec.startedAt !== null) {
    rec.remainingMs = Math.max(0, rec.remainingMs - (Date.now() - rec.startedAt))
  }
  rec.startedAt = null
  rec.paused = true
}

function resumeToast(id: string) {
  const target = items.find((item) => item.id === id)
  if (!target || target.closing) return
  const rec = timers.get(id)
  if (!rec || !rec.paused) return
  rec.paused = false
  if (rec.remainingMs <= 0) {
    dismissToast(id)
    return
  }
  rec.startedAt = Date.now()
  rec.timerId = window.setTimeout(() => dismissToast(id), rec.remainingMs)
}

function dismissToast(id?: string) {
  if (!id) {
    const activeIds = items.filter((item) => !item.closing).map((item) => item.id)
    if (activeIds.length === 0) return
    for (const itemId of activeIds) {
      clearAutoTimer(itemId)
      timers.delete(itemId)
    }
    items = items.map((item) => (item.closing ? item : { ...item, closing: true }))
    emitChange()
    for (const itemId of activeIds) {
      clearRemoveTimer(itemId)
      removeTimers.set(
        itemId,
        window.setTimeout(() => removeImmediately(itemId), EXIT_ANIMATION_MS),
      )
    }
    return
  }

  const target = items.find((item) => item.id === id)
  if (!target || target.closing) return

  clearAutoTimer(id)
  timers.delete(id)
  items = items.map((item) => (item.id === id ? { ...item, closing: true } : item))
  emitChange()

  clearRemoveTimer(id)
  removeTimers.set(
    id,
    window.setTimeout(() => removeImmediately(id), EXIT_ANIMATION_MS),
  )
}

function showToast(type: ToastType, rawMessage: string, opts?: ToastOptions): string {
  const message = rawMessage.trim()
  if (!message) return ''

  const duration = opts?.duration ?? DEFAULT_DURATIONS[type]
  const now = Date.now()

  const dup = items.find(
    (item) =>
      item.type === type &&
      item.message === message &&
      now - item.lastTriggeredAt <= DEDUPE_WINDOW_MS,
  )
  if (dup) {
    clearRemoveTimer(dup.id)
    items = items.map((item) =>
      item.id === dup.id
        ? {
            ...item,
            duration,
            closing: false,
            testId: opts?.testId ?? item.testId,
            action: opts?.action ?? item.action,
            lastTriggeredAt: now,
          }
        : item,
    )
    emitChange()
    startCountdown(dup.id, duration)
    return dup.id
  }

  if (opts?.id) {
    const existing = items.find((item) => item.id === opts.id)
    if (existing) {
      clearRemoveTimer(existing.id)
      items = items.map((item) =>
        item.id === existing.id
          ? {
              ...item,
              type,
              message,
              duration,
              closing: false,
              testId: opts.testId ?? item.testId,
              action: opts.action ?? item.action,
              lastTriggeredAt: now,
            }
          : item,
      )
      emitChange()
      startCountdown(existing.id, duration)
      return existing.id
    }
  }

  seq += 1
  const id = opts?.id || `vl-toast-${seq}`
  let next: ToastItem[] = [
    ...items,
    {
      id,
      type,
      message,
      duration,
      closing: false,
      testId: opts?.testId,
      action: opts?.action,
      lastTriggeredAt: now,
    },
  ]

  const activeItems = next.filter((item) => !item.closing)
  if (activeItems.length > MAX_VISIBLE_TOASTS) {
    const evictIds = new Set(
      activeItems.slice(0, activeItems.length - MAX_VISIBLE_TOASTS).map((item) => item.id),
    )
    for (const evictId of evictIds) {
      clearAutoTimer(evictId)
      clearRemoveTimer(evictId)
      timers.delete(evictId)
    }
    next = next.filter((item) => !evictIds.has(item.id))
  }

  items = next
  emitChange()
  startCountdown(id, duration)
  return id
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function getSnapshot(): ToastItem[] {
  return items
}

export const toast = {
  success: (message: string, opts?: ToastOptions) => showToast('success', message, opts),
  error: (message: string, opts?: ToastOptions) => showToast('error', message, opts),
  info: (message: string, opts?: ToastOptions) => showToast('info', message, opts),
  warning: (message: string, opts?: ToastOptions) => showToast('warning', message, opts),
  dismiss: (id?: string) => dismissToast(id),
  /** Reset all toasts immediately (primarily for tests). */
  clearAll: () => {
    for (const item of items) {
      clearAutoTimer(item.id)
      clearRemoveTimer(item.id)
    }
    timers.clear()
    removeTimers.clear()
    items = []
    emitChange()
  },
}

const ICONS: Record<ToastType, typeof CheckCircleIcon> = {
  success: CheckCircleIcon,
  info: InfoCircleIcon,
  warning: AlertTriangleIcon,
  error: AlertCircleIcon,
}

export function ToastViewport() {
  const list = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  if (list.length === 0) return null

  return (
    <div aria-live="polite" aria-relevant="additions text" className="vl-toast-viewport">
      {list.map((item) => {
        const Icon = ICONS[item.type]
        const role = item.type === 'error' || item.type === 'warning' ? 'alert' : 'status'

        return (
          <div
            key={item.id}
            role={role}
            aria-atomic="true"
            data-testid={item.testId ?? `vl-toast-${item.type}`}
            onMouseEnter={() => pauseToast(item.id)}
            onMouseLeave={() => resumeToast(item.id)}
            className={cx(
              'vl-toast',
              `vl-toast--${item.type}`,
              item.closing ? 'vl-toast--exit' : 'vl-toast--enter',
            )}
          >
            <span className="vl-toast__icon">
              <Icon size={16} />
            </span>
            <span className="vl-toast__message" title={item.message}>
              {item.message}
            </span>
            {item.action && (
              <button
                type="button"
                className="vl-toast__action vl-focusable"
                onClick={() => {
                  item.action?.onClick()
                  dismissToast(item.id)
                }}
              >
                {item.action.label}
              </button>
            )}
            <button
              type="button"
              aria-label="关闭提示"
              className="vl-toast__close vl-focusable"
              onClick={() => dismissToast(item.id)}
            >
              <CloseIcon size={14} />
            </button>
          </div>
        )
      })}
    </div>
  )
}

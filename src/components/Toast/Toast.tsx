import { useLayoutEffect, useRef, useSyncExternalStore } from 'react'
import { cx } from '../../core/cx'
import { CloseIcon } from '../../core/icons'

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
const EXIT_ANIMATION_MS = 180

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
    ...items,
  ]

  const activeItems = next.filter((item) => !item.closing)
  if (activeItems.length > MAX_VISIBLE_TOASTS) {
    const evictIds = new Set(
      activeItems.slice(MAX_VISIBLE_TOASTS).map((item) => item.id),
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

function ToastGlyph({ type }: { type: ToastType }) {
  return (
    <svg className="vl-toast__glyph" viewBox="0 0 20 20" aria-hidden="true">
      {type === 'success' && <path pathLength={1} d="M5 10.5l3.2 3.2L15 6.8" />}
      {type === 'info' && (
        <>
          <path pathLength={1} d="M10 9.2v5.2" />
          <path pathLength={1} d="M10 5.8v.1" />
        </>
      )}
      {type === 'warning' && (
        <>
          <path pathLength={1} d="M10 5.4v5.6" />
          <path pathLength={1} d="M10 14.4v.1" />
        </>
      )}
      {type === 'error' && (
        <>
          <path pathLength={1} d="M6.2 6.2l7.6 7.6" />
          <path pathLength={1} d="M13.8 6.2l-7.6 7.6" />
        </>
      )}
    </svg>
  )
}

export function ToastViewport() {
  const list = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  const slotNodesRef = useRef(new Map<string, HTMLDivElement>())
  const prevTopsRef = useRef(new Map<string, number>())

  useLayoutEffect(() => {
    const prevTops = prevTopsRef.current
    const nextTops = new Map<string, number>()

    const rootStyles =
      typeof window !== 'undefined' ? window.getComputedStyle(document.documentElement) : null
    const motionScale = rootStyles ? parseFloat(rootStyles.getPropertyValue('--vl-ms') || '1') : 1
    const springEasing =
      rootStyles?.getPropertyValue('--vl-spring').trim() || 'cubic-bezier(0.3, 1.28, 0.5, 1)'

    for (const item of list) {
      const node = slotNodesRef.current.get(item.id)
      if (!node) continue
      const currentTop = node.offsetTop
      nextTops.set(item.id, currentTop)

      const prevTop = prevTops.get(item.id)
      if (prevTop !== undefined && motionScale > 0 && typeof node.animate === 'function') {
        const dy = prevTop - currentTop
        if (Math.abs(dy) >= 0.5) {
          node.animate(
            [{ transform: `translateY(${dy}px)` }, { transform: 'translateY(0)' }],
            { duration: Math.round(420 * motionScale), easing: springEasing },
          )
        }
      }
    }

    prevTopsRef.current = nextTops
  }, [list])

  if (list.length === 0) return null

  return (
    <div aria-live="polite" aria-relevant="additions text" className="vl-toast-viewport">
      {list.map((item) => {
        const role = item.type === 'error' || item.type === 'warning' ? 'alert' : 'status'

        return (
          <div
            key={item.id}
            ref={(el) => {
              if (el) slotNodesRef.current.set(item.id, el)
              else slotNodesRef.current.delete(item.id)
            }}
            className="vl-toast-slot"
          >
            <div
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
                <ToastGlyph type={item.type} />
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
          </div>
        )
      })}
    </div>
  )
}

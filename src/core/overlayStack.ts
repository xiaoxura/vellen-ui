import { useEffect, useRef, type RefObject } from 'react'

interface OverlayEntry {
  id: symbol
  onEscape: () => void
  disabled: boolean | (() => boolean)
}

const overlayStack: OverlayEntry[] = []
let listenerAttached = false
let bodyScrollLockCount = 0
let previousBodyOverflow: string | null = null
const activeFocusTraps: symbol[] = []

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'area[href]',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'button:not([disabled])',
  'iframe',
  'object',
  'embed',
  '[contenteditable="true"]',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

function isEntryDisabled(entry: OverlayEntry): boolean {
  return typeof entry.disabled === 'function' ? entry.disabled() : Boolean(entry.disabled)
}

function handleGlobalKeyDown(e: KeyboardEvent) {
  if (e.key !== 'Escape' || e.defaultPrevented || e.isComposing) return
  if (overlayStack.length === 0) return

  const top = overlayStack[overlayStack.length - 1]
  if (!top) return

  e.stopImmediatePropagation?.()
  e.stopPropagation()
  if (isEntryDisabled(top)) return

  top.onEscape()
}

function ensureListener() {
  if (listenerAttached || typeof window === 'undefined') return
  window.addEventListener('keydown', handleGlobalKeyDown)
  listenerAttached = true
}

function cleanupListenerIfEmpty() {
  if (!listenerAttached || overlayStack.length > 0 || typeof window === 'undefined') return
  window.removeEventListener('keydown', handleGlobalKeyDown)
  listenerAttached = false
}

export function registerOverlay(
  onEscape: () => void,
  disabled: boolean | (() => boolean) = false,
): () => void {
  const entry: OverlayEntry = {
    id: Symbol('overlay'),
    onEscape,
    disabled,
  }
  overlayStack.push(entry)
  ensureListener()

  let removed = false
  return () => {
    if (removed) return
    removed = true
    const idx = overlayStack.lastIndexOf(entry)
    if (idx !== -1) {
      overlayStack.splice(idx, 1)
    }
    cleanupListenerIfEmpty()
  }
}

export function useOverlayEscape(
  active: boolean,
  onEscape: () => void,
  disabled = false,
): void {
  const onEscapeRef = useRef(onEscape)
  const disabledRef = useRef(disabled)
  onEscapeRef.current = onEscape
  disabledRef.current = disabled

  useEffect(() => {
    if (!active) return
    return registerOverlay(
      () => onEscapeRef.current(),
      () => disabledRef.current,
    )
  }, [active])
}

export function getOverlayStackDepth(): number {
  return overlayStack.length
}

export function lockBodyScroll(): () => void {
  if (typeof document === 'undefined' || !document.body) {
    return () => {}
  }
  const body = document.body
  if (bodyScrollLockCount === 0) {
    previousBodyOverflow = body.style.overflow
    body.style.overflow = 'hidden'
  }
  bodyScrollLockCount += 1

  let released = false
  return () => {
    if (released) return
    released = true
    bodyScrollLockCount = Math.max(0, bodyScrollLockCount - 1)
    if (bodyScrollLockCount === 0) {
      body.style.overflow = previousBodyOverflow ?? ''
      previousBodyOverflow = null
    }
  }
}

export function useBodyScrollLock(active: boolean): void {
  useEffect(() => {
    if (!active) return
    return lockBodyScroll()
  }, [active])
}

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) =>
      !el.hasAttribute('disabled') &&
      el.getAttribute('aria-hidden') !== 'true' &&
      el.tabIndex >= 0,
  )
}

function focusElement(el: HTMLElement | null | undefined): void {
  if (!el) return
  try {
    el.focus({ preventScroll: true })
  } catch {
    el.focus()
  }
}

export function useFocusTrap(
  active: boolean,
  containerRef: RefObject<HTMLElement | null>,
): void {
  useEffect(() => {
    if (!active || typeof document === 'undefined') return
    const container = containerRef.current
    if (!container) return

    const trapId = Symbol('focus-trap')
    activeFocusTraps.push(trapId)
    const previousActive =
      document.activeElement instanceof HTMLElement ? document.activeElement : null

    if (!container.contains(document.activeElement)) {
      const autoFocused = container.querySelector<HTMLElement>('[autofocus], [data-autofocus="true"]')
      focusElement(autoFocused ?? container)
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Tab' || e.defaultPrevented) return
      if (activeFocusTraps[activeFocusTraps.length - 1] !== trapId) return

      const focusables = getFocusableElements(container)
      if (focusables.length === 0) {
        e.preventDefault()
        focusElement(container)
        return
      }
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      const current = document.activeElement
      const inside = current instanceof Node && container.contains(current)
      if (e.shiftKey) {
        if (!inside || current === first) {
          e.preventDefault()
          focusElement(last)
        }
      } else if (!inside || current === last) {
        e.preventDefault()
        focusElement(first)
      }
    }

    document.addEventListener('keydown', handleKeyDown, true)
    return () => {
      document.removeEventListener('keydown', handleKeyDown, true)
      const idx = activeFocusTraps.lastIndexOf(trapId)
      if (idx !== -1) activeFocusTraps.splice(idx, 1)
      if (
        previousActive &&
        previousActive.isConnected &&
        document.contains(previousActive)
      ) {
        focusElement(previousActive)
      }
    }
  }, [active, containerRef])
}

import type { MutableRefObject, Ref } from 'react'

export interface PillRect {
  x: number
  y: number
  w: number
  h: number
}

function roundSubpixel(value: number): number {
  return Math.round(value * 100) / 100
}

export function assignRef<T>(ref: Ref<T> | undefined, value: T | null): void {
  if (!ref) return
  if (typeof ref === 'function') ref(value)
  else (ref as MutableRefObject<T | null>).current = value
}

/**
 * Measure active item coordinates relative to pill container, compensating for
 * any ancestor CSS transform: scale(...) animation (e.g. Dialog / Popover entrance).
 */
export function measurePillRect(container: HTMLElement, activeEl: HTMLElement): PillRect | null {
  const containerRect = container.getBoundingClientRect()
  const itemRect = activeEl.getBoundingClientRect()
  if (itemRect.width <= 0 || itemRect.height <= 0) return null

  const scaleX = container.offsetWidth > 0 ? containerRect.width / container.offsetWidth : 1
  const scaleY = container.offsetHeight > 0 ? containerRect.height / container.offsetHeight : 1
  if (scaleX <= 0 || scaleY <= 0) return null

  return {
    x: roundSubpixel(
      (itemRect.left - containerRect.left) / scaleX - container.clientLeft + container.scrollLeft,
    ),
    y: roundSubpixel(
      (itemRect.top - containerRect.top) / scaleY - container.clientTop + container.scrollTop,
    ),
    w: roundSubpixel(itemRect.width / scaleX),
    h: roundSubpixel(itemRect.height / scaleY),
  }
}

export function subscribeAncestorAnimationEnd(
  container: HTMLElement,
  onSync: () => void,
): () => void {
  if (typeof document === 'undefined') return () => {}
  const handle = (event: AnimationEvent) => {
    const target = event.target
    if (target instanceof Node && target.contains(container)) onSync()
  }
  document.addEventListener('animationend', handle, true)
  document.addEventListener('animationcancel', handle, true)
  return () => {
    document.removeEventListener('animationend', handle, true)
    document.removeEventListener('animationcancel', handle, true)
  }
}

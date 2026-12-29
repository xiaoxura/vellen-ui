import { useLayoutEffect, useRef, type RefObject } from 'react'

/**
 * Glides a single `::before` backdrop smoothly across `[data-highlighted="true"]`
 * items inside a menu / listbox / command palette container.
 * Uses offsetLeft/offsetTop relative to the positioned container so it stays
 * exact across popup entrance scale animations and internal vertical scrolling.
 */
export function useMenuHighlight(
  containerRef: RefObject<HTMLElement | null>,
  open: boolean,
  activeIndex: number,
  extraDep?: unknown,
): void {
  const activeRef = useRef(false)

  useLayoutEffect(() => {
    const el = containerRef.current
    if (!open || !el) {
      activeRef.current = false
      if (el) {
        delete el.dataset.mh
        delete el.dataset.mhDanger
        delete el.dataset.mhJump
      }
      return
    }

    const item = el.querySelector<HTMLElement>('[data-highlighted="true"]')
    if (!item || item.offsetHeight <= 0 || item.offsetWidth <= 0) {
      activeRef.current = false
      delete el.dataset.mh
      delete el.dataset.mhDanger
      return
    }

    const x = item.offsetLeft
    const y = item.offsetTop
    const w = item.offsetWidth
    const h = item.offsetHeight
    const isDanger = item.classList.contains('vl-menu__item--danger')

    if (!activeRef.current) {
      el.dataset.mhJump = 'true'
      el.style.setProperty('--vl-mh-x', `${x}px`)
      el.style.setProperty('--vl-mh-y', `${y}px`)
      el.style.setProperty('--vl-mh-w', `${w}px`)
      el.style.setProperty('--vl-mh-h', `${h}px`)
      void el.offsetHeight
      delete el.dataset.mhJump
    } else {
      el.style.setProperty('--vl-mh-x', `${x}px`)
      el.style.setProperty('--vl-mh-y', `${y}px`)
      el.style.setProperty('--vl-mh-w', `${w}px`)
      el.style.setProperty('--vl-mh-h', `${h}px`)
    }

    if (isDanger) el.dataset.mhDanger = 'true'
    else delete el.dataset.mhDanger
    el.dataset.mh = 'true'
    activeRef.current = true
  }, [containerRef, open, activeIndex, extraDep])
}

import { forwardRef, useLayoutEffect, useRef, type ComponentPropsWithoutRef } from 'react'
import { cx } from '../../core/cx'
import {
  assignRef,
  measurePillRect,
  subscribeAncestorAnimationEnd,
  type PillRect,
} from './slidingPill'

export interface SlidingNavProps extends ComponentPropsWithoutRef<'nav'> {
  activeSelector?: string
  pillClassName?: string
}

/**
 * Spring-animated sliding indicator nav container.
 * Tracks the active `[aria-current="page"]` descendant and glides a GPU-composited
 * soft accent pill behind it with zero initial-render flash.
 */
export const SlidingNav = forwardRef<HTMLElement, SlidingNavProps>(function SlidingNav(
  { activeSelector = '[aria-current="page"]', pillClassName, className, children, ...rest },
  forwardedRef,
) {
  const navRef = useRef<HTMLElement | null>(null)
  const pillRef = useRef<HTMLSpanElement | null>(null)
  const lastRectRef = useRef<PillRect | null>(null)
  const observedActiveRef = useRef<HTMLElement | null>(null)

  useLayoutEffect(() => {
    const nav = navRef.current
    if (!nav) return

    let resizeObserver: ResizeObserver | null = null

    const clearIndicator = () => {
      if (nav.dataset.ready !== undefined) delete nav.dataset.ready
      lastRectRef.current = null
      if (observedActiveRef.current && resizeObserver) {
        resizeObserver.unobserve(observedActiveRef.current)
        observedActiveRef.current = null
      }
    }

    const findVisibleActive = (): HTMLElement | null => {
      const candidates = nav.querySelectorAll<HTMLElement>(activeSelector)
      for (const el of candidates) {
        if (el.offsetHeight > 0 && el.offsetWidth > 0) return el
      }
      return null
    }

    const sync = () => {
      const activeEl = findVisibleActive()
      if (!activeEl) {
        clearIndicator()
        return
      }

      if (resizeObserver && observedActiveRef.current !== activeEl) {
        if (observedActiveRef.current) resizeObserver.unobserve(observedActiveRef.current)
        resizeObserver.observe(activeEl)
        observedActiveRef.current = activeEl
      }

      const next = measurePillRect(nav, activeEl)
      if (!next) {
        clearIndicator()
        return
      }

      const prev = lastRectRef.current
      const isReady = nav.dataset.ready === 'true'
      if (!prev || prev.x !== next.x || prev.y !== next.y || prev.w !== next.w || prev.h !== next.h) {
        nav.style.setProperty('--vl-nav-x', `${next.x}px`)
        nav.style.setProperty('--vl-nav-y', `${next.y}px`)
        nav.style.setProperty('--vl-nav-w', `${next.w}px`)
        nav.style.setProperty('--vl-nav-h', `${next.h}px`)
        lastRectRef.current = next
      }

      if (!isReady) {
        void nav.offsetWidth
        nav.dataset.ready = 'true'
      }
    }

    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(sync)
      resizeObserver.observe(nav)
    }

    sync()

    const mutationObserver = new MutationObserver((records) => {
      const pill = pillRef.current
      for (const rec of records) {
        if (pill && rec.target === pill) continue
        if (
          rec.type === 'attributes' &&
          rec.target === nav &&
          (rec.attributeName === 'style' || rec.attributeName === 'data-ready')
        ) {
          continue
        }
        sync()
        return
      }
    })

    mutationObserver.observe(nav, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['aria-current', 'aria-selected', 'aria-expanded', 'data-open', 'class', 'style'],
    })

    const unsubAnim = subscribeAncestorAnimationEnd(nav, sync)
    window.addEventListener('resize', sync)

    let cancelled = false
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!cancelled) sync()
      })
    }

    return () => {
      cancelled = true
      unsubAnim()
      mutationObserver.disconnect()
      resizeObserver?.disconnect()
      observedActiveRef.current = null
      window.removeEventListener('resize', sync)
    }
  }, [activeSelector])

  return (
    <nav
      ref={(node) => {
        navRef.current = node
        assignRef(forwardedRef, node)
      }}
      className={cx('vl-sliding-nav', className)}
      {...rest}
    >
      <span ref={pillRef} aria-hidden="true" className={cx('vl-sliding-nav__pill', pillClassName)} />
      {children}
    </nav>
  )
})

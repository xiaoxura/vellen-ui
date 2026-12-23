import { forwardRef, useLayoutEffect, useRef, type ComponentPropsWithoutRef } from 'react'
import { cx } from '../../core/cx'
import {
  assignRef,
  measurePillRect,
  subscribeAncestorAnimationEnd,
  type PillRect,
} from './slidingPill'

export type SlidingTabsPillVariant = 'surface' | 'accent' | 'soft'

export interface SlidingTabsProps extends ComponentPropsWithoutRef<'div'> {
  activeSelector?: string
  pillVariant?: SlidingTabsPillVariant
  pillClassName?: string
}

export const SlidingTabs = forwardRef<HTMLDivElement, SlidingTabsProps>(function SlidingTabs(
  {
    activeSelector = '[aria-selected="true"], [data-active="true"]',
    pillVariant = 'surface',
    pillClassName,
    className,
    children,
    ...rest
  },
  forwardedRef,
) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const pillRef = useRef<HTMLSpanElement | null>(null)
  const lastRectRef = useRef<PillRect | null>(null)
  const observedActiveRef = useRef<HTMLElement | null>(null)

  useLayoutEffect(() => {
    const container = containerRef.current
    if (!container) return

    let resizeObserver: ResizeObserver | null = null

    const clearIndicator = () => {
      if (container.dataset.ready !== undefined) delete container.dataset.ready
      lastRectRef.current = null
      if (observedActiveRef.current && resizeObserver) {
        resizeObserver.unobserve(observedActiveRef.current)
        observedActiveRef.current = null
      }
    }

    const findVisibleActive = (): HTMLElement | null => {
      const candidates = container.querySelectorAll<HTMLElement>(activeSelector)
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
      const next = measurePillRect(container, activeEl)
      if (!next) {
        clearIndicator()
        return
      }
      const prev = lastRectRef.current
      const isReady = container.dataset.ready === 'true'
      if (!prev || prev.x !== next.x || prev.y !== next.y || prev.w !== next.w || prev.h !== next.h) {
        container.style.setProperty('--vl-stab-x', `${next.x}px`)
        container.style.setProperty('--vl-stab-y', `${next.y}px`)
        container.style.setProperty('--vl-stab-w', `${next.w}px`)
        container.style.setProperty('--vl-stab-h', `${next.h}px`)
        lastRectRef.current = next
      }
      if (!isReady) {
        void container.offsetWidth
        container.dataset.ready = 'true'
      }
    }

    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(sync)
      resizeObserver.observe(container)
    }
    sync()

    const mutationObserver = new MutationObserver((records) => {
      const pill = pillRef.current
      for (const rec of records) {
        if (pill && rec.target === pill) continue
        if (
          rec.type === 'attributes' &&
          rec.target === container &&
          (rec.attributeName === 'style' || rec.attributeName === 'data-ready')
        ) {
          continue
        }
        sync()
        return
      }
    })

    mutationObserver.observe(container, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['aria-selected', 'data-active', 'aria-current', 'class', 'style'],
    })

    const unsubAnim = subscribeAncestorAnimationEnd(container, sync)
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
    <div
      ref={(node) => {
        containerRef.current = node
        assignRef(forwardedRef, node)
      }}
      className={cx('vl-sliding-tabs', className)}
      {...rest}
    >
      <span
        ref={pillRef}
        aria-hidden="true"
        className={cx('vl-sliding-tabs__pill', `vl-sliding-tabs__pill--${pillVariant}`, pillClassName)}
      />
      {children}
    </div>
  )
})

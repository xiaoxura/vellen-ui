import React, {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useId,
  useLayoutEffect,
  useRef,
  type ComponentPropsWithoutRef,
} from 'react'
import { cx } from '../../core/cx'
import {
  assignRef,
  measurePillRect,
  subscribeAncestorAnimationEnd,
  type PillRect,
} from './slidingPill'

export type SlidingNavPillVariant = 'fill' | 'raised' | 'soft'

export interface SlidingNavProps extends ComponentPropsWithoutRef<'nav'> {
  /** CSS selector locating the active nav item. */
  activeSelector?: string
  /** Extra class name applied to the sliding active indicator pill. */
  pillClassName?: string
  /** Visual style of the active indicator: filled well, raised hairline card, or soft accent tint. */
  pillVariant?: SlidingNavPillVariant
  /** Glide a subtle hover highlight behind hovered nav items on pointer devices. */
  hoverIndicator?: boolean
  /** Collapse nested NavGroup / NavItem children into a compact icon rail. */
  collapsed?: boolean
}

export interface NavGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Optional group heading; turns into a hairline divider when the parent SlidingNav is collapsed. */
  label?: React.ReactNode
}

export interface NavItemProps extends React.HTMLAttributes<HTMLElement> {
  /** Leading icon element (recommended 16–18px). */
  icon?: React.ReactNode
  /** Trailing badge or counter; becomes a corner dot when collapsed. */
  badge?: React.ReactNode
  /** Marks this item as current (sets aria-current="page"). */
  active?: boolean
  /** Renders as an indented secondary sub-item. */
  sub?: boolean
  /** Renders an anchor link when provided (and not disabled); otherwise renders a button. */
  href?: string
  target?: string
  rel?: string
  disabled?: boolean
}

const NavCollapsedContext = createContext(false)

const HOVER_ITEM_SELECTOR = 'a, button, .vl-nav-item'

/**
 * Spring-animated sliding indicator nav container.
 * Tracks the active `[aria-current="page"]` descendant with a physical spring pill,
 * and glides a subtle hover backdrop smoothly across hovered items.
 */
export const SlidingNav = forwardRef<HTMLElement, SlidingNavProps>(function SlidingNav(
  {
    activeSelector = '[aria-current="page"]',
    pillClassName,
    pillVariant = 'fill',
    hoverIndicator = true,
    collapsed = false,
    className,
    children,
    onPointerOver,
    onPointerLeave,
    ...rest
  },
  forwardedRef,
) {
  const navRef = useRef<HTMLElement | null>(null)
  const pillRef = useRef<HTMLSpanElement | null>(null)
  const hoverRef = useRef<HTMLSpanElement | null>(null)
  const lastRectRef = useRef<PillRect | null>(null)
  const observedActiveRef = useRef<HTMLElement | null>(null)
  const hoverActiveRef = useRef(false)
  const hoveredElRef = useRef<HTMLElement | null>(null)

  const hideHover = useCallback(() => {
    const nav = navRef.current
    hoverActiveRef.current = false
    hoveredElRef.current = null
    if (!nav) return
    delete nav.dataset.hover
    delete nav.dataset.hoverJump
  }, [])

  const moveHoverTo = useCallback(
    (target: HTMLElement | null) => {
      const nav = navRef.current
      if (!nav || !target || !nav.contains(target)) {
        hideHover()
        return
      }
      if (target.hasAttribute('disabled') || target.getAttribute('aria-disabled') === 'true') {
        hideHover()
        return
      }
      const next = measurePillRect(nav, target)
      if (!next) {
        hideHover()
        return
      }
      const wasActive = hoverActiveRef.current
      hoveredElRef.current = target
      if (!wasActive) {
        nav.dataset.hoverJump = 'true'
        nav.style.setProperty('--vl-nav-hx', `${next.x}px`)
        nav.style.setProperty('--vl-nav-hy', `${next.y}px`)
        nav.style.setProperty('--vl-nav-hw', `${next.w}px`)
        nav.style.setProperty('--vl-nav-hh', `${next.h}px`)
        void nav.offsetWidth
        delete nav.dataset.hoverJump
      } else {
        nav.style.setProperty('--vl-nav-hx', `${next.x}px`)
        nav.style.setProperty('--vl-nav-hy', `${next.y}px`)
        nav.style.setProperty('--vl-nav-hw', `${next.w}px`)
        nav.style.setProperty('--vl-nav-hh', `${next.h}px`)
      }
      nav.dataset.hover = 'true'
      hoverActiveRef.current = true
    },
    [hideHover],
  )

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
      if (
        !prev ||
        prev.x !== next.x ||
        prev.y !== next.y ||
        prev.w !== next.w ||
        prev.h !== next.h
      ) {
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
      const hoverEl = hoverRef.current
      for (const rec of records) {
        if ((pill && rec.target === pill) || (hoverEl && rec.target === hoverEl)) continue
        if (
          rec.type === 'attributes' &&
          rec.target === nav &&
          (rec.attributeName === 'style' ||
            rec.attributeName === 'data-ready' ||
            rec.attributeName === 'data-hover' ||
            rec.attributeName === 'data-hover-jump')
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
      attributeFilter: [
        'aria-current',
        'aria-selected',
        'aria-expanded',
        'data-open',
        'data-collapsed',
        'class',
        'style',
      ],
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
  }, [activeSelector, collapsed])

  useLayoutEffect(() => {
    hideHover()
  }, [collapsed, hoverIndicator, hideHover])

  const handlePointerOver = (e: React.PointerEvent<HTMLElement>) => {
    onPointerOver?.(e)
    if (!hoverIndicator || e.pointerType === 'touch') return
    const item = (e.target as HTMLElement | null)?.closest(HOVER_ITEM_SELECTOR) as HTMLElement | null
    if (item && item !== hoveredElRef.current) {
      moveHoverTo(item)
    }
  }

  const handlePointerLeave = (e: React.PointerEvent<HTMLElement>) => {
    onPointerLeave?.(e)
    if (hoverIndicator) hideHover()
  }

  return (
    <NavCollapsedContext.Provider value={collapsed}>
      <nav
        ref={(node) => {
          navRef.current = node
          assignRef(forwardedRef, node)
        }}
        data-collapsed={collapsed ? 'true' : undefined}
        data-hover-enabled={hoverIndicator ? 'true' : undefined}
        className={cx('vl-sliding-nav', className)}
        onPointerOver={handlePointerOver}
        onPointerLeave={handlePointerLeave}
        {...rest}
      >
        {hoverIndicator && (
          <span ref={hoverRef} aria-hidden="true" className="vl-sliding-nav__hover" />
        )}
        <span
          ref={pillRef}
          aria-hidden="true"
          className={cx(
            'vl-sliding-nav__pill',
            `vl-sliding-nav__pill--${pillVariant}`,
            pillClassName,
          )}
        />
        {children}
      </nav>
    </NavCollapsedContext.Provider>
  )
})

export const NavGroup = forwardRef<HTMLDivElement, NavGroupProps>(function NavGroup(
  { label, className, children, ...props },
  ref,
) {
  const labelId = useId()
  const hasLabel = label !== undefined && label !== null && label !== false
  return (
    <div
      ref={ref}
      role="group"
      aria-labelledby={hasLabel ? labelId : undefined}
      className={cx('vl-nav-group', className)}
      {...props}
    >
      {hasLabel && (
        <div id={labelId} className="vl-nav-group__label">
          <span>{label}</span>
        </div>
      )}
      {children}
    </div>
  )
})

export const NavItem = forwardRef<HTMLElement, NavItemProps>(function NavItem(
  {
    icon,
    badge,
    active = false,
    sub = false,
    href,
    target,
    rel,
    disabled = false,
    className,
    children,
    onClick,
    title,
    ...props
  },
  ref,
) {
  const collapsed = useContext(NavCollapsedContext)
  const hasBadge = badge !== undefined && badge !== null && badge !== false
  const resolvedTitle =
    title ?? (collapsed && typeof children === 'string' ? children : undefined)

  const commonProps = {
    'aria-current': active ? ('page' as const) : props['aria-current'],
    'aria-disabled': disabled ? true : undefined,
    'data-has-badge': hasBadge ? 'true' : undefined,
    title: resolvedTitle,
    className: cx('vl-nav-item vl-focusable', sub && 'vl-nav-item--sub', className),
  }

  const content = (
    <>
      {icon && (
        <span className="vl-nav-item__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <span className="vl-nav-item__label">{children}</span>
      {hasBadge && <span className="vl-nav-item__badge">{badge}</span>}
    </>
  )

  if (href && !disabled) {
    return (
      <a
        {...(props as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
        {...commonProps}
        ref={ref as React.ForwardedRef<HTMLAnchorElement>}
        href={href}
        target={target}
        rel={rel}
        onClick={onClick as React.MouseEventHandler<HTMLAnchorElement>}
      >
        {content}
      </a>
    )
  }

  return (
    <button
      {...(props as React.ButtonHTMLAttributes<HTMLButtonElement>)}
      {...commonProps}
      ref={ref as React.ForwardedRef<HTMLButtonElement>}
      type="button"
      disabled={disabled}
      onClick={disabled ? undefined : (onClick as React.MouseEventHandler<HTMLButtonElement>)}
    >
      {content}
    </button>
  )
})

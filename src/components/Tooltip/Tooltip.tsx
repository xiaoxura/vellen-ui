import {
  cloneElement,
  forwardRef,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
  type HTMLAttributes,
  type MouseEvent,
  type MutableRefObject,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react'
import { createPortal } from 'react-dom'
import { cx } from '../../core/cx'
import { useOverlayEscape } from '../../core/overlayStack'

export type TooltipSide = 'top' | 'bottom' | 'left' | 'right'

export interface TooltipProps extends Omit<HTMLAttributes<HTMLDivElement>, 'content' | 'children'> {
  content: ReactNode
  subLabel?: ReactNode
  /** Optional inline keyboard shortcut badge shown beside content (e.g. "⌘K"). */
  shortcut?: string
  /** Preferred side (default: 'top'; alias `placement` also supported). */
  side?: TooltipSide
  placement?: TooltipSide
  sideOffset?: number
  delay?: number
  disabled?: boolean
  children: ReactElement
}

interface TooltipCoords {
  left: number
  top: number
  side: TooltipSide
}

interface TriggerElementProps {
  ref?: Ref<HTMLElement>
  'aria-describedby'?: string
  onPointerEnter?: (e: PointerEvent<HTMLElement>) => void
  onPointerLeave?: (e: PointerEvent<HTMLElement>) => void
  onPointerDown?: (e: PointerEvent<HTMLElement>) => void
  onClick?: (e: MouseEvent<HTMLElement>) => void
  onFocus?: (e: FocusEvent<HTMLElement>) => void
  onBlur?: (e: FocusEvent<HTMLElement>) => void
}

const DEFAULT_DELAY_MS = 100
const WARM_WINDOW_MS = 400
const CLOSE_GRACE_MS = 55
const EXIT_DURATION_MS = 155
const DEFAULT_SIDE_OFFSET = 10
const VIEWPORT_PADDING = 8

let activeTooltip: { id: string; unmountNow: () => void } | null = null
let warmUntilTimestamp = 0
let lastTooltipPos: { x: number; y: number } | null = null

function assignRef<T>(ref: Ref<T> | undefined, value: T | null): void {
  if (!ref) return
  if (typeof ref === 'function') ref(value)
  else (ref as MutableRefObject<T | null>).current = value
}

function isFocusVisibleTarget(el: HTMLElement): boolean {
  try {
    return el.matches(':focus-visible')
  } catch {
    return false
  }
}

function readMotionScale(): number {
  if (typeof window === 'undefined') return 1
  const raw = window.getComputedStyle(document.documentElement).getPropertyValue('--vl-ms').trim()
  const parsed = Number.parseFloat(raw)
  return Number.isFinite(parsed) ? parsed : 1
}

function computeTooltipPosition(
  triggerRect: DOMRect,
  tipRect: DOMRect,
  preferredSide: TooltipSide,
  offset: number,
): TooltipCoords {
  const vw = window.innerWidth
  const vh = window.innerHeight

  let side: TooltipSide = preferredSide
  if (
    preferredSide === 'right' &&
    triggerRect.right + offset + tipRect.width + VIEWPORT_PADDING > vw &&
    triggerRect.left - offset - tipRect.width >= VIEWPORT_PADDING
  ) {
    side = 'left'
  } else if (
    preferredSide === 'left' &&
    triggerRect.left - offset - tipRect.width < VIEWPORT_PADDING &&
    triggerRect.right + offset + tipRect.width + VIEWPORT_PADDING <= vw
  ) {
    side = 'right'
  } else if (
    preferredSide === 'top' &&
    triggerRect.top - offset - tipRect.height < VIEWPORT_PADDING &&
    triggerRect.bottom + offset + tipRect.height + VIEWPORT_PADDING <= vh
  ) {
    side = 'bottom'
  } else if (
    preferredSide === 'bottom' &&
    triggerRect.bottom + offset + tipRect.height + VIEWPORT_PADDING > vh &&
    triggerRect.top - offset - tipRect.height >= VIEWPORT_PADDING
  ) {
    side = 'top'
  }

  let left = 0
  let top = 0
  switch (side) {
    case 'right':
      left = triggerRect.right + offset
      top = triggerRect.top + triggerRect.height / 2 - tipRect.height / 2
      break
    case 'left':
      left = triggerRect.left - offset - tipRect.width
      top = triggerRect.top + triggerRect.height / 2 - tipRect.height / 2
      break
    case 'top':
      left = triggerRect.left + triggerRect.width / 2 - tipRect.width / 2
      top = triggerRect.top - offset - tipRect.height
      break
    case 'bottom':
      left = triggerRect.left + triggerRect.width / 2 - tipRect.width / 2
      top = triggerRect.bottom + offset
      break
  }

  const maxLeft = Math.max(VIEWPORT_PADDING, vw - tipRect.width - VIEWPORT_PADDING)
  const maxTop = Math.max(VIEWPORT_PADDING, vh - tipRect.height - VIEWPORT_PADDING)

  return {
    left: Math.round(Math.max(VIEWPORT_PADDING, Math.min(left, maxLeft))),
    top: Math.round(Math.max(VIEWPORT_PADDING, Math.min(top, maxTop))),
    side,
  }
}

export const Tooltip = forwardRef<HTMLDivElement, TooltipProps>(function Tooltip(
  {
    content,
    subLabel,
    shortcut,
    side,
    placement,
    sideOffset = DEFAULT_SIDE_OFFSET,
    delay = DEFAULT_DELAY_MS,
    disabled = false,
    className,
    style,
    children,
    ...rest
  },
  forwardedRef,
) {
  const preferredSide: TooltipSide = side ?? placement ?? 'top'
  const tooltipId = useId()
  const triggerRef = useRef<HTMLElement | null>(null)
  const tooltipRef = useRef<HTMLDivElement | null>(null)

  const setMergedTooltipRef = useCallback(
    (node: HTMLDivElement | null) => {
      tooltipRef.current = node
      assignRef(forwardedRef, node)
    },
    [forwardedRef],
  )

  const openTimerRef = useRef<number | null>(null)
  const closeGraceTimerRef = useRef<number | null>(null)
  const exitTimerRef = useRef<number | null>(null)
  const isMountedRef = useRef(false)
  const didGlideRef = useRef(false)

  const [mounted, setMounted] = useState(false)
  const [phase, setPhase] = useState<'entering' | 'open' | 'closing'>('entering')
  const [warm, setWarm] = useState(false)
  const [coords, setCoords] = useState<TooltipCoords | null>(null)

  const hasContent =
    content !== null && content !== undefined && content !== false && content !== ''

  const clearAllTimers = useCallback(() => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current)
      openTimerRef.current = null
    }
    if (closeGraceTimerRef.current !== null) {
      window.clearTimeout(closeGraceTimerRef.current)
      closeGraceTimerRef.current = null
    }
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current)
      exitTimerRef.current = null
    }
  }, [])

  const unmountNowRef = useRef<() => void>(() => {})
  unmountNowRef.current = () => {
    clearAllTimers()
    if (isMountedRef.current) {
      isMountedRef.current = false
      setMounted(false)
      setPhase('entering')
      setCoords(null)
    }
    if (activeTooltip?.id === tooltipId) activeTooltip = null
  }

  const closeImmediate = useCallback(
    (preserveWarm: boolean) => {
      clearAllTimers()
      if (isMountedRef.current) {
        isMountedRef.current = false
        setMounted(false)
        setPhase('entering')
        setCoords(null)
        warmUntilTimestamp = preserveWarm ? Date.now() + WARM_WINDOW_MS : 0
        if (!preserveWarm) lastTooltipPos = null
      } else if (!preserveWarm) {
        warmUntilTimestamp = 0
        lastTooltipPos = null
      }
      if (activeTooltip?.id === tooltipId) activeTooltip = null
    },
    [clearAllTimers, tooltipId],
  )

  const scheduleSmoothClose = useCallback(() => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current)
      openTimerRef.current = null
    }
    if (!isMountedRef.current) return
    if (closeGraceTimerRef.current !== null) return

    warmUntilTimestamp = Date.now() + WARM_WINDOW_MS
    const ms = readMotionScale()
    closeGraceTimerRef.current = window.setTimeout(() => {
      closeGraceTimerRef.current = null
      if (!isMountedRef.current) return
      if (ms <= 0) {
        closeImmediate(true)
        return
      }
      setWarm(false)
      setPhase('closing')
      exitTimerRef.current = window.setTimeout(() => {
        exitTimerRef.current = null
        if (isMountedRef.current) {
          isMountedRef.current = false
          setMounted(false)
          setPhase('entering')
          setCoords(null)
        }
        if (activeTooltip?.id === tooltipId) activeTooltip = null
      }, Math.round(EXIT_DURATION_MS * ms))
    }, CLOSE_GRACE_MS)
  }, [closeImmediate, tooltipId])

  const showNow = useCallback(
    (isWarmSwitch: boolean) => {
      clearAllTimers()
      const hadOtherActive = activeTooltip !== null && activeTooltip.id !== tooltipId
      if (hadOtherActive) {
        activeTooltip!.unmountNow()
      } else if (!isWarmSwitch) {
        lastTooltipPos = null
      }

      const useWarm = isWarmSwitch || hadOtherActive
      activeTooltip = { id: tooltipId, unmountNow: () => unmountNowRef.current() }
      warmUntilTimestamp = Date.now() + WARM_WINDOW_MS
      didGlideRef.current = false
      isMountedRef.current = true
      setWarm(useWarm)
      setPhase(useWarm ? 'open' : 'entering')
      setMounted(true)
    },
    [clearAllTimers, tooltipId],
  )

  const scheduleOpen = useCallback(
    (immediateForKeyboard = false) => {
      if (disabled || !hasContent) return
      clearAllTimers()
      if (isMountedRef.current) {
        setPhase('open')
        warmUntilTimestamp = Date.now() + WARM_WINDOW_MS
        return
      }
      const isWithinWarmWindow =
        (activeTooltip !== null && activeTooltip.id !== tooltipId) ||
        Date.now() < warmUntilTimestamp
      if (isWithinWarmWindow || immediateForKeyboard || delay <= 0) {
        showNow(isWithinWarmWindow && !immediateForKeyboard)
        return
      }
      openTimerRef.current = window.setTimeout(() => {
        openTimerRef.current = null
        showNow(false)
      }, delay)
    },
    [disabled, hasContent, clearAllTimers, tooltipId, delay, showNow],
  )

  useEffect(() => {
    if (disabled || !hasContent) closeImmediate(false)
  }, [disabled, hasContent, closeImmediate])

  useOverlayEscape(mounted && hasContent && phase !== 'closing', () => closeImmediate(false))

  useEffect(() => () => closeImmediate(false), [closeImmediate])

  // Position tooltip, promote cold entry to 'open', and run WAAPI FLIP glide on warm switches
  useLayoutEffect(() => {
    if (!mounted || !triggerRef.current || !tooltipRef.current) return
    let rafId = 0

    const update = (isInitial: boolean) => {
      const triggerEl = triggerRef.current
      const tipEl = tooltipRef.current
      if (!triggerEl || !tipEl) return

      const next = computeTooltipPosition(
        triggerEl.getBoundingClientRect(),
        tipEl.getBoundingClientRect(),
        preferredSide,
        sideOffset,
      )
      setCoords(next)

      if (isInitial) {
        const prev = lastTooltipPos
        lastTooltipPos = { x: next.left, y: next.top }
        if (warm && prev && !didGlideRef.current) {
          didGlideRef.current = true
          const dx = prev.x - next.left
          const dy = prev.y - next.top
          const ms = readMotionScale()
          if (
            ms > 0 &&
            Math.hypot(dx, dy) > 1 &&
            typeof tipEl.animate === 'function'
          ) {
            const springEasing =
              window
                .getComputedStyle(document.documentElement)
                .getPropertyValue('--vl-spring-snappy')
                .trim() || 'cubic-bezier(0.34, 1.38, 0.56, 1)'
            tipEl.animate(
              [
                { transform: `translate3d(${dx}px, ${dy}px, 0)` },
                { transform: 'translate3d(0, 0, 0)' },
              ],
              {
                duration: Math.round(310 * ms),
                easing: springEasing,
              },
            )
          }
        } else if (!warm) {
          void tipEl.offsetWidth
          rafId = window.requestAnimationFrame(() => {
            if (isMountedRef.current) setPhase('open')
          })
        }
      } else {
        lastTooltipPos = { x: next.left, y: next.top }
      }
    }

    update(true)
    const onViewportChange = () => update(false)
    window.addEventListener('scroll', onViewportChange, true)
    window.addEventListener('resize', onViewportChange)
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onViewportChange, true)
      window.removeEventListener('resize', onViewportChange)
    }
  }, [mounted, warm, preferredSide, sideOffset, content, subLabel, shortcut])

  if (!isValidElement<TriggerElementProps>(children)) return children

  const childProps = children.props
  const existingRef = (children as unknown as { ref?: Ref<HTMLElement> }).ref

  const trigger = cloneElement(children, {
    ref: (node: HTMLElement | null) => {
      triggerRef.current = node
      assignRef(existingRef, node)
    },
    'aria-describedby':
      mounted && phase !== 'closing' && hasContent ? tooltipId : childProps['aria-describedby'],
    onPointerEnter: (e: PointerEvent<HTMLElement>) => {
      childProps.onPointerEnter?.(e)
      if (e.pointerType !== 'touch') scheduleOpen(false)
    },
    onPointerLeave: (e: PointerEvent<HTMLElement>) => {
      childProps.onPointerLeave?.(e)
      scheduleSmoothClose()
    },
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      childProps.onPointerDown?.(e)
      closeImmediate(false)
    },
    onClick: (e: MouseEvent<HTMLElement>) => {
      childProps.onClick?.(e)
      closeImmediate(false)
    },
    onFocus: (e: FocusEvent<HTMLElement>) => {
      childProps.onFocus?.(e)
      if (isFocusVisibleTarget(e.currentTarget)) scheduleOpen(true)
    },
    onBlur: (e: FocusEvent<HTMLElement>) => {
      childProps.onBlur?.(e)
      closeImmediate(false)
    },
  })

  const activeSide = coords?.side ?? preferredSide
  const portal =
    mounted && hasContent && typeof document !== 'undefined'
      ? createPortal(
          <div
            {...rest}
            ref={setMergedTooltipRef}
            id={tooltipId}
            role="tooltip"
            data-side={activeSide}
            data-state={phase === 'open' ? 'open' : 'closed'}
            data-warm={warm || undefined}
            className={cx('vl-tooltip', className)}
            style={
              coords
                ? { ...style, left: coords.left, top: coords.top }
                : { ...style, left: -9999, top: -9999, visibility: 'hidden' }
            }
          >
            <div className="vl-tooltip__row">
              <span>{content}</span>
              {shortcut && <kbd className="vl-tooltip__kbd">{shortcut}</kbd>}
            </div>
            {subLabel && <div className="vl-tooltip__sub">{subLabel}</div>}
          </div>,
          document.body,
        )
      : null

  return (
    <>
      {trigger}
      {portal}
    </>
  )
})

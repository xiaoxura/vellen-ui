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
const WARM_WINDOW_MS = 350
const DEFAULT_SIDE_OFFSET = 10
const VIEWPORT_PADDING = 8

let activeTooltipClose: (() => void) | null = null
let warmUntilTimestamp = 0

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
  const isOpenRef = useRef(false)

  const [open, setOpen] = useState(false)
  const [instant, setInstant] = useState(false)
  const [coords, setCoords] = useState<TooltipCoords | null>(null)

  const hasContent =
    content !== null && content !== undefined && content !== false && content !== ''

  const clearPendingTimer = useCallback(() => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current)
      openTimerRef.current = null
    }
  }, [])

  const closeSelfRef = useRef<() => void>(() => {})
  closeSelfRef.current = () => {
    clearPendingTimer()
    if (isOpenRef.current) {
      isOpenRef.current = false
      setOpen(false)
      setCoords(null)
    }
    if (activeTooltipClose === closeSelfRef.current) activeTooltipClose = null
  }

  const closeImmediate = useCallback(
    (preserveWarm: boolean) => {
      clearPendingTimer()
      if (isOpenRef.current) {
        isOpenRef.current = false
        setOpen(false)
        setCoords(null)
        warmUntilTimestamp = preserveWarm ? Date.now() + WARM_WINDOW_MS : 0
      } else if (!preserveWarm) {
        warmUntilTimestamp = 0
      }
      if (activeTooltipClose === closeSelfRef.current) activeTooltipClose = null
    },
    [clearPendingTimer],
  )

  const showNow = useCallback((isWarmSwitch: boolean) => {
    if (activeTooltipClose && activeTooltipClose !== closeSelfRef.current) {
      activeTooltipClose()
    }
    activeTooltipClose = closeSelfRef.current
    warmUntilTimestamp = Date.now() + WARM_WINDOW_MS
    isOpenRef.current = true
    setInstant(isWarmSwitch)
    setOpen(true)
  }, [])

  const scheduleOpen = useCallback(
    (immediateForKeyboard = false) => {
      if (disabled || !hasContent) return
      clearPendingTimer()
      const warm = Date.now() < warmUntilTimestamp
      if (warm || immediateForKeyboard || delay <= 0) {
        showNow(warm && !immediateForKeyboard)
        return
      }
      openTimerRef.current = window.setTimeout(() => {
        openTimerRef.current = null
        showNow(false)
      }, delay)
    },
    [disabled, hasContent, clearPendingTimer, delay, showNow],
  )

  useEffect(() => {
    if (disabled || !hasContent) closeImmediate(false)
  }, [disabled, hasContent, closeImmediate])

  useOverlayEscape(open && hasContent, () => closeImmediate(false))

  useEffect(() => () => closeImmediate(false), [closeImmediate])

  useLayoutEffect(() => {
    if (!open || !triggerRef.current || !tooltipRef.current) return
    const update = () => {
      if (!triggerRef.current || !tooltipRef.current) return
      const next = computeTooltipPosition(
        triggerRef.current.getBoundingClientRect(),
        tooltipRef.current.getBoundingClientRect(),
        preferredSide,
        sideOffset,
      )
      setCoords(next)
    }
    update()
    window.addEventListener('scroll', update, true)
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update, true)
      window.removeEventListener('resize', update)
    }
  }, [open, preferredSide, sideOffset, content, subLabel])

  if (!isValidElement<TriggerElementProps>(children)) return children

  const childProps = children.props
  const existingRef = (children as unknown as { ref?: Ref<HTMLElement> }).ref

  const trigger = cloneElement(children, {
    ref: (node: HTMLElement | null) => {
      triggerRef.current = node
      assignRef(existingRef, node)
    },
    'aria-describedby': open && hasContent ? tooltipId : childProps['aria-describedby'],
    onPointerEnter: (e: PointerEvent<HTMLElement>) => {
      childProps.onPointerEnter?.(e)
      if (e.pointerType !== 'touch') scheduleOpen(false)
    },
    onPointerLeave: (e: PointerEvent<HTMLElement>) => {
      childProps.onPointerLeave?.(e)
      closeImmediate(true)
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

  const portal =
    open && hasContent && typeof document !== 'undefined'
      ? createPortal(
          <div
            {...rest}
            ref={setMergedTooltipRef}
            id={tooltipId}
            role="tooltip"
            className={cx(
              'vl-tooltip',
              !instant && coords && `vl-tooltip--enter-${coords.side}`,
              className,
            )}
            style={
              coords
                ? { ...style, left: coords.left, top: coords.top }
                : { ...style, left: -9999, top: -9999, visibility: 'hidden' }
            }
          >
            <div>{content}</div>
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

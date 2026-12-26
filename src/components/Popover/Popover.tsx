import React, {
  cloneElement,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type MutableRefObject,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react'
import { createPortal } from 'react-dom'
import { cx } from '../../core/cx'
import { useOverlayEscape } from '../../core/overlayStack'
import { computeSelectMenuPosition, type SelectMenuPosition } from '../Select/selectUtils'

export interface PopoverProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  trigger: ReactElement
  children: ReactNode | ((controls: { close: () => void }) => ReactNode)
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  align?: 'start' | 'end'
  width?: number
}

interface TriggerProps {
  ref?: Ref<HTMLElement>
  'aria-haspopup'?: string
  'aria-expanded'?: boolean
  'aria-controls'?: string
  onClick?: (e: React.MouseEvent<HTMLElement>) => void
}

function assignRef<T>(ref: Ref<T> | undefined, value: T | null): void {
  if (!ref) return
  if (typeof ref === 'function') ref(value)
  else (ref as MutableRefObject<T | null>).current = value
}

export const Popover = React.forwardRef<HTMLDivElement, PopoverProps>(
  (
    {
      trigger,
      children,
      open: controlledOpen,
      defaultOpen = false,
      onOpenChange,
      align = 'start',
      width = 280,
      className,
      style,
      'aria-label': ariaLabel = '浮层',
      ...rest
    },
    forwardedRef,
  ) => {
    const popoverId = useId()
    const isControlled = controlledOpen !== undefined
    const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen)
    const open = isControlled ? controlledOpen : uncontrolledOpen

    const [coords, setCoords] = useState<SelectMenuPosition | null>(null)
    const triggerRef = useRef<HTMLElement | null>(null)
    const popoverRef = useRef<HTMLDivElement | null>(null)

    const setMergedPopoverRef = useCallback(
      (node: HTMLDivElement | null) => {
        popoverRef.current = node
        assignRef(forwardedRef, node)
      },
      [forwardedRef],
    )

  const setOpen = useCallback(
    (next: boolean, restoreFocus = false) => {
      if (!isControlled) setUncontrolledOpen(next)
      onOpenChange?.(next)
      if (!next && restoreFocus) triggerRef.current?.focus({ preventScroll: true })
    },
    [isControlled, onOpenChange],
  )

  useOverlayEscape(open, () => setOpen(false, true))

  const updatePosition = useCallback(() => {
    const trig = triggerRef.current
    if (!trig || typeof window === 'undefined') return
    const rect = trig.getBoundingClientRect()
    const popEl = popoverRef.current
    const measuredWidth = popEl ? Math.max(popEl.offsetWidth, width) : width
    const estimatedHeight = popEl ? popEl.offsetHeight : 180

    const adjustedRect =
      align === 'end'
        ? {
            top: rect.top,
            bottom: rect.bottom,
            left: Math.max(8, rect.right - measuredWidth),
            right: rect.right,
            width: measuredWidth,
            height: rect.height,
          }
        : rect

    setCoords(
      computeSelectMenuPosition({
        triggerRect: adjustedRect,
        viewport: { width: window.innerWidth, height: window.innerHeight },
        estimatedHeight,
        measuredWidth,
        maxHeight: 420,
      }),
    )
  }, [align, width])

  useLayoutEffect(() => {
    if (!open) {
      setCoords(null)
      return
    }
    updatePosition()
  }, [open, updatePosition])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node | null
      if (!target) return
      if (triggerRef.current?.contains(target) || popoverRef.current?.contains(target)) return
      setOpen(false)
    }
    const onReposition = () => updatePosition()
    document.addEventListener('mousedown', onPointerDown)
    window.addEventListener('resize', onReposition)
    window.addEventListener('scroll', onReposition, true)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      window.removeEventListener('resize', onReposition)
      window.removeEventListener('scroll', onReposition, true)
    }
  }, [open, setOpen, updatePosition])

  if (!isValidElement<TriggerProps>(trigger)) return trigger

  const triggerProps = trigger.props
  const existingRef = (trigger as unknown as { ref?: Ref<HTMLElement> }).ref

  const clonedTrigger = cloneElement(trigger, {
    ref: (node: HTMLElement | null) => {
      triggerRef.current = node
      assignRef(existingRef, node)
    },
    'aria-haspopup': 'dialog',
    'aria-expanded': open,
    'aria-controls': open ? popoverId : undefined,
    onClick: (e: React.MouseEvent<HTMLElement>) => {
      triggerProps.onClick?.(e)
      setOpen(!open)
    },
  })

  const portal =
    open && typeof document !== 'undefined'
      ? createPortal(
          <div
            {...rest}
            ref={setMergedPopoverRef}
            id={popoverId}
            role="dialog"
            aria-label={ariaLabel}
            className={cx(
              'vl-popover',
              align === 'end' && 'vl-popover--end',
              coords?.openUp && 'vl-popover--up',
              className,
            )}
            style={
              coords
                ? {
                    ...style,
                    top: coords.top,
                    bottom: coords.bottom,
                    left: coords.left,
                    width: Math.min(width, window.innerWidth - 16),
                  }
                : { ...style, visibility: 'hidden' }
            }
          >
            {typeof children === 'function'
              ? children({ close: () => setOpen(false, true) })
              : children}
          </div>,
          document.body,
        )
      : null

  return (
    <>
      {clonedTrigger}
      {portal}
    </>
  )
  },
)
Popover.displayName = 'Popover'

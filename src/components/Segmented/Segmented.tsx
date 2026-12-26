import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { cx } from '../../core/cx'

export interface SegmentedOption<T extends string = string> {
  value: T
  label: React.ReactNode
  disabled?: boolean
}

export interface SegmentedProps<T extends string = string>
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange'> {
  options: ReadonlyArray<SegmentedOption<T>>
  value?: T
  defaultValue?: T
  onChange?: (value: T) => void
  size?: 'sm' | 'md'
  block?: boolean
}

function SegmentedInner<T extends string = string>(
  {
    options,
    value,
    defaultValue,
    onChange,
    size = 'md',
    block = false,
    className,
    style,
    onKeyDown,
    ...rest
  }: SegmentedProps<T>,
  forwardedRef: React.ForwardedRef<HTMLDivElement>,
) {
  const isControlled = value !== undefined
  const [internal, setInternal] = useState<T>(
    () => defaultValue ?? options.find((o) => !o.disabled)?.value ?? (options[0]?.value as T),
  )
  const activeValue = isControlled ? value : internal

  const containerRef = useRef<HTMLDivElement | null>(null)
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([])
  const [pill, setPill] = useState<{ x: number; w: number; ready: boolean }>({
    x: 0,
    w: 0,
    ready: false,
  })

  const setMergedRef = useCallback(
    (node: HTMLDivElement | null) => {
      containerRef.current = node
      if (typeof forwardedRef === 'function') {
        forwardedRef(node)
      } else if (forwardedRef) {
        forwardedRef.current = node
      }
    },
    [forwardedRef],
  )

  const measure = useCallback(() => {
    const idx = options.findIndex((o) => o.value === activeValue)
    const btn = idx >= 0 ? itemRefs.current[idx] : null
    if (!btn) return
    setPill({ x: btn.offsetLeft, w: btn.offsetWidth, ready: true })
  }, [options, activeValue])

  useLayoutEffect(() => {
    measure()
  }, [measure])

  useEffect(() => {
    const el = containerRef.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => measure())
    ro.observe(el)
    return () => ro.disconnect()
  }, [measure])

  const select = (next: T) => {
    if (!isControlled) setInternal(next)
    onChange?.(next)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e)
    if (e.defaultPrevented) return
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'Home' && e.key !== 'End') {
      return
    }
    e.preventDefault()
    const enabled = options
      .map((o, i) => ({ o, i }))
      .filter((entry) => !entry.o.disabled)
    if (enabled.length === 0) return

    const curPos = enabled.findIndex((entry) => entry.o.value === activeValue)
    let nextPos = curPos >= 0 ? curPos : 0
    if (e.key === 'ArrowRight') nextPos = (nextPos + 1) % enabled.length
    else if (e.key === 'ArrowLeft') nextPos = (nextPos - 1 + enabled.length) % enabled.length
    else if (e.key === 'Home') nextPos = 0
    else if (e.key === 'End') nextPos = enabled.length - 1

    const target = enabled[nextPos]
    if (!target) return
    select(target.o.value)
    itemRefs.current[target.i]?.focus()
  }

  return (
    <div
      {...rest}
      ref={setMergedRef}
      role="radiogroup"
      data-ready={pill.ready ? 'true' : undefined}
      className={cx(
        'vl-segmented',
        size === 'sm' && 'vl-segmented--sm',
        block && 'vl-segmented--block',
        className,
      )}
      style={
        {
          ...style,
          '--vl-seg-x': `${pill.x}px`,
          '--vl-seg-w': `${pill.w}px`,
        } as React.CSSProperties
      }
      onKeyDown={handleKeyDown}
    >
      <span className="vl-segmented__pill" aria-hidden="true" />
      {options.map((opt, idx) => {
        const checked = opt.value === activeValue
        return (
          <button
            key={opt.value}
            ref={(el) => {
              itemRefs.current[idx] = el
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            disabled={opt.disabled}
            tabIndex={checked ? 0 : -1}
            className="vl-segmented__item vl-focusable"
            onClick={() => !opt.disabled && select(opt.value)}
          >
            <span className="vl-segmented__label">{opt.label}</span>
          </button>
        )
      })}
    </div>
  )
}

export const Segmented = React.forwardRef(SegmentedInner) as (<T extends string = string>(
  props: SegmentedProps<T> & React.RefAttributes<HTMLDivElement>,
) => React.ReactElement | null) & { displayName?: string }

Segmented.displayName = 'Segmented'

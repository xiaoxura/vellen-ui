import React, { useCallback, useRef, useState } from 'react'
import { cx } from '../../core/cx'

export type SplitPaneDirection = 'horizontal' | 'vertical'

export interface SplitPaneProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Split axis: horizontal (left/right) or vertical (top/bottom). */
  direction?: SplitPaneDirection
  /** Controlled percentage of the primary pane (0–100). */
  size?: number
  /** Initial percentage of the primary pane in uncontrolled mode. */
  defaultSize?: number
  /** Minimum percentage for the primary pane. */
  minSize?: number
  /** Maximum percentage for the primary pane. */
  maxSize?: number
  /** Fired whenever the split percentage changes via drag, keyboard, or reset. */
  onSizeChange?: (size: number) => void
  /** Primary pane content (left or top). */
  first: React.ReactNode
  /** Secondary pane content (right or bottom). */
  second: React.ReactNode
  /** Accessible name for the separator handle. */
  handleLabel?: string
}

export const SplitPane = React.forwardRef<HTMLDivElement, SplitPaneProps>(
  (
    {
      direction = 'horizontal',
      size: controlledSize,
      defaultSize = 50,
      minSize = 20,
      maxSize = 80,
      onSizeChange,
      first,
      second,
      handleLabel = '调整分栏比例',
      className,
      ...props
    },
    forwardedRef,
  ) => {
    const clamp = useCallback(
      (v: number) => Math.round(Math.min(maxSize, Math.max(minSize, v)) * 10) / 10,
      [minSize, maxSize],
    )

    const isControlled = controlledSize !== undefined
    const [internalSize, setInternalSize] = useState(() => clamp(defaultSize))
    const currentSize = clamp(isControlled ? controlledSize : internalSize)
    const [dragging, setDragging] = useState(false)
    const rootRef = useRef<HTMLDivElement | null>(null)

    const setMergedRef = useCallback(
      (node: HTMLDivElement | null) => {
        rootRef.current = node
        if (typeof forwardedRef === 'function') forwardedRef(node)
        else if (forwardedRef) forwardedRef.current = node
      },
      [forwardedRef],
    )

    const commit = useCallback(
      (next: number) => {
        const clamped = clamp(next)
        if (!isControlled) setInternalSize(clamped)
        onSizeChange?.(clamped)
      },
      [clamp, isControlled, onSizeChange],
    )

    const updateFromClient = (clientX: number, clientY: number) => {
      const root = rootRef.current
      if (!root) return
      const rect = root.getBoundingClientRect()
      if (direction === 'horizontal') {
        if (rect.width <= 0) return
        commit(((clientX - rect.left) / rect.width) * 100)
      } else {
        if (rect.height <= 0) return
        commit(((clientY - rect.top) / rect.height) * 100)
      }
    }

    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      e.preventDefault()
      setDragging(true)
      e.currentTarget.setPointerCapture?.(e.pointerId)
    }

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!dragging) return
      updateFromClient(e.clientX, e.clientY)
    }

    const handlePointerUp = () => {
      if (dragging) setDragging(false)
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      const step = e.shiftKey ? 10 : 4
      if (
        (direction === 'horizontal' && e.key === 'ArrowLeft') ||
        (direction === 'vertical' && e.key === 'ArrowUp')
      ) {
        e.preventDefault()
        commit(currentSize - step)
      } else if (
        (direction === 'horizontal' && e.key === 'ArrowRight') ||
        (direction === 'vertical' && e.key === 'ArrowDown')
      ) {
        e.preventDefault()
        commit(currentSize + step)
      } else if (e.key === 'Home') {
        e.preventDefault()
        commit(minSize)
      } else if (e.key === 'End') {
        e.preventDefault()
        commit(maxSize)
      }
    }

    return (
      <div
        ref={setMergedRef}
        data-direction={direction}
        data-dragging={dragging ? 'true' : undefined}
        className={cx(
          'vl-split',
          `vl-split--${direction}`,
          dragging && 'vl-split--dragging',
          className,
        )}
        {...props}
      >
        <div
          className="vl-split__pane vl-split__pane--first"
          style={{ flexBasis: `${currentSize}%` }}
        >
          {first}
        </div>
        <div
          role="separator"
          tabIndex={0}
          aria-label={handleLabel}
          aria-orientation={direction === 'horizontal' ? 'vertical' : 'horizontal'}
          aria-valuemin={minSize}
          aria-valuemax={maxSize}
          aria-valuenow={Math.round(currentSize)}
          className="vl-split__handle vl-focusable"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onDoubleClick={() => commit(defaultSize)}
          onKeyDown={handleKeyDown}
        >
          <span className="vl-split__pill" aria-hidden="true" />
        </div>
        <div className="vl-split__pane vl-split__pane--second">{second}</div>
      </div>
    )
  },
)
SplitPane.displayName = 'SplitPane'

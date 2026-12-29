import React from 'react'
import { cx } from '../../core/cx'

export type SkeletonVariant = 'text' | 'circle' | 'rect' | 'pill'
export type SkeletonAnimation = 'shimmer' | 'pulse' | 'none'

export interface SkeletonProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Placeholder geometry: text line, circular avatar, rounded media/card block, or capsule pill. */
  variant?: SkeletonVariant
  /** Width (numbers become px; strings accept %, rem, etc.). Circle defaults to 40px. */
  width?: number | string
  /** Height (numbers become px). Defaults: text 13, rect 96, pill 32, circle matches width. */
  height?: number | string
  /** Shorthand for variant="circle" (kept for backwards compatibility). */
  circle?: boolean
  /** Number of text lines to render when variant="text"; the last line automatically shortens. */
  lines?: number
  /** Vertical gap in px between lines when lines > 1. */
  lineGap?: number
  /** Motion style: silky diagonal shimmer, soft breathing pulse, or static fill. */
  animation?: SkeletonAnimation
  /** Optional custom border-radius override. */
  radius?: number | string
}

export const Skeleton = React.forwardRef<HTMLSpanElement, SkeletonProps>(
  (
    {
      variant = 'text',
      width,
      height,
      circle = false,
      lines = 1,
      lineGap = 10,
      animation = 'shimmer',
      radius,
      className,
      style,
      ...props
    },
    ref,
  ) => {
    const resolvedVariant: SkeletonVariant = circle ? 'circle' : variant
    const lineCount = resolvedVariant === 'text' ? Math.max(1, Math.floor(lines)) : 1
    const animClass =
      animation === 'pulse'
        ? 'vl-skeleton--pulse'
        : animation === 'none'
          ? 'vl-skeleton--static'
          : undefined

    if (lineCount > 1) {
      return (
        <span
          ref={ref}
          aria-hidden="true"
          className={cx('vl-skeleton-lines', className)}
          style={{ width: width ?? '100%', gap: lineGap, ...style }}
          {...props}
        >
          {Array.from({ length: lineCount }, (_, index) => {
            const isLast = index === lineCount - 1
            return (
              <span
                key={index}
                className={cx('vl-skeleton vl-skeleton--text', animClass)}
                style={{
                  width: isLast ? '68%' : '100%',
                  height: height ?? 13,
                  borderRadius: radius,
                }}
              />
            )
          })}
        </span>
      )
    }

    let resolvedWidth = width
    let resolvedHeight = height

    if (resolvedVariant === 'circle') {
      const size = width ?? height ?? 40
      resolvedWidth = size
      resolvedHeight = height ?? size
    } else if (resolvedVariant === 'rect') {
      resolvedWidth = width ?? '100%'
      resolvedHeight = height ?? 96
    } else if (resolvedVariant === 'pill') {
      resolvedWidth = width ?? 88
      resolvedHeight = height ?? 32
    } else {
      resolvedWidth = width ?? '100%'
      resolvedHeight = height ?? 13
    }

    return (
      <span
        ref={ref}
        aria-hidden="true"
        className={cx(
          'vl-skeleton',
          `vl-skeleton--${resolvedVariant}`,
          animClass,
          className,
        )}
        style={{
          width: resolvedWidth,
          height: resolvedHeight,
          borderRadius: radius,
          ...style,
        }}
        {...props}
      />
    )
  },
)
Skeleton.displayName = 'Skeleton'

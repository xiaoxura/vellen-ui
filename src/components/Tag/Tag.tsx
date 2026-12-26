import React, { useRef } from 'react'
import { cx } from '../../core/cx'
import { CloseIcon } from '../../core/icons'

export type TagTone = 'default' | 'accent' | 'verified' | 'warning' | 'danger'
export type TagSize = 'sm' | 'md'

export interface TagProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: TagTone
  size?: TagSize
  icon?: React.ReactNode
  selected?: boolean
  onSelect?: () => void
  onClose?: () => void
  closeLabel?: string
}

export const Tag = React.forwardRef<HTMLSpanElement, TagProps>(
  (
    {
      tone = 'default',
      size = 'md',
      icon,
      selected,
      onSelect,
      onClose,
      closeLabel = '移除标签',
      className,
      children,
      onClick,
      onKeyDown,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledBy,
      'aria-describedby': ariaDescribedBy,
      ...rest
    },
    ref,
  ) => {
    const interactive = Boolean(onSelect)
    const closable = Boolean(onClose)
    const preventedKeyRef = useRef(false)

    const labelContent = (
      <>
        {icon && (
          <span className="vl-tag__icon" aria-hidden="true">
            {icon}
          </span>
        )}
        <span>{children}</span>
      </>
    )

    return (
      <span
        {...rest}
        ref={ref}
        aria-label={!interactive ? ariaLabel : undefined}
        aria-labelledby={!interactive ? ariaLabelledBy : undefined}
        aria-describedby={!interactive ? ariaDescribedBy : undefined}
        data-selected={selected ? 'true' : undefined}
        onClick={(e) => {
          onClick?.(e)
          if (!e.defaultPrevented && interactive) {
            onSelect?.()
          }
        }}
        onKeyDown={!interactive ? onKeyDown : undefined}
        className={cx(
          'vl-tag',
          size === 'sm' && 'vl-tag--sm',
          tone !== 'default' && `vl-tag--${tone}`,
          interactive && 'vl-tag--clickable',
          closable && 'vl-tag--closable',
          className,
        )}
      >
        {interactive ? (
          <button
            type="button"
            aria-pressed={selected}
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledBy}
            aria-describedby={ariaDescribedBy}
            className="vl-tag__action vl-focusable"
            onKeyDown={(e) => {
              preventedKeyRef.current = false
              onKeyDown?.(e as unknown as React.KeyboardEvent<HTMLSpanElement>)
              if (e.defaultPrevented && (e.key === 'Enter' || e.key === ' ')) {
                preventedKeyRef.current = true
              }
            }}
            onKeyUp={() => {
              preventedKeyRef.current = false
            }}
            onBlur={() => {
              preventedKeyRef.current = false
            }}
            onClick={(e) => {
              e.stopPropagation()
              if (preventedKeyRef.current) {
                preventedKeyRef.current = false
                return
              }
              onClick?.(e as unknown as React.MouseEvent<HTMLSpanElement>)
              if (!e.defaultPrevented) {
                onSelect?.()
              }
            }}
          >
            {labelContent}
          </button>
        ) : (
          labelContent
        )}

        {onClose && (
          <button
            type="button"
            aria-label={closeLabel}
            className="vl-tag__close vl-focusable"
            onKeyDown={(e) => {
              e.stopPropagation()
            }}
            onClick={(e) => {
              e.stopPropagation()
              onClose()
            }}
          >
            <CloseIcon size={size === 'sm' ? 10 : 11} />
          </button>
        )}
      </span>
    )
  },
)
Tag.displayName = 'Tag'

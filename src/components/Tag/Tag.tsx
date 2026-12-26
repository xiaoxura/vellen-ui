import React from 'react'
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
      ...props
    },
    ref,
  ) => {
    const interactive = Boolean(onSelect)
    return (
      <span
        ref={ref}
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-pressed={selected}
      onClick={onSelect}
      onKeyDown={
        interactive
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onSelect?.()
              }
            }
          : undefined
      }
      className={cx(
        'vl-tag',
        size === 'sm' && 'vl-tag--sm',
        tone !== 'default' && `vl-tag--${tone}`,
        interactive && 'vl-tag--clickable vl-focusable',
        className,
      )}
      {...props}
    >
      {icon && (
        <span className="vl-tag__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <span>{children}</span>
      {onClose && (
        <button
          type="button"
          aria-label={closeLabel}
          className="vl-tag__close vl-focusable"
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

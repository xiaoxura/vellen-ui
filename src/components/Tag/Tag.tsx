import React from 'react'
import { cx } from '../../core/cx'
import { CloseIcon } from '../../core/icons'

export type TagTone = 'default' | 'accent' | 'verified' | 'warning' | 'danger'

export interface TagProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: TagTone
  selected?: boolean
  onSelect?: () => void
  onClose?: () => void
  closeLabel?: string
}

export function Tag({
  tone = 'default',
  selected,
  onSelect,
  onClose,
  closeLabel = '移除标签',
  className,
  children,
  ...props
}: TagProps) {
  const interactive = Boolean(onSelect)
  return (
    <span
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
        tone !== 'default' && `vl-tag--${tone}`,
        interactive && 'vl-tag--clickable vl-focusable',
        className,
      )}
      {...props}
    >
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
          <CloseIcon size={11} />
        </button>
      )}
    </span>
  )
}

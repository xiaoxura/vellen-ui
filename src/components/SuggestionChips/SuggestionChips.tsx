import React from 'react'
import { cx } from '../../core/cx'

export interface SuggestionItem {
  id?: string
  /** Visible chip label or card heading. */
  label: string
  /** Optional secondary line (most useful with layout="grid"). */
  description?: string
  /** Prompt text passed to onSelect; falls back to label when omitted. */
  prompt?: string
  /** Optional leading icon. */
  icon?: React.ReactNode
  disabled?: boolean
}

export type SuggestionChipsLayout = 'wrap' | 'scroll' | 'grid'
export type SuggestionChipsSize = 'sm' | 'md'

export interface SuggestionChipsProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onSelect'> {
  /** Starter prompts as plain strings or structured SuggestionItem objects. */
  items: ReadonlyArray<SuggestionItem | string>
  /** Fired with the resolved prompt text and normalized item object. */
  onSelect?: (prompt: string, item: SuggestionItem) => void
  /** Arrangement: wrapping capsule pills, horizontal scroll strip, or 2-column starter cards. */
  layout?: SuggestionChipsLayout
  /** Chip height & typography scale. */
  size?: SuggestionChipsSize
  /** Disable all suggestion chips. */
  disabled?: boolean
}

export const SuggestionChips = React.forwardRef<HTMLDivElement, SuggestionChipsProps>(
  (
    {
      items,
      onSelect,
      layout = 'wrap',
      size = 'md',
      disabled = false,
      className,
      ...props
    },
    ref,
  ) => {
    return (
      <div
        ref={ref}
        role="group"
        className={cx(
          'vl-suggestions',
          `vl-suggestions--${layout}`,
          `vl-suggestions--${size}`,
          className,
        )}
        {...props}
      >
        {items.map((raw, index) => {
          const item: SuggestionItem = typeof raw === 'string' ? { label: raw } : raw
          const key = item.id ?? `${item.label}-${index}`
          const isDisabled = disabled || Boolean(item.disabled)
          const promptValue = item.prompt ?? item.label

          return (
            <button
              key={key}
              type="button"
              disabled={isDisabled}
              className="vl-suggestions__item vl-focusable"
              onClick={() => onSelect?.(promptValue, item)}
            >
              {item.icon && (
                <span className="vl-suggestions__icon" aria-hidden="true">
                  {item.icon}
                </span>
              )}
              <span className="vl-suggestions__text">
                <span className="vl-suggestions__label">{item.label}</span>
                {item.description && (
                  <span className="vl-suggestions__desc">{item.description}</span>
                )}
              </span>
            </button>
          )
        })}
      </div>
    )
  },
)
SuggestionChips.displayName = 'SuggestionChips'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import { cx } from '../../core/cx'
import { ArrowUpIcon, StopIcon } from '../../core/icons'

export interface PromptInputProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'onSubmit' | 'defaultValue'> {
  /** Controlled prompt text. */
  value?: string
  /** Initial prompt text in uncontrolled mode. */
  defaultValue?: string
  /** Fired whenever the input text changes. */
  onValueChange?: (value: string) => void
  /** Fired on submit (button click or Enter); receives the trimmed text. */
  onSubmit?: (value: string) => void
  /** Fired when clicking the stop button while loading. */
  onStop?: () => void
  /** Shows the stop-generating button instead of send. */
  loading?: boolean
  disabled?: boolean
  placeholder?: string
  /** Submit on Enter (Shift+Enter inserts a newline). Respects CJK IME composition. */
  submitOnEnter?: boolean
  /** Maximum visible rows before scrolling internally. */
  maxRows?: number
  /** Optional character limit shown quietly beside the send button. */
  maxLength?: number
  /** Top slot inside the composer (e.g. attachment chips or quoted context). */
  header?: React.ReactNode
  /** Bottom-left toolbar slot (e.g. attach button, model selector, web-search toggle). */
  toolbar?: React.ReactNode
  /** Accessible label for the send button. */
  sendLabel?: string
  /** Accessible label for the stop button. */
  stopLabel?: string
  /** Accessible label for the internal textarea. */
  textareaLabel?: string
}

export const PromptInput = React.forwardRef<HTMLTextAreaElement, PromptInputProps>(
  (
    {
      value,
      defaultValue = '',
      onValueChange,
      onSubmit,
      onStop,
      loading = false,
      disabled = false,
      placeholder = '输入你的问题或想法…',
      submitOnEnter = true,
      maxRows = 6,
      maxLength,
      header,
      toolbar,
      sendLabel = '发送',
      stopLabel = '停止生成',
      textareaLabel = '提示词输入',
      className,
      ...props
    },
    ref,
  ) => {
    const isControlled = value !== undefined
    const [internal, setInternal] = useState(defaultValue)
    const current = isControlled ? value : internal
    const innerRef = useRef<HTMLTextAreaElement | null>(null)

    const setRef = useCallback(
      (node: HTMLTextAreaElement | null) => {
        innerRef.current = node
        if (typeof ref === 'function') ref(node)
        else if (ref) (ref as React.MutableRefObject<HTMLTextAreaElement | null>).current = node
      },
      [ref],
    )

    const resize = useCallback(() => {
      const el = innerRef.current
      if (!el) return
      el.style.height = 'auto'
      const lineHeight = parseFloat(window.getComputedStyle(el).lineHeight) || 22
      const maxHeight = lineHeight * Math.max(1, maxRows) + 4
      el.style.height = `${Math.min(el.scrollHeight, maxHeight)}px`
    }, [maxRows])

    useEffect(() => {
      resize()
    }, [current, resize])

    const trimmed = current.trim()
    const canSend = !disabled && !loading && trimmed.length > 0

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const next = e.target.value
      if (!isControlled) setInternal(next)
      onValueChange?.(next)
    }

    const triggerSubmit = () => {
      if (!canSend) return
      onSubmit?.(trimmed)
      if (!isControlled) setInternal('')
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (!submitOnEnter) return
      if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
        e.preventDefault()
        triggerSubmit()
      }
    }

    return (
      <div
        data-loading={loading ? 'true' : undefined}
        data-disabled={disabled ? 'true' : undefined}
        className={cx(
          'vl-prompt',
          loading && 'vl-prompt--loading',
          disabled && 'vl-prompt--disabled',
          className,
        )}
        {...props}
      >
        {header && <div className="vl-prompt__header">{header}</div>}

        <textarea
          ref={setRef}
          rows={1}
          value={current}
          disabled={disabled}
          maxLength={maxLength}
          placeholder={placeholder}
          aria-label={textareaLabel}
          className="vl-prompt__textarea"
          onChange={handleChange}
          onKeyDown={handleKeyDown}
        />

        <div className="vl-prompt__footer">
          <div className="vl-prompt__toolbar">{toolbar}</div>
          <div className="vl-prompt__actions">
            {maxLength !== undefined && (
              <span className="vl-prompt__count">
                {current.length}/{maxLength}
              </span>
            )}
            {loading ? (
              <button
                type="button"
                className="vl-prompt__btn vl-prompt__btn--stop vl-focusable"
                aria-label={stopLabel}
                title={stopLabel}
                disabled={disabled}
                onClick={onStop}
              >
                <StopIcon size={13} />
              </button>
            ) : (
              <button
                type="button"
                className="vl-prompt__btn vl-prompt__btn--send vl-focusable"
                aria-label={sendLabel}
                title={sendLabel}
                disabled={!canSend}
                onClick={triggerSubmit}
              >
                <ArrowUpIcon size={16} />
              </button>
            )}
          </div>
        </div>
      </div>
    )
  },
)
PromptInput.displayName = 'PromptInput'

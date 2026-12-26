import React, { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { cx } from '../../core/cx'
import { CloseIcon } from '../../core/icons'

export { NO_AUTOFILL_INPUT_PROPS } from './secretInputUtils'

export type InputSize = 'sm' | 'md' | 'lg'

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  size?: InputSize
  error?: boolean | string
  /** 前置图标或文本前缀（如 SearchIcon、"https://"） */
  leading?: React.ReactNode
  /** 后置图标、单位或快捷键徽章（如 "⌘K"、"ms"） */
  trailing?: React.ReactNode
  /** 有值时显示一键清空按钮，清空后焦点留在输入框内 */
  clearable?: boolean
  onClear?: () => void
  /** 启用 Maple Mono 等宽字体渲染（适合 Token、路径、哈希输入） */
  mono?: boolean
  wrapperClassName?: string
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      size = 'md',
      error,
      leading,
      trailing,
      clearable = false,
      onClear,
      mono = false,
      wrapperClassName,
      disabled,
      readOnly,
      value,
      defaultValue,
      onChange,
      'aria-invalid': ariaInvalid,
      ...props
    },
    forwardedRef,
  ) => {
    const hasError = Boolean(error)
    const isControlled = value !== undefined
    const [uncontrolledHasValue, setUncontrolledHasValue] = useState<boolean>(() =>
      defaultValue !== undefined && defaultValue !== null ? String(defaultValue).length > 0 : false,
    )
    const innerRef = useRef<HTMLInputElement | null>(null)

    const setMergedRef = useCallback(
      (node: HTMLInputElement | null) => {
        innerRef.current = node
        if (typeof forwardedRef === 'function') {
          forwardedRef(node)
        } else if (forwardedRef) {
          forwardedRef.current = node
        }
      },
      [forwardedRef],
    )

    const hasAffix = Boolean(leading || trailing || clearable || wrapperClassName)

    if (!hasAffix) {
      return (
        <input
          ref={setMergedRef}
          disabled={disabled}
          readOnly={readOnly}
          value={value}
          defaultValue={defaultValue}
          onChange={onChange}
          aria-invalid={hasError ? true : ariaInvalid}
          className={cx(
            'vl-input',
            size !== 'md' && `vl-input--${size}`,
            mono && 'vl-input--mono',
            hasError && 'vl-input--error',
            className,
          )}
          {...props}
        />
      )
    }

    const hasValue = isControlled
      ? value !== null && String(value).length > 0
      : uncontrolledHasValue
    const showClear = Boolean(clearable && hasValue && !disabled && !readOnly)

    const handleChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
      if (!isControlled) {
        setUncontrolledHasValue(e.target.value.length > 0)
      }
      onChange?.(e)
    }

    const handleClear = () => {
      const el = innerRef.current
      if (el) {
        const setter = Object.getOwnPropertyDescriptor(
          window.HTMLInputElement.prototype,
          'value',
        )?.set
        if (setter) {
          setter.call(el, '')
        } else {
          el.value = ''
        }
        el.dispatchEvent(new Event('input', { bubbles: true }))
        if (!isControlled) {
          setUncontrolledHasValue(false)
        }
        el.focus()
      }
      onClear?.()
    }

    return (
      <div
        className={cx(
          'vl-input-group',
          size !== 'md' && `vl-input-group--${size}`,
          hasError && 'vl-input-group--error',
          disabled && 'vl-input-group--disabled',
          wrapperClassName,
        )}
        onMouseDown={(e) => {
          if (disabled) return
          const target = e.target as HTMLElement | null
          if (target && !target.closest('button, a, input')) {
            e.preventDefault()
            innerRef.current?.focus()
          }
        }}
      >
        {leading && <span className="vl-input-group__lead">{leading}</span>}
        <input
          ref={setMergedRef}
          disabled={disabled}
          readOnly={readOnly}
          value={value}
          defaultValue={defaultValue}
          onChange={handleChange}
          aria-invalid={hasError ? true : ariaInvalid}
          className={cx(
            'vl-input',
            'vl-input--grouped',
            size !== 'md' && `vl-input--${size}`,
            mono && 'vl-input--mono',
            hasError && 'vl-input--error',
            className,
          )}
          {...props}
        />
        {showClear && (
          <button
            type="button"
            aria-label="清空"
            className="vl-input-group__clear vl-focusable"
            onMouseDown={(e) => e.preventDefault()}
            onClick={handleClear}
          >
            <CloseIcon size={13} />
          </button>
        )}
        {trailing && <span className="vl-input-group__trail">{trailing}</span>}
      </div>
    )
  },
)
Input.displayName = 'Input'

export interface TextareaAutoResizeOptions {
  minRows?: number
  maxRows?: number
}

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean | string
  /** 随内容行数自动伸缩高度 */
  autoResize?: boolean | TextareaAutoResizeOptions
  /** 右下角显示实时字数统计（配合 maxLength 显示 "24 / 200"） */
  showCount?: boolean
}

const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : React.useEffect

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      className,
      error,
      autoResize = false,
      showCount = false,
      value,
      defaultValue,
      maxLength,
      onChange,
      style,
      'aria-invalid': ariaInvalid,
      ...props
    },
    forwardedRef,
  ) => {
    const hasError = Boolean(error)
    const isControlled = value !== undefined
    const [uncontrolledLen, setUncontrolledLen] = useState<number>(() =>
      defaultValue !== undefined && defaultValue !== null ? String(defaultValue).length : 0,
    )
    const innerRef = useRef<HTMLTextAreaElement | null>(null)

    const setMergedRef = useCallback(
      (node: HTMLTextAreaElement | null) => {
        innerRef.current = node
        if (typeof forwardedRef === 'function') {
          forwardedRef(node)
        } else if (forwardedRef) {
          forwardedRef.current = node
        }
      },
      [forwardedRef],
    )

    const syncHeight = useCallback(() => {
      const el = innerRef.current
      if (!autoResize || !el) return
      const prevHeight = el.style.height
      el.style.height = 'auto'
      const rawScroll = el.scrollHeight
      if (rawScroll <= 0) {
        el.style.height = prevHeight
        return
      }
      const opts = typeof autoResize === 'object' ? autoResize : {}
      const lineHeight = 21
      const padY = showCount ? 36 : 20
      const minH = opts.minRows ? opts.minRows * lineHeight + padY : 64
      const maxH = opts.maxRows ? opts.maxRows * lineHeight + padY : Number.POSITIVE_INFINITY
      const nextH = Math.min(maxH, Math.max(minH, rawScroll))
      el.style.height = `${nextH}px`
      el.style.overflowY = rawScroll > maxH ? 'auto' : 'hidden'
    }, [autoResize, showCount])

    useIsoLayoutEffect(() => {
      syncHeight()
    }, [syncHeight, value])

    const handleChange: React.ChangeEventHandler<HTMLTextAreaElement> = (e) => {
      if (!isControlled) {
        setUncontrolledLen(e.target.value.length)
      }
      if (autoResize) {
        syncHeight()
      }
      onChange?.(e)
    }

    const charCount = isControlled ? String(value ?? '').length : uncontrolledLen

    const textareaEl = (
      <textarea
        ref={setMergedRef}
        value={value}
        defaultValue={defaultValue}
        maxLength={maxLength}
        onChange={handleChange}
        style={style}
        aria-invalid={hasError ? true : ariaInvalid}
        className={cx(
          'vl-textarea',
          Boolean(autoResize) && 'vl-textarea--autoresize',
          showCount && 'vl-textarea--with-count',
          hasError && 'vl-textarea--error',
          className,
        )}
        {...props}
      />
    )

    if (!showCount) return textareaEl

    return (
      <div className="vl-textarea-wrap">
        {textareaEl}
        <span
          aria-live="polite"
          className={cx(
            'vl-textarea__count',
            maxLength !== undefined && charCount >= maxLength && 'vl-textarea__count--limit',
          )}
        >
          {maxLength !== undefined ? `${charCount} / ${maxLength}` : charCount}
        </span>
      </div>
    )
  },
)
Textarea.displayName = 'Textarea'

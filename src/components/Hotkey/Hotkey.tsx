import React, { useState } from 'react'
import { cx } from '../../core/cx'

export interface KbdProps extends React.HTMLAttributes<HTMLElement> {
  /** Key symbols or shortcut segments, e.g. ['⌘', 'K'] or a single key string. */
  keys?: ReadonlyArray<string>
  size?: 'sm' | 'md'
}

export const Kbd = React.forwardRef<HTMLElement, KbdProps>(
  ({ keys, size = 'md', children, className, ...props }, ref) => {
    if (keys && keys.length > 0) {
      return (
        <span
          ref={ref as React.ForwardedRef<HTMLSpanElement>}
          className={cx('vl-kbd-group', size === 'sm' && 'vl-kbd-group--sm', className)}
          {...props}
        >
          {keys.map((key, idx) => (
            <kbd key={`${key}-${idx}`} className={cx('vl-kbd', size === 'sm' && 'vl-kbd--sm')}>
              {key}
            </kbd>
          ))}
        </span>
      )
    }

    return (
      <kbd
        ref={ref}
        className={cx('vl-kbd', size === 'sm' && 'vl-kbd--sm', className)}
        {...props}
      >
        {children}
      </kbd>
    )
  },
)
Kbd.displayName = 'Kbd'

export interface HotkeyInputProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'value' | 'defaultValue' | 'onChange'> {
  /** Controlled shortcut string (e.g. 'Mod+K', 'Shift+Alt+P', ''). */
  value?: string
  /** Initial shortcut string in uncontrolled mode. */
  defaultValue?: string
  /** Fired when a new shortcut is recorded or cleared. */
  onValueChange?: (value: string) => void
  placeholder?: string
  recordingText?: string
  /** Allow pressing Backspace/Delete while recording to clear the shortcut. */
  clearable?: boolean
}

const MODIFIER_KEYS = new Set(['Control', 'Meta', 'Alt', 'Shift'])

const SPECIAL_KEY_NAMES: Record<string, string> = {
  ' ': 'Space',
  ArrowUp: '↑',
  ArrowDown: '↓',
  ArrowLeft: '←',
  ArrowRight: '→',
  Enter: '↵',
  Tab: 'Tab',
  Escape: 'Esc',
}

export function formatHotkeyTokens(combo: string): string[] {
  if (!combo.trim()) return []
  return combo
    .split('+')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const lower = part.toLowerCase()
      if (lower === 'mod' || lower === 'meta' || lower === 'cmd' || lower === 'command') return '⌘'
      if (lower === 'ctrl' || lower === 'control') return 'Ctrl'
      if (lower === 'alt' || lower === 'option') return '⌥'
      if (lower === 'shift') return '⇧'
      return part.length === 1 ? part.toUpperCase() : part
    })
}

export const HotkeyInput = React.forwardRef<HTMLButtonElement, HotkeyInputProps>(
  (
    {
      value,
      defaultValue = '',
      onValueChange,
      placeholder = '点击录制快捷键',
      recordingText = '请按下组合键…',
      clearable = true,
      disabled = false,
      className,
      onClick,
      onKeyDown,
      onBlur,
      ...props
    },
    ref,
  ) => {
    const isControlled = value !== undefined
    const [internal, setInternal] = useState(defaultValue)
    const [recording, setRecording] = useState(false)

    const current = isControlled ? value : internal
    const tokens = formatHotkeyTokens(current)

    const commit = (next: string) => {
      if (!isControlled) setInternal(next)
      onValueChange?.(next)
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
      onKeyDown?.(e)
      if (e.defaultPrevented || !recording) return
      e.preventDefault()
      e.stopPropagation()

      if (e.key === 'Escape') {
        setRecording(false)
        return
      }

      if (
        clearable &&
        (e.key === 'Backspace' || e.key === 'Delete') &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !e.shiftKey
      ) {
        commit('')
        setRecording(false)
        return
      }

      if (MODIFIER_KEYS.has(e.key)) return

      const parts: string[] = []
      if (e.metaKey) parts.push('Mod')
      if (e.ctrlKey) parts.push('Ctrl')
      if (e.altKey) parts.push('Alt')
      if (e.shiftKey) parts.push('Shift')

      const mainKey =
        SPECIAL_KEY_NAMES[e.key] ?? (e.key.length === 1 ? e.key.toUpperCase() : e.key)
      parts.push(mainKey)

      commit(parts.join('+'))
      setRecording(false)
    }

    return (
      <button
        {...props}
        ref={ref}
        type="button"
        disabled={disabled}
        data-recording={recording ? 'true' : undefined}
        aria-pressed={recording}
        className={cx('vl-hotkey vl-focusable', recording && 'vl-hotkey--recording', className)}
        onClick={(e) => {
          onClick?.(e)
          if (!e.defaultPrevented && !disabled) setRecording((v) => !v)
        }}
        onKeyDown={handleKeyDown}
        onBlur={(e) => {
          onBlur?.(e)
          setRecording(false)
        }}
      >
        {recording ? (
          <span className="vl-hotkey__hint vl-hotkey__hint--active">{recordingText}</span>
        ) : tokens.length > 0 ? (
          <Kbd keys={tokens} />
        ) : (
          <span className="vl-hotkey__hint">{placeholder}</span>
        )}
        <span className="vl-hotkey__state" aria-hidden="true">
          {recording ? 'Esc 取消' : tokens.length > 0 ? '点击重录' : ''}
        </span>
      </button>
    )
  },
)
HotkeyInput.displayName = 'HotkeyInput'

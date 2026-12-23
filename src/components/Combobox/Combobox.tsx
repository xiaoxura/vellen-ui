import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { cx } from '../../core/cx'
import { CheckIcon, ChevronDownIcon, CloseIcon } from '../../core/icons'
import { useOverlayEscape } from '../../core/overlayStack'
import { computeSelectMenuPosition, type SelectMenuPosition } from '../Select/selectUtils'

export interface ComboboxOption {
  value: string
  label: string
  disabled?: boolean
}

export interface ComboboxProps {
  options: readonly ComboboxOption[]
  value?: string | string[]
  defaultValue?: string | string[]
  onValueChange?: (value: string | string[]) => void
  multiple?: boolean
  placeholder?: string
  emptyText?: string
  disabled?: boolean
  className?: string
  'aria-label'?: string
}

export function Combobox({
  options,
  value,
  defaultValue,
  onValueChange,
  multiple = false,
  placeholder = '搜索并选择…',
  emptyText = '无匹配选项',
  disabled = false,
  className,
  'aria-label': ariaLabel = '可搜索选择框',
}: ComboboxProps) {
  const listboxId = useId()
  const isControlled = value !== undefined
  const [internal, setInternal] = useState<string[]>(() => {
    if (defaultValue === undefined) return []
    return Array.isArray(defaultValue) ? defaultValue : defaultValue ? [defaultValue] : []
  })

  const selectedValues = useMemo(() => {
    if (!isControlled) return internal
    if (Array.isArray(value)) return value
    return value ? [value] : []
  }, [isControlled, internal, value])

  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [highlightIdx, setHighlightIdx] = useState(0)
  const [coords, setCoords] = useState<SelectMenuPosition | null>(null)

  const boxRef = useRef<HTMLDivElement | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const menuRef = useRef<HTMLDivElement | null>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return [...options]
    return options.filter(
      (o) => o.label.toLowerCase().includes(q) || o.value.toLowerCase().includes(q),
    )
  }, [options, query])

  const selectedLabelMap = useMemo(() => {
    const map = new Map<string, string>()
    for (const o of options) map.set(o.value, o.label)
    return map
  }, [options])

  const emitValues = useCallback(
    (next: string[]) => {
      if (!isControlled) setInternal(next)
      onValueChange?.(multiple ? next : (next[0] ?? ''))
    },
    [isControlled, multiple, onValueChange],
  )

  const toggleOption = useCallback(
    (opt: ComboboxOption) => {
      if (opt.disabled) return
      if (multiple) {
        const exists = selectedValues.includes(opt.value)
        emitValues(
          exists ? selectedValues.filter((v) => v !== opt.value) : [...selectedValues, opt.value],
        )
        setQuery('')
        inputRef.current?.focus()
      } else {
        emitValues([opt.value])
        setQuery('')
        setOpen(false)
      }
    },
    [multiple, selectedValues, emitValues],
  )

  useOverlayEscape(open, () => {
    setOpen(false)
    setQuery('')
  })

  const updatePosition = useCallback(() => {
    const el = boxRef.current
    if (!el || typeof window === 'undefined') return
    setCoords(
      computeSelectMenuPosition({
        triggerRect: el.getBoundingClientRect(),
        viewport: { width: window.innerWidth, height: window.innerHeight },
        estimatedHeight: Math.min(260, Math.max(48, filtered.length * 32 + 12)),
        measuredWidth: menuRef.current?.offsetWidth,
      }),
    )
  }, [filtered.length])

  useLayoutEffect(() => {
    if (!open) {
      setCoords(null)
      return
    }
    updatePosition()
  }, [open, updatePosition])

  useEffect(() => {
    setHighlightIdx(filtered.findIndex((o) => !o.disabled))
  }, [filtered])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node | null
      if (!target) return
      if (boxRef.current?.contains(target) || menuRef.current?.contains(target)) return
      setOpen(false)
      setQuery('')
    }
    document.addEventListener('mousedown', onPointerDown)
    window.addEventListener('resize', updatePosition)
    window.addEventListener('scroll', updatePosition, true)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      window.removeEventListener('resize', updatePosition)
      window.removeEventListener('scroll', updatePosition, true)
    }
  }, [open, updatePosition])

  const singleDisplayLabel =
    !multiple && selectedValues[0] ? selectedLabelMap.get(selectedValues[0]) ?? selectedValues[0] : ''

  const portal =
    open && typeof document !== 'undefined'
      ? createPortal(
          <div
            ref={menuRef}
            id={listboxId}
            role="listbox"
            aria-multiselectable={multiple || undefined}
            className={cx('vl-combobox__menu', coords?.openUp && 'vl-combobox__menu--up')}
            style={
              coords
                ? {
                    top: coords.top,
                    bottom: coords.bottom,
                    left: coords.left,
                    minWidth: coords.minWidth,
                    maxWidth: coords.maxWidth,
                    maxHeight: coords.maxHeight,
                  }
                : { visibility: 'hidden' }
            }
          >
            {filtered.length === 0 ? (
              <div className="vl-combobox__empty">{emptyText}</div>
            ) : (
              filtered.map((opt, idx) => {
                const selected = selectedValues.includes(opt.value)
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    disabled={opt.disabled}
                    aria-selected={selected}
                    aria-disabled={opt.disabled || undefined}
                    data-highlighted={highlightIdx === idx ? 'true' : undefined}
                    className="vl-combobox__option"
                    onMouseEnter={() => !opt.disabled && setHighlightIdx(idx)}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => toggleOption(opt)}
                  >
                    <span className="vl-combobox__opt-text">{opt.label}</span>
                    {selected && (
                      <span className="vl-combobox__opt-check">
                        <CheckIcon size={14} />
                      </span>
                    )}
                  </button>
                )
              })
            )}
          </div>,
          document.body,
        )
      : null

  return (
    <>
      <div
        ref={boxRef}
        data-open={open ? 'true' : undefined}
        className={cx('vl-combobox', disabled && 'vl-combobox--disabled', className)}
        onClick={() => {
          if (disabled) return
          inputRef.current?.focus()
          setOpen(true)
        }}
      >
        {multiple &&
          selectedValues.map((val) => (
            <span key={val} className="vl-combobox__chip">
              <span>{selectedLabelMap.get(val) ?? val}</span>
              {!disabled && (
                <button
                  type="button"
                  aria-label={`移除 ${selectedLabelMap.get(val) ?? val}`}
                  className="vl-combobox__chip-del"
                  onClick={(e) => {
                    e.stopPropagation()
                    emitValues(selectedValues.filter((v) => v !== val))
                  }}
                >
                  <CloseIcon size={11} />
                </button>
              )}
            </span>
          ))}

        <input
          ref={inputRef}
          type="text"
          role="combobox"
          disabled={disabled}
          aria-label={ariaLabel}
          aria-expanded={open}
          aria-controls={open ? listboxId : undefined}
          placeholder={
            multiple
              ? selectedValues.length === 0
                ? placeholder
                : ''
              : singleDisplayLabel || placeholder
          }
          value={open ? query : multiple ? '' : singleDisplayLabel}
          onFocus={() => !disabled && setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value)
            if (!open) setOpen(true)
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault()
              if (!open) setOpen(true)
              else {
                const len = filtered.length
                for (let step = 1; step <= len; step += 1) {
                  const next = (highlightIdx + step) % len
                  if (!filtered[next]?.disabled) {
                    setHighlightIdx(next)
                    break
                  }
                }
              }
            } else if (e.key === 'ArrowUp') {
              e.preventDefault()
              const len = filtered.length
              for (let step = 1; step <= len; step += 1) {
                const next = (highlightIdx - step + len) % len
                if (!filtered[next]?.disabled) {
                  setHighlightIdx(next)
                  break
                }
              }
            } else if (e.key === 'Enter' && open && highlightIdx >= 0 && filtered[highlightIdx]) {
              e.preventDefault()
              toggleOption(filtered[highlightIdx])
            } else if (e.key === 'Backspace' && multiple && !query && selectedValues.length > 0) {
              emitValues(selectedValues.slice(0, -1))
            }
          }}
          className="vl-combobox__input"
        />

        <span className="vl-combobox__caret" aria-hidden="true">
          <ChevronDownIcon size={14} />
        </span>
      </div>
      {portal}
    </>
  )
}

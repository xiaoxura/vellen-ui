import React, {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import { cx } from '../../core/cx'
import { useMenuHighlight } from '../../core/menuHighlight'
import { CheckIcon, ChevronDownIcon, CloseIcon } from '../../core/icons'
import { useOverlayEscape } from '../../core/overlayStack'
import { computeSelectMenuPosition, type SelectMenuPosition } from '../Select/selectUtils'

export interface ComboboxOption {
  value: string
  label: string
  description?: string
  group?: string
  disabled?: boolean
}

export type ComboboxSize = 'sm' | 'md'

export interface ComboboxProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    'value' | 'defaultValue' | 'onChange' | 'size' | 'type'
  > {
  options: readonly ComboboxOption[]
  value?: string | string[]
  defaultValue?: string | string[]
  onValueChange?: (value: string | string[]) => void
  multiple?: boolean
  maxTagCount?: number
  clearable?: boolean
  error?: boolean | string
  size?: ComboboxSize
  emptyText?: string
}

interface IndexedOption {
  opt: ComboboxOption
  idx: number
}

type ComboboxRenderBlock =
  | { kind: 'item'; item: IndexedOption }
  | { kind: 'group'; group: string; items: IndexedOption[] }

function buildGroupedFiltered(
  options: readonly ComboboxOption[],
  query: string,
): { filtered: ComboboxOption[]; blocks: ComboboxRenderBlock[] } {
  const q = query.trim().toLowerCase()
  const matched = q
    ? options.filter(
        (o) =>
          o.label.toLowerCase().includes(q) ||
          o.value.toLowerCase().includes(q) ||
          (o.description && o.description.toLowerCase().includes(q)),
      )
    : [...options]

  if (!matched.some((o) => o.group)) {
    const filtered = matched
    const blocks: ComboboxRenderBlock[] = filtered.map((opt, idx) => ({
      kind: 'item',
      item: { opt, idx },
    }))
    return { filtered, blocks }
  }

  const rawBlocks: Array<
    { kind: 'item'; opt: ComboboxOption } | { kind: 'group'; group: string; opts: ComboboxOption[] }
  > = []
  const groupMap = new Map<string, { kind: 'group'; group: string; opts: ComboboxOption[] }>()

  for (const opt of matched) {
    if (!opt.group) {
      rawBlocks.push({ kind: 'item', opt })
    } else {
      let bucket = groupMap.get(opt.group)
      if (!bucket) {
        bucket = { kind: 'group', group: opt.group, opts: [] }
        groupMap.set(opt.group, bucket)
        rawBlocks.push(bucket)
      }
      bucket.opts.push(opt)
    }
  }

  const filtered: ComboboxOption[] = []
  const blocks: ComboboxRenderBlock[] = []
  for (const b of rawBlocks) {
    if (b.kind === 'item') {
      const idx = filtered.length
      filtered.push(b.opt)
      blocks.push({ kind: 'item', item: { opt: b.opt, idx } })
    } else {
      const items: IndexedOption[] = b.opts.map((opt) => {
        const idx = filtered.length
        filtered.push(opt)
        return { opt, idx }
      })
      blocks.push({ kind: 'group', group: b.group, items })
    }
  }
  return { filtered, blocks }
}

export const Combobox = React.forwardRef<HTMLInputElement, ComboboxProps>(
  (
    {
      options,
      value,
      defaultValue,
      onValueChange,
      multiple = false,
      maxTagCount,
      clearable = false,
      error,
      size = 'md',
      id,
      placeholder = '搜索并选择…',
      emptyText = '无匹配选项',
      disabled = false,
      className,
      style,
      onFocus,
      onKeyDown,
      'aria-label': ariaLabel = '可搜索选择框',
      'aria-labelledby': ariaLabelledBy,
      'aria-invalid': ariaInvalid,
      ...inputProps
    },
    forwardedRef,
  ) => {
    const listboxId = useId()
    const hasError = Boolean(error)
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

    const setMergedInputRef = useCallback(
      (node: HTMLInputElement | null) => {
        inputRef.current = node
        if (typeof forwardedRef === 'function') {
          forwardedRef(node)
        } else if (forwardedRef) {
          forwardedRef.current = node
        }
      },
      [forwardedRef],
    )

    const { filtered, blocks } = useMemo(
      () => buildGroupedFiltered(options, query),
      [options, query],
    )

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

    useMenuHighlight(menuRef, open, highlightIdx, filtered.length)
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
          estimatedHeight: Math.min(280, Math.max(48, filtered.length * 36 + 16)),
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
      !multiple && selectedValues[0]
        ? (selectedLabelMap.get(selectedValues[0]) ?? selectedValues[0])
        : ''

    const visibleTags =
      multiple && maxTagCount !== undefined && maxTagCount >= 0
        ? selectedValues.slice(0, maxTagCount)
        : selectedValues
    const hiddenTagCount = multiple ? selectedValues.length - visibleTags.length : 0
    const showClear = Boolean(clearable && selectedValues.length > 0 && !disabled)

    const renderOption = ({ opt, idx }: IndexedOption) => {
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
          <span className="vl-combobox__opt-body">
            <span className="vl-combobox__opt-text">{opt.label}</span>
            {opt.description && <span className="vl-combobox__opt-desc">{opt.description}</span>}
          </span>
          {selected && (
            <span className="vl-combobox__opt-check">
              <CheckIcon size={14} />
            </span>
          )}
        </button>
      )
    }

    const portal =
      open && typeof document !== 'undefined'
        ? createPortal(
            <div
              ref={menuRef}
              id={listboxId}
              role="listbox"
              aria-multiselectable={multiple || undefined}
              className={cx('vl-combobox__menu vl-mh-list', coords?.openUp && 'vl-combobox__menu--up')}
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
                blocks.map((block, bIdx) =>
                  block.kind === 'group' ? (
                    <div key={`g-${bIdx}-${block.group}`} role="group" aria-label={block.group}>
                      <div className="vl-combobox__group-label">{block.group}</div>
                      {block.items.map(renderOption)}
                    </div>
                  ) : (
                    renderOption(block.item)
                  ),
                )
              )}
            </div>,
            document.body,
          )
        : null

    return (
      <>
        <div
          ref={boxRef}
          style={style}
          data-open={open ? 'true' : undefined}
          data-clearable={showClear ? 'true' : undefined}
          className={cx(
            'vl-combobox',
            size === 'sm' && 'vl-combobox--sm',
            hasError && 'vl-combobox--error',
            disabled && 'vl-combobox--disabled',
            className,
          )}
          onClick={() => {
            if (disabled) return
            inputRef.current?.focus()
            setOpen(true)
          }}
        >
          {multiple &&
            visibleTags.map((val) => (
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
          {hiddenTagCount > 0 && (
            <span
              className="vl-combobox__chip vl-combobox__chip--more"
              title={selectedValues
                .slice(visibleTags.length)
                .map((v) => selectedLabelMap.get(v) ?? v)
                .join(', ')}
            >
              +{hiddenTagCount}
            </span>
          )}

          <input
            {...inputProps}
            id={id}
            ref={setMergedInputRef}
            type="text"
            role="combobox"
            disabled={disabled}
            aria-invalid={hasError ? true : ariaInvalid}
            aria-label={ariaLabelledBy ? undefined : ariaLabel}
            aria-labelledby={ariaLabelledBy}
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
            onFocus={(e) => {
              if (!disabled) setOpen(true)
              onFocus?.(e)
            }}
            onChange={(e) => {
              setQuery(e.target.value)
              if (!open) setOpen(true)
            }}
            onKeyDown={(e) => {
              onKeyDown?.(e)
              if (e.defaultPrevented) return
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
              } else if (
                e.key === 'Backspace' &&
                multiple &&
                !query &&
                selectedValues.length > 0
              ) {
                emitValues(selectedValues.slice(0, -1))
              }
            }}
            className="vl-combobox__input"
          />

          {showClear && (
            <button
              type="button"
              aria-label="清空"
              className="vl-combobox__clear vl-focusable"
              onMouseDown={(e) => e.preventDefault()}
              onClick={(e) => {
                e.stopPropagation()
                emitValues([])
                setQuery('')
                inputRef.current?.focus()
              }}
            >
              <CloseIcon size={12} />
            </button>
          )}

          <span className="vl-combobox__caret" aria-hidden="true">
            <ChevronDownIcon size={14} />
          </span>
        </div>
        {portal}
      </>
    )
  },
)
Combobox.displayName = 'Combobox'

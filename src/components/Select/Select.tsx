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
import {
  computeSelectMenuPosition,
  findFirstEnabledIndex,
  findLastEnabledIndex,
  findNextEnabledIndex,
  findSelectedOptionIndex,
  findTypeaheadMatchIndex,
  normalizeSelectOptions,
  normalizeSelectValue,
  parseSelectChildren,
  type FlatSelectOption,
  type SelectMenuPosition,
  type SelectOptionEntry,
} from './selectUtils'

export type {
  SelectOptionEntry,
  SelectOptionGroup,
  SelectOptionItem,
} from './selectUtils'

export type SelectSize = 'xs' | 'sm' | 'md'

export interface SelectChangeEvent {
  target: { value: string; name: string }
  currentTarget: { value: string; name: string }
}

export interface SelectProps
  extends Omit<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    'value' | 'defaultValue' | 'onChange' | 'type'
  > {
  value?: string | number | readonly string[]
  defaultValue?: string | number
  onValueChange?: (value: string) => void
  onChange?: (event: SelectChangeEvent) => void
  options?: readonly SelectOptionEntry[]
  children?: React.ReactNode
  placeholder?: string
  size?: SelectSize
  disabled?: boolean
  clearable?: boolean
  error?: boolean | string
  leading?: React.ReactNode
  name?: string
  menuClassName?: string
  'data-testid'?: string
}

const OPTION_ROW_ESTIMATE = 32
const OPTION_DESC_ROW_ESTIMATE = 48
const GROUP_HEADER_ESTIMATE = 26
const MENU_PADDING_ESTIMATE = 10

export const Select = React.forwardRef<HTMLButtonElement, SelectProps>(
  (
    {
      value,
      defaultValue,
      onValueChange,
      onChange,
      options,
      children,
      placeholder = '请选择',
      size = 'md',
      disabled = false,
      clearable = false,
      error,
      leading,
      id,
      name = '',
      title,
      className,
      menuClassName,
      onClick,
      onKeyDown,
      'aria-label': ariaLabel,
      'aria-invalid': ariaInvalid,
      ...buttonProps
    },
    forwardedRef,
  ) => {
    const reactId = useId()
    const listboxId = `${id ?? reactId}-listbox`
    const hasError = Boolean(error)

    const parsed = useMemo(
      () => (options !== undefined ? normalizeSelectOptions(options) : parseSelectChildren(children)),
      [options, children],
    )
    const { flatOptions, renderNodes } = parsed

    const isControlled = value !== undefined
    const [uncontrolledValue, setUncontrolledValue] = useState<string>(() =>
      defaultValue !== undefined ? normalizeSelectValue(defaultValue) : '',
    )
    const currentValue = isControlled ? normalizeSelectValue(value) : uncontrolledValue

    const selectedIndex = findSelectedOptionIndex(flatOptions, currentValue)
    const selectedOption = selectedIndex >= 0 ? flatOptions[selectedIndex] : undefined

    const [open, setOpen] = useState(false)
    const [highlightedIndex, setHighlightedIndex] = useState(-1)
    const [menuPos, setMenuPos] = useState<SelectMenuPosition | null>(null)

    const triggerRef = useRef<HTMLButtonElement | null>(null)
    const menuRef = useRef<HTMLDivElement | null>(null)
    const optionRefs = useRef<Array<HTMLButtonElement | null>>([])
    const typeaheadRef = useRef<{ query: string; timer: number | null }>({
      query: '',
      timer: null,
    })

    const setTriggerNode = useCallback(
      (node: HTMLButtonElement | null) => {
        triggerRef.current = node
        if (typeof forwardedRef === 'function') {
          forwardedRef(node)
        } else if (forwardedRef) {
          forwardedRef.current = node
        }
      },
      [forwardedRef],
    )

    const estimatedHeight = useMemo(() => {
      const groupCount = renderNodes.filter((n) => n.kind === 'group').length
      const rowsHeight = flatOptions.reduce(
        (sum, opt) => sum + (opt.description ? OPTION_DESC_ROW_ESTIMATE : OPTION_ROW_ESTIMATE),
        0,
      )
      return rowsHeight + groupCount * GROUP_HEADER_ESTIMATE + MENU_PADDING_ESTIMATE
    }, [flatOptions, renderNodes])

    const updatePosition = useCallback(() => {
      const trigger = triggerRef.current
      if (!trigger || typeof window === 'undefined') return
      const rect = trigger.getBoundingClientRect()
      const measuredWidth = menuRef.current?.offsetWidth
      const next = computeSelectMenuPosition({
        triggerRect: rect,
        viewport: { width: window.innerWidth, height: window.innerHeight },
        estimatedHeight,
        measuredWidth,
      })
      setMenuPos(next)
    }, [estimatedHeight])

    const closeMenu = useCallback((restoreFocus = false) => {
      setOpen(false)
      setHighlightedIndex(-1)
      if (restoreFocus) {
        triggerRef.current?.focus()
      }
    }, [])

    const openMenu = useCallback(
      (preferredIndex?: number) => {
        if (disabled || flatOptions.length === 0) return
        const startIdx =
          preferredIndex !== undefined && preferredIndex >= 0 && !flatOptions[preferredIndex]?.disabled
            ? preferredIndex
            : selectedIndex >= 0 && !flatOptions[selectedIndex]?.disabled
              ? selectedIndex
              : findFirstEnabledIndex(flatOptions)
        setHighlightedIndex(startIdx)
        setOpen(true)
      },
      [disabled, flatOptions, selectedIndex],
    )

    const emitValue = useCallback(
      (nextVal: string) => {
        if (!isControlled) {
          setUncontrolledValue(nextVal)
        }
        onValueChange?.(nextVal)
        onChange?.({
          target: { value: nextVal, name },
          currentTarget: { value: nextVal, name },
        })
      },
      [isControlled, onValueChange, onChange, name],
    )

    const selectOption = useCallback(
      (opt: FlatSelectOption) => {
        if (opt.disabled) return
        emitValue(opt.value)
        closeMenu(true)
      },
      [emitValue, closeMenu],
    )

    useOverlayEscape(open, () => closeMenu(true))
    useMenuHighlight(menuRef, open, highlightedIndex, menuPos)

    useLayoutEffect(() => {
      if (!open) return
      updatePosition()
    }, [open, updatePosition])

    useEffect(() => {
      if (!open) return
      const onPointerDown = (e: MouseEvent) => {
        const target = e.target as Node | null
        if (!target) return
        if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) return
        closeMenu(false)
      }
      const onReposition = () => updatePosition()
      document.addEventListener('mousedown', onPointerDown)
      window.addEventListener('resize', onReposition)
      window.addEventListener('scroll', onReposition, true)
      return () => {
        document.removeEventListener('mousedown', onPointerDown)
        window.removeEventListener('resize', onReposition)
        window.removeEventListener('scroll', onReposition, true)
      }
    }, [open, closeMenu, updatePosition])

    useEffect(() => {
      if (!open || highlightedIndex < 0) return
      optionRefs.current[highlightedIndex]?.scrollIntoView?.({ block: 'nearest' })
    }, [open, highlightedIndex])

    useEffect(
      () => () => {
        if (typeaheadRef.current.timer !== null) {
          window.clearTimeout(typeaheadRef.current.timer)
        }
      },
      [],
    )

    const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
      if (disabled) return
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        if (!open) {
          openMenu()
        } else {
          setHighlightedIndex((prev) => findNextEnabledIndex(flatOptions, prev, 1))
        }
        return
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault()
        if (!open) {
          openMenu(findLastEnabledIndex(flatOptions))
        } else {
          setHighlightedIndex((prev) => findNextEnabledIndex(flatOptions, prev, -1))
        }
        return
      }
      if (e.key === 'Home' && open) {
        e.preventDefault()
        setHighlightedIndex(findFirstEnabledIndex(flatOptions))
        return
      }
      if (e.key === 'End' && open) {
        e.preventDefault()
        setHighlightedIndex(findLastEnabledIndex(flatOptions))
        return
      }
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        if (!open) {
          openMenu()
        } else if (highlightedIndex >= 0 && flatOptions[highlightedIndex]) {
          selectOption(flatOptions[highlightedIndex])
        }
        return
      }
      if ((e.key === 'Backspace' || e.key === 'Delete') && !open && clearable && selectedOption) {
        e.preventDefault()
        emitValue('')
        return
      }
      if (e.key === 'Tab' && open) {
        closeMenu(false)
        return
      }
      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (typeaheadRef.current.timer !== null) {
          window.clearTimeout(typeaheadRef.current.timer)
        }
        typeaheadRef.current.query += e.key
        const match = findTypeaheadMatchIndex(
          flatOptions,
          typeaheadRef.current.query,
          open ? highlightedIndex : selectedIndex,
        )
        if (match >= 0) {
          if (open) setHighlightedIndex(match)
          else selectOption(flatOptions[match])
        }
        typeaheadRef.current.timer = window.setTimeout(() => {
          typeaheadRef.current.query = ''
          typeaheadRef.current.timer = null
        }, 500)
      }
    }

    const renderOptionRow = (opt: FlatSelectOption) => {
      const isSelected = opt.value === currentValue
      const isHighlighted = opt.flatIndex === highlightedIndex
      return (
        <button
          key={`${opt.flatIndex}-${opt.value}`}
          ref={(el) => {
            optionRefs.current[opt.flatIndex] = el
          }}
          type="button"
          role="option"
          id={`${listboxId}-opt-${opt.flatIndex}`}
          aria-selected={isSelected}
          aria-disabled={opt.disabled || undefined}
          data-highlighted={isHighlighted ? 'true' : undefined}
          disabled={opt.disabled}
          className="vl-select-option"
          onMouseEnter={() => {
            if (!opt.disabled) setHighlightedIndex(opt.flatIndex)
          }}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => selectOption(opt)}
        >
          <span className="vl-select-option__body">
            <span className="vl-select-option__text">{opt.label}</span>
            {opt.description && (
              <span className="vl-select-option__desc">{opt.description}</span>
            )}
          </span>
          {isSelected && (
            <span className="vl-select-option__check">
              <CheckIcon size={14} />
            </span>
          )}
        </button>
      )
    }

    const menuNode =
      open && typeof document !== 'undefined'
        ? createPortal(
            <div
              ref={menuRef}
              id={listboxId}
              role="listbox"
              aria-label={ariaLabel}
              className={cx('vl-select-menu vl-mh-list', menuPos?.openUp && 'vl-select-menu--up', menuClassName)}
              style={
                menuPos
                  ? {
                      top: menuPos.top,
                      bottom: menuPos.bottom,
                      left: menuPos.left,
                      minWidth: menuPos.minWidth,
                      maxWidth: menuPos.maxWidth,
                      maxHeight: menuPos.maxHeight,
                    }
                  : { visibility: 'hidden' }
              }
            >
              {renderNodes.map((node, idx) =>
                node.kind === 'group' ? (
                  <div key={`g-${idx}-${node.label}`} role="group" aria-label={node.label}>
                    <div className="vl-select-group-label">{node.label}</div>
                    {node.options.map(renderOptionRow)}
                  </div>
                ) : (
                  renderOptionRow(node.option)
                ),
              )}
            </div>,
            document.body,
          )
        : null

    return (
      <>
        <button
          {...buttonProps}
          ref={setTriggerNode}
          id={id}
          type="button"
          role="combobox"
          disabled={disabled}
          title={title}
          aria-invalid={hasError ? true : ariaInvalid}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? listboxId : undefined}
          aria-activedescendant={
            open && highlightedIndex >= 0 ? `${listboxId}-opt-${highlightedIndex}` : undefined
          }
          aria-label={ariaLabel}
          className={cx(
            'vl-select',
            `vl-select--${size}`,
            hasError && 'vl-select--error',
            className,
          )}
          onClick={(e) => {
            onClick?.(e)
            if (e.defaultPrevented) return
            if (open) closeMenu(false)
            else openMenu()
          }}
          onKeyDown={(e) => {
            onKeyDown?.(e)
            if (!e.defaultPrevented) handleKeyDown(e)
          }}
        >
          {leading && <span className="vl-select__leading">{leading}</span>}
          <span
            className={cx(
              'vl-select__label',
              !selectedOption && 'vl-select__label--placeholder',
            )}
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          <span className="vl-select__right">
            {clearable && selectedOption && !disabled && (
              <span
                role="button"
                tabIndex={-1}
                aria-label="清空"
                className="vl-select__clear"
                onMouseDown={(e) => e.preventDefault()}
                onClick={(e) => {
                  e.stopPropagation()
                  emitValue('')
                  triggerRef.current?.focus()
                }}
              >
                <CloseIcon size={12} />
              </span>
            )}
            <span className="vl-select__chevron">
              <ChevronDownIcon size={14} />
            </span>
          </span>
        </button>
        {Boolean(name) && (
          <input type="hidden" name={name} value={currentValue} disabled={disabled} />
        )}
        {menuNode}
      </>
    )
  },
)
Select.displayName = 'Select'

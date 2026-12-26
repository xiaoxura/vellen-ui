import React, {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import { cx } from '../../core/cx'
import { CheckIcon, PipetteIcon } from '../../core/icons'
import { useOverlayEscape } from '../../core/overlayStack'
import { computeSelectMenuPosition, type SelectMenuPosition } from '../Select/selectUtils'

export type ColorPickerSize = 'sm' | 'md'

export interface ColorPickerProps
  extends Omit<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    'value' | 'defaultValue' | 'onChange' | 'type'
  > {
  value: string
  onChange: (hex: string) => void
  presets?: readonly string[]
  size?: ColorPickerSize
  'data-testid'?: string
}

export const DEFAULT_COLOR_PRESETS: readonly string[] = [
  '#0169CC', '#0969DA', '#2B5B84', '#3B5BDB', '#5B8DEF', '#38BDF8', '#0E7490', '#1F6E58',
  '#0F766E', '#6D28D9', '#B45309', '#C83E2B', '#C2410C', '#E11D48', '#18181B', '#475569',
  '#FFFFFF', '#FAF8F5', '#F7F7F7', '#F0F0F0', '#1E2128', '#161B22', '#12151C', '#0D0D0D',
] as const

const POPOVER_WIDTH = 244
const POPOVER_ESTIMATED_HEIGHT = 216

function normalizeHex(raw: string): string | null {
  const cleaned = raw.trim().toUpperCase()
  const withHash = cleaned.startsWith('#') ? cleaned : `#${cleaned}`
  if (/^#[0-9A-F]{6}$/.test(withHash)) return withHash
  if (/^#[0-9A-F]{3}$/.test(withHash)) {
    return `#${withHash[1]}${withHash[1]}${withHash[2]}${withHash[2]}${withHash[3]}${withHash[3]}`
  }
  return null
}

function safeDisplayHex(raw: string): string {
  return normalizeHex(raw) ?? '#0169CC'
}

function isLightColor(hex: string): boolean {
  const n = safeDisplayHex(hex)
  const r = parseInt(n.slice(1, 3), 16)
  const g = parseInt(n.slice(3, 5), 16)
  const b = parseInt(n.slice(5, 7), 16)
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.62
}

export const ColorPicker = React.forwardRef<HTMLButtonElement, ColorPickerProps>(
  (
    {
      value,
      onChange,
      presets = DEFAULT_COLOR_PRESETS,
      size = 'md',
      disabled = false,
      id,
      title,
      className,
      onClick,
      'aria-label': ariaLabel = '选择颜色',
      ...buttonProps
    },
    forwardedRef,
  ) => {
    const reactId = useId()
    const popoverId = `${id ?? reactId}-color-popover`
    const displayHex = safeDisplayHex(value)

    const [open, setOpen] = useState(false)
    const [coords, setCoords] = useState<SelectMenuPosition | null>(null)
    const [hexDraft, setHexDraft] = useState(displayHex)

    const triggerRef = useRef<HTMLButtonElement | null>(null)
    const popoverRef = useRef<HTMLDivElement | null>(null)

    const setMergedRef = useCallback(
      (node: HTMLButtonElement | null) => {
        triggerRef.current = node
        if (typeof forwardedRef === 'function') forwardedRef(node)
        else if (forwardedRef) forwardedRef.current = node
      },
      [forwardedRef],
    )

    const closePopover = useCallback((restoreFocus = false) => {
      setOpen(false)
      if (restoreFocus) triggerRef.current?.focus({ preventScroll: true })
    }, [])

    useOverlayEscape(open, () => closePopover(true))

    useEffect(() => {
      setHexDraft(displayHex)
    }, [displayHex, open])

    useEffect(() => {
      if (disabled && open) setOpen(false)
    }, [disabled, open])

    const updatePosition = useCallback(() => {
      const trigger = triggerRef.current
      if (!trigger || typeof window === 'undefined') return
      const rect = trigger.getBoundingClientRect()
      const popEl = popoverRef.current
      const next = computeSelectMenuPosition({
        triggerRect: rect,
        viewport: { width: window.innerWidth, height: window.innerHeight },
        estimatedHeight: popEl ? popEl.offsetHeight : POPOVER_ESTIMATED_HEIGHT,
        measuredWidth: popEl ? Math.max(popEl.offsetWidth, POPOVER_WIDTH) : POPOVER_WIDTH,
        maxHeight: 340,
      })
      setCoords(next)
    }, [])

    useLayoutEffect(() => {
      if (!open) {
        setCoords(null)
        return
      }
      updatePosition()
    }, [open, updatePosition])

    useEffect(() => {
      if (!open) return
      const onPointerDown = (e: MouseEvent) => {
        const target = e.target as Node | null
        if (!target) return
        if (triggerRef.current?.contains(target) || popoverRef.current?.contains(target)) return
        setOpen(false)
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
    }, [open, updatePosition])

    const commitHex = (raw: string) => {
      const normalized = normalizeHex(raw)
      if (normalized) {
        setHexDraft(normalized)
        if (normalized !== displayHex) onChange(normalized)
      } else {
        setHexDraft(displayHex)
      }
    }

    const portal =
      open && typeof document !== 'undefined'
        ? createPortal(
            <div
              ref={popoverRef}
              id={popoverId}
              role="dialog"
              aria-label={ariaLabel}
              className={cx('vl-color-popover', coords?.openUp && 'vl-color-popover--up')}
              style={
                coords
                  ? { top: coords.top, bottom: coords.bottom, left: coords.left }
                  : { visibility: 'hidden' }
              }
            >
              <div className="vl-color-grid">
                {presets.map((rawPreset) => {
                  const hex = safeDisplayHex(rawPreset)
                  const selected = hex === displayHex
                  const light = isLightColor(hex)
                  return (
                    <button
                      key={hex}
                      type="button"
                      aria-label={hex}
                      aria-pressed={selected}
                      title={hex}
                      className="vl-color-swatch vl-focusable"
                      style={{
                        backgroundColor: hex,
                        color: light ? '#0D0D0D' : '#FFFFFF',
                      }}
                      onClick={() => {
                        onChange(hex)
                        setHexDraft(hex)
                      }}
                    >
                      {selected && <CheckIcon size={12} strokeWidth={2.8} />}
                    </button>
                  )
                })}
              </div>

              <div className="vl-color-footer">
                <input
                  type="text"
                  aria-label="HEX 色值"
                  value={hexDraft}
                  maxLength={7}
                  onChange={(e) => {
                    const next = e.target.value
                    setHexDraft(next)
                    const valid = normalizeHex(next)
                    if (valid && next.trim().length >= 6) onChange(valid)
                  }}
                  onBlur={() => commitHex(hexDraft)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      commitHex(hexDraft)
                    }
                  }}
                  className="vl-color-hex"
                />
                <span className="vl-color-native-btn" title="系统取色器">
                  <PipetteIcon size={14} />
                  <input
                    type="color"
                    aria-label="系统取色器"
                    value={displayHex}
                    onChange={(e) => {
                      const valid = normalizeHex(e.target.value)
                      if (valid) {
                        onChange(valid)
                        setHexDraft(valid)
                      }
                    }}
                    className="vl-color-native-input"
                  />
                </span>
              </div>
            </div>,
            document.body,
          )
        : null

    return (
      <>
        <button
          {...buttonProps}
          ref={setMergedRef}
          id={id}
          type="button"
          disabled={disabled}
          title={title ?? displayHex}
          aria-label={buttonProps['aria-labelledby'] ? undefined : ariaLabel}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={open ? popoverId : undefined}
          className={cx('vl-color-trigger vl-focusable', `vl-color-trigger--${size}`, className)}
          onClick={(e) => {
            onClick?.(e)
            if (!e.defaultPrevented && !disabled) setOpen((v) => !v)
          }}
        >
          <span className="vl-color-trigger__swatch" style={{ backgroundColor: displayHex }} />
        </button>
        {portal}
      </>
    )
  },
)
ColorPicker.displayName = 'ColorPicker'

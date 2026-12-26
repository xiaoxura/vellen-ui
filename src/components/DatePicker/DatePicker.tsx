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
import {
  CalendarIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
  ClockIcon,
  CloseIcon,
} from '../../core/icons'
import { useOverlayEscape } from '../../core/overlayStack'
import { computeSelectMenuPosition, type SelectMenuPosition } from '../Select/selectUtils'
import {
  buildCalendarGrid,
  formatMonthValue,
  formatTimeValue,
  getCurrentMonthStr,
  getTodayDateStr,
  isDateInRange,
  isMonthInRange,
  pad2,
  parseDateValue,
  parseMonthValue,
  parseTimeValue,
  resolveCalendarArrowDelta,
  resolveTimeDraftChange,
  resolveTimeDraftCommit,
  resolveTimePickerBase,
  shiftDateValue,
  shiftMonth,
  type DatePickerMode,
} from './datePickerUtils'

export type { DatePickerMode } from './datePickerUtils'

export type DatePickerSize = 'xs' | 'sm' | 'md'

export interface DatePickerProps {
  mode?: DatePickerMode
  value: string
  onChange: (value: string) => void
  min?: string
  max?: string
  size?: DatePickerSize
  placeholder?: string
  disabled?: boolean
  clearable?: boolean
  error?: boolean | string
  id?: string
  title?: string
  className?: string
  popoverClassName?: string
  'aria-label'?: string
  'aria-labelledby'?: string
  'data-testid'?: string
}

const DEFAULT_PLACEHOLDERS: Record<DatePickerMode, string> = {
  date: '选择日期',
  month: '选择月份',
  time: '选择时间',
}

const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日'] as const
const MONTHS = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'] as const
const HOURS = Array.from({ length: 24 }, (_, i) => i)
const MINUTES = Array.from({ length: 60 }, (_, i) => i)

const POPOVER_ESTIMATES: Record<DatePickerMode, { width: number; height: number }> = {
  date: { width: 256, height: 306 },
  month: { width: 248, height: 236 },
  time: { width: 234, height: 280 },
}

export const DatePicker = React.forwardRef<HTMLButtonElement, DatePickerProps>(
  (
    {
      mode = 'date',
      value,
      onChange,
      min,
      max,
      size = 'md',
      placeholder,
      disabled = false,
      clearable = true,
      error,
      id,
      title,
      className,
      popoverClassName,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledBy,
      'data-testid': dataTestId,
    },
    forwardedRef,
  ) => {
    const reactId = useId()
    const popoverId = `${id ?? reactId}-picker`
    const hasError = Boolean(error)
    const pendingFocusDateRef = useRef<string | null>(null)

    const [open, setOpen] = useState(false)
    const [coords, setCoords] = useState<SelectMenuPosition | null>(null)
    const [subView, setSubView] = useState<'days' | 'months'>('days')

    const now = useMemo(() => new Date(), [])
    const [viewYear, setViewYear] = useState(now.getFullYear())
    const [viewMonth, setViewMonth] = useState(now.getMonth() + 1)
    const [timeDraft, setTimeDraft] = useState(value)

    const triggerRef = useRef<HTMLButtonElement | null>(null)
    const popoverRef = useRef<HTMLDivElement | null>(null)
    const hourColRef = useRef<HTMLDivElement | null>(null)
    const minuteColRef = useRef<HTMLDivElement | null>(null)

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
      setSubView('days')
      if (restoreFocus) triggerRef.current?.focus({ preventScroll: true })
    }, [])

    useOverlayEscape(open, () => closePopover(true))

    useEffect(() => {
      if (!open) return
      setSubView('days')
      if (mode === 'date') {
        const parsed = parseDateValue(value)
        const d = new Date()
        setViewYear(parsed?.year ?? d.getFullYear())
        setViewMonth(parsed?.month ?? d.getMonth() + 1)
      } else if (mode === 'month') {
        const parsed = parseMonthValue(value)
        const d = new Date()
        setViewYear(parsed?.year ?? d.getFullYear())
        setViewMonth(parsed?.month ?? d.getMonth() + 1)
      } else {
        setTimeDraft(value)
      }
    }, [open, mode, value])

    const updatePosition = useCallback(() => {
      const trigger = triggerRef.current
      if (!trigger || typeof window === 'undefined') return
      const rect = trigger.getBoundingClientRect()
      const est = POPOVER_ESTIMATES[mode]
      const popEl = popoverRef.current
      const next = computeSelectMenuPosition({
        triggerRect: rect,
        viewport: { width: window.innerWidth, height: window.innerHeight },
        estimatedHeight: popEl ? popEl.offsetHeight : est.height,
        measuredWidth: popEl ? Math.max(popEl.offsetWidth, est.width) : est.width,
        maxHeight: 380,
      })
      setCoords(next)
    }, [mode])

    useLayoutEffect(() => {
      if (!open) {
        setCoords(null)
        pendingFocusDateRef.current = null
        return
      }
      updatePosition()
      if (pendingFocusDateRef.current) {
        const targetEl = popoverRef.current?.querySelector<HTMLButtonElement>(
          `[data-date="${pendingFocusDateRef.current}"]`,
        )
        pendingFocusDateRef.current = null
        targetEl?.focus()
      }
      if (mode === 'time') {
        hourColRef.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.scrollIntoView?.({ block: 'center' })
        minuteColRef.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.scrollIntoView?.({ block: 'center' })
      }
    }, [open, updatePosition, subView, mode, viewYear, viewMonth])

    useEffect(() => {
      if (!open) return
      const onPointerDown = (e: MouseEvent) => {
        const target = e.target as Node | null
        if (!target) return
        if (triggerRef.current?.contains(target) || popoverRef.current?.contains(target)) return
        closePopover(false)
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
    }, [open, closePopover, updatePosition])

    const cells = useMemo(() => buildCalendarGrid(viewYear, viewMonth), [viewYear, viewMonth])
    const todayStr = getTodayDateStr()
    const currentMonthStr = getCurrentMonthStr()
    const parsedTime = parseTimeValue(value)

    const commitTimeDraft = () => {
      const res = resolveTimeDraftCommit(timeDraft, value)
      setTimeDraft(res.nextDraft)
      if (res.emitValue !== undefined && res.emitValue !== value) {
        onChange(res.emitValue)
      }
    }

    const portal =
      open && typeof document !== 'undefined'
        ? createPortal(
            <div
              ref={popoverRef}
              id={popoverId}
              role="dialog"
              aria-label={ariaLabel ?? DEFAULT_PLACEHOLDERS[mode]}
              className={cx(
                'vl-date-popover',
                coords?.openUp && 'vl-date-popover--up',
                popoverClassName,
              )}
              style={
                coords
                  ? { top: coords.top, bottom: coords.bottom, left: coords.left }
                  : { visibility: 'hidden' }
              }
            >
              {mode === 'date' && subView === 'days' && (
                <>
                  <div className="vl-date-header">
                    <div className="vl-date-nav-group">
                      <button type="button" aria-label="上一年" className="vl-date-nav-btn" onClick={() => setViewYear((y) => y - 1)}>
                        <ChevronsLeftIcon size={14} />
                      </button>
                      <button
                        type="button"
                        aria-label="上一月"
                        className="vl-date-nav-btn"
                        onClick={() => {
                          const s = shiftMonth(viewYear, viewMonth, -1)
                          setViewYear(s.year)
                          setViewMonth(s.month)
                        }}
                      >
                        <ChevronLeftIcon size={14} />
                      </button>
                    </div>
                    <button type="button" className="vl-date-title-btn" onClick={() => setSubView('months')}>
                      {viewYear} 年 {viewMonth} 月
                    </button>
                    <div className="vl-date-nav-group">
                      <button
                        type="button"
                        aria-label="下一月"
                        className="vl-date-nav-btn"
                        onClick={() => {
                          const s = shiftMonth(viewYear, viewMonth, 1)
                          setViewYear(s.year)
                          setViewMonth(s.month)
                        }}
                      >
                        <ChevronRightIcon size={14} />
                      </button>
                      <button type="button" aria-label="下一年" className="vl-date-nav-btn" onClick={() => setViewYear((y) => y + 1)}>
                        <ChevronsRightIcon size={14} />
                      </button>
                    </div>
                  </div>

                  <div className="vl-date-weekdays">
                    {WEEKDAYS.map((d) => (
                      <span key={d} className="vl-date-weekday">
                        {d}
                      </span>
                    ))}
                  </div>

                  <div className="vl-date-grid">
                    {cells.map((cell) => {
                      const inRange = isDateInRange(cell.dateStr, min, max)
                      const selected = cell.dateStr === value
                      const isToday = cell.dateStr === todayStr
                      return (
                        <button
                          key={cell.dateStr}
                          type="button"
                          data-date={cell.dateStr}
                          disabled={!inRange}
                          aria-selected={selected}
                          className={cx(
                            'vl-date-cell',
                            !cell.inCurrentMonth && 'vl-date-cell--muted',
                            isToday && !selected && 'vl-date-cell--today',
                          )}
                          onClick={() => {
                            onChange(cell.dateStr)
                            closePopover(true)
                          }}
                          onKeyDown={(e) => {
                            const delta = resolveCalendarArrowDelta(e.key)
                            if (!delta) return
                            e.preventDefault()
                            const next = shiftDateValue(cell.dateStr, delta)
                            if (!next || !isDateInRange(next.dateStr, min, max)) return
                            if (next.year !== viewYear || next.month !== viewMonth) {
                              pendingFocusDateRef.current = next.dateStr
                              setViewYear(next.year)
                              setViewMonth(next.month)
                            } else {
                              popoverRef.current?.querySelector<HTMLButtonElement>(`[data-date="${next.dateStr}"]`)?.focus()
                            }
                          }}
                        >
                          {cell.day}
                        </button>
                      )
                    })}
                  </div>

                  <div className="vl-date-footer">
                    <button
                      type="button"
                      className="vl-date-foot-btn"
                      onClick={() => {
                        if (isDateInRange(todayStr, min, max)) {
                          onChange(todayStr)
                          closePopover(true)
                        }
                      }}
                    >
                      今天
                    </button>
                    {clearable && value && (
                      <button
                        type="button"
                        className="vl-date-foot-btn"
                        onClick={() => {
                          onChange('')
                          closePopover(true)
                        }}
                      >
                        清空
                      </button>
                    )}
                  </div>
                </>
              )}

              {(mode === 'month' || (mode === 'date' && subView === 'months')) && (
                <>
                  <div className="vl-date-header">
                    <button type="button" aria-label="上一年" className="vl-date-nav-btn" onClick={() => setViewYear((y) => y - 1)}>
                      <ChevronsLeftIcon size={14} />
                    </button>
                    <span className="vl-date-title-btn">{viewYear} 年</span>
                    <button type="button" aria-label="下一年" className="vl-date-nav-btn" onClick={() => setViewYear((y) => y + 1)}>
                      <ChevronsRightIcon size={14} />
                    </button>
                  </div>

                  <div className="vl-month-grid">
                    {MONTHS.map((label, idx) => {
                      const m = idx + 1
                      const monthStr = formatMonthValue(viewYear, m)
                      const disabledMonth = mode === 'month' && !isMonthInRange(monthStr, min, max)
                      const selected =
                        mode === 'month' ? value === monthStr : viewMonth === m
                      return (
                        <button
                          key={label}
                          type="button"
                          disabled={disabledMonth}
                          aria-selected={selected}
                          className="vl-month-cell"
                          onClick={() => {
                            if (mode === 'month') {
                              onChange(monthStr)
                              closePopover(true)
                            } else {
                              setViewMonth(m)
                              setSubView('days')
                            }
                          }}
                        >
                          {label}
                        </button>
                      )
                    })}
                  </div>

                  {mode === 'month' && (
                    <div className="vl-date-footer">
                      <button
                        type="button"
                        className="vl-date-foot-btn"
                        onClick={() => {
                          if (isMonthInRange(currentMonthStr, min, max)) {
                            onChange(currentMonthStr)
                            closePopover(true)
                          }
                        }}
                      >
                        本月
                      </button>
                    </div>
                  )}
                </>
              )}

              {mode === 'time' && (
                <div className="vl-time-panel">
                  <input
                    type="text"
                    aria-label="输入时间 HH:MM"
                    placeholder="HH:MM"
                    value={timeDraft}
                    onChange={(e) => {
                      const res = resolveTimeDraftChange(e.target.value)
                      setTimeDraft(res.nextDraft)
                      if (res.emitValue !== undefined) onChange(res.emitValue)
                    }}
                    onBlur={commitTimeDraft}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        commitTimeDraft()
                        closePopover(true)
                      }
                    }}
                    className="vl-time-input"
                  />

                  <div className="vl-time-cols">
                    <div ref={hourColRef} className="vl-time-col" role="listbox" aria-label="小时">
                      {HOURS.map((h) => (
                        <button
                          key={h}
                          type="button"
                          role="option"
                          aria-selected={parsedTime?.hour === h}
                          className="vl-time-opt"
                          onClick={() => {
                            const base = resolveTimePickerBase(timeDraft, value)
                            const next = formatTimeValue(h, base?.minute ?? 0)
                            setTimeDraft(next)
                            onChange(next)
                          }}
                        >
                          {pad2(h)} 时
                        </button>
                      ))}
                    </div>
                    <div ref={minuteColRef} className="vl-time-col" role="listbox" aria-label="分钟">
                      {MINUTES.map((m) => (
                        <button
                          key={m}
                          type="button"
                          role="option"
                          aria-selected={parsedTime?.minute === m}
                          className="vl-time-opt"
                          onClick={() => {
                            const base = resolveTimePickerBase(timeDraft, value)
                            const next = formatTimeValue(base?.hour ?? 0, m)
                            setTimeDraft(next)
                            onChange(next)
                          }}
                        >
                          {pad2(m)} 分
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="vl-date-footer" style={{ marginTop: 0 }}>
                    <button
                      type="button"
                      className="vl-date-foot-btn"
                      onClick={() => {
                        const d = new Date()
                        const next = formatTimeValue(d.getHours(), d.getMinutes())
                        setTimeDraft(next)
                        onChange(next)
                        closePopover(true)
                      }}
                    >
                      此刻
                    </button>
                    <button
                      type="button"
                      className="vl-date-foot-btn"
                      onClick={() => {
                        commitTimeDraft()
                        closePopover(true)
                      }}
                    >
                      确定
                    </button>
                  </div>
                </div>
              )}
            </div>,
            document.body,
          )
        : null

    return (
      <>
        <button
          ref={setMergedRef}
          id={id}
          type="button"
          disabled={disabled}
          title={title}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          aria-invalid={hasError || undefined}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={open ? popoverId : undefined}
          data-testid={dataTestId}
          className={cx(
            'vl-date-trigger',
            `vl-date-trigger--${size}`,
            hasError && 'vl-date-trigger--error',
            className,
          )}
          onClick={() => !disabled && setOpen((v) => !v)}
        >
          <span className={cx('vl-date-trigger__text', !value && 'vl-date-trigger__text--placeholder')}>
            {value || placeholder || DEFAULT_PLACEHOLDERS[mode]}
          </span>
          <span className="vl-date-trigger__right">
            {clearable && value && !disabled && (
              <span
                role="button"
                tabIndex={-1}
                aria-label="清空"
                className="vl-date-clear"
                onClick={(e) => {
                  e.stopPropagation()
                  onChange('')
                }}
              >
                <CloseIcon size={12} />
              </span>
            )}
            {mode === 'time' ? <ClockIcon size={14} /> : <CalendarIcon size={14} />}
          </span>
        </button>
        {portal}
      </>
    )
  },
)
DatePicker.displayName = 'DatePicker'

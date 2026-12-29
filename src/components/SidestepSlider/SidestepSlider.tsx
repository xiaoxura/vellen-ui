import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { cx } from '../../core/cx'
import {
  createSidestepEngineState, isReducedMotionPreferred, measureGlyphSpanRow,
  measureStringWidth, stepSidestepEngine, type SidestepEngineConfig, type SidestepEngineState,
} from './sidestepEngine'
import {
  clamp, computeInteriorStops, computeLayout, computeMaxLabelBudget, fitLabelToBudget,
  formatSidestepValue, snapSidestepValue, splitGraphemes, syncWordSprings,
  type GlyphMetric, type SidestepLetterMotion,
} from './sidestepPhysics'

export type { SidestepLetterMotion } from './sidestepPhysics'

export interface SidestepSliderProps
  extends Omit<
    React.HTMLAttributes<HTMLDivElement>,
    'value' | 'defaultValue' | 'onChange'
  > {
  /** Inline label displayed on the left side of the track. */
  label?: string
  /** Unit suffix appended to the formatted numeric value (e.g. '%', 'px', '°', ' ms'). */
  unit?: string
  /** Custom value formatter (overrides default decimal + unit formatting). */
  formatValue?: (value: number) => string
  /** Controlled numeric value. */
  value?: number
  /** Uncontrolled initial numeric value. */
  defaultValue?: number
  /** Minimum value. */
  min?: number
  /** Maximum value. */
  max?: number
  /** Step increment (supports integers and decimals). */
  step?: number
  /** Target value restored on double-click (defaults to defaultValue). */
  resetValue?: number
  /** Double-click the slider to smoothly glide back to resetValue. */
  resetOnDoubleClick?: boolean
  /** Fired continuously when the value changes via drag, click, or keyboard. */
  onChange?: (value: number) => void
  /** Fired when a drag completes or a discrete keyboard/reset change commits. */
  onValueCommit?: (value: number) => void
  /** Letter sidestep choreography when the handle passes through words. */
  letterMotion?: SidestepLetterMotion
  /** Per-letter ripple stagger delay in milliseconds. */
  ripple?: number
  /** Motion speed percentage (100 = default spring pace, clamped 10–400). */
  speed?: number
  /** Track height in pixels. */
  height?: number
  /** Corner roundness percentage (0 = sharp rectangle, 100 = full capsule). */
  roundness?: number
  /** Inline label and value font size in pixels. */
  textSize?: number
  /** Font weight of the inline label and value. */
  fontWeight?: number
  /** Clearance gap in pixels between the handle and inline text. */
  gap?: number
  /** Handle bar thickness in pixels. */
  handleWidth?: number
  /** Show discrete step stop dots along the bottom edge ('auto' shows when step spacing >= 36px). */
  showStops?: boolean | 'auto'
  /** Allow typing digits while focused to jump smoothly to a number. */
  allowNumericInput?: boolean
  /** Disable pointer and keyboard interaction. */
  disabled?: boolean
  /** Optional native form field name (renders a synchronized hidden <input>). */
  name?: string
  'data-testid'?: string
}

export const SidestepSlider = React.forwardRef<HTMLDivElement, SidestepSliderProps>(
  (
    {
      label = '', unit = '', formatValue, min = 0, max = 100, step = 1, value,
      defaultValue = min, resetValue, resetOnDoubleClick = true, onChange, onValueCommit,
      letterMotion = 'slide', ripple = 11, speed = 100, height = 56, roundness = 50,
      textSize = 16, fontWeight = 550, gap = 12, handleWidth = 4, showStops = 'auto',
      allowNumericInput = true, disabled = false, name, className, style,
      onFocus, onBlur, onKeyDown, onPointerDown, onPointerMove, onPointerUp,
      onPointerCancel, onPointerEnter, onPointerLeave, ...restProps
    },
    forwardedRef,
  ) => {
    const resolvedReset = resetValue ?? defaultValue
    const isControlled = value !== undefined
    const [internalValue, setInternalValue] = useState(() =>
      snapSidestepValue(defaultValue, min, max, step),
    )
    const currentValue = snapSidestepValue(isControlled ? value : internalValue, min, max, step)
    const currentValueRef = useRef(currentValue)
    currentValueRef.current = currentValue

    const initialFormatted = formatSidestepValue(currentValue, step, unit, formatValue)
    const [displayValueText, setDisplayValueText] = useState(initialFormatted)
    const [fittedLabel, setFittedLabel] = useState(label)
    const [isDraggingUI, setIsDraggingUI] = useState(false)

    const rootRef = useRef<HTMLDivElement | null>(null)
    const frameRef = useRef<HTMLDivElement | null>(null)
    const ringRef = useRef<HTMLDivElement | null>(null)
    const fillRef = useRef<HTMLDivElement | null>(null)
    const handleRef = useRef<HTMLDivElement | null>(null)
    const labelMeasureRef = useRef<HTMLSpanElement | null>(null)
    const valueMeasureRef = useRef<HTMLSpanElement | null>(null)
    const minMeasureRef = useRef<HTMLSpanElement | null>(null)
    const maxMeasureRef = useRef<HTMLSpanElement | null>(null)

    const labelTrackRefs = useRef<Array<HTMLSpanElement | null>>([])
    const labelFillRefs = useRef<Array<HTMLSpanElement | null>>([])
    const valueTrackRefs = useRef<Array<HTMLSpanElement | null>>([])
    const valueFillRefs = useRef<Array<HTMLSpanElement | null>>([])
    const stopTrackRefs = useRef<Array<HTMLSpanElement | null>>([])
    const stopFillRefs = useRef<Array<HTMLSpanElement | null>>([])

    const currentProps: SidestepEngineConfig = {
      label, unit, formatValue, min, max, step, resolvedReset, resetOnDoubleClick,
      onChange, onValueCommit, letterMotion, ripple, speed, height, roundness,
      textSize, fontWeight, gap, handleWidth, showStops, allowNumericInput, disabled, isControlled,
    }
    const propsRef = useRef<SidestepEngineConfig>(currentProps)
    propsRef.current = currentProps

    const engineRef = useRef<SidestepEngineState | null>(null)
    if (!engineRef.current) {
      engineRef.current = createSidestepEngineState({
        initialValue: currentValue,
        min,
        max,
        height,
        roundness,
        textSize,
        gap,
        handleWidth,
        initialFormatted,
      })
    }

    const setRefs = useCallback(
      (node: HTMLDivElement | null) => {
        rootRef.current = node
        if (typeof forwardedRef === 'function') forwardedRef(node)
        else if (forwardedRef) forwardedRef.current = node
      },
      [forwardedRef],
    )

    const commitValue = useCallback((rawNext: number, fireCommit: boolean) => {
      const p = propsRef.current
      const snapped = snapSidestepValue(rawNext, p.min, p.max, p.step)
      const changed = snapped !== currentValueRef.current
      if (changed) {
        currentValueRef.current = snapped
        if (!p.isControlled) setInternalValue(snapped)
        p.onChange?.(snapped)
      }
      if (fireCommit && changed) p.onValueCommit?.(snapped)
      return snapped
    }, [])

    const stopFractions = useMemo(() => computeInteriorStops(min, max, step), [min, max, step])
    const minFormatted = useMemo(
      () => formatSidestepValue(min, step, unit, formatValue),
      [min, step, unit, formatValue],
    )
    const maxFormatted = useMemo(
      () => formatSidestepValue(max, step, unit, formatValue),
      [max, step, unit, formatValue],
    )
    const labelChars = useMemo(() => splitGraphemes(fittedLabel), [fittedLabel])
    const valueChars = useMemo(() => splitGraphemes(displayValueText), [displayValueText])

    const recomputeLabelFit = useCallback(() => {
      const p = propsRef.current
      const st = engineRef.current!
      if (!p.label || st.width <= 1) {
        setFittedLabel(p.label)
        return
      }
      const tempLayout = computeLayout({
        width: st.width, overX: 0, heightX: p.height, roundnessX: p.roundness,
        thickX: p.handleWidth, gapX: p.gap, textSizeX: p.textSize, atX: st.at.x,
        labelWide: 0, valueWide: 0,
      })
      const minW = measureStringWidth(minMeasureRef.current, minFormatted, tempLayout.size)
      const maxW = measureStringWidth(maxMeasureRef.current, maxFormatted, tempLayout.size)
      setFittedLabel(
        fitLabelToBudget(p.label, computeMaxLabelBudget(tempLayout, Math.max(minW, maxW)), tempLayout.size),
      )
    }, [maxFormatted, minFormatted])

    const syncMetricsFromDom = useCallback(() => {
      const st = engineRef.current!
      const p = propsRef.current
      const measureSize = Math.max(1, Math.min(p.textSize, p.height * 0.56))
      const activeSize = Math.max(1, Math.min(st.textSizeS.x, st.heightS.x * 0.56))
      const scale = activeSize / measureSize
      const pace0 = clamp(p.speed / 100, 0.1, 4)
      const scaleMetrics = (m: { glyphs: GlyphMetric[]; wide: number }) =>
        Math.abs(scale - 1) < 0.001
          ? m
          : {
              glyphs: m.glyphs.map((g) => ({
                char: g.char,
                x: g.x * scale,
                wide: g.wide * scale,
              })),
              wide: m.wide * scale,
            }
      const lMetrics = scaleMetrics(
        measureGlyphSpanRow(labelMeasureRef.current, fittedLabel, measureSize),
      )
      const vMetrics = scaleMetrics(
        measureGlyphSpanRow(valueMeasureRef.current, displayValueText, measureSize),
      )
      syncWordSprings(st.labelTrack, lMetrics.glyphs, lMetrics.wide, 22 * pace0)
      syncWordSprings(st.valueTrack, vMetrics.glyphs, vMetrics.wide, 22 * pace0)
    }, [displayValueText, fittedLabel])

    const tickEngine = useCallback(
      (dt: number, forceInstant = false): boolean => {
        const st = engineRef.current!
        const p = propsRef.current
        const reduced = forceInstant || isReducedMotionPreferred(rootRef.current)
        return stepSidestepEngine({
          st,
          p,
          currentValue: currentValueRef.current,
          dt,
          reduced,
          stopFractions,
          refs: {
            root: rootRef.current,
            frame: frameRef.current,
            ring: ringRef.current,
            fill: fillRef.current,
            handle: handleRef.current,
            labelTrack: labelTrackRefs.current,
            labelFill: labelFillRefs.current,
            valueTrack: valueTrackRefs.current,
            valueFill: valueFillRefs.current,
            stopTrack: stopTrackRefs.current,
            stopFill: stopFillRefs.current,
          },
          commitValue,
          onDisplayValueChange: setDisplayValueText,
          onMetricsScaleChange: syncMetricsFromDom,
        })
      },
      [commitValue, stopFractions, syncMetricsFromDom],
    )

    const startLoop = useCallback(() => {
      const st = engineRef.current!
      if (st.rafId !== null) return
      if (typeof window === 'undefined' || typeof window.requestAnimationFrame !== 'function') {
        tickEngine(0.016, true)
        return
      }
      st.lastFrameAt = performance.now()
      const frame = (now: number) => {
        const dt = Math.min(0.05, Math.max(0.001, (now - st.lastFrameAt) / 1000))
        st.lastFrameAt = now
        st.clock += dt
        if (tickEngine(dt, false)) {
          st.rafId = window.requestAnimationFrame(frame)
        } else {
          st.rafId = null
        }
      }
      st.rafId = window.requestAnimationFrame(frame)
    }, [tickEngine])

    useLayoutEffect(() => {
      const el = rootRef.current
      if (!el) return
      const st = engineRef.current!
      const updateWidth = (entries?: ResizeObserverEntry[]) => {
        const boxW = entries?.[0]?.contentBoxSize?.[0]?.inlineSize ?? entries?.[0]?.contentRect?.width
        const rectW = el.getBoundingClientRect().width
        const layoutW = el.offsetWidth
        const raw =
          typeof boxW === 'number' && boxW > 0
            ? boxW
            : layoutW > 0
              ? Math.abs(rectW - layoutW) < 1 && rectW > 0
                ? rectW
                : layoutW
              : rectW
        const measured = raw > 0 ? raw : 320
        if (Math.abs(measured - st.width) > 0.25) {
          st.width = measured
          recomputeLabelFit()
          syncMetricsFromDom()
          tickEngine(0, st.fresh)
          startLoop()
        }
      }
      updateWidth()
      if (typeof ResizeObserver === 'function') {
        const ro = new ResizeObserver((entries) => updateWidth(entries))
        ro.observe(el)
        return () => ro.disconnect()
      }
      return undefined
    }, [recomputeLabelFit, startLoop, syncMetricsFromDom, tickEngine])

    useLayoutEffect(() => {
      recomputeLabelFit()
      syncMetricsFromDom()
      tickEngine(0, engineRef.current!.fresh)
      startLoop()
    }, [
      fittedLabel, displayValueText, label, textSize, fontWeight, height, roundness, gap,
      handleWidth, min, max, step, showStops, letterMotion, ripple, speed,
      recomputeLabelFit, syncMetricsFromDom, tickEngine, startLoop,
    ])

    useEffect(() => {
      const st = engineRef.current!
      if (!st.dragging) {
        const nextFormatted = formatSidestepValue(currentValue, step, unit, formatValue)
        if (isReducedMotionPreferred(rootRef.current) && nextFormatted !== st.renderedValueText) {
          st.renderedValueText = nextFormatted
          setDisplayValueText(nextFormatted)
        }
        startLoop()
      }
    }, [currentValue, formatValue, startLoop, step, unit])

    useEffect(
      () => () => {
        const st = engineRef.current
        if (st && st.rafId !== null) {
          window.cancelAnimationFrame(st.rafId)
          st.rafId = null
        }
      },
      [],
    )

    const endDrag = useCallback(
      (pointerId: number, cancelled: boolean) => {
        const st = engineRef.current!
        const p = propsRef.current
        if (!st.dragging || st.pointerId !== pointerId) return

        if (!cancelled && !st.moved && (Math.abs(st.off) > 22 || st.rush) && st.lastLayout) {
          const travel = Math.max(1, st.lastLayout.width - 2 * st.lastLayout.inset)
          const clickNorm = clamp((st.pointerX - st.lastLayout.inset) / travel, 0, 1)
          st.at.speed = 26
          commitValue(p.min + clickNorm * (p.max - p.min), false)
        }

        st.dragging = false
        st.pointerId = -1
        setIsDraggingUI(false)

        if (!cancelled && currentValueRef.current !== st.begunValue) {
          p.onValueCommit?.(currentValueRef.current)
        }
        startLoop()
      },
      [commitValue, startLoop],
    )

    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      onPointerDown?.(e)
      if (disabled || (typeof e.button === 'number' && e.button !== 0)) return
      const el = rootRef.current
      if (!el) return
      const st = engineRef.current!
      const rect = el.getBoundingClientRect()
      const clientX = typeof e.clientX === 'number' ? e.clientX : rect.left
      const xScale = rect.width > 0 && st.width > 0 ? st.width / rect.width : 1
      const localX = rect.width > 0 ? (clientX - rect.left) * xScale : 0
      const pid = typeof e.pointerId === 'number' ? e.pointerId : 0
      const nowSec = performance.now() / 1000
      const isDoubleClick =
        resetOnDoubleClick && nowSec - st.lastDownAt < 0.32 && Math.abs(localX - st.lastDownX) < 8

      st.lastDownAt = nowSec
      st.lastDownX = localX
      st.byKey = false
      st.typed = ''
      el.focus({ preventScroll: true })

      if (isDoubleClick) {
        st.lastDownAt = -10
        st.at.speed = 15
        commitValue(resolvedReset, true)
        startLoop()
        return
      }

      st.at.speed = 26
      st.dragging = true
      st.pointerId = pid
      st.pointerX = localX
      st.downX = localX
      st.moved = false
      st.off = (st.lastLayout?.handle ?? localX) - localX
      st.rush = false
      st.begunValue = currentValueRef.current
      setIsDraggingUI(true)

      try {
        el.setPointerCapture(pid)
      } catch {
        // Synthetic pointer events in headless tests may not support capture
      }

      if (isReducedMotionPreferred(el)) {
        tickEngine(0.016, true)
      } else {
        startLoop()
      }
    }

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      onPointerMove?.(e)
      const st = engineRef.current!
      const el = rootRef.current
      const pid = typeof e.pointerId === 'number' ? e.pointerId : 0
      if (!el || !st.dragging || st.pointerId !== pid) return
      const rect = el.getBoundingClientRect()
      const clientX = typeof e.clientX === 'number' ? e.clientX : rect.left + st.pointerX
      const xScale = rect.width > 0 && st.width > 0 ? st.width / rect.width : 1
      const localX = rect.width > 0 ? (clientX - rect.left) * xScale : st.pointerX
      st.pointerX = localX
      if (Math.abs(localX - st.downX) >= 3) st.moved = true
      if (isReducedMotionPreferred(el)) tickEngine(0.016, true)
      else startLoop()
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(e)
      if (disabled || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return
      const st = engineRef.current!

      if (e.key === 'Escape' && st.dragging) {
        e.preventDefault()
        commitValue(st.begunValue, false)
        endDrag(st.pointerId, true)
        return
      }
      if (st.dragging) return

      let deltaSteps: number | null = null
      let directTarget: number | null = null
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') deltaSteps = e.shiftKey ? 10 : 1
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') deltaSteps = e.shiftKey ? -10 : -1
      else if (e.key === 'PageUp') deltaSteps = 10
      else if (e.key === 'PageDown') deltaSteps = -10
      else if (e.key === 'Home') directTarget = min
      else if (e.key === 'End') directTarget = max

      if (deltaSteps !== null || directTarget !== null) {
        e.preventDefault()
        st.at.speed = 26
        st.byKey = true
        st.typed = ''
        commitValue(
          directTarget !== null ? directTarget : currentValueRef.current + deltaSteps! * step,
          true,
        )
        startLoop()
        return
      }

      if (allowNumericInput && (/^[0-9.]$/.test(e.key) || (e.key === '-' && min < 0))) {
        e.preventDefault()
        const nowSec = performance.now() / 1000
        if (nowSec - st.typedAt > 0.9) st.typed = ''
        const candidate = st.typed + e.key
        if (candidate === '-' || candidate === '.' || candidate === '-.') {
          st.typed = candidate
          st.typedAt = nowSec
          return
        }
        let parsed = Number(candidate)
        if (!Number.isFinite(parsed) || parsed > max) {
          st.typed = e.key
          parsed = Number(e.key)
        } else {
          st.typed = candidate
        }
        st.typedAt = nowSec
        if (Number.isFinite(parsed)) {
          st.at.speed = 18
          st.byKey = true
          commitValue(parsed, true)
          startLoop()
        }
      }
    }

    const spokenValue = formatSidestepValue(currentValue, step, unit, formatValue)

    const renderLayer = (
      variant: 'track' | 'fill',
      lRefs: React.MutableRefObject<Array<HTMLSpanElement | null>>,
      vRefs: React.MutableRefObject<Array<HTMLSpanElement | null>>,
      sRefs: React.MutableRefObject<Array<HTMLSpanElement | null>>,
    ) => (
      <div className={`vl-sidestep__layer vl-sidestep__layer--${variant}`}>
        {stopFractions.map((_, i) => (
          <span key={i} ref={(el) => { sRefs.current[i] = el }} className="vl-sidestep__stop" />
        ))}
        {labelChars.map((ch, i) => (
          <span key={`l-${i}`} ref={(el) => { lRefs.current[i] = el }} className="vl-sidestep__glyph">
            {ch}
          </span>
        ))}
        {valueChars.map((ch, i) => (
          <span key={`v-${i}`} ref={(el) => { vRefs.current[i] = el }} className="vl-sidestep__glyph vl-sidestep__glyph--value">
            {ch}
          </span>
        ))}
      </div>
    )

    return (
      <div
        {...restProps}
        ref={setRefs}
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={restProps['aria-label'] ?? (label || undefined)}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={currentValue}
        aria-valuetext={spokenValue}
        aria-disabled={disabled || undefined}
        data-dragging={isDraggingUI ? 'true' : undefined}
        data-disabled={disabled ? 'true' : undefined}
        className={cx(
          'vl-sidestep',
          isDraggingUI && 'vl-sidestep--dragging',
          disabled && 'vl-sidestep--disabled',
          className,
        )}
        style={{ height: `${height}px`, fontWeight, ...style }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(e) => { onPointerUp?.(e); endDrag(typeof e.pointerId === 'number' ? e.pointerId : 0, false) }}
        onPointerCancel={(e) => { onPointerCancel?.(e); endDrag(typeof e.pointerId === 'number' ? e.pointerId : 0, true) }}
        onPointerEnter={(e) => { onPointerEnter?.(e); engineRef.current!.inside = true; startLoop() }}
        onPointerLeave={(e) => { onPointerLeave?.(e); engineRef.current!.inside = false; startLoop() }}
        onFocus={(e) => {
          onFocus?.(e)
          const st = engineRef.current!
          st.focused = true
          st.byKey = performance.now() / 1000 - st.lastDownAt > 0.25
          startLoop()
        }}
        onBlur={(e) => {
          onBlur?.(e)
          const st = engineRef.current!
          st.focused = false
          st.byKey = false
          st.typed = ''
          startLoop()
        }}
        onKeyDown={handleKeyDown}
      >
        {name ? <input type="hidden" name={name} value={currentValue} disabled={disabled} /> : null}

        <div
          aria-hidden="true"
          className="vl-sidestep__measure"
          style={{ fontSize: `${Math.min(textSize, height * 0.56)}px`, fontWeight }}
        >
          <span ref={labelMeasureRef} className="vl-sidestep__measure-row">
            {labelChars.map((ch, i) => <span key={i} data-g={i}>{ch}</span>)}
          </span>
          <span ref={valueMeasureRef} className="vl-sidestep__measure-row">
            {valueChars.map((ch, i) => <span key={i} data-g={i}>{ch}</span>)}
          </span>
          <span ref={minMeasureRef} className="vl-sidestep__measure-row">{minFormatted}</span>
          <span ref={maxMeasureRef} className="vl-sidestep__measure-row">{maxFormatted}</span>
        </div>

        <div ref={ringRef} aria-hidden="true" className="vl-sidestep__ring" />

        <div ref={frameRef} aria-hidden="true" className="vl-sidestep__frame">
          {renderLayer('track', labelTrackRefs, valueTrackRefs, stopTrackRefs)}
          <div ref={fillRef} className="vl-sidestep__fill">
            {renderLayer('fill', labelFillRefs, valueFillRefs, stopFillRefs)}
          </div>
          <div ref={handleRef} className="vl-sidestep__handle" />
        </div>
      </div>
    )
  },
)

SidestepSlider.displayName = 'SidestepSlider'

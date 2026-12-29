import {
  clamp,
  computeBottomEdgeY,
  computeFillRightRadius,
  computeGlyphPose,
  computeHandleClearance,
  computeHandleGeometry,
  computeLabelGlyphX,
  computeLayout,
  computeOvershootStretch,
  computeValueGlyphX,
  createSpring,
  estimateGlyphMetrics,
  formatSidestepValue,
  isDiscreteStopsVisible,
  isSpringActive,
  normalizeValue,
  placeSpring,
  sendSpring,
  snapSidestepValue,
  stepSpring,
  updateSidestepStates,
  type GlyphMetric,
  type SidestepLayout,
  type SidestepLetterMotion,
  type SpringState,
  type WordSpringTrack,
} from './sidestepPhysics'

export interface SidestepEngineConfig {
  label: string
  unit: string
  formatValue?: (value: number) => string
  min: number
  max: number
  step: number
  resolvedReset: number
  resetOnDoubleClick: boolean
  onChange?: (value: number) => void
  onValueCommit?: (value: number) => void
  letterMotion: SidestepLetterMotion
  ripple: number
  speed: number
  height: number
  roundness: number
  textSize: number
  fontWeight: number
  gap: number
  handleWidth: number
  showStops: boolean | 'auto'
  allowNumericInput: boolean
  disabled: boolean
  isControlled: boolean
}

export interface SidestepEngineState {
  at: SpringState
  over: SpringState
  low: SpringState
  pace: SpringState
  stops: SpringState
  grip: SpringState
  hover: SpringState
  ring: SpringState
  heightS: SpringState
  roundnessS: SpringState
  textSizeS: SpringState
  gapS: SpringState
  thickS: SpringState
  labelTrack: WordSpringTrack
  valueTrack: WordSpringTrack
  width: number
  lastHandle: number
  fresh: boolean
  dragging: boolean
  pointerId: number
  pointerX: number
  downX: number
  moved: boolean
  off: number
  rush: boolean
  inside: boolean
  focused: boolean
  byKey: boolean
  begunValue: number
  lastDownAt: number
  lastDownX: number
  typed: string
  typedAt: number
  clock: number
  lastFrameAt: number
  rafId: number | null
  lastLayout: SidestepLayout | null
  renderedValueText: string
}

export interface SidestepDomRefs {
  root: HTMLDivElement | null
  frame: HTMLDivElement | null
  ring: HTMLDivElement | null
  fill: HTMLDivElement | null
  handle: HTMLDivElement | null
  labelTrack: Array<HTMLSpanElement | null>
  labelFill: Array<HTMLSpanElement | null>
  valueTrack: Array<HTMLSpanElement | null>
  valueFill: Array<HTMLSpanElement | null>
  stopTrack: Array<HTMLSpanElement | null>
  stopFill: Array<HTMLSpanElement | null>
}

export function createSidestepEngineState(params: {
  initialValue: number
  min: number
  max: number
  height: number
  roundness: number
  textSize: number
  gap: number
  handleWidth: number
  initialFormatted: string
}): SidestepEngineState {
  const norm = normalizeValue(params.initialValue, params.min, params.max)
  return {
    at: createSpring(norm, 26),
    over: createSpring(0, 20),
    low: createSpring(0, 40),
    pace: createSpring(0, 24),
    stops: createSpring(0, 26),
    grip: createSpring(0, 32),
    hover: createSpring(0, 28),
    ring: createSpring(0, 32),
    heightS: createSpring(params.height, 30),
    roundnessS: createSpring(params.roundness, 30),
    textSizeS: createSpring(params.textSize, 30),
    gapS: createSpring(params.gap, 30),
    thickS: createSpring(params.handleWidth, 30),
    labelTrack: { glyphs: [], wide: 0, springs: [], away: false },
    valueTrack: { glyphs: [], wide: 0, springs: [], away: false },
    width: 0,
    lastHandle: 0,
    fresh: true,
    dragging: false,
    pointerId: -1,
    pointerX: 0,
    downX: 0,
    moved: false,
    off: 0,
    rush: false,
    inside: false,
    focused: false,
    byKey: false,
    begunValue: params.initialValue,
    lastDownAt: -10,
    lastDownX: 0,
    typed: '',
    typedAt: -10,
    clock: 0,
    lastFrameAt: 0,
    rafId: null,
    lastLayout: null,
    renderedValueText: params.initialFormatted,
  }
}

export function isReducedMotionPreferred(el: HTMLElement | null): boolean {
  if (typeof window === 'undefined') return true
  const localMotion = el?.closest('[data-vl-motion], [data-motion]')
  const attr =
    localMotion?.getAttribute('data-vl-motion') ??
    localMotion?.getAttribute('data-motion') ??
    document.documentElement.getAttribute('data-vl-motion') ??
    document.documentElement.getAttribute('data-motion')
  if (attr === 'reduced') return true
  if (attr === 'full') return false
  return typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false
}

function getElementScaleX(el: HTMLElement, rectW: number): number {
  const layoutW = el.offsetWidth
  if (layoutW > 0 && rectW > 0 && Math.abs(rectW - layoutW) > 1) {
    return rectW / layoutW
  }
  return 1
}

export function measureGlyphSpanRow(
  rowEl: HTMLElement | null,
  text: string,
  fontSize: number,
): { glyphs: GlyphMetric[]; wide: number } {
  if (!rowEl) return estimateGlyphMetrics(text, fontSize)
  const spans = rowEl.querySelectorAll<HTMLSpanElement>('[data-g]')
  if (spans.length === 0) return { glyphs: [], wide: 0 }
  const rowRect = rowEl.getBoundingClientRect()
  if (rowRect.width <= 0.5) return estimateGlyphMetrics(text, fontSize)
  const scaleX = getElementScaleX(rowEl, rowRect.width)
  const glyphs: GlyphMetric[] = []
  for (let i = 0; i < spans.length; i += 1) {
    const sp = spans[i]
    const r = sp.getBoundingClientRect()
    glyphs.push({
      char: sp.textContent ?? '',
      x: (r.left - rowRect.left) / scaleX,
      wide: r.width / scaleX,
    })
  }
  return { glyphs, wide: rowRect.width / scaleX }
}

export function measureStringWidth(
  el: HTMLElement | null,
  text: string,
  fontSize: number,
): number {
  if (el) {
    const w = el.getBoundingClientRect().width
    if (w > 0.5) return w / getElementScaleX(el, w)
  }
  return estimateGlyphMetrics(text, fontSize).wide
}

export function paintSidestepDom(
  st: SidestepEngineState,
  p: SidestepEngineConfig,
  layout: SidestepLayout,
  refs: SidestepDomRefs,
  stopFractions: readonly number[],
  reduced: boolean,
): void {
  const frameW = Math.max(0, layout.right - layout.left)
  const topOffset = (p.height - layout.high) / 2

  if (refs.frame) {
    refs.frame.style.left = `${layout.left}px`
    refs.frame.style.top = `${topOffset}px`
    refs.frame.style.width = `${frameW}px`
    refs.frame.style.height = `${layout.high}px`
    refs.frame.style.borderRadius = `${layout.radius}px`
    refs.frame.style.fontSize = `${layout.size}px`
  }

  if (refs.ring) {
    const rx = st.ring.x
    if (rx > 0.01) {
      const offset = 1.5 + rx
      refs.ring.style.opacity = `${rx}`
      refs.ring.style.left = `${layout.left - offset}px`
      refs.ring.style.top = `${topOffset - offset}px`
      refs.ring.style.width = `${frameW + offset * 2}px`
      refs.ring.style.height = `${layout.high + offset * 2}px`
      refs.ring.style.borderRadius = `${layout.radius + offset}px`
    } else {
      refs.ring.style.opacity = '0'
    }
  }

  if (refs.fill) {
    const fillEdge = clamp(layout.edge, layout.left + 0.5, layout.right)
    const fillW = Math.max(0, fillEdge - layout.left)
    const rRight = computeFillRightRadius(layout)
    refs.fill.style.width = `${fillW}px`
    refs.fill.style.borderTopRightRadius = `${rRight}px`
    refs.fill.style.borderBottomRightRadius = `${rRight}px`
  }

  const activeMotion: SidestepLetterMotion = reduced ? 'slide' : p.letterMotion

  const lCount = st.labelTrack.glyphs.length
  for (let i = 0; i < lCount; i += 1) {
    const t = st.labelTrack.springs[i]?.x ?? 0
    const gx = computeLabelGlyphX(layout, st.labelTrack, i) - layout.left
    const pose = computeGlyphPose(gx, t, 1, activeMotion, layout.high, layout.size)
    const transform =
      pose.rotateRad !== 0 || pose.scale !== 1
        ? `translate3d(${pose.x}px, ${pose.y}px, 0) rotate(${pose.rotateRad}rad) scale(${pose.scale})`
        : `translate3d(${pose.x}px, ${pose.y}px, 0)`
    const elA = refs.labelTrack[i]
    const elB = refs.labelFill[i]
    if (elA) elA.style.transform = transform
    if (elB) elB.style.transform = transform
  }

  const vCount = st.valueTrack.glyphs.length
  for (let i = 0; i < vCount; i += 1) {
    const t = st.valueTrack.springs[vCount - 1 - i]?.x ?? 0
    const gx = computeValueGlyphX(layout, st.valueTrack, i) - layout.left
    const pose = computeGlyphPose(gx, t, -1, activeMotion, layout.high, layout.size)
    const transform =
      pose.rotateRad !== 0 || pose.scale !== 1
        ? `translate3d(${pose.x}px, ${pose.y}px, 0) rotate(${pose.rotateRad}rad) scale(${pose.scale})`
        : `translate3d(${pose.x}px, ${pose.y}px, 0)`
    const elA = refs.valueTrack[i]
    const elB = refs.valueFill[i]
    if (elA) elA.style.transform = transform
    if (elB) elB.style.transform = transform
  }

  const stopsVis = st.stops.x
  const travel = Math.max(0, layout.right - layout.left - 2 * layout.inset)
  const dotR = 1.6 * stopsVis
  const d = dotR * 2
  for (let i = 0; i < stopFractions.length; i += 1) {
    const sx = layout.left + layout.inset + stopFractions[i] * travel
    const sy = computeBottomEdgeY(layout, sx)
    const tx = sx - layout.left - dotR
    const ty = sy - dotR
    const elA = refs.stopTrack[i]
    const elB = refs.stopFill[i]
    if (elA) {
      elA.style.opacity = stopsVis > 0.01 ? `${0.3 * stopsVis}` : '0'
      elA.style.width = `${d}px`
      elA.style.height = `${d}px`
      elA.style.transform = `translate3d(${tx}px, ${ty}px, 0)`
    }
    if (elB) {
      elB.style.opacity = stopsVis > 0.01 ? `${0.5 * stopsVis}` : '0'
      elB.style.width = `${d}px`
      elB.style.height = `${d}px`
      elB.style.transform = `translate3d(${tx}px, ${ty}px, 0)`
    }
  }

  if (refs.handle) {
    const hg = computeHandleGeometry(layout, st.low.x, st.hover.x, st.grip.x, st.pace.x)
    refs.handle.style.transform = `translate3d(${hg.x}px, ${hg.top}px, 0)`
    refs.handle.style.width = `${hg.width}px`
    refs.handle.style.height = `${hg.height}px`
    refs.handle.style.borderRadius = `${hg.radius}px`
    refs.handle.style.opacity = `${hg.opacity}`
  }
}

export function stepSidestepEngine(params: {
  st: SidestepEngineState
  p: SidestepEngineConfig
  currentValue: number
  dt: number
  reduced: boolean
  stopFractions: readonly number[]
  refs: SidestepDomRefs
  commitValue: (raw: number, fireCommit: boolean) => number
  onDisplayValueChange: (text: string) => void
  onMetricsScaleChange: () => void
}): boolean {
  const { st, p, dt, reduced } = params
  const pace0 = clamp(p.speed / 100, 0.1, 4)

  const prevTextSize = st.textSizeS.x
  const prevHeight = st.heightS.x
  const propPairs: Array<[SpringState, number]> = [
    [st.heightS, p.height],
    [st.roundnessS, p.roundness],
    [st.textSizeS, p.textSize],
    [st.gapS, p.gap],
    [st.thickS, p.handleWidth],
  ]
  for (const [sp, target] of propPairs) {
    if (st.fresh || reduced) placeSpring(sp, target)
    else {
      sendSpring(sp, target)
      stepSpring(sp, dt)
    }
  }
  if (
    Math.abs(st.textSizeS.x - prevTextSize) > 0.01 ||
    Math.abs(st.heightS.x - prevHeight) > 0.01
  ) {
    params.onMetricsScaleChange()
  }

  const discrete = isDiscreteStopsVisible(p.min, p.max, p.step, st.width, p.showStops)
  let activeVal = params.currentValue

  if (st.dragging) {
    if (Math.abs(st.off) > 22 || st.rush) {
      st.rush = true
      st.off = reduced ? 0 : st.off * Math.exp(-24 * dt)
    }
    const preLayout = computeLayout({
      width: st.width,
      overX: 0,
      heightX: st.heightS.x,
      roundnessX: st.roundnessS.x,
      thickX: st.thickS.x,
      gapX: st.gapS.x,
      textSizeX: st.textSizeS.x,
      atX: st.at.x,
      labelWide: st.labelTrack.wide,
      valueWide: st.valueTrack.wide,
    })
    const travel = Math.max(1, preLayout.width - 2 * preLayout.inset)
    const rawNorm = (st.pointerX + st.off - preLayout.inset) / travel
    const clampedNorm = clamp(rawNorm, 0, 1)
    activeVal = params.commitValue(p.min + clampedNorm * (p.max - p.min), false)

    if (!discrete) {
      placeSpring(st.at, clampedNorm)
    } else {
      const snappedNorm = normalizeValue(activeVal, p.min, p.max)
      sendSpring(st.at, snappedNorm + (clampedNorm - snappedNorm) * 0.22)
      st.at.speed = 46
      if (reduced) placeSpring(st.at, snappedNorm)
      else stepSpring(st.at, dt)
    }

    if (reduced) placeSpring(st.over, 0)
    else placeSpring(st.over, computeOvershootStretch((rawNorm - clampedNorm) * travel))
  } else {
    sendSpring(st.over, 0)
    if (reduced || st.fresh) placeSpring(st.over, 0)
    else stepSpring(st.over, dt)

    const targetNorm = normalizeValue(activeVal, p.min, p.max)
    sendSpring(st.at, targetNorm)
    if (st.fresh || reduced) placeSpring(st.at, targetNorm)
    else stepSpring(st.at, dt)
  }

  // Rolling value readout during smooth non-drag spring glides
  let shownVal = activeVal
  if (!st.dragging && !reduced && p.max > p.min) {
    const atVal = p.min + st.at.x * (p.max - p.min)
    if (Math.abs(activeVal - atVal) > Math.max(0.0001, p.step)) {
      shownVal = snapSidestepValue(atVal, p.min, p.max, p.step)
    }
  }
  const nextFormatted = formatSidestepValue(shownVal, p.step, p.unit, p.formatValue)
  if (nextFormatted !== st.renderedValueText) {
    st.renderedValueText = nextFormatted
    params.onDisplayValueChange(nextFormatted)
  }

  const layout = computeLayout({
    width: st.width,
    overX: st.over.x,
    heightX: st.heightS.x,
    roundnessX: st.roundnessS.x,
    thickX: st.thickS.x,
    gapX: st.gapS.x,
    textSizeX: st.textSizeS.x,
    atX: st.at.x,
    labelWide: st.labelTrack.wide,
    valueWide: st.valueTrack.wide,
  })

  updateSidestepStates(
    layout,
    st.labelTrack,
    st.valueTrack,
    reduced || st.fresh,
    st.low.x,
    pace0,
    p.ripple,
  )

  for (const s of st.labelTrack.springs) {
    s.speed = 22 * pace0
    if (reduced || st.fresh) placeSpring(s, s.next ?? s.to)
    else stepSpring(s, dt)
  }
  for (const s of st.valueTrack.springs) {
    s.speed = 22 * pace0
    if (reduced || st.fresh) placeSpring(s, s.next ?? s.to)
    else stepSpring(s, dt)
  }

  const activeMotion: SidestepLetterMotion = reduced ? 'slide' : p.letterMotion
  const { minClear, crossing } = computeHandleClearance(
    layout,
    st.labelTrack,
    st.valueTrack,
    activeMotion,
  )
  const shouldDuck = crossing || minClear < layout.gap * 0.7
  st.low.speed = shouldDuck ? 62 : 24 * Math.sqrt(pace0)
  sendSpring(st.low, shouldDuck ? 1 : 0)
  if (reduced || st.fresh) {
    placeSpring(st.low, shouldDuck ? 1 : 0)
  } else {
    stepSpring(st.low, dt)
    const lo = Math.min(2, layout.gap * 0.3)
    const floor = 1 - clamp((minClear - lo) / Math.max(1, layout.gap * 0.6 - lo), 0, 1)
    if (st.low.x < floor) {
      st.low.x = floor
      st.low.v = 0
    }
  }

  const handleVelocity = st.fresh || dt <= 0 ? 0 : Math.abs(layout.handle - st.lastHandle) / dt
  st.lastHandle = layout.handle
  sendSpring(st.pace, reduced ? 0 : clamp(handleVelocity / 1600, 0, 1))
  if (reduced || st.fresh) placeSpring(st.pace, 0)
  else stepSpring(st.pace, dt)

  sendSpring(st.stops, discrete ? 1 : 0)
  sendSpring(st.ring, st.focused && st.byKey ? 1 : 0)
  sendSpring(st.grip, st.dragging ? 1 : 0)
  sendSpring(st.hover, !p.disabled && (st.inside || st.dragging) ? 1 : 0)

  for (const sp of [st.stops, st.ring, st.grip, st.hover]) {
    if (reduced || st.fresh) placeSpring(sp, sp.next ?? sp.to)
    else stepSpring(sp, dt)
  }

  st.fresh = false
  st.lastLayout = layout
  paintSidestepDom(st, p, layout, params.refs, params.stopFractions, reduced)

  if (st.dragging) return true
  const allSprings = [
    st.at,
    st.over,
    st.low,
    st.pace,
    st.stops,
    st.grip,
    st.hover,
    st.ring,
    st.heightS,
    st.roundnessS,
    st.textSizeS,
    st.gapS,
    st.thickS,
    ...st.labelTrack.springs,
    ...st.valueTrack.springs,
  ]
  return allSprings.some(isSpringActive)
}

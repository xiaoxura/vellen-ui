/**
 * Pure physics, spring kinematics, and layout geometry for SidestepSlider.
 * Zero DOM or React dependencies so every formula is deterministic and directly testable.
 */

export type SidestepLetterMotion = 'slide' | 'hop' | 'roll'

export interface SpringState {
  x: number
  v: number
  to: number
  speed: number
  soon: number
  next: number | null
}

export interface GlyphMetric {
  char: string
  x: number
  wide: number
}

export interface WordSpringTrack {
  glyphs: GlyphMetric[]
  wide: number
  springs: SpringState[]
  away: boolean
}

export interface SidestepLayout {
  width: number
  left: number
  right: number
  high: number
  radius: number
  thick: number
  inset: number
  pad: number
  gap: number
  size: number
  handle: number
  edge: number
  labelWide: number
  valueWide: number
  labelHome: number
  labelAway: number
  valueHome: number
  valueAway: number
}

export interface HandleGeometry {
  x: number
  top: number
  bottom: number
  width: number
  height: number
  radius: number
  opacity: number
}

export interface GlyphPose {
  x: number
  y: number
  rotateRad: number
  scale: number
}

export function clamp(val: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, val))
}

export function mix(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

export function smoothstep(t: number): number {
  const u = clamp(t, 0, 1)
  return u * u * (3 - 2 * u)
}

export function createSpring(initial: number, speed: number): SpringState {
  return { x: initial, v: 0, to: initial, speed, soon: 0, next: null }
}

export function sendSpring(s: SpringState, target: number, delay = 0): void {
  if (delay > 0) {
    s.next = target
    s.soon = delay
    return
  }
  s.to = target
  s.next = null
  s.soon = 0
}

export function placeSpring(s: SpringState, value: number): void {
  s.x = value
  s.to = value
  s.v = 0
  s.next = null
  s.soon = 0
}

function stepSpringCore(s: SpringState, dt: number): void {
  if (dt <= 0) return
  const dx = s.x - s.to
  if (Math.abs(dx) < 0.0005 && Math.abs(s.v) < 0.005) {
    s.x = s.to
    s.v = 0
    return
  }
  const w = s.speed
  const k = s.v + w * dx
  const e = Math.exp(-w * dt)
  s.x = s.to + (dx + k * dt) * e
  s.v = (s.v - w * k * dt) * e
}

export function stepSpring(s: SpringState, dt: number): void {
  if (s.next !== null) {
    if (dt < s.soon) {
      s.soon -= dt
      stepSpringCore(s, dt)
      return
    }
    const wait = s.soon
    stepSpringCore(s, wait)
    s.to = s.next
    s.next = null
    s.soon = 0
    stepSpringCore(s, dt - wait)
    return
  }
  stepSpringCore(s, dt)
}

export function isSpringActive(s: SpringState): boolean {
  return s.next !== null || Math.abs(s.x - s.to) >= 0.0005 || Math.abs(s.v) >= 0.005
}

export function snapSidestepValue(raw: number, min: number, max: number, step: number): number {
  const safeMin = Number.isFinite(min) ? min : 0
  const safeMax = Number.isFinite(max) && max >= safeMin ? max : safeMin
  const safeStep = Math.max(0.0001, Number.isFinite(step) && step > 0 ? step : 1)
  const snapped = safeMin + Math.floor((raw - safeMin) / safeStep + 0.5) * safeStep
  const clamped = clamp(snapped, safeMin, safeMax)
  return Math.floor(clamped * 10000 + 0.5) / 10000
}

export function normalizeValue(val: number, min: number, max: number): number {
  if (max <= min) return 0
  return clamp((val - min) / (max - min), 0, 1)
}

export function formatSidestepValue(
  val: number,
  step: number,
  unit: string,
  formatValue?: (value: number) => string,
): string {
  if (formatValue) return formatValue(val)
  const safeStep = Math.max(0.0001, Number.isFinite(step) && step > 0 ? step : 1)
  let decimals = 2
  if (Math.abs(safeStep % 1) < 1e-6) decimals = 0
  else if (Math.abs((safeStep * 10) % 1) < 1e-5) decimals = 1
  const sign = val < 0 ? '−' : ''
  const absFormatted = Math.abs(val).toFixed(decimals)
  return `${sign}${absFormatted}${unit}`
}

export function isDiscreteStopsVisible(
  min: number,
  max: number,
  step: number,
  width: number,
  showStops: boolean | 'auto',
): boolean {
  if (showStops === false) return false
  const span = max - min
  if (span <= 0 || step <= 0 || width <= 0) return false
  const pxPerStep = (step / span) * width
  if (showStops === true) return pxPerStep >= 10
  return pxPerStep >= 36
}

export function splitGraphemes(text: string): string[] {
  if (!text) return []
  const IntlAny = Intl as unknown as {
    Segmenter?: new (
      locale?: string,
      options?: { granularity: 'grapheme' },
    ) => { segment(input: string): Iterable<{ segment: string }> }
  }
  if (typeof IntlAny?.Segmenter === 'function') {
    const seg = new IntlAny.Segmenter(undefined, { granularity: 'grapheme' })
    const out: string[] = []
    for (const part of seg.segment(text)) out.push(part.segment)
    return out
  }
  return Array.from(text)
}

function isWideCharacter(ch: string): boolean {
  const cp = ch.codePointAt(0) ?? 0
  return (
    (cp >= 0x2e80 && cp <= 0x9fff) ||
    (cp >= 0xac00 && cp <= 0xd7af) ||
    (cp >= 0xf900 && cp <= 0xfaff) ||
    (cp >= 0xff00 && cp <= 0xff60) ||
    cp >= 0x1f300
  )
}

export function estimateGlyphMetrics(text: string, fontSize: number): {
  glyphs: GlyphMetric[]
  wide: number
} {
  const chars = splitGraphemes(text)
  const glyphs: GlyphMetric[] = []
  let cursor = 0
  for (const ch of chars) {
    let w = fontSize * 0.56
    if (ch === ' ') w = fontSize * 0.28
    else if (ch === '.' || ch === ',' || ch === ':' || ch === 'i' || ch === 'l' || ch === 'I') {
      w = fontSize * 0.28
    } else if (ch === 'm' || ch === 'w' || ch === 'M' || ch === 'W' || ch === '%') {
      w = fontSize * 0.82
    } else if (isWideCharacter(ch)) {
      w = fontSize * 0.96
    }
    glyphs.push({ char: ch, x: cursor, wide: w })
    cursor += w
  }
  return { glyphs, wide: cursor }
}

export function syncWordSprings(
  track: WordSpringTrack,
  glyphs: GlyphMetric[],
  wide: number,
  speed: number,
): void {
  track.glyphs = glyphs
  track.wide = wide
  while (track.springs.length < glyphs.length) {
    track.springs.push(createSpring(track.away ? 1 : 0, speed))
  }
  while (track.springs.length > glyphs.length) {
    track.springs.pop()
  }
}

export function isWordSettledHome(track: WordSpringTrack): boolean {
  for (const s of track.springs) {
    if (s.x > 0.06) return false
  }
  return !track.away
}

export function triggerWordSidestep(
  track: WordSpringTrack,
  away: boolean,
  reverse: boolean,
  instant: boolean,
  handleLowX: number,
  pace0: number,
  rippleMs: number,
): void {
  track.away = away
  const leadDelay = handleLowX > 0.5 ? 0 : 0.035 / pace0
  const rippleSec = Math.max(0, rippleMs) / 1000
  const count = track.springs.length
  const target = away ? 1 : 0
  for (let i = 0; i < count; i += 1) {
    const s = track.springs[i]
    if (instant) {
      placeSpring(s, target)
    } else {
      const order = reverse ? count - 1 - i : i
      sendSpring(s, target, leadDelay + order * rippleSec)
    }
  }
}

export function computeLayout(params: {
  width: number
  overX: number
  heightX: number
  roundnessX: number
  thickX: number
  gapX: number
  textSizeX: number
  atX: number
  labelWide: number
  valueWide: number
}): SidestepLayout {
  const width = Math.max(0, params.width)
  const left = Math.min(0, params.overX)
  const right = width + Math.max(0, params.overX)
  const high = Math.max(24, params.heightX * (1 - 0.004 * Math.abs(params.overX)))
  const roundFrac = clamp(params.roundnessX / 100, 0, 1)
  const radius = (high / 2) * roundFrac
  const thick = Math.max(1, params.thickX)
  const inset = Math.max(clamp(high * 0.17, 10, 18), thick / 2 + 8)
  const pad = high * (0.25 + 0.1 * roundFrac)
  const gap = Math.max(0, params.gapX)
  const size = Math.min(params.textSizeX, high * 0.56)
  const travel = Math.max(0, right - left - 2 * inset)
  const handle = left + inset + params.atX * travel
  const edge = handle + inset

  const labelWide = params.labelWide
  const valueWide = params.valueWide
  const labelHome = left + pad
  const valueHome = right - pad

  const valueAway = clamp(
    handle - thick / 2 - gap,
    Math.min(valueHome, labelHome + labelWide + gap + valueWide),
    valueHome,
  )

  const labelAway = Math.max(
    labelHome,
    Math.min(edge, valueHome - valueWide - labelWide - 2 * gap) + gap,
  )

  return {
    width,
    left,
    right,
    high,
    radius,
    thick,
    inset,
    pad,
    gap,
    size,
    handle,
    edge,
    labelWide,
    valueWide,
    labelHome,
    labelAway,
    valueHome,
    valueAway,
  }
}

export function computeMaxLabelBudget(
  layout: SidestepLayout,
  maxValueWide: number,
): number {
  return (
    layout.width -
    2 * layout.pad -
    3 * layout.gap -
    layout.inset -
    layout.thick / 2 -
    2 * maxValueWide
  )
}

export function fitLabelToBudget(label: string, budget: number, fontSize: number): string {
  if (!label) return ''
  if (budget <= fontSize * 1.1) return label
  if (estimateGlyphMetrics(label, fontSize).wide <= budget) return label
  const chars = splitGraphemes(label)
  for (let len = chars.length - 1; len >= 1; len -= 1) {
    const candidate = `${chars.slice(0, len).join('').replace(/[\s,]+$/, '')}…`
    if (estimateGlyphMetrics(candidate, fontSize).wide <= budget) return candidate
  }
  return '…'
}

export function updateSidestepStates(
  layout: SidestepLayout,
  labelTrack: WordSpringTrack,
  valueTrack: WordSpringTrack,
  instant: boolean,
  handleLowX: number,
  pace0: number,
  rippleMs: number,
): void {
  const labelClear =
    layout.handle - layout.thick / 2 - layout.gap - (layout.labelHome + layout.labelWide)
  const labelAwayRoom =
    layout.valueHome - layout.valueWide - layout.labelWide - 2 * layout.gap - layout.edge

  if (labelTrack.away) {
    if (labelClear >= 4 || labelAwayRoom < 0) {
      triggerWordSidestep(labelTrack, false, false, instant, handleLowX, pace0, rippleMs)
    }
  } else if (labelClear < 0 && labelAwayRoom >= 4 && isWordSettledHome(valueTrack)) {
    triggerWordSidestep(labelTrack, true, true, instant, handleLowX, pace0, rippleMs)
  }

  const valueClear = layout.valueHome - layout.valueWide - (layout.edge + layout.gap)
  if (valueTrack.away) {
    if (valueClear >= 4) {
      triggerWordSidestep(valueTrack, false, false, instant, handleLowX, pace0, rippleMs)
    }
  } else if (valueClear < 0 && isWordSettledHome(labelTrack)) {
    triggerWordSidestep(valueTrack, true, true, instant, handleLowX, pace0, rippleMs)
  }
}

export function computeLabelGlyphX(
  layout: SidestepLayout,
  labelTrack: WordSpringTrack,
  glyphIndex: number,
): number {
  const glyph = labelTrack.glyphs[glyphIndex]
  const spring = labelTrack.springs[glyphIndex]
  const t = spring ? spring.x : 0
  return mix(layout.labelHome, layout.labelAway, t) + glyph.x
}

export function computeValueGlyphX(
  layout: SidestepLayout,
  valueTrack: WordSpringTrack,
  glyphIndex: number,
): number {
  const count = valueTrack.glyphs.length
  const glyph = valueTrack.glyphs[glyphIndex]
  const spring = valueTrack.springs[count - 1 - glyphIndex]
  const t = spring ? spring.x : 0
  return mix(layout.valueHome, layout.valueAway, t) - (valueTrack.wide - glyph.x)
}

export function computeGlyphPose(
  x: number,
  t: number,
  dir: 1 | -1,
  letterMotion: SidestepLetterMotion,
  high: number,
  size: number,
  capRatio = 0.727,
): GlyphPose {
  const arc = Math.sin(Math.PI * clamp(t, 0, 1))
  if (letterMotion === 'slide' || arc < 0.001) {
    return { x, y: 0, rotateRad: 0, scale: 1 }
  }
  if (letterMotion === 'hop') {
    const capH = capRatio * size
    const room = Math.max(0, high / 2 - capH / 2 - 6)
    const hop = Math.min(room, 0.7 * size)
    return { x, y: -arc * hop, rotateRad: 0, scale: 1 }
  }
  // roll
  return {
    x,
    y: 0,
    rotateRad: dir * 2 * Math.PI * t,
    scale: 1 - 0.14 * arc,
  }
}

export function computeHandleClearance(
  layout: SidestepLayout,
  labelTrack: WordSpringTrack,
  valueTrack: WordSpringTrack,
  letterMotion: SidestepLetterMotion,
): { minClear: number; crossing: boolean } {
  const hLeft = layout.handle - layout.thick / 2
  const hRight = layout.handle + layout.thick / 2
  const isRoll = letterMotion === 'roll'
  let minClear = Infinity
  let crossing = false

  const checkGlyph = (gx: number, gwide: number, expectRight: boolean, t: number) => {
    const extra = isRoll ? 0.5 * layout.size * Math.sin(Math.PI * clamp(t, 0, 1)) : 0
    const clear = Math.max(gx - hRight, hLeft - (gx + gwide)) - extra
    if (clear < minClear) minClear = clear
    const center = gx + gwide / 2
    if ((center > layout.handle) !== expectRight) {
      crossing = true
    }
  }

  for (let i = 0; i < labelTrack.glyphs.length; i += 1) {
    const gx = computeLabelGlyphX(layout, labelTrack, i)
    const t = labelTrack.springs[i]?.x ?? 0
    checkGlyph(gx, labelTrack.glyphs[i].wide, labelTrack.away, t)
  }

  const vCount = valueTrack.glyphs.length
  for (let i = 0; i < vCount; i += 1) {
    const gx = computeValueGlyphX(layout, valueTrack, i)
    const t = valueTrack.springs[vCount - 1 - i]?.x ?? 0
    checkGlyph(gx, valueTrack.glyphs[i].wide, !valueTrack.away, t)
  }

  return { minClear, crossing }
}

export function computeBottomEdgeY(layout: SidestepLayout, x: number): number {
  const bottomInset = clamp(layout.high * 0.1, 4.5, 9)
  const r = layout.radius
  const distFromEnd = Math.min(x - layout.left, layout.right - x)
  if (distFromEnd < r && bottomInset < r) {
    const innerR = r - bottomInset
    const dx = r - distFromEnd
    const dy = Math.sqrt(Math.max(0, innerR * innerR - dx * dx))
    return layout.high - r + dy
  }
  return layout.high - bottomInset
}

export function computeHandleGeometry(
  layout: SidestepLayout,
  lowX: number,
  hoverX: number,
  gripX: number,
  paceX: number,
): HandleGeometry {
  const s = smoothstep(lowX)
  const halfH = layout.high * (0.2 + 0.02 * hoverX + 0.03 * gripX)
  const dot = clamp(layout.high * 0.068, 4, 7)
  const cy = layout.high / 2
  const bottomY = computeBottomEdgeY(layout, layout.handle)
  const top = mix(cy - halfH, bottomY - dot / 2, s)
  const bottom = mix(cy + halfH, bottomY + dot / 2, Math.min(1, 1.5 * s))
  const distFromEdge = Math.max(
    0,
    Math.min(layout.handle - layout.left, layout.right - layout.handle) - layout.inset,
  )
  const restW = layout.thick * (1 + 0.12 * hoverX)
  const duckW = dot + Math.min(16 * paceX, 0.5 * distFromEdge) * s
  const width = mix(restW, duckW, s)
  const height = Math.max(dot, bottom - top)
  return {
    x: layout.handle - layout.left - width / 2,
    top,
    bottom,
    width,
    height,
    radius: Math.min(width, height) / 2,
    opacity: 0.85 + 0.15 * hoverX,
  }
}

export function computeFillRightRadius(layout: SidestepLayout): number {
  const edge = clamp(layout.edge, layout.left + 0.5, layout.right)
  if (layout.radius < 0.5) return 0
  return clamp(
    Math.min(4, edge - layout.left - layout.radius, layout.right - layout.radius - edge),
    0,
    4,
  )
}

export function computeInteriorStops(
  min: number,
  max: number,
  step: number,
): number[] {
  const span = max - min
  if (span <= 0 || step <= 0) return []
  const count = Math.ceil(span / step - 0.0001) - 1
  if (count <= 0 || count > 40) return []
  const out: number[] = []
  for (let i = 1; i <= count; i += 1) {
    out.push((i * step) / span)
  }
  return out
}

export function computeOvershootStretch(overshootPx: number): number {
  const mag = 9 * (1 - Math.exp(-Math.abs(overshootPx) / 90))
  return overshootPx < 0 ? -mag : mag
}

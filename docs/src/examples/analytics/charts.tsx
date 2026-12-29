import { useEffect, useId, useMemo, useRef, useState } from 'react'
import {
  formatCompactCurrency,
  formatCurrency,
  formatNumber,
  type ChannelId,
  type ChannelMetric,
  type MetricKey,
  type TrendPoint,
} from './data'

/** Measures a chart wrapper width so SVG coordinates stay 1:1 with pixels (no stretched text) */
export function useChartWidth(fallback = 620) {
  const ref = useRef<HTMLDivElement | null>(null)
  const [width, setWidth] = useState(fallback)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => {
      if (el.clientWidth > 0) setWidth(el.clientWidth)
    }
    update()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  return { ref, width }
}

/** Tiny KPI sparkline with soft gradient fill */
export function Sparkline({ values, tone }: { values: readonly number[]; tone: 'up' | 'down' }) {
  const gradId = useId()
  const w = 92
  const h = 34
  const padY = 4

  const { linePath, areaPath, lastX, lastY } = useMemo(() => {
    if (values.length < 2) return { linePath: '', areaPath: '', lastX: 0, lastY: 0 }
    const min = Math.min(...values)
    const max = Math.max(...values)
    const span = max - min || 1
    const coords = values.map((v, i) => [
      (i / (values.length - 1)) * (w - 6) + 3,
      h - padY - ((v - min) / span) * (h - padY * 2),
    ] as const)
    const line = coords
      .map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`)
      .join(' ')
    const area = `${line} L${coords[coords.length - 1][0].toFixed(1)},${h} L${coords[0][0].toFixed(1)},${h} Z`
    return { linePath: line, areaPath: area, lastX: coords[coords.length - 1][0], lastY: coords[coords.length - 1][1] }
  }, [values])

  return (
    <svg className={`an-spark an-spark--${tone}`} viewBox={`0 0 ${w} ${h}`} width={w} height={h} aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.22" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#${gradId})`} />
      <path d={linePath} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={lastX} cy={lastY} r="2.6" fill="currentColor" />
    </svg>
  )
}

function buildSmoothPath(pts: ReadonlyArray<readonly [number, number]>): string {
  if (pts.length === 0) return ''
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i]
    const [x1, y1] = pts[i + 1]
    const cx = (x0 + x1) / 2
    d += ` C${cx.toFixed(1)},${y0.toFixed(1)} ${cx.toFixed(1)},${y1.toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)}`
  }
  return d
}

/** Main Revenue / Orders area+line chart with hover crosshair & keyboard focus navigation */
export function RevenueChart({
  data,
  metric,
  compareLabel,
}: {
  data: readonly TrendPoint[]
  metric: MetricKey
  compareLabel: string
}) {
  const { ref, width } = useChartWidth(600)
  const [hoverIdx, setHoverIdx] = useState<number | null>(null)
  const areaGradId = useId()

  const height = 248
  const pad = { top: 14, right: 14, bottom: 28, left: 54 }
  const plotW = Math.max(120, width - pad.left - pad.right)
  const plotH = height - pad.top - pad.bottom

  const values = useMemo(
    () =>
      data.map((p) => ({
        cur: metric === 'revenue' ? p.revenue : p.orders,
        prev: metric === 'revenue' ? p.prevRevenue : p.prevOrders,
      })),
    [data, metric],
  )

  const maxVal = useMemo(() => {
    const raw = Math.max(1, ...values.flatMap((v) => [v.cur, v.prev]))
    const mag = Math.pow(10, Math.floor(Math.log10(raw)))
    return Math.ceil((raw * 1.12) / mag) * mag
  }, [values])

  const yTicks = useMemo(() => [0, 0.25, 0.5, 0.75, 1].map((t) => maxVal * t), [maxVal])
  const toX = (i: number) => (data.length <= 1 ? pad.left + plotW / 2 : pad.left + (i / (data.length - 1)) * plotW)
  const toY = (v: number) => pad.top + plotH - (v / maxVal) * plotH

  const curPts = values.map((v, i) => [toX(i), toY(v.cur)] as const)
  const prevPts = values.map((v, i) => [toX(i), toY(v.prev)] as const)
  const curLine = buildSmoothPath(curPts)
  const prevLine = buildSmoothPath(prevPts)
  const areaPath =
    curPts.length > 0
      ? `${curLine} L${curPts[curPts.length - 1][0].toFixed(1)},${(pad.top + plotH).toFixed(1)} L${curPts[0][0].toFixed(1)},${(pad.top + plotH).toFixed(1)} Z`
      : ''

  const xLabelIndices = useMemo(() => {
    const count = data.length
    if (count <= 7) return data.map((_, i) => i)
    const maxLabels = width < 420 ? 4 : 6
    const step = Math.ceil((count - 1) / (maxLabels - 1))
    const list: number[] = []
    for (let i = 0; i < count; i += step) list.push(i)
    if (list[list.length - 1] !== count - 1) list.push(count - 1)
    return list
  }, [data, width])

  const activePoint = hoverIdx !== null ? data[hoverIdx] : null
  const activeVals = hoverIdx !== null ? values[hoverIdx] : null
  const activeDelta =
    activeVals && activeVals.prev > 0
      ? Number((((activeVals.cur - activeVals.prev) / activeVals.prev) * 100).toFixed(1))
      : 0
  const activeX = hoverIdx !== null ? toX(hoverIdx) : 0
  const tipFlipLeft = activeX > width * 0.62

  return (
    <div
      ref={ref}
      className="an-chart vl-focusable"
      tabIndex={0}
      role="img"
      aria-label={`${metric === 'revenue' ? '收入' : '订单'}趋势折线图，使用左右方向键逐点查看`}
      onMouseMove={(e) => {
        const relX = e.clientX - e.currentTarget.getBoundingClientRect().left - pad.left
        const ratio = Math.max(0, Math.min(1, relX / plotW))
        setHoverIdx(Math.round(ratio * (data.length - 1)))
      }}
      onMouseLeave={() => setHoverIdx(null)}
      onBlur={() => setHoverIdx(null)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault()
          setHoverIdx((p) => (p === null ? 0 : Math.min(data.length - 1, p + 1)))
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault()
          setHoverIdx((p) => (p === null ? data.length - 1 : Math.max(0, p - 1)))
        } else if (e.key === 'Home') {
          e.preventDefault()
          setHoverIdx(0)
        } else if (e.key === 'End') {
          e.preventDefault()
          setHoverIdx(data.length - 1)
        } else if (e.key === 'Escape') {
          setHoverIdx(null)
        }
      }}
    >
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
        <defs>
          <linearGradient id={areaGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--vl-accent)" stopOpacity="0.18" />
            <stop offset="100%" stopColor="var(--vl-accent)" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {yTicks.map((tick, idx) => {
          const y = toY(tick)
          return (
            <g key={idx}>
              <line x1={pad.left} y1={y} x2={width - pad.right} y2={y} className={idx === 0 ? 'an-axis' : 'an-grid'} />
              <text x={pad.left - 10} y={y + 4} textAnchor="end" className="an-chart__tick">
                {metric === 'revenue' ? formatCompactCurrency(tick) : formatNumber(tick)}
              </text>
            </g>
          )
        })}

        {xLabelIndices.map((idx) => (
          <text
            key={idx}
            x={toX(idx)}
            y={height - 6}
            textAnchor={idx === 0 ? 'start' : idx === data.length - 1 ? 'end' : 'middle'}
            className="an-chart__tick"
          >
            {data[idx].shortLabel}
          </text>
        ))}

        <path d={areaPath} fill={`url(#${areaGradId})`} />
        <path d={prevLine} className="an-line-compare" />
        <path d={curLine} className="an-line-primary" />

        {hoverIdx !== null && activeVals && (
          <g>
            <line x1={activeX} y1={pad.top} x2={activeX} y2={pad.top + plotH} className="an-crosshair" />
            <circle cx={activeX} cy={toY(activeVals.prev)} r={3.5} className="an-dot-compare" />
            <circle cx={activeX} cy={toY(activeVals.cur)} r={5} className="an-dot-primary" />
          </g>
        )}
      </svg>

      {activePoint && activeVals && (
        <div
          className="an-tip"
          style={{
            top: 12,
            left: tipFlipLeft ? Math.max(pad.left, activeX - 186) : Math.min(width - 182, activeX + 14),
          }}
        >
          <div className="an-tip__title">{activePoint.date}</div>
          <div className="an-tip__row">
            <span className="an-tip__key"><i className="an-swatch an-swatch--accent" />本周期</span>
            <b>{metric === 'revenue' ? formatCurrency(activeVals.cur) : `${formatNumber(activeVals.cur)} 单`}</b>
          </div>
          <div className="an-tip__row">
            <span className="an-tip__key"><i className="an-swatch an-swatch--muted" />{compareLabel}</span>
            <b>{metric === 'revenue' ? formatCurrency(activeVals.prev) : `${formatNumber(activeVals.prev)} 单`}</b>
          </div>
          <div className="an-tip__row an-tip__row--foot">
            <span>环比变化</span>
            <span className={`an-tip__delta ${activeDelta >= 0 ? 'is-up' : 'is-down'}`}>
              {activeDelta >= 0 ? '+' : ''}{activeDelta}%
            </span>
          </div>
        </div>
      )}
    </div>
  )
}

/** Donut chart with interactive channel breakdown */
export function ChannelDonut({ channels }: { channels: readonly ChannelMetric[] }) {
  const [activeId, setActiveId] = useState<ChannelId | null>(null)
  const totalRevenue = useMemo(() => channels.reduce((s, c) => s + c.revenue, 0), [channels])
  const activeChannel = channels.find((c) => c.id === activeId) ?? null

  const size = 164
  const r = 62
  const strokeW = 20
  const circ = 2 * Math.PI * r

  const segments = useMemo(() => {
    let offset = 0
    return channels.map((ch) => {
      const frac = totalRevenue > 0 ? ch.revenue / totalRevenue : 0
      const len = Math.max(0, frac * circ - 3)
      const dashOffset = -offset
      offset += frac * circ
      return { ch, len, dashOffset }
    })
  }, [channels, totalRevenue, circ])

  return (
    <div className="an-donut-wrap">
      <div className="an-donut" style={{ width: size, height: size }}>
        <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} aria-hidden="true">
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--vl-fill)" strokeWidth={strokeW} />
          {segments.map(({ ch, len, dashOffset }) => {
            const dimmed = activeId !== null && activeId !== ch.id
            return (
              <circle
                key={ch.id}
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke={`var(--an-ch-${ch.id})`}
                strokeWidth={activeId === ch.id ? strokeW + 3 : strokeW}
                strokeDasharray={`${len} ${circ}`}
                strokeDashoffset={dashOffset}
                className="an-donut__seg"
                style={{ opacity: dimmed ? 0.35 : 1 }}
                onMouseEnter={() => setActiveId(ch.id)}
                onMouseLeave={() => setActiveId(null)}
              />
            )
          })}
        </svg>
        <div className="an-donut__center">
          <span className="an-donut__label">{activeChannel ? activeChannel.name : '总收入'}</span>
          <strong className="an-donut__val app-num">
            {activeChannel ? `${activeChannel.share}%` : formatCompactCurrency(totalRevenue)}
          </strong>
        </div>
      </div>

      <ul className="an-donut-legend" aria-label="各渠道占比">
        {channels.map((ch) => (
          <li key={ch.id}>
            <button
              type="button"
              className="an-donut-row vl-focusable"
              data-active={activeId === ch.id ? 'true' : undefined}
              onMouseEnter={() => setActiveId(ch.id)}
              onMouseLeave={() => setActiveId(null)}
              onFocus={() => setActiveId(ch.id)}
              onBlur={() => setActiveId(null)}
            >
              <span className="an-donut-row__name">
                <i className={`an-ch-dot an-ch-dot--${ch.id}`} />
                {ch.name}
              </span>
              <span className="an-donut-row__meta app-num">
                <strong>{formatCompactCurrency(ch.revenue)}</strong>
                <span>{ch.share}%</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

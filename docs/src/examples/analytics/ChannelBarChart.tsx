import { useMemo, useState } from 'react'
import { useChartWidth } from './charts'
import {
  CHANNEL_META,
  CHANNEL_ORDER,
  formatCompactCurrency,
  formatCurrency,
  type WeeklyChannelPoint,
} from './data'

/** Weekly stacked or grouped bar chart for the Channels view */
export function WeeklyChannelChart({
  data,
  mode,
}: {
  data: readonly WeeklyChannelPoint[]
  mode: 'stacked' | 'grouped'
}) {
  const { ref, width } = useChartWidth(720)
  const [hoverIdx, setHoverIdx] = useState<number | null>(null)

  const height = 246
  const pad = { top: 14, right: 16, bottom: 28, left: 54 }
  const plotW = Math.max(140, width - pad.left - pad.right)
  const plotH = height - pad.top - pad.bottom

  const maxVal = useMemo(() => {
    const raw =
      mode === 'stacked'
        ? Math.max(1, ...data.map((d) => d.total))
        : Math.max(1, ...data.flatMap((d) => CHANNEL_ORDER.map((id) => d.values[id])))
    const mag = Math.pow(10, Math.floor(Math.log10(raw)))
    return Math.ceil((raw * 1.12) / mag) * mag
  }, [data, mode])

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => maxVal * t)
  const toY = (v: number) => pad.top + plotH - (v / maxVal) * plotH
  const slotW = plotW / Math.max(1, data.length)

  const active = hoverIdx !== null ? data[hoverIdx] : null
  const activeCenterX = hoverIdx !== null ? pad.left + (hoverIdx + 0.5) * slotW : 0
  const flipLeft = activeCenterX > width * 0.62

  return (
    <div ref={ref} className="an-chart" onMouseLeave={() => setHoverIdx(null)}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-label="渠道周期柱状图">
        {yTicks.map((tick, idx) => {
          const y = toY(tick)
          return (
            <g key={idx}>
              <line x1={pad.left} y1={y} x2={width - pad.right} y2={y} className={idx === 0 ? 'an-axis' : 'an-grid'} />
              <text x={pad.left - 10} y={y + 4} textAnchor="end" className="an-chart__tick">
                {formatCompactCurrency(tick)}
              </text>
            </g>
          )
        })}

        {data.map((point, idx) => {
          const slotX = pad.left + idx * slotW
          const isHovered = hoverIdx === idx

          if (mode === 'stacked') {
            const barW = Math.min(44, Math.max(14, slotW * 0.48))
            const barX = slotX + (slotW - barW) / 2
            let accY = pad.top + plotH

            return (
              <g key={point.label} onMouseEnter={() => setHoverIdx(idx)} style={{ cursor: 'pointer' }}>
                <rect
                  x={slotX + 2}
                  y={pad.top}
                  width={Math.max(4, slotW - 4)}
                  height={plotH}
                  rx={8}
                  className="an-bar-hover-bg"
                  style={{ opacity: isHovered ? 1 : 0 }}
                />
                {CHANNEL_ORDER.map((chId, chIdx) => {
                  const val = point.values[chId]
                  const segH = Math.max(0, (val / maxVal) * plotH)
                  accY -= segH
                  const isTop = chIdx === CHANNEL_ORDER.length - 1
                  return (
                    <rect
                      key={chId}
                      x={barX}
                      y={accY}
                      width={barW}
                      height={Math.max(0, segH - (isTop ? 0 : 1.5))}
                      rx={isTop ? 5 : 2}
                      fill={`var(--an-ch-${chId})`}
                      className="an-bar-seg"
                    />
                  )
                })}
                <text x={slotX + slotW / 2} y={height - 6} textAnchor="middle" className="an-chart__tick">
                  {point.label}
                </text>
              </g>
            )
          }

          const groupPad = Math.min(18, slotW * 0.16)
          const groupW = Math.max(16, slotW - groupPad * 2)
          const gap = 3
          const singleW = Math.max(3, (groupW - gap * (CHANNEL_ORDER.length - 1)) / CHANNEL_ORDER.length)
          const startX =
            slotX + (slotW - (singleW * CHANNEL_ORDER.length + gap * (CHANNEL_ORDER.length - 1))) / 2

          return (
            <g key={point.label} onMouseEnter={() => setHoverIdx(idx)} style={{ cursor: 'pointer' }}>
              <rect
                x={slotX + 2}
                y={pad.top}
                width={Math.max(4, slotW - 4)}
                height={plotH}
                rx={8}
                className="an-bar-hover-bg"
                style={{ opacity: isHovered ? 1 : 0 }}
              />
              {CHANNEL_ORDER.map((chId, chIdx) => {
                const val = point.values[chId]
                const h = (val / maxVal) * plotH
                return (
                  <rect
                    key={chId}
                    x={startX + chIdx * (singleW + gap)}
                    y={pad.top + plotH - h}
                    width={singleW}
                    height={Math.max(2, h)}
                    rx={Math.min(4, singleW / 2)}
                    fill={`var(--an-ch-${chId})`}
                    className="an-bar-seg"
                  />
                )
              })}
              <text x={slotX + slotW / 2} y={height - 6} textAnchor="middle" className="an-chart__tick">
                {point.label}
              </text>
            </g>
          )
        })}
      </svg>

      {active && (
        <div
          className="an-tip"
          style={{
            top: 10,
            left: flipLeft
              ? Math.max(pad.left, activeCenterX - 196)
              : Math.min(width - 190, activeCenterX + 16),
          }}
        >
          <div className="an-tip__title">{active.fullLabel}</div>
          {CHANNEL_ORDER.map((id) => (
            <div key={id} className="an-tip__row">
              <span className="an-tip__key">
                <i className={`an-ch-dot an-ch-dot--${id}`} />
                {CHANNEL_META[id].name}
              </span>
              <b>{formatCurrency(active.values[id])}</b>
            </div>
          ))}
          <div className="an-tip__row an-tip__row--foot">
            <span>合计</span>
            <b>{formatCurrency(active.total)}</b>
          </div>
        </div>
      )}
    </div>
  )
}

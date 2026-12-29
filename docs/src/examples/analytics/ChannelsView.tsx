import { useMemo, useState } from 'react'
import { Badge, Segmented, Tag } from 'vellen-ui'
import { WeeklyChannelChart } from './ChannelBarChart'
import {
  CHANNEL_META,
  CHANNEL_ORDER,
  formatCompactCurrency,
  formatCurrency,
  formatNumber,
  formatPercent,
  type RangeDataset,
} from './data'
import { ArrowDownIcon, ArrowUpIcon } from './icons'

type BarMode = 'stacked' | 'grouped'

const BAR_MODE_OPTIONS: ReadonlyArray<{ value: BarMode; label: string }> = [
  { value: 'stacked', label: '堆叠视图' },
  { value: 'grouped', label: '分组对比' },
]

export function ChannelsView({ dataset }: { dataset: RangeDataset }) {
  const [barMode, setBarMode] = useState<BarMode>('stacked')

  const totals = useMemo(() => {
    const visits = dataset.channels.reduce((s, c) => s + c.visits, 0)
    const addToCart = dataset.channels.reduce((s, c) => s + c.addToCart, 0)
    const paidOrders = dataset.channels.reduce((s, c) => s + c.paidOrders, 0)
    const revenue = dataset.channels.reduce((s, c) => s + c.revenue, 0)
    return {
      visits,
      addToCart,
      paidOrders,
      revenue,
      overallRate: visits > 0 ? (paidOrders / visits) * 100 : 0,
    }
  }, [dataset.channels])

  return (
    <div className="an-stack">
      {/* Range-driven channel totals */}
      <section className="an-mini-stats" aria-label="渠道总览指标">
        <div className="app-panel an-mini-stat">
          <span className="an-mini-stat__label">{dataset.label}总访问</span>
          <strong className="an-mini-stat__val app-num">{formatNumber(totals.visits)}</strong>
        </div>
        <div className="app-panel an-mini-stat">
          <span className="an-mini-stat__label">加入购物车</span>
          <strong className="an-mini-stat__val app-num">{formatNumber(totals.addToCart)}</strong>
        </div>
        <div className="app-panel an-mini-stat">
          <span className="an-mini-stat__label">整体下单转化率</span>
          <strong className="an-mini-stat__val app-num">
            {formatPercent(totals.overallRate)}
          </strong>
        </div>
        <div className="app-panel an-mini-stat">
          <span className="an-mini-stat__label">渠道净收入</span>
          <strong className="an-mini-stat__val app-num">
            {formatCompactCurrency(totals.revenue)}
          </strong>
        </div>
      </section>

      {/* Per-channel funnel cards */}
      <section className="an-channel-grid" aria-label="各渠道转化漏斗">
        {dataset.channels.map((ch) => {
          const isUp = ch.delta >= 0
          const stages = [
            { label: '访问', count: ch.visits, pct: 100, rateText: '100%' },
            {
              label: '加购',
              count: ch.addToCart,
              pct: Math.max(12, Math.round((ch.addToCart / ch.visits) * 100 * 3.4)),
              rateText: `加购率 ${ch.cartRate}%`,
            },
            {
              label: '下单',
              count: ch.paidOrders,
              pct: Math.max(7, Math.round((ch.paidOrders / ch.visits) * 100 * 5.2)),
              rateText: `成交率 ${ch.checkoutRate}%`,
            },
          ]

          return (
            <article key={ch.id} className="app-panel an-channel-card">
              <div className="an-channel-card__head">
                <div className="an-channel-card__title">
                  <i className={`an-ch-dot an-ch-dot--${ch.id}`} />
                  <h3>{ch.name}</h3>
                  <Tag size="sm">ROI {ch.roi}</Tag>
                </div>
                <Badge size="sm" variant={isUp ? 'verified' : 'danger'} className="an-delta-badge">
                  {isUp ? <ArrowUpIcon size={11} /> : <ArrowDownIcon size={11} />}
                  <span className="app-num">
                    {isUp ? '+' : ''}
                    {ch.delta}%
                  </span>
                </Badge>
              </div>

              <div className="an-channel-card__summary">
                <div>
                  <span className="an-channel-card__k">贡献收入</span>
                  <strong className="an-channel-card__v app-num">
                    {formatCurrency(ch.revenue)}
                  </strong>
                </div>
                <div>
                  <span className="an-channel-card__k">整体转化</span>
                  <strong className="an-channel-card__v app-num">
                    {formatPercent(ch.overallRate)}
                  </strong>
                </div>
                <div>
                  <span className="an-channel-card__k">客单价</span>
                  <strong className="an-channel-card__v app-num">
                    {formatCurrency(ch.avgOrder)}
                  </strong>
                </div>
              </div>

              <div className="an-funnel" aria-label={`${ch.name}转化漏斗`}>
                {stages.map((st, idx) => (
                  <div key={st.label} className="an-funnel__row">
                    <span className="an-funnel__label">{st.label}</span>
                    <div className="an-funnel__track">
                      <div
                        className={`an-funnel__bar an-funnel__bar--${ch.id}`}
                        style={{
                          width: `${Math.min(100, st.pct)}%`,
                          opacity: idx === 0 ? 0.42 : idx === 1 ? 0.72 : 1,
                        }}
                      />
                    </div>
                    <span className="an-funnel__count app-num">{formatNumber(st.count)}</span>
                    <span className="an-funnel__rate app-num">{st.rateText}</span>
                  </div>
                ))}
              </div>
            </article>
          )
        })}
      </section>

      {/* Weekly stacked/grouped channel bar chart */}
      <section className="app-panel an-panel-col">
        <div className="app-panel__head an-panel-head-wrap">
          <div>
            <h2 className="app-panel__title">{dataset.weeklyTitle}</h2>
            <p className="an-panel__sub">{dataset.weeklySubtitle}</p>
          </div>
          <Segmented
            size="sm"
            aria-label="切换柱状图模式"
            options={BAR_MODE_OPTIONS}
            value={barMode}
            onChange={setBarMode}
          />
        </div>

        <div className="an-legend">
          {CHANNEL_ORDER.map((id) => (
            <span key={id} className="an-legend__item">
              <i className={`an-ch-dot an-ch-dot--${id}`} />
              {CHANNEL_META[id].name}
            </span>
          ))}
        </div>

        <WeeklyChannelChart data={dataset.weeklyBars} mode={barMode} />
      </section>
    </div>
  )
}

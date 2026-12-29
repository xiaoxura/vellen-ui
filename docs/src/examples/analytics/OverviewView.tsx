import { useState } from 'react'
import {
  Badge,
  Progress,
  Segmented,
  Table,
  toast,
  type BadgeVariant,
  type TableColumn,
} from 'vellen-ui'
import { ChannelDonut, RevenueChart, Sparkline } from './charts'
import {
  formatCompactCurrency,
  formatCurrency,
  formatNumber,
  type MetricKey,
  type OrderStatus,
  type RangeDataset,
  type RecentOrder,
} from './data'
import { ArrowDownIcon, ArrowUpIcon } from './icons'

const METRIC_OPTIONS: ReadonlyArray<{ value: MetricKey; label: string }> = [
  { value: 'revenue', label: '收入' },
  { value: 'orders', label: '订单' },
]

function orderStatusVariant(status: OrderStatus): BadgeVariant {
  switch (status) {
    case '已完成':
      return 'verified'
    case '待发货':
      return 'accent'
    case '处理中':
      return 'warning'
    case '已退款':
      return 'danger'
  }
}

const ORDER_COLUMNS: ReadonlyArray<TableColumn<RecentOrder>> = [
  {
    key: 'id',
    header: '订单号',
    width: 108,
    render: (row) => <span className="an-order-id app-num">{row.id}</span>,
  },
  {
    key: 'customer',
    header: '客户与商品',
    render: (row) => (
      <div className="an-order-cell">
        <span className="an-order-cell__main">{row.customer}</span>
        <span className="an-order-cell__sub">{row.product}</span>
      </div>
    ),
  },
  {
    key: 'channel',
    header: '渠道',
    render: (row) => <span className="app-muted">{row.channel}</span>,
  },
  {
    key: 'amount',
    header: '金额',
    align: 'right',
    render: (row) => <span className="an-order-amt app-num">{formatCurrency(row.amount)}</span>,
  },
  {
    key: 'status',
    header: '状态',
    align: 'right',
    render: (row) => (
      <Badge size="sm" variant={orderStatusVariant(row.status)}>
        {row.status}
      </Badge>
    ),
  },
]

export function OverviewView({
  dataset,
  onJumpChannels,
}: {
  dataset: RangeDataset
  onJumpChannels: () => void
}) {
  const [metric, setMetric] = useState<MetricKey>('revenue')

  return (
    <div className="an-stack">
      {/* 4 KPI cards */}
      <section className="an-kpi-grid" aria-label="核心经营指标">
        {dataset.kpis.map((kpi) => {
          const isUp = kpi.delta >= 0
          return (
            <article key={kpi.id} className="app-panel an-kpi-card">
              <div className="an-kpi-card__top">
                <span className="an-kpi-card__label">{kpi.label}</span>
                <Badge size="sm" variant={isUp ? 'verified' : 'danger'} className="an-delta-badge">
                  {isUp ? <ArrowUpIcon size={11} /> : <ArrowDownIcon size={11} />}
                  <span className="app-num">
                    {isUp ? '+' : ''}
                    {kpi.delta.toFixed(kpi.id === 'conversion' ? 2 : 1)}%
                  </span>
                </Badge>
              </div>
              <div className="an-kpi-card__body">
                <div className="an-kpi-card__nums">
                  <div className="an-kpi-card__val app-num">{kpi.value}</div>
                  <div className="an-kpi-card__sub">{kpi.compareText}</div>
                </div>
                <Sparkline values={kpi.sparkline} tone={isUp ? 'up' : 'down'} />
              </div>
            </article>
          )
        })}
      </section>

      {/* Main revenue chart + channel breakdown */}
      <section className="an-row-main">
        <div className="app-panel an-panel-col">
          <div className="app-panel__head an-panel-head-wrap">
            <div>
              <h2 className="app-panel__title">
                {metric === 'revenue' ? '收入趋势' : '订单趋势'}
              </h2>
              <p className="an-panel__sub">
                {dataset.periodText} · 悬停或按方向键查看单日明细
              </p>
            </div>
            <div className="an-panel__controls">
              <Segmented
                size="sm"
                aria-label="切换趋势指标"
                options={METRIC_OPTIONS}
                value={metric}
                onChange={setMetric}
              />
            </div>
          </div>

          <div className="an-legend">
            <span className="an-legend__item">
              <i className="an-legend__line an-legend__line--solid" />
              本周期{metric === 'revenue' ? '收入' : '订单'}
            </span>
            <span className="an-legend__item">
              <i className="an-legend__line an-legend__line--dashed" />
              {dataset.compareLabel}
            </span>
          </div>

          <RevenueChart
            data={dataset.series}
            metric={metric}
            compareLabel={dataset.compareLabel}
          />
        </div>

        <div className="app-panel an-panel-col">
          <div className="app-panel__head">
            <div>
              <h2 className="app-panel__title">渠道构成</h2>
              <p className="an-panel__sub">{dataset.label}各流量渠道收入占比</p>
            </div>
            <button
              type="button"
              className="an-text-link vl-focusable"
              onClick={onJumpChannels}
            >
              查看漏斗
            </button>
          </div>
          <ChannelDonut channels={dataset.channels} />
        </div>
      </section>

      {/* Bottom row: Top products + Recent orders */}
      <section className="an-row-bottom">
        <div className="app-panel an-panel-col">
          <div className="app-panel__head">
            <div>
              <h2 className="app-panel__title">热销商品 Top 5</h2>
              <p className="an-panel__sub">按{dataset.label}实付销售额排序</p>
            </div>
            <span className="an-panel__hint app-num">
              共 {formatNumber(dataset.topProducts.reduce((s, p) => s + p.units, 0))} 件
            </span>
          </div>

          <ul className="an-products">
            {dataset.topProducts.map((prod, idx) => (
              <li key={prod.id} className="an-product-item">
                <div className="an-product-item__head">
                  <div className="an-product-item__title">
                    <span className="an-rank app-num">{idx + 1}</span>
                    <span className="an-product-item__name">{prod.name}</span>
                    <span className="an-product-item__cat">{prod.category}</span>
                  </div>
                  <div className="an-product-item__vals app-num">
                    <strong>{formatCompactCurrency(prod.revenue)}</strong>
                    <span>{formatNumber(prod.units)} 件</span>
                  </div>
                </div>
                <Progress
                  value={prod.share}
                  size="sm"
                  tone={idx === 0 ? 'accent' : prod.delta < 0 ? 'warning' : 'verified'}
                  aria-label={`${prod.name} 销售占比 ${prod.share}%`}
                />
              </li>
            ))}
          </ul>
        </div>

        <div className="app-panel an-panel-col an-panel-table">
          <div className="app-panel__head an-panel-table__head">
            <div>
              <h2 className="app-panel__title">最近订单</h2>
              <p className="an-panel__sub">实时同步门店与线上商城成交记录</p>
            </div>
            <Badge size="sm" variant="default">
              最新 6 笔
            </Badge>
          </div>

          <Table
            dense
            className="an-table-flush"
            caption="最近订单列表"
            columns={ORDER_COLUMNS}
            data={dataset.recentOrders}
            rowKey={(row) => row.id}
            onRowClick={(row) =>
              toast.info(`${row.id} · ${row.customer} 购买了「${row.product}」（${row.status}）`)
            }
          />
        </div>
      </section>
    </div>
  )
}

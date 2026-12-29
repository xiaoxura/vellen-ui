import { useMemo, useState } from 'react'
import { Avatar, Button, LiveDot, Progress, Segmented, SlidingNav, Tooltip, toast } from 'vellen-ui'
import { ChannelsView } from './ChannelsView'
import { CustomersView } from './CustomersView'
import { RANGE_DATASETS, RANGE_OPTIONS, type AnalyticsView, type TimeRange } from './data'
import {
  INITIAL_CUSTOMERS,
  INITIAL_REPORTS,
  type CustomerRecord,
  type ScheduledReport,
} from './records'
import {
  BrandMarkIcon,
  ChannelsIcon,
  CustomersIcon,
  DownloadIcon,
  OverviewIcon,
  ReportsIcon,
} from './icons'
import { OverviewView } from './OverviewView'
import { ReportsView } from './ReportsView'

const VIEW_META: Record<AnalyticsView, { title: string; subtitle: (period: string) => string }> = {
  overview: {
    title: '经营概览',
    subtitle: (period) => `核心经营指标与成交趋势 · ${period}`,
  },
  customers: {
    title: '客户洞察',
    subtitle: () => '全渠道会员消费分层、活跃度与复购档案',
  },
  channels: {
    title: '渠道归因',
    subtitle: (period) => `流量转化漏斗与周期趋势 · ${period}`,
  },
  reports: {
    title: '定时报表',
    subtitle: () => '自动化邮件简报与经营异常订阅管理',
  },
}

export function AnalyticsApp() {
  const [view, setView] = useState<AnalyticsView>('overview')
  const [range, setRange] = useState<TimeRange>('30d')
  const [customers, setCustomers] = useState<CustomerRecord[]>(INITIAL_CUSTOMERS)
  const [reports, setReports] = useState<ScheduledReport[]>(INITIAL_REPORTS)

  const dataset = RANGE_DATASETS[range]
  const activeReportsCount = useMemo(() => reports.filter((r) => r.enabled).length, [reports])

  const navItems: ReadonlyArray<{
    id: AnalyticsView
    label: string
    icon: React.ReactNode
    count?: number
  }> = [
    { id: 'overview', label: '概览', icon: <OverviewIcon size={16} /> },
    { id: 'customers', label: '客户', icon: <CustomersIcon size={16} />, count: customers.length },
    { id: 'channels', label: '渠道', icon: <ChannelsIcon size={16} /> },
    { id: 'reports', label: '报表', icon: <ReportsIcon size={16} />, count: activeReportsCount },
  ]

  const handleSendCoupon = (customerId: string) => {
    setCustomers((prev) =>
      prev.map((c) => {
        if (c.id !== customerId) return c
        return {
          ...c,
          events: [
            {
              id: `ev-coupon-${Date.now()}`,
              title: '已发放专享复购优惠券',
              time: '刚刚',
              description: '满 ¥200 减 ¥30 · 有效期 14 天，已推送至客户微信与短信',
              tone: 'accent',
            },
            ...c.events,
          ],
        }
      }),
    )
  }

  const handleToggleReport = (id: string, next: boolean) => {
    setReports((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              enabled: next,
              nextRun: next
                ? r.frequency === 'daily'
                  ? '明天 09:00'
                  : r.frequency === 'weekly'
                    ? '2027-01-04 09:30'
                    : '2027-01-01 08:30'
                : '已暂停',
            }
          : r,
      ),
    )
  }

  const handleCreateReport = (created: ScheduledReport) => {
    setReports((prev) => [created, ...prev])
  }

  const handleExport = () => {
    const viewName = VIEW_META[view].title
    toast.success(`已导出「星河数据 · ${viewName}（${dataset.label}）」CSV 报表`)
  }

  const meta = VIEW_META[view]

  return (
    <div className="app-shell an-shell">
      <aside className="app-sidebar an-sidebar" aria-label="星河数据导航">
        <div className="app-brand">
          <span className="app-brand__mark" aria-hidden="true">
            <BrandMarkIcon size={16} />
          </span>
          <span>星河数据</span>
        </div>

        <SlidingNav className="app-nav" pillVariant="raised" aria-label="主导航">
          <div className="app-nav__label">数据工作台</div>
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className="app-nav__item vl-focusable"
              aria-current={view === item.id ? 'page' : undefined}
              onClick={() => setView(item.id)}
            >
              {item.icon}
              <span>{item.label}</span>
              {item.count !== undefined && (
                <span className="app-nav__count">{item.count}</span>
              )}
            </button>
          ))}
        </SlidingNav>

        <div className="an-side-foot">
          <div className="an-side-foot__status">
            <LiveDot tone="success" size="sm" />
            <span>数据实时同步</span>
          </div>
          <p className="an-side-foot__meta">最近更新 · 2 分钟前</p>
          <div className="an-side-foot__quota">
            <div className="an-side-foot__row">
              <span>本月事件额度</span>
              <strong className="app-num">68%</strong>
            </div>
            <Progress value={68} size="sm" aria-label="本月事件采样额度 68%" />
          </div>
        </div>
      </aside>

      <div className="app-main">
        <header className="app-topbar an-topbar">
          <div className="an-topbar__heading">
            <h1 className="app-topbar__title">{meta.title}</h1>
            <p className="app-topbar__sub">{meta.subtitle(dataset.periodText)}</p>
          </div>

          <div className="an-topbar__actions">
            <Segmented
              size="sm"
              aria-label="选择统计时间范围"
              options={RANGE_OPTIONS}
              value={range}
              onChange={setRange}
            />
            <Button
              size="sm"
              variant="secondary"
              leading={<DownloadIcon size={14} />}
              onClick={handleExport}
              className="an-export-btn"
            >
              导出
            </Button>
            <Tooltip content="林知夏" subLabel="商业分析负责人 · 星河数据" side="bottom">
              <button
                type="button"
                className="an-user-btn vl-focusable"
                aria-label="当前账号：林知夏"
                onClick={() => toast.info('当前工作区：星河数据旗舰店 · 林知夏')}
              >
                <Avatar name="林知夏" size="sm" className="an-av an-av--1" />
              </button>
            </Tooltip>
          </div>
        </header>

        <main className="app-scroll an-scroll">
          {view === 'overview' && (
            <OverviewView dataset={dataset} onJumpChannels={() => setView('channels')} />
          )}
          {view === 'customers' && (
            <CustomersView customers={customers} onSendCoupon={handleSendCoupon} />
          )}
          {view === 'channels' && <ChannelsView dataset={dataset} />}
          {view === 'reports' && (
            <ReportsView
              reports={reports}
              onToggle={handleToggleReport}
              onCreate={handleCreateReport}
            />
          )}
        </main>
      </div>
    </div>
  )
}

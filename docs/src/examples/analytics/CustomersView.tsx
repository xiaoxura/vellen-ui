import { useMemo, useState } from 'react'
import {
  Avatar,
  Badge,
  Button,
  DescriptionList,
  Drawer,
  EmptyState,
  Input,
  Pagination,
  Segmented,
  Select,
  Table,
  Tag,
  Timeline,
  toast,
  type BadgeVariant,
  type TableColumn,
  type TableSortOrder,
  type TagTone,
} from 'vellen-ui'
import { SearchIcon } from '../../../../src/core/icons'
import { formatCurrency, formatNumber } from './data'
import type { CustomerRecord, CustomerStatus, CustomerTier } from './records'
import { CouponIcon, DownloadIcon, FilterResetIcon } from './icons'

type StatusFilter = 'all' | CustomerStatus

const STATUS_OPTIONS: ReadonlyArray<{ value: StatusFilter; label: string }> = [
  { value: 'all', label: '全部状态' },
  { value: '活跃', label: '活跃' },
  { value: '待唤醒', label: '待唤醒' },
  { value: '已流失', label: '已流失' },
]

const TIER_OPTIONS = [
  { value: 'all', label: '全部等级' },
  { value: 'VIP', label: 'VIP 会员' },
  { value: '高频', label: '高频复购' },
  { value: '成长', label: '成长客户' },
  { value: '新客', label: '首单新客' },
]

function tierTone(tier: CustomerTier): TagTone {
  switch (tier) {
    case 'VIP':
      return 'accent'
    case '高频':
      return 'verified'
    case '成长':
      return 'warning'
    case '新客':
      return 'default'
  }
}

function statusVariant(status: CustomerStatus): BadgeVariant {
  switch (status) {
    case '活跃':
      return 'verified'
    case '待唤醒':
      return 'warning'
    case '已流失':
      return 'danger'
  }
}

const PAGE_SIZE = 7

export function CustomersView({
  customers,
  onSendCoupon,
}: {
  customers: readonly CustomerRecord[]
  onSendCoupon: (customerId: string) => void
}) {
  const [query, setQuery] = useState('')
  const [tierFilter, setTierFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [sortKey, setSortKey] = useState<string>('totalSpend')
  const [sortOrder, setSortOrder] = useState<TableSortOrder>('desc')
  const [page, setPage] = useState(1)
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const summary = useMemo(() => {
    const total = customers.length
    const active = customers.filter((c) => c.status === '活跃').length
    const vip = customers.filter((c) => c.tier === 'VIP').length
    const totalSpend = customers.reduce((s, c) => s + c.totalSpend, 0)
    const totalOrders = customers.reduce((s, c) => s + c.orders, 0)
    return {
      total,
      activeRate: total > 0 ? Math.round((active / total) * 100) : 0,
      vip,
      avgOrder: totalOrders > 0 ? Math.round(totalSpend / totalOrders) : 0,
    }
  }, [customers])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return customers.filter((c) => {
      if (tierFilter !== 'all' && c.tier !== tierFilter) return false
      if (statusFilter !== 'all' && c.status !== statusFilter) return false
      if (q) {
        const hay = `${c.name} ${c.email} ${c.city} ${c.id}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [customers, query, tierFilter, statusFilter])

  const sorted = useMemo(() => {
    if (!sortKey || !sortOrder) return filtered
    const dir = sortOrder === 'asc' ? 1 : -1
    return [...filtered].sort((a, b) => {
      if (sortKey === 'name') return a.name.localeCompare(b.name, 'zh-CN') * dir
      if (sortKey === 'totalSpend') return (a.totalSpend - b.totalSpend) * dir
      if (sortKey === 'orders') return (a.orders - b.orders) * dir
      if (sortKey === 'lastActive') return (a.lastActiveDays - b.lastActiveDays) * dir
      return 0
    })
  }, [filtered, sortKey, sortOrder])

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pageData = useMemo(
    () => sorted.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [sorted, safePage],
  )

  const selectedCustomer = useMemo(
    () => customers.find((c) => c.id === selectedId) ?? null,
    [customers, selectedId],
  )

  const hasFilters = query.trim() !== '' || tierFilter !== 'all' || statusFilter !== 'all'

  const resetFilters = () => {
    setQuery('')
    setTierFilter('all')
    setStatusFilter('all')
    setPage(1)
  }

  const columns: ReadonlyArray<TableColumn<CustomerRecord>> = useMemo(
    () => [
      {
        key: 'name',
        header: '客户',
        sortable: true,
        render: (row) => (
          <div className="an-cust-cell">
            <Avatar name={row.name} size="sm" className={`an-av an-av--${row.avatarTone}`} />
            <div className="an-cust-cell__info">
              <span className="an-cust-cell__name">{row.name}</span>
              <span className="an-cust-cell__email">{row.email}</span>
            </div>
          </div>
        ),
      },
      {
        key: 'tier',
        header: '等级',
        width: 92,
        render: (row) => (
          <Tag size="sm" tone={tierTone(row.tier)}>
            {row.tier}
          </Tag>
        ),
      },
      {
        key: 'totalSpend',
        header: '累计消费',
        align: 'right',
        sortable: true,
        render: (row) => <strong className="app-num">{formatCurrency(row.totalSpend)}</strong>,
      },
      {
        key: 'orders',
        header: '订单数',
        align: 'right',
        sortable: true,
        render: (row) => <span className="app-num">{formatNumber(row.orders)}</span>,
      },
      {
        key: 'lastActive',
        header: '最近活跃',
        align: 'right',
        sortable: true,
        render: (row) => <span className="app-muted app-num">{row.lastActive}</span>,
      },
      {
        key: 'status',
        header: '状态',
        align: 'right',
        width: 96,
        render: (row) => (
          <Badge size="sm" variant={statusVariant(row.status)}>
            {row.status}
          </Badge>
        ),
      },
    ],
    [],
  )

  return (
    <div className="an-stack">
      {/* Compact customer metrics strip */}
      <section className="an-mini-stats" aria-label="客户群概况">
        <div className="app-panel an-mini-stat">
          <span className="an-mini-stat__label">在册客户</span>
          <strong className="an-mini-stat__val app-num">{formatNumber(summary.total)}</strong>
        </div>
        <div className="app-panel an-mini-stat">
          <span className="an-mini-stat__label">活跃客户占比</span>
          <strong className="an-mini-stat__val app-num">{summary.activeRate}%</strong>
        </div>
        <div className="app-panel an-mini-stat">
          <span className="an-mini-stat__label">VIP 会员数</span>
          <strong className="an-mini-stat__val app-num">{formatNumber(summary.vip)}</strong>
        </div>
        <div className="app-panel an-mini-stat">
          <span className="an-mini-stat__label">平均客单价</span>
          <strong className="an-mini-stat__val app-num">{formatCurrency(summary.avgOrder)}</strong>
        </div>
      </section>

      {/* Filter toolbar */}
      <div className="an-toolbar">
        <div className="an-toolbar__left">
          <Input
            size="sm"
            clearable
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setPage(1)
            }}
            onClear={() => {
              setQuery('')
              setPage(1)
            }}
            leading={<SearchIcon size={14} />}
            placeholder="搜索姓名、邮箱或城市…"
            aria-label="搜索客户"
            wrapperClassName="an-search-input"
          />
          <Select
            size="sm"
            aria-label="按客户等级筛选"
            options={TIER_OPTIONS}
            value={tierFilter}
            onValueChange={(v) => {
              setTierFilter(v)
              setPage(1)
            }}
            className="an-tier-select"
          />
        </div>

        <div className="an-toolbar__right">
          <Segmented
            size="sm"
            aria-label="按客户状态筛选"
            options={STATUS_OPTIONS}
            value={statusFilter}
            onChange={(v) => {
              setStatusFilter(v)
              setPage(1)
            }}
          />
          {hasFilters && (
            <Button
              size="xs"
              variant="ghost"
              leading={<FilterResetIcon size={13} />}
              onClick={resetFilters}
            >
              重置
            </Button>
          )}
        </div>
      </div>

      {/* Customer table */}
      <Table
        caption="客户明细列表，点击任意行可打开客户详情抽屉"
        columns={columns}
        data={pageData}
        rowKey={(row) => row.id}
        sortKey={sortKey}
        sortOrder={sortOrder}
        onSortChange={(key, order) => {
          setSortKey(order ? key : '')
          setSortOrder(order)
          setPage(1)
        }}
        onRowClick={(row) => setSelectedId(row.id)}
        empty={
          <EmptyState
            compact
            title="未找到匹配的客户"
            description="尝试更换关键词，或清空当前的等级与活跃状态筛选条件。"
            action={
              <Button size="sm" variant="secondary" onClick={resetFilters}>
                恢复全部客户
              </Button>
            }
          />
        }
      />

      {filtered.length > 0 && (
        <div className="an-pagination-bar">
          <Pagination
            page={safePage}
            pageSize={PAGE_SIZE}
            total={filtered.length}
            onPageChange={setPage}
            compact
          />
          <span className="app-muted">点击任意客户行查看消费档案</span>
        </div>
      )}

      {/* Customer detail drawer */}
      <Drawer
        open={Boolean(selectedCustomer)}
        onClose={() => setSelectedId(null)}
        size="md"
        title={selectedCustomer ? selectedCustomer.name : ''}
        description={selectedCustomer ? `${selectedCustomer.id} · ${selectedCustomer.email}` : undefined}
        footer={
          selectedCustomer ? (
            <div className="an-drawer-foot">
              <Button
                variant="secondary"
                size="sm"
                leading={<DownloadIcon size={14} />}
                onClick={() => toast.info(`已导出 ${selectedCustomer.name} 的客户画像（CSV）`)}
              >
                导出画像
              </Button>
              <Button
                variant="accent"
                size="sm"
                leading={<CouponIcon size={14} />}
                onClick={() => {
                  onSendCoupon(selectedCustomer.id)
                  toast.success(`已向 ${selectedCustomer.name} 发送满 200 减 30 复购券`)
                }}
              >
                发送优惠券
              </Button>
            </div>
          ) : null
        }
      >
        {selectedCustomer && (
          <div className="an-drawer-body">
            <div className="an-drawer-profile">
              <Avatar
                name={selectedCustomer.name}
                size="lg"
                className={`an-av an-av--${selectedCustomer.avatarTone}`}
              />
              <div className="an-drawer-profile__meta">
                <div className="an-drawer-profile__tags">
                  <Tag size="sm" tone={tierTone(selectedCustomer.tier)}>
                    {selectedCustomer.tier}
                  </Tag>
                  <Badge size="sm" variant={statusVariant(selectedCustomer.status)}>
                    {selectedCustomer.status}
                  </Badge>
                </div>
                <p className="an-drawer-profile__note">
                  来自{selectedCustomer.city} · 通过{selectedCustomer.channel}首次转化
                </p>
              </div>
            </div>

            <div className="an-drawer-stats">
              <div className="an-drawer-stat">
                <span>累计消费</span>
                <strong className="app-num">{formatCurrency(selectedCustomer.totalSpend)}</strong>
              </div>
              <div className="an-drawer-stat">
                <span>累计订单</span>
                <strong className="app-num">{selectedCustomer.orders} 单</strong>
              </div>
              <div className="an-drawer-stat">
                <span>平均客单价</span>
                <strong className="app-num">{formatCurrency(selectedCustomer.avgOrder)}</strong>
              </div>
            </div>

            <div className="an-drawer-section">
              <h3 className="an-drawer-section__title">基础档案</h3>
              <DescriptionList
                columns={2}
                items={[
                  { label: '客户编号', value: selectedCustomer.id },
                  { label: '所在城市', value: selectedCustomer.city },
                  { label: '首次来源', value: selectedCustomer.channel },
                  { label: '注册日期', value: selectedCustomer.joinedAt },
                  { label: '最近活跃', value: selectedCustomer.lastActive },
                  { label: '当前等级', value: `${selectedCustomer.tier} 会员` },
                ]}
              />
            </div>

            <div className="an-drawer-section">
              <h3 className="an-drawer-section__title">近期动态与订单</h3>
              <Timeline
                items={selectedCustomer.events.map((ev) => ({
                  id: ev.id,
                  title: ev.title,
                  time: ev.time,
                  description: ev.description,
                  tone: ev.tone,
                }))}
              />
            </div>
          </div>
        )}
      </Drawer>
    </div>
  )
}

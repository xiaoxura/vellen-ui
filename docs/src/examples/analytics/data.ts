export type TimeRange = '7d' | '30d' | '90d'
export type AnalyticsView = 'overview' | 'customers' | 'channels' | 'reports'
export type MetricKey = 'revenue' | 'orders'
export type ChannelId = 'search' | 'ads' | 'content' | 'direct'
export type OrderStatus = '已完成' | '待发货' | '处理中' | '已退款'

export interface TrendPoint {
  date: string
  shortLabel: string
  revenue: number
  prevRevenue: number
  orders: number
  prevOrders: number
}

export interface KpiItem {
  id: 'revenue' | 'orders' | 'newCustomers' | 'conversion'
  label: string
  value: string
  delta: number
  compareText: string
  sparkline: number[]
}

export interface ChannelMetric {
  id: ChannelId
  name: string
  shortName: string
  revenue: number
  share: number
  orders: number
  delta: number
  visits: number
  addToCart: number
  paidOrders: number
  cartRate: number
  checkoutRate: number
  overallRate: number
  avgOrder: number
  roi: string
}

export interface WeeklyChannelPoint {
  label: string
  fullLabel: string
  values: Record<ChannelId, number>
  total: number
}

export interface TopProduct {
  id: string
  name: string
  category: string
  revenue: number
  units: number
  share: number
  delta: number
}

export interface RecentOrder {
  id: string
  customer: string
  product: string
  channel: string
  amount: number
  status: OrderStatus
  time: string
}

export interface RangeDataset {
  range: TimeRange
  label: string
  periodText: string
  compareLabel: string
  kpis: KpiItem[]
  series: TrendPoint[]
  channels: ChannelMetric[]
  weeklyBars: WeeklyChannelPoint[]
  weeklyTitle: string
  weeklySubtitle: string
  topProducts: TopProduct[]
  recentOrders: RecentOrder[]
}

export const RANGE_OPTIONS: ReadonlyArray<{ value: TimeRange; label: string }> = [
  { value: '7d', label: '近 7 天' },
  { value: '30d', label: '近 30 天' },
  { value: '90d', label: '近 90 天' },
]

export const CHANNEL_META: Record<ChannelId, { name: string; shortName: string }> = {
  search: { name: '自然搜索', shortName: '搜索' },
  ads: { name: '信息流投放', shortName: '投放' },
  content: { name: '内容种草', shortName: '内容' },
  direct: { name: '直接与复购', shortName: '复购' },
}

export const CHANNEL_ORDER: readonly ChannelId[] = ['search', 'ads', 'content', 'direct']

/** Deterministic seeded PRNG (Mulberry32) */
export function createRng(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function formatCurrency(amount: number): string {
  return `¥${Math.round(amount).toLocaleString('zh-CN')}`
}

export function formatCompactCurrency(amount: number): string {
  if (amount >= 10000) {
    const wan = amount / 10000
    return `¥${wan >= 100 ? wan.toFixed(0) : wan.toFixed(1)}万`
  }
  return `¥${Math.round(amount).toLocaleString('zh-CN')}`
}

export function formatNumber(n: number): string {
  return Math.round(n).toLocaleString('zh-CN')
}

export function formatPercent(n: number, digits = 2): string {
  return `${n.toFixed(digits)}%`
}

export function formatDateOffset(daysBeforeEnd: number): { full: string; short: string } {
  const base = new Date(Date.UTC(2026, 11, 28))
  base.setUTCDate(base.getUTCDate() - daysBeforeEnd)
  const m = base.getUTCMonth() + 1
  const d = base.getUTCDate()
  return {
    full: `${base.getUTCFullYear()}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
    short: `${m}/${d}`,
  }
}

export const PRODUCTS_BASE = [
  { id: 'p1', name: '晨雾手冲陶瓷杯', category: '器皿', weight: 0.285, unitPrice: 188, deltaBase: 16.4 },
  { id: 'p2', name: '静谧桌面柔光灯', category: '照明', weight: 0.238, unitPrice: 368, deltaBase: 11.2 },
  { id: 'p3', name: '胡桃木桌面收纳盘', category: '收纳', weight: 0.184, unitPrice: 229, deltaBase: 7.8 },
  { id: 'p4', name: '亚麻轻感靠枕套装', category: '织物', weight: 0.162, unitPrice: 256, deltaBase: -2.6 },
  { id: 'p5', name: '便携保温随行杯', category: '出行', weight: 0.131, unitPrice: 159, deltaBase: 19.5 },
] as const

const ORDER_NAMES = [
  '沈清辞', '陆景明', '周晚晴', '程知安', '许嘉禾', '林书瑶',
  '宋怀安', '江若溪', '顾明轩', '唐诗雨', '梁致远', '苏念安',
]

function buildRangeDataset(range: TimeRange): RangeDataset {
  const cfg = {
    '7d': {
      seed: 104729,
      label: '近 7 天',
      periodText: '2026.12.22 — 12.28',
      compareLabel: '较前 7 天',
      points: 7,
      stepDays: 1,
      baseDailyRev: 26800,
      avgTicket: 262,
      revDelta: 12.6,
      ordDelta: 9.4,
      custDelta: 14.8,
      convRate: 3.84,
      convDelta: -0.28,
      newCustRatio: 0.44,
      channelWeights: { search: 0.34, ads: 0.27, content: 0.22, direct: 0.17 },
      channelDeltas: { search: 14.2, ads: 8.6, content: 21.4, direct: 5.3 },
      weeklyCount: 7,
      weeklyTitle: '近 7 日各渠道收入分布',
      weeklySubtitle: '按日汇总各渠道贡献金额（元）',
    },
    '30d': {
      seed: 229841,
      label: '近 30 天',
      periodText: '2026.11.29 — 12.28',
      compareLabel: '较前 30 天',
      points: 30,
      stepDays: 1,
      baseDailyRev: 25200,
      avgTicket: 258,
      revDelta: 18.4,
      ordDelta: 15.1,
      custDelta: 21.2,
      convRate: 4.12,
      convDelta: -0.18,
      newCustRatio: 0.41,
      channelWeights: { search: 0.32, ads: 0.29, content: 0.21, direct: 0.18 },
      channelDeltas: { search: 16.8, ads: 19.5, content: 24.1, direct: 11.4 },
      weeklyCount: 5,
      weeklyTitle: '近 5 周各渠道收入分布',
      weeklySubtitle: '按自然周统计各渠道贡献（W48 — W52）',
    },
    '90d': {
      seed: 381207,
      label: '近 90 天',
      periodText: '2026.09.30 — 12.28',
      compareLabel: '较前 90 天',
      points: 30,
      stepDays: 3,
      baseDailyRev: 23900,
      avgTicket: 254,
      revDelta: 26.8,
      ordDelta: 22.3,
      custDelta: 29.6,
      convRate: 4.26,
      convDelta: 0.34,
      newCustRatio: 0.38,
      channelWeights: { search: 0.31, ads: 0.28, content: 0.23, direct: 0.18 },
      channelDeltas: { search: 24.6, ads: 29.2, content: 33.8, direct: 17.5 },
      weeklyCount: 8,
      weeklyTitle: '近 8 周各渠道收入趋势',
      weeklySubtitle: '按周汇总各渠道贡献金额（W45 — W52）',
    },
  }[range]

  const rng = createRng(cfg.seed)
  const series: TrendPoint[] = []

  for (let i = 0; i < cfg.points; i++) {
    const daysAgo = (cfg.points - 1 - i) * cfg.stepDays
    const { full, short } = formatDateOffset(daysAgo)
    const progress = i / Math.max(1, cfg.points - 1)
    const wave = Math.sin(i * 0.72 + cfg.seed * 0.01) * 0.14 + Math.cos(i * 0.31) * 0.07
    const weekendBoost = i % 7 === 5 || i % 7 === 6 ? 1.12 : 1
    const noise = 0.92 + rng() * 0.18
    const revenue = Math.round(
      cfg.baseDailyRev * cfg.stepDays * (0.9 + progress * 0.22 + wave) * weekendBoost * noise,
    )
    const prevFactor = (1 / (1 + cfg.revDelta / 100)) * (0.93 + rng() * 0.14)
    const prevRevenue = Math.round(revenue * prevFactor)
    const orders = Math.max(12, Math.round(revenue / (cfg.avgTicket * (0.94 + rng() * 0.12))))
    const prevOrders = Math.max(10, Math.round(prevRevenue / (cfg.avgTicket * (0.94 + rng() * 0.12))))

    series.push({ date: full, shortLabel: short, revenue, prevRevenue, orders, prevOrders })
  }

  const totalRevenue = series.reduce((acc, p) => acc + p.revenue, 0)
  const totalOrders = series.reduce((acc, p) => acc + p.orders, 0)
  const newCustomers = Math.round(totalOrders * cfg.newCustRatio)

  const sparkStep = Math.max(1, Math.floor(series.length / 10))
  const revSpark = series
    .filter((_, idx) => idx % sparkStep === 0 || idx === series.length - 1)
    .map((p) => p.revenue)
  const ordSpark = series
    .filter((_, idx) => idx % sparkStep === 0 || idx === series.length - 1)
    .map((p) => p.orders)
  const custSpark = ordSpark.map((v, idx) =>
    Math.round(v * (0.38 + (idx % 4) * 0.03 + rng() * 0.05)),
  )
  const convSpark = ordSpark.map((_, idx) => {
    const drift = cfg.convDelta >= 0 ? idx * 0.04 : -idx * 0.035
    return Number((cfg.convRate - 0.12 + drift + (rng() - 0.5) * 0.24).toFixed(2))
  })

  const kpis: KpiItem[] = [
    { id: 'revenue', label: '总收入', value: formatCurrency(totalRevenue), delta: cfg.revDelta, compareText: cfg.compareLabel, sparkline: revSpark },
    { id: 'orders', label: '有效订单', value: formatNumber(totalOrders), delta: cfg.ordDelta, compareText: cfg.compareLabel, sparkline: ordSpark },
    { id: 'newCustomers', label: '新增客户', value: formatNumber(newCustomers), delta: cfg.custDelta, compareText: cfg.compareLabel, sparkline: custSpark },
    { id: 'conversion', label: '下单转化率', value: formatPercent(cfg.convRate), delta: cfg.convDelta, compareText: cfg.compareLabel, sparkline: convSpark },
  ]

  const funnelProfiles: Record<
    ChannelId,
    { cartRate: number; checkoutRate: number; roi: string; aovFactor: number }
  > = {
    search: { cartRate: 14.8, checkoutRate: 31.6, roi: '6.4x', aovFactor: 1.04 },
    ads: { cartRate: 11.2, checkoutRate: 26.8, roi: '3.2x', aovFactor: 0.88 },
    content: { cartRate: 13.6, checkoutRate: 29.2, roi: '4.8x', aovFactor: 0.96 },
    direct: { cartRate: 21.4, checkoutRate: 38.5, roi: '9.1x', aovFactor: 1.19 },
  }

  let allocatedRev = 0
  let allocatedOrders = 0
  const channels: ChannelMetric[] = CHANNEL_ORDER.map((id, idx) => {
    const isLast = idx === CHANNEL_ORDER.length - 1
    const weight = cfg.channelWeights[id]
    const profile = funnelProfiles[id]
    const revenue = isLast ? totalRevenue - allocatedRev : Math.round(totalRevenue * weight)
    const orders = isLast
      ? Math.max(1, totalOrders - allocatedOrders)
      : Math.round((totalOrders * weight) / profile.aovFactor)
    allocatedRev += revenue
    allocatedOrders += orders
    const cartRate = Number((profile.cartRate * (0.96 + rng() * 0.08)).toFixed(1))
    const checkoutRate = Number((profile.checkoutRate * (0.97 + rng() * 0.06)).toFixed(1))
    const addToCart = Math.max(orders + 10, Math.round(orders / (checkoutRate / 100)))
    const visits = Math.max(addToCart + 50, Math.round(addToCart / (cartRate / 100)))
    const overallRate = Number(((orders / visits) * 100).toFixed(2))

    return {
      id,
      name: CHANNEL_META[id].name,
      shortName: CHANNEL_META[id].shortName,
      revenue,
      share: Number(((revenue / totalRevenue) * 100).toFixed(1)),
      orders,
      delta: cfg.channelDeltas[id],
      visits,
      addToCart,
      paidOrders: orders,
      cartRate,
      checkoutRate,
      overallRate,
      avgOrder: Math.round(revenue / Math.max(1, orders)),
      roi: profile.roi,
    }
  })

  const weeklyBars: WeeklyChannelPoint[] = Array.from({ length: cfg.weeklyCount }, (_, idx) => {
    const scaleBase =
      (totalRevenue / cfg.weeklyCount) * (0.86 + (idx / Math.max(1, cfg.weeklyCount - 1)) * 0.24)
    const values = {} as Record<ChannelId, number>
    let total = 0
    for (const id of CHANNEL_ORDER) {
      const val = Math.round(scaleBase * cfg.channelWeights[id] * (0.88 + rng() * 0.24))
      values[id] = val
      total += val
    }
    if (range === '7d') {
      const { short, full } = formatDateOffset(cfg.weeklyCount - 1 - idx)
      return { label: short, fullLabel: full, values, total }
    }
    const weekNum = 52 - (cfg.weeklyCount - 1 - idx)
    return { label: `W${weekNum}`, fullLabel: `2026 年第 ${weekNum} 周`, values, total }
  })

  const topProducts: TopProduct[] = PRODUCTS_BASE.map((item, idx) => {
    const revenue = Math.round(totalRevenue * item.weight * (0.94 + rng() * 0.14))
    const units = Math.max(12, Math.round(revenue / item.unitPrice))
    const delta = Number(
      (item.deltaBase + (range === '90d' ? 4.2 : range === '30d' ? 1.5 : -0.8) + (idx % 2 === 0 ? 0.6 : -0.4)).toFixed(1),
    )
    return { id: item.id, name: item.name, category: item.category, revenue, units, share: 0, delta }
  })
  const maxProductRev = Math.max(...topProducts.map((p) => p.revenue))
  for (const p of topProducts) p.share = Math.round((p.revenue / maxProductRev) * 100)

  const statuses: OrderStatus[] = ['已完成', '已完成', '待发货', '已完成', '处理中', '已退款']
  const times = ['12 分钟前', '38 分钟前', '1 小时前', '2 小时前', '4 小时前', '今天 09:15']
  const recentOrders: RecentOrder[] = Array.from({ length: 6 }, (_, idx) => {
    const prod = PRODUCTS_BASE[(idx + (range === '30d' ? 1 : range === '90d' ? 2 : 0)) % PRODUCTS_BASE.length]
    const chId = CHANNEL_ORDER[(idx + (range === '90d' ? 2 : 0)) % CHANNEL_ORDER.length]
    const qty = idx % 3 === 0 ? 2 : 1
    const orderNum = 86420 - idx * 17 - (range === '30d' ? 120 : range === '90d' ? 380 : 0)
    return {
      id: `XH-${orderNum}`,
      customer: ORDER_NAMES[(idx * 2 + (range === '30d' ? 1 : 0)) % ORDER_NAMES.length],
      product: qty > 1 ? `${prod.name} ×${qty}` : prod.name,
      channel: CHANNEL_META[chId].name,
      amount: prod.unitPrice * qty,
      status: statuses[idx % statuses.length],
      time: times[idx],
    }
  })

  return {
    range,
    label: cfg.label,
    periodText: cfg.periodText,
    compareLabel: cfg.compareLabel,
    kpis,
    series,
    channels,
    weeklyBars,
    weeklyTitle: cfg.weeklyTitle,
    weeklySubtitle: cfg.weeklySubtitle,
    topProducts,
    recentOrders,
  }
}

export const RANGE_DATASETS: Record<TimeRange, RangeDataset> = {
  '7d': buildRangeDataset('7d'),
  '30d': buildRangeDataset('30d'),
  '90d': buildRangeDataset('90d'),
}

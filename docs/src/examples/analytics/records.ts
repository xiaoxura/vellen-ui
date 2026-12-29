import { CHANNEL_META, createRng, formatCurrency, formatDateOffset, PRODUCTS_BASE, type ChannelId } from './data'

export type CustomerTier = 'VIP' | '高频' | '成长' | '新客'
export type CustomerStatus = '活跃' | '待唤醒' | '已流失'
export type ReportFrequency = 'daily' | 'weekly' | 'monthly'

export interface CustomerEvent {
  id: string
  title: string
  time: string
  description: string
  tone: 'default' | 'accent' | 'verified' | 'warning'
}

export interface CustomerRecord {
  id: string
  name: string
  email: string
  avatarTone: 1 | 2 | 3 | 4 | 5
  tier: CustomerTier
  totalSpend: number
  orders: number
  avgOrder: number
  lastActive: string
  lastActiveDays: number
  status: CustomerStatus
  channel: string
  city: string
  joinedAt: string
  events: CustomerEvent[]
}

export interface ScheduledReport {
  id: string
  name: string
  module: string
  frequency: ReportFrequency
  scheduleText: string
  nextRun: string
  recipients: string
  lastSent: string
  enabled: boolean
}

const CUSTOMER_SEEDS: ReadonlyArray<{
  name: string
  handle: string
  city: string
  tier: CustomerTier
  status: CustomerStatus
  channel: ChannelId
}> = [
  { name: '沈清辞', handle: 'shen.qc', city: '上海', tier: 'VIP', status: '活跃', channel: 'direct' },
  { name: '陆景明', handle: 'lu.jm', city: '杭州', tier: 'VIP', status: '活跃', channel: 'search' },
  { name: '周晚晴', handle: 'zhou.wq', city: '北京', tier: '高频', status: '活跃', channel: 'content' },
  { name: '程知安', handle: 'cheng.za', city: '深圳', tier: 'VIP', status: '活跃', channel: 'direct' },
  { name: '许嘉禾', handle: 'xu.jh', city: '苏州', tier: '高频', status: '活跃', channel: 'search' },
  { name: '林书瑶', handle: 'lin.sy', city: '南京', tier: '成长', status: '待唤醒', channel: 'ads' },
  { name: '宋怀安', handle: 'song.ha', city: '成都', tier: '高频', status: '活跃', channel: 'content' },
  { name: '江若溪', handle: 'jiang.rx', city: '上海', tier: 'VIP', status: '活跃', channel: 'direct' },
  { name: '顾明轩', handle: 'gu.mx', city: '广州', tier: '成长', status: '活跃', channel: 'ads' },
  { name: '唐诗雨', handle: 'tang.sy', city: '厦门', tier: '新客', status: '活跃', channel: 'content' },
  { name: '梁致远', handle: 'liang.zy', city: '武汉', tier: '高频', status: '待唤醒', channel: 'search' },
  { name: '苏念安', handle: 'su.na', city: '杭州', tier: 'VIP', status: '活跃', channel: 'direct' },
  { name: '叶青禾', handle: 'ye.qh', city: '北京', tier: '成长', status: '活跃', channel: 'search' },
  { name: '韩景川', handle: 'han.jc', city: '宁波', tier: '新客', status: '活跃', channel: 'ads' },
  { name: '温知微', handle: 'wen.zw', city: '上海', tier: '高频', status: '活跃', channel: 'content' },
  { name: '方沐白', handle: 'fang.mb', city: '西安', tier: '成长', status: '已流失', channel: 'ads' },
  { name: '谢云舒', handle: 'xie.ys', city: '重庆', tier: 'VIP', status: '活跃', channel: 'direct' },
  { name: '何星野', handle: 'he.xy', city: '长沙', tier: '成长', status: '待唤醒', channel: 'content' },
  { name: '白予安', handle: 'bai.ya', city: '深圳', tier: '高频', status: '活跃', channel: 'search' },
  { name: '杜思齐', handle: 'du.sq', city: '青岛', tier: '新客', status: '待唤醒', channel: 'ads' },
  { name: '秦望舒', handle: 'qin.ws', city: '杭州', tier: 'VIP', status: '活跃', channel: 'direct' },
  { name: '袁一诺', handle: 'yuan.yn', city: '天津', tier: '成长', status: '活跃', channel: 'search' },
  { name: '傅砚辞', handle: 'fu.yc', city: '北京', tier: '高频', status: '活跃', channel: 'content' },
  { name: '姜明月', handle: 'jiang.my', city: '成都', tier: '新客', status: '已流失', channel: 'ads' },
  { name: '魏知行', handle: 'wei.zx', city: '南京', tier: '成长', status: '活跃', channel: 'search' },
  { name: '楚南风', handle: 'chu.nf', city: '上海', tier: '高频', status: '待唤醒', channel: 'direct' },
  { name: '贺云起', handle: 'he.yq', city: '苏州', tier: '新客', status: '活跃', channel: 'content' },
  { name: '董安然', handle: 'dong.ar', city: '广州', tier: '成长', status: '已流失', channel: 'ads' },
]

function buildCustomers(): CustomerRecord[] {
  const rng = createRng(99103)
  return CUSTOMER_SEEDS.map((c, idx) => {
    const ordersRange =
      c.tier === 'VIP' ? [14, 28] : c.tier === '高频' ? [7, 14] : c.tier === '成长' ? [3, 6] : [1, 2]
    const orders = Math.round(ordersRange[0] + rng() * (ordersRange[1] - ordersRange[0]))
    const avgOrder = Math.round(
      (c.tier === 'VIP' ? 380 : c.tier === '高频' ? 290 : 220) * (0.85 + rng() * 0.35),
    )
    const totalSpend = orders * avgOrder
    const lastActiveDays =
      c.status === '活跃'
        ? Math.floor(rng() * 12) + 1
        : c.status === '待唤醒'
          ? Math.floor(rng() * 25) + 18
          : Math.floor(rng() * 45) + 52
    const lastActive =
      lastActiveDays === 1
        ? '昨天'
        : lastActiveDays < 7
          ? `${lastActiveDays} 天前`
          : lastActiveDays < 30
            ? `${Math.floor(lastActiveDays / 7)} 周前`
            : `${Math.floor(lastActiveDays / 30)} 个月前`

    const joinMonth = 1 + ((idx * 3) % 11)
    const joinDay = 4 + ((idx * 7) % 22)
    const joinedAt = `2025-${String(joinMonth).padStart(2, '0')}-${String(joinDay).padStart(2, '0')}`
    const prodA = PRODUCTS_BASE[idx % PRODUCTS_BASE.length]
    const prodB = PRODUCTS_BASE[(idx + 2) % PRODUCTS_BASE.length]

    const events: CustomerEvent[] = [
      {
        id: `ev-${idx}-1`,
        title: `完成订单 · ${prodA.name}`,
        time: formatDateOffset(lastActiveDays).full,
        description: `实付 ${formatCurrency(avgOrder)} · 经由${CHANNEL_META[c.channel].name}`,
        tone: 'verified',
      },
      {
        id: `ev-${idx}-2`,
        title: `加购并浏览 · ${prodB.name}`,
        time: formatDateOffset(lastActiveDays + 6).full,
        description: '停留 4 分 18 秒，收藏至心愿单',
        tone: 'accent',
      },
      {
        id: `ev-${idx}-3`,
        title: '首次下单并加入会员',
        time: joinedAt,
        description: `注册城市：${c.city} · 来源：${CHANNEL_META[c.channel].name}`,
        tone: 'default',
      },
    ]

    return {
      id: `CUS-${String(1001 + idx)}`,
      name: c.name,
      email: `${c.handle}@mail.xinghe.cn`,
      avatarTone: ((idx % 5) + 1) as 1 | 2 | 3 | 4 | 5,
      tier: c.tier,
      totalSpend,
      orders,
      avgOrder,
      lastActive,
      lastActiveDays,
      status: c.status,
      channel: CHANNEL_META[c.channel].name,
      city: c.city,
      joinedAt,
      events,
    }
  })
}

export const INITIAL_CUSTOMERS: CustomerRecord[] = buildCustomers()

export const INITIAL_REPORTS: ScheduledReport[] = [
  {
    id: 'rep-1',
    name: '全站每日经营晨报',
    module: '全站经营概览',
    frequency: 'daily',
    scheduleText: '每日 09:00',
    nextRun: '明天 09:00',
    recipients: 'ops@xinghe.data, ceo@xinghe.data',
    lastSent: '今天 09:00',
    enabled: true,
  },
  {
    id: 'rep-2',
    name: '渠道投放与漏斗周报',
    module: '渠道投放漏斗',
    frequency: 'weekly',
    scheduleText: '每周一 09:30',
    nextRun: '2027-01-04 09:30',
    recipients: 'growth@xinghe.data',
    lastSent: '2026-12-28 09:30',
    enabled: true,
  },
  {
    id: 'rep-3',
    name: '高价值 VIP 复购预警',
    module: '客户分层与复购',
    frequency: 'weekly',
    scheduleText: '每周四 14:00',
    nextRun: '2026-12-31 14:00',
    recipients: 'crm@xinghe.data',
    lastSent: '2026-12-24 14:00',
    enabled: true,
  },
  {
    id: 'rep-4',
    name: '热销商品库存与动销月报',
    module: '商品销售排行',
    frequency: 'monthly',
    scheduleText: '每月 1 日 08:30',
    nextRun: '2027-01-01 08:30',
    recipients: 'supply@xinghe.data, merch@xinghe.data',
    lastSent: '2026-12-01 08:30',
    enabled: true,
  },
  {
    id: 'rep-5',
    name: '退款与异常订单巡检',
    module: '全站经营概览',
    frequency: 'daily',
    scheduleText: '每日 18:00',
    nextRun: '已暂停',
    recipients: 'service@xinghe.data',
    lastSent: '2026-12-20 18:00',
    enabled: false,
  },
]

import { useState } from 'react'
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  DatePicker,
  DescriptionList,
  DropdownMenu,
  Group,
  Input,
  LiveDot,
  Pagination,
  Progress,
  Row,
  SecretInput,
  Segmented,
  Select,
  SlidingNav,
  Switch,
  Table,
  Timeline,
  Tooltip,
  toast,
} from 'vellen-ui'

const TASKS = [
  { id: 'VL-104', title: '重构语义色板与暗色对比度校验', owner: '林知微', comments: 12, status: 'verified' as const, stateText: '已完成' },
  { id: 'VL-108', title: '实现 Select 键盘首字检索与自动翻转', owner: '周明', comments: 8, status: 'accent' as const, stateText: '进行中' },
  { id: 'VL-112', title: '补齐 Dialog 嵌套 ESC 栈单元测试', owner: '陈思', comments: 5, status: 'warning' as const, stateText: '待评审' },
  { id: 'VL-115', title: '编写 Tailwind v4 @layer 覆盖示例', owner: '许宁', comments: 9, status: 'verified' as const, stateText: '已完成' },
  { id: 'VL-119', title: '优化 Maple Mono 字体分片首屏加载', owner: '林知微', comments: 4, status: 'accent' as const, stateText: '进行中' },
]

export function WorkspaceExample() {
  const [nav, setNav] = useState<'tasks' | 'milestones' | 'releases'>('tasks')
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  const rows = TASKS.filter((t) => {
    if (filter === 'done' && t.status !== 'verified') return false
    if (filter === 'active' && t.status === 'verified') return false
    if (search.trim() && !t.title.includes(search.trim())) return false
    return true
  })

  return (
    <div className="ex-frame">
      <div className="ex-topbar">
        <div className="u-row">
          <strong style={{ fontSize: 14 }}>项目协作 · Issue Tracker</strong>
          <Badge variant="verified">
            <LiveDot tone="success" />
            Sprint 14
          </Badge>
        </div>
        <div className="u-row">
          <div style={{ width: 200 }}>
            <Input
              size="sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜索任务…"
            />
          </div>
          <Button size="sm" onClick={() => toast.success('已创建新的迭代任务')}>
            新建任务
          </Button>
        </div>
      </div>

      <div className="ex-body">
        <SlidingNav className="ex-sidebar" aria-label="工作台导航">
          <button
            type="button"
            className="ex-nav-btn"
            aria-current={nav === 'tasks' ? 'page' : undefined}
            onClick={() => setNav('tasks')}
          >
            <span>全部任务</span>
            <Badge variant="code">5</Badge>
          </button>
          <button
            type="button"
            className="ex-nav-btn"
            aria-current={nav === 'milestones' ? 'page' : undefined}
            onClick={() => setNav('milestones')}
          >
            <span>里程碑</span>
            <Badge variant="default">3</Badge>
          </button>
          <button
            type="button"
            className="ex-nav-btn"
            aria-current={nav === 'releases' ? 'page' : undefined}
            onClick={() => setNav('releases')}
          >
            <span>版本发布</span>
          </button>
        </SlidingNav>

        <div className="ex-content">
          <div className="u-between">
            <div>
              <h3 style={{ margin: 0, fontSize: 16 }}>
                {nav === 'tasks' ? '迭代任务列表' : nav === 'milestones' ? '里程碑进度' : '近期发布日志'}
              </h3>
              <p className="u-muted" style={{ margin: '3px 0 0' }}>
                点击左侧 SlidingNav 感受弹簧滑块，或切换右上角主题与密度档位。
              </p>
            </div>
            <Segmented
              size="sm"
              value={filter}
              onChange={setFilter}
              options={[
                { value: 'all', label: '全部' },
                { value: 'done', label: '已完成' },
                { value: 'active', label: '进行中' },
              ]}
            />
          </div>

          <Table
            rowKey={(r) => r.id}
            data={rows}
            columns={[
              { key: 'id', header: '编号', render: (r) => <span className="vl-mono">{r.id}</span> },
              { key: 'title', header: '任务标题', render: (r) => <strong>{r.title}</strong> },
              {
                key: 'owner',
                header: '负责人',
                render: (r) => (
                  <div className="u-row" style={{ gap: 6 }}>
                    <Avatar name={r.owner} size="sm" />
                    <span>{r.owner}</span>
                  </div>
                ),
              },
              { key: 'comments', header: '讨论', align: 'right', render: (r) => r.comments },
              {
                key: 'status',
                header: '状态',
                align: 'right',
                render: (r) => <Badge variant={r.status}>{r.stateText}</Badge>,
              },
            ]}
          />

          <Pagination compact page={page} pageSize={10} total={64} onPageChange={setPage} />
        </div>
      </div>
    </div>
  )
}

export function AccountExample() {
  const [mfa, setMfa] = useState(true)
  const [passkey, setPasskey] = useState(true)
  const [notify, setNotify] = useState(false)
  const [ttl, setTtl] = useState('30d')

  return (
    <div className="ex-frame">
      <div className="ex-topbar">
        <div className="u-row">
          <Avatar name="Alice Chen" size="sm" />
          <strong style={{ fontSize: 14 }}>账号与安全设置</strong>
        </div>
        <div className="u-row">
          <Badge variant="verified">
            <LiveDot tone="success" />
            安全评分 94
          </Badge>
          <DropdownMenu
            align="end"
            trigger={<Button size="xs" variant="outline">更多操作 ▾</Button>}
            items={[
              { id: 'export', label: '导出安全审计日志', onSelect: () => toast.success('已导出审计日志') },
              { kind: 'separator' },
              { id: 'revoke', label: '注销全部其他设备', danger: true, onSelect: () => toast.warning('已注销 2 台设备') },
            ]}
          />
        </div>
      </div>

      <div className="ex-content">
        <Alert
          tone="info"
          title="通行密钥已同步"
          description="当前账号已启用硬件安全密钥与 TOTP 双重保护，所有敏感操作均会写入审计日志。"
        />

        <div className="ex-account-grid">
          <div className="u-stack">
            <Group>
              <Row
                label="双因素认证（TOTP）"
                description="新设备登录时要求输入 6 位动态口令"
                control={<Switch checked={mfa} onCheckedChange={setMfa} />}
              />
              <Row
                label="通行密钥（Passkey）"
                description="支持 Touch ID / Windows Hello 免密登录"
                control={<Switch checked={passkey} onCheckedChange={setPasskey} />}
              />
              <Row
                label="异地登录邮件提醒"
                description="检测到非常用 IP 段登录时发送安全警报"
                control={<Switch checked={notify} onCheckedChange={setNotify} />}
              />
              <Row
                label="会话有效期"
                description="超过该时长后需重新验证身份"
                control={
                  <div style={{ width: 136 }}>
                    <Select
                      size="sm"
                      aria-label="会话有效期"
                      value={ttl}
                      onValueChange={setTtl}
                      options={[
                        { value: '7d', label: '7 天' },
                        { value: '30d', label: '30 天' },
                        { value: '90d', label: '90 天' },
                      ]}
                    />
                  </div>
                }
              />
            </Group>

            <Card>
              <CardHeader>
                <div className="u-between">
                  <strong style={{ fontSize: 13.5 }}>个人访问令牌（PAT）</strong>
                  <Button size="xs" variant="subtle" onClick={() => toast.success('已重新签发令牌')}>
                    轮换令牌
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="u-stack">
                <SecretInput defaultValue="vl_pat_8841f90c22be9a71" />
                <span className="u-muted">
                  SecretInput 默认屏蔽浏览器与密码管理器自动填充，避免凭据串值。
                </span>
              </CardContent>
            </Card>
          </div>

          <div className="u-stack">
            <Card>
              <CardHeader>
                <strong style={{ fontSize: 13.5 }}>最近安全动态</strong>
              </CardHeader>
              <CardContent>
                <Timeline
                  items={[
                    { title: 'Passkey 免密登录成功', time: '10 分钟前', tone: 'verified', description: 'macOS · Chrome 134 · 上海' },
                    { title: '轮换 CI/CD 发布令牌', time: '昨天 21:40', tone: 'accent', description: '旧令牌已自动失效' },
                    { title: '开启异地登录告警规则', time: '3 天前', tone: 'default' },
                  ]}
                />
              </CardContent>
            </Card>

            <DescriptionList
              columns={2}
              items={[
                { label: '活跃设备', value: '3 台' },
                { label: '恢复码剩余', value: '8 / 10' },
              ]}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

const CHART_SERIES: Record<string, { label: string; values: number[]; labels: string[]; active: string; delta: string; p95: string }> = {
  '7d': {
    label: '近 7 天请求吞吐（千次）',
    values: [48, 62, 55, 74, 86, 79, 92, 68, 75, 84, 91, 96],
    labels: ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'],
    active: '1,284',
    delta: '+8.4%',
    p95: '138 ms',
  },
  '30d': {
    label: '近 30 天日均请求分布（千次）',
    values: [52, 64, 58, 72, 69, 81, 88, 77, 84, 93, 86, 95],
    labels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8', 'W9', 'W10', 'W11', 'W12'],
    active: '4,920',
    delta: '+12.6%',
    p95: '142 ms',
  },
  '90d': {
    label: '本季度周均访问趋势（万次）',
    values: [38, 45, 51, 56, 63, 60, 72, 78, 84, 89, 94, 100],
    labels: ['1周', '2周', '3周', '4周', '5周', '6周', '7周', '8周', '9周', '10周', '11周', '12周'],
    active: '14,310',
    delta: '+24.1%',
    p95: '131 ms',
  },
}

const REGION_ROWS = [
  { region: 'ap-southeast-1（新加坡）', requests: '1,842,100', errorRate: '0.02%', latency: '96 ms', status: 'verified' as const },
  { region: 'ap-northeast-1（东京）', requests: '1,420,890', errorRate: '0.04%', latency: '118 ms', status: 'verified' as const },
  { region: 'us-west-2（俄勒冈）', requests: '986,400', errorRate: '0.11%', latency: '174 ms', status: 'warning' as const },
]

export function AnalyticsExample() {
  const [range, setRange] = useState<'7d' | '30d' | '90d'>('30d')
  const [compareDate, setCompareDate] = useState('2026-12-23')
  const series = CHART_SERIES[range]

  return (
    <div className="ex-frame">
      <div className="ex-topbar">
        <div className="u-row">
          <strong style={{ fontSize: 14 }}>运行指标看板 · Analytics</strong>
          <Badge variant="verified">
            <LiveDot tone="success" />
            实时采样
          </Badge>
        </div>
        <div className="u-row">
          <div style={{ width: 152 }}>
            <DatePicker size="xs" aria-label="基准日期" value={compareDate} onChange={setCompareDate} clearable={false} />
          </div>
          <Segmented
            size="sm"
            aria-label="统计周期"
            value={range}
            onChange={(v) => setRange(v as '7d' | '30d' | '90d')}
            options={[
              { value: '7d', label: '近 7 天' },
              { value: '30d', label: '近 30 天' },
              { value: '90d', label: '本季度' },
            ]}
          />
        </div>
      </div>

      <div className="ex-content">
        <div className="ex-kpi-grid">
          <Card>
            <CardContent>
              <div className="u-between">
                <span className="u-muted">活跃访问</span>
                <Badge variant="verified">{series.delta}</Badge>
              </div>
              <div className="ex-kpi-val">{series.active}</div>
              <div className="ex-kpi-sub">较上一统计周期持续增长</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <div className="u-between">
                <span className="u-muted">缓存命中率</span>
                <Badge variant="accent">稳定</Badge>
              </div>
              <div className="ex-kpi-val">96.8%</div>
              <div className="ex-kpi-sub">边缘节点命中占比 89.2%</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <div className="u-between">
                <span className="u-muted">P95 延迟</span>
                <Badge variant="verified">-18ms</Badge>
              </div>
              <div className="ex-kpi-val">{series.p95}</div>
              <div className="ex-kpi-sub">P50 中位延迟 46 ms</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <div className="u-between">
                <span className="u-muted">服务可用性</span>
                <LiveDot tone="success" />
              </div>
              <div className="ex-kpi-val">99.94%</div>
              <div className="ex-kpi-sub">最近 30 天零 P0 故障</div>
            </CardContent>
          </Card>
        </div>

        <div className="ex-analytics-split">
          <Card>
            <CardHeader>
              <div className="u-between">
                <strong style={{ fontSize: 13.5 }}>{series.label}</strong>
                <Badge variant="code">基准 {compareDate}</Badge>
              </div>
            </CardHeader>
            <CardContent className="ex-chart">
              <div className="ex-chart__bars">
                {series.values.map((val, i) => (
                  <Tooltip key={i} side="top" content={`${series.labels[i]} · 负载指数 ${val}`}>
                    <div className="ex-chart__col">
                      <div className="ex-chart__bar" style={{ height: `${val}%` }} />
                    </div>
                  </Tooltip>
                ))}
              </div>
              <div className="ex-chart__axis">
                {series.labels.map((lbl) => (
                  <span key={lbl}>{lbl}</span>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="u-between">
                <strong style={{ fontSize: 13.5 }}>季度目标进度</strong>
                <Badge variant="default">3 项</Badge>
              </div>
            </CardHeader>
            <CardContent className="u-stack" style={{ gap: 16 }}>
              <Progress label="核心组件无障碍审计" value={100} showValue tone="verified" />
              <Progress label="多主题语义令牌覆盖" value={84} showValue />
              <Progress label="端到端视觉回归测试" value={52} showValue tone="warning" />
              <div
                style={{
                  padding: '10px 12px',
                  borderRadius: 'var(--vl-radius-control)',
                  backgroundColor: 'var(--vl-surface)',
                  border: '1px solid var(--vl-border)',
                  fontSize: 12,
                  color: 'var(--vl-text-muted)',
                  lineHeight: 1.5,
                }}
              >
                所有指标与图表柱体均直接绑定 <code className="vl-mono">--vl-accent</code>，切换主题即时重绘。
              </div>
            </CardContent>
          </Card>
        </div>

        <Table
          rowKey={(r) => r.region}
          data={REGION_ROWS}
          columns={[
            { key: 'region', header: '边缘节点区域', render: (r) => <strong>{r.region}</strong> },
            { key: 'requests', header: '请求总量', align: 'right', render: (r) => <span className="vl-mono">{r.requests}</span> },
            { key: 'errorRate', header: '错误率', align: 'right', render: (r) => <span className="vl-mono">{r.errorRate}</span> },
            {
              key: 'latency',
              header: 'P95 延迟',
              align: 'right',
              render: (r) => <Badge variant={r.status}>{r.latency}</Badge>,
            },
          ]}
        />
      </div>
    </div>
  )
}

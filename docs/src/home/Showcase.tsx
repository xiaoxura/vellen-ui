import { useState } from 'react'
import {
  Accordion,
  Avatar,
  AvatarGroup,
  Badge,
  Button,
  Card,
  CardContent,
  Checkbox,
  CodeBlock,
  ColorPicker,
  DatePicker,
  Dialog,
  Drawer,
  DropdownMenu,
  Group,
  Input,
  LiveDot,
  Progress,
  RadioGroup,
  Row,
  SecretInput,
  Segmented,
  Select,
  Skeleton,
  Slider,
  Switch,
  Table,
  Tabs,
  Tooltip,
  VELLEN_THEMES,
  toast,
  useVellen,
  type ButtonStatus,
} from 'vellen-ui'

const DEPLOYMENTS = [
  { id: 'REL-42', env: 'Production', latency: '42 ms', status: 'verified' as const },
  { id: 'REL-41', env: 'Staging', latency: '68 ms', status: 'accent' as const },
  { id: 'REL-40', env: 'Preview', latency: '112 ms', status: 'warning' as const },
]

export function Showcase() {
  const { theme, setTheme } = useVellen()
  const [submitStatus, setSubmitStatus] = useState<ButtonStatus>('idle')
  const [following, setFollowing] = useState(false)
  const [autoSync, setAutoSync] = useState(true)
  const [strictCheck, setStrictCheck] = useState(true)
  const [region, setRegion] = useState('sg')
  const [plan, setPlan] = useState('team')
  const [viewMode, setViewMode] = useState('live')
  const [modalOpen, setModalOpen] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [dueDate, setDueDate] = useState('2026-12-23')
  const [accentPick, setAccentPick] = useState('#0169CC')
  const [sliderVal, setSliderVal] = useState(64)

  const handleSave = () => {
    setSubmitStatus('loading')
    window.setTimeout(() => {
      setSubmitStatus('success')
      toast.success('凭证已安全写入本地配置', {
        action: { label: '撤销', onClick: () => toast.info('已恢复上一版本') },
      })
      window.setTimeout(() => setSubmitStatus('idle'), 1500)
    }, 800)
  }

  return (
    <div className="home-grid">
      {/* Tile 1: Quick Credential Card */}
      <Card>
        <CardContent className="u-stack">
          <div className="tile-head">
            <h3 className="tile-title">快速接入凭证</h3>
            <Badge variant="verified">
              <LiveDot tone="success" />
              TLS
            </Badge>
          </div>
          <div className="u-stack-sm">
            <label className="u-label" htmlFor="sc-proj">工作区标识</label>
            <Input id="sc-proj" defaultValue="vellen-app-prod" size="sm" />
          </div>
          <div className="u-stack-sm">
            <label className="u-label" htmlFor="sc-key">API Secret（防误填）</label>
            <SecretInput id="sc-key" size="sm" defaultValue="vl_sk_98a7b6c5d4e3" />
          </div>
          <Checkbox defaultChecked label="仅在受信任域名下启用" />
          <Button block status={submitStatus} onClick={handleSave}>
            保存并验证连接
          </Button>
        </CardContent>
      </Card>

      {/* Tile 2: Team Profile Card */}
      <Card>
        <CardContent className="u-stack">
          <div className="u-between">
            <div className="u-row">
              <Avatar name="林知微" size="lg" />
              <div>
                <div style={{ fontWeight: 650, fontSize: 15 }}>林知微</div>
                <div className="u-muted">@linzhiwei · 设计工程组</div>
              </div>
            </div>
            <Button
              size="sm"
              variant={following ? 'secondary' : 'primary'}
              onClick={() => {
                setFollowing((v) => !v)
                toast.info(following ? '已取消关注' : '已关注林知微')
              }}
            >
              {following ? '已关注' : '关注'}
            </Button>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 8,
              padding: '10px 12px',
              borderRadius: 'var(--vl-radius-control)',
              backgroundColor: 'var(--vl-surface)',
              border: '1px solid var(--vl-border)',
            }}
          >
            <div>
              <div className="u-muted" style={{ fontSize: 11 }}>项目数</div>
              <div className="vl-tabular-nums" style={{ fontWeight: 700, fontSize: 16 }}>24</div>
            </div>
            <div>
              <div className="u-muted" style={{ fontSize: 11 }}>发布次数</div>
              <div className="vl-tabular-nums" style={{ fontWeight: 700, fontSize: 16 }}>1,420</div>
            </div>
            <div>
              <div className="u-muted" style={{ fontSize: 11 }}>协作者</div>
              <div className="vl-tabular-nums" style={{ fontWeight: 700, fontSize: 16 }}>14</div>
            </div>
          </div>

          <div className="u-between">
            <AvatarGroup>
              <Avatar name="周明" size="sm" />
              <Avatar name="陈思" size="sm" />
              <Avatar name="许宁" size="sm" />
              <Avatar name="+9" size="sm" />
            </AvatarGroup>
            <Tooltip content="最近 24 小时活跃协作者">
              <Badge variant="outline">实时协作中</Badge>
            </Tooltip>
          </div>
        </CardContent>
      </Card>

      {/* Tile 3: Group & Row Settings */}
      <Group>
        <Row
          label="自动云端同步"
          description="编辑停止 2 秒后写入远端快照"
          control={<Switch checked={autoSync} onCheckedChange={setAutoSync} />}
        />
        <Row
          label="发布前静态检查"
          description="阻断存在类型错误或测试失败的构建"
          control={<Switch checked={strictCheck} onCheckedChange={setStrictCheck} />}
        />
        <Row
          label="默认区域"
          control={
            <div style={{ width: 128 }}>
              <Select
                size="xs"
                aria-label="默认区域"
                value={region}
                onValueChange={setRegion}
                options={[
                  { value: 'sg', label: '新加坡' },
                  { value: 'jp', label: '东京' },
                  { value: 'us', label: '美西' },
                ]}
              />
            </div>
          }
        />
      </Group>

      {/* Tile 4: Deployment Table Micro-View */}
      <Card>
        <CardContent className="u-stack">
          <div className="tile-head">
            <h3 className="tile-title">最近发布记录</h3>
            <Badge variant="code">3 / 3</Badge>
          </div>
          <Table
            rowKey={(r) => r.id}
            data={DEPLOYMENTS}
            columns={[
              { key: 'id', header: '版本', render: (r) => <span className="vl-mono">{r.id}</span> },
              { key: 'env', header: '环境', render: (r) => r.env },
              {
                key: 'latency',
                header: '耗时',
                align: 'right',
                render: (r) => <Badge variant={r.status}>{r.latency}</Badge>,
              },
            ]}
          />
        </CardContent>
      </Card>

      {/* Tile 5: Progress & Quotas */}
      <Card>
        <CardContent className="u-stack">
          <div className="tile-head">
            <h3 className="tile-title">本月资源配额</h3>
            <Badge variant="accent">Pro</Badge>
          </div>
          <Progress label="构建分钟数" value={78} showValue />
          <Progress label="静态资产存储" value={42} showValue tone="verified" />
          <Progress label="带宽配额" value={88} showValue tone="warning" />
        </CardContent>
      </Card>

      {/* Tile 6: Radio Plan Selection */}
      <Card>
        <CardContent className="u-stack">
          <div className="tile-head">
            <h3 className="tile-title">部署形态</h3>
            <span className="u-muted">可随时切换</span>
          </div>
          <RadioGroup
            aria-label="部署形态"
            value={plan}
            onValueChange={setPlan}
            options={[
              { value: 'single', label: '单节点独立版', description: '零外部数据库依赖，开箱即跑' },
              { value: 'team', label: '团队协作版', description: '含统一认证、审计日志与对象存储' },
            ]}
          />
        </CardContent>
      </Card>

      {/* Tile 7: Quick Install CodeBlock */}
      <Card>
        <CardContent className="u-stack">
          <div className="tile-head">
            <h3 className="tile-title">两行引入</h3>
            <Badge variant="default">0 deps</Badge>
          </div>
          <CodeBlock
            filename="main.tsx"
            code={`import 'vellen-ui/styles.css'
import 'vellen-ui/themes.css'
import { Button } from 'vellen-ui'`}
          />
        </CardContent>
      </Card>

      {/* Tile 8: Tabs + Skeleton Preview */}
      <Card>
        <CardContent className="u-stack">
          <div className="u-between">
            <h3 className="tile-title">状态视图</h3>
            <Segmented
              size="sm"
              aria-label="加载状态"
              value={viewMode}
              onChange={setViewMode}
              options={[
                { value: 'live', label: '就绪' },
                { value: 'skeleton', label: '骨架' },
              ]}
            />
          </div>
          {viewMode === 'skeleton' ? (
            <div className="u-stack-sm" style={{ padding: '4px 0' }}>
              <div className="u-row">
                <Skeleton width={32} height={32} circle />
                <div className="u-stack-sm" style={{ flex: 1 }}>
                  <Skeleton width="55%" height={12} />
                  <Skeleton width="35%" height={10} />
                </div>
              </div>
              <Skeleton height={12} />
              <Skeleton width="82%" height={12} />
            </div>
          ) : (
            <Tabs
              defaultValue="summary"
              items={[
                {
                  value: 'summary',
                  label: '摘要',
                  content: (
                    <p className="u-muted" style={{ margin: 0, lineHeight: 1.6 }}>
                      采用语义令牌与 <code className="vl-mono">@layer components</code>，业务项目使用 Tailwind v4 覆盖样式零冲突。
                    </p>
                  ),
                },
                {
                  value: 'tokens',
                  label: '色阶',
                  content: (
                    <div className="u-row">
                      <Badge variant="default">bg</Badge>
                      <Badge variant="default">surface</Badge>
                      <Badge variant="accent">accent</Badge>
                      <Badge variant="verified">verified</Badge>
                    </div>
                  ),
                },
              ]}
            />
          )}
        </CardContent>
      </Card>

      {/* Tile 9: Overlays & Toast Triggers */}
      <Card>
        <CardContent className="u-stack">
          <div className="tile-head">
            <h3 className="tile-title">反馈与浮层</h3>
            <span className="u-muted">点击体验弹簧动效</span>
          </div>
          <div className="u-row">
            <Button size="sm" variant="subtle" onClick={() => setModalOpen(true)}>
              对话框
            </Button>
            <Button size="sm" variant="secondary" onClick={() => setDrawerOpen(true)}>
              抽屉
            </Button>
            <DropdownMenu
              trigger={
                <Button size="sm" variant="outline">
                  菜单 ▾
                </Button>
              }
              items={[
                { id: 'export', label: '导出配置', shortcut: '⌘E', onSelect: () => toast.success('配置已导出') },
                { id: 'warn', label: '检查依赖', onSelect: () => toast.warning('有 2 项待确认') },
                { kind: 'separator' },
                { id: 'err', label: '模拟异常', danger: true, onSelect: () => toast.error('同步失败，请重试') },
              ]}
            />
          </div>
          <Accordion
            variant="plain"
            items={[
              {
                id: 'faq',
                title: '快捷折叠说明',
                content: '支持单开/多开，采用 0fr → 1fr 柔和弹簧展开。',
              },
            ]}
          />
        </CardContent>
      </Card>

      {/* Tile 10: Instant Theme Swatches */}
      <Card>
        <CardContent className="u-stack">
          <div className="tile-head">
            <h3 className="tile-title">一键换肤（16 套内置）</h3>
            <Badge variant="code">{theme}</Badge>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {VELLEN_THEMES.map((item) => (
              <Tooltip key={item.id} content={`${item.name} · ${item.description}`}>
                <button
                  type="button"
                  aria-label={`切换到${item.name}主题`}
                  aria-pressed={theme === item.id}
                  onClick={() => setTheme(item.id)}
                  className="vl-focusable"
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: 7,
                    padding: 0,
                    cursor: 'pointer',
                    backgroundColor: item.swatches.bg,
                    border:
                      theme === item.id
                        ? '2px solid var(--vl-accent)'
                        : '1px solid var(--vl-border-strong)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: 999,
                      backgroundColor: item.swatches.accent,
                    }}
                  />
                </button>
              </Tooltip>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Tile 11: Pickers & Slider Micro-Control */}
      <Card>
        <CardContent className="u-stack">
          <div className="tile-head">
            <h3 className="tile-title">日期、取色与滑块</h3>
            <Badge variant="code">{sliderVal}%</Badge>
          </div>
          <div className="u-row" style={{ flexWrap: 'nowrap' }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <DatePicker size="sm" aria-label="截止日期" value={dueDate} onChange={setDueDate} />
            </div>
            <ColorPicker size="sm" aria-label="自定义强调色" value={accentPick} onChange={setAccentPick} />
          </div>
          <Slider aria-label="采样权重" value={sliderVal} onChange={setSliderVal} />
        </CardContent>
      </Card>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        size="sm"
        title="侧边抽屉示例"
        description="按 Escape 或点击遮罩关闭。"
      >
        <p className="u-muted" style={{ margin: 0, lineHeight: 1.65 }}>
          Drawer 与 Dialog、Select、DatePicker、CommandPalette 共享同一套全局 <code className="vl-mono">overlayStack</code>。
        </p>
      </Drawer>

      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="确认归档工作区"
        description="归档后仍可在只读历史中查阅，随时支持恢复。"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>取消</Button>
            <Button
              variant="primary"
              onClick={() => {
                setModalOpen(false)
                toast.success('已归档选定条目')
              }}
            >
              确认归档
            </Button>
          </>
        }
      >
        <p className="u-muted" style={{ margin: 0, lineHeight: 1.65 }}>
          Dialog 自动接入全局 <code className="vl-mono">overlayStack</code>，嵌套浮层按 Escape 仅关闭栈顶并精准恢复原焦点。
        </p>
      </Dialog>
    </div>
  )
}

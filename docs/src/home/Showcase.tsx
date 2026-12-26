import { useState } from 'react'
import {
  Badge,
  Button,
  Card,
  CardContent,
  CodeBlock,
  Combobox,
  DatePicker,
  Dialog,
  Field,
  NumberInput,
  Popover,
  SecretInput,
  Segmented,
  Select,
  SlidingTabs,
  Switch,
  Table,
  confirm,
  getOverlayStackDepth,
  toast,
  useVellen,
  type ButtonStatus,
} from 'vellen-ui'
import { href } from '../router'

const DERIVED_CHIPS = [
  { name: '--vl-accent', varExpr: 'var(--vl-accent)', kind: '输入' },
  { name: '--vl-bg', varExpr: 'var(--vl-bg)', kind: '输入' },
  { name: '--vl-surface', varExpr: 'var(--vl-surface)', kind: '输入' },
  { name: '--vl-text', varExpr: 'var(--vl-text)', kind: '输入' },
  { name: '--vl-accent-soft', varExpr: 'var(--vl-accent-soft)', kind: '派生' },
  { name: '--vl-accent-border', varExpr: 'var(--vl-accent-border)', kind: '派生' },
  { name: '--vl-text-muted', varExpr: 'var(--vl-text-muted)', kind: '派生' },
  { name: '--vl-text-subtle', varExpr: 'var(--vl-text-subtle)', kind: '派生' },
  { name: '--vl-border-strong', varExpr: 'var(--vl-border-strong)', kind: '派生' },
  { name: '--vl-verified-soft', varExpr: 'var(--vl-verified-soft)', kind: '派生' },
  { name: '--vl-warning-soft', varExpr: 'var(--vl-warning-soft)', kind: '派生' },
  { name: '--vl-danger-soft', varExpr: 'var(--vl-danger-soft)', kind: '派生' },
]

interface SpecRow {
  id: string
  pkg: string
  gzip: number
  role: string
}

const BUNDLE_SPECS: readonly SpecRow[] = [
  { id: 's-base', pkg: 'styles/base.css', gzip: 2.9, role: 'Tokens + 物理弹簧 + 焦点环' },
  { id: 's-table', pkg: 'styles/table.css', gzip: 1.8, role: '三态排序 + 半选多选 + 骨架' },
  { id: 's-themes', pkg: 'themes.css', gzip: 2.1, role: '16 套浅暗纸墨 6 色预设' },
  { id: 's-tw', pkg: 'tailwind.css', gzip: 0.6, role: 'Tailwind v4 @theme inline 桥接' },
  { id: 's-full', pkg: 'styles.css (全量)', gzip: 16.4, role: '全部 42 个组件 @layer 合集' },
]

export function Showcase() {
  const { motion, setMotion } = useVellen()
  const [springTab, setSpringTab] = useState<'soft' | 'standard' | 'snappy'>('standard')
  const [okStatus, setOkStatus] = useState<ButtonStatus>('idle')
  const [errStatus, setErrStatus] = useState<ButtonStatus>('idle')
  const [autoSign, setAutoSign] = useState(true)

  const [rateLimit, setRateLimit] = useState(1500)
  const [secretVal, setSecretVal] = useState('whsec_vellen_90a1f8c2e4')
  const [selectedMods, setSelectedMods] = useState<string[]>(['table', 'dialog', 'combobox'])

  const [stackDialogOpen, setStackDialogOpen] = useState(false)
  const [nestedCluster, setNestedCluster] = useState('cn-east')
  const [nestedDate, setNestedDate] = useState('2026-12-28')

  const triggerOk = () => {
    if (okStatus !== 'idle') return
    setOkStatus('loading')
    window.setTimeout(() => {
      setOkStatus('success')
      window.setTimeout(() => setOkStatus('idle'), 1600)
    }, 700)
  }

  const triggerErr = () => {
    if (errStatus !== 'idle') return
    setErrStatus('loading')
    window.setTimeout(() => {
      setErrStatus('error')
      window.setTimeout(() => setErrStatus('idle'), 1600)
    }, 700)
  }

  return (
    <div className="bento-grid">
      {/* —— Unit 1: 6 -> 28 Semantic Derivation Inspector —— */}
      <Card className="bento-span-7">
        <CardContent className="u-stack">
          <div className="bento-head" style={{ marginBottom: 0 }}>
            <div>
              <h2 className="bento-title">01 · 6 基础色 → 28+ 语义令牌实时推演</h2>
              <span className="u-muted">
                每个主题仅声明 6 个基础 HEX，其余描边、次级墨色与三色状态底均由原生 CSS color-mix() 实时合成
              </span>
            </div>
            <Button size="xs" variant="ghost" href={href('/docs/theming')}>
              定制指南 →
            </Button>
          </div>

          <div className="token-derivation-grid">
            {DERIVED_CHIPS.map((chip) => (
              <div key={chip.name} className="token-chip">
                <span className="token-chip__dot" style={{ backgroundColor: chip.varExpr }} />
                <div style={{ minWidth: 0 }}>
                  <div className="token-chip__name" title={chip.name}>
                    {chip.name.replace('--vl-', '')}
                  </div>
                  <div className="u-muted" style={{ fontSize: 10.5 }}>
                    {chip.kind}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* —— Unit 2: Physical Spring & Process Morph Lab —— */}
      <Card className="bento-span-5">
        <CardContent className="u-stack">
          <div className="bento-head" style={{ marginBottom: 0 }}>
            <h2 className="bento-title">02 · CSS linear() 物理弹簧与过程态</h2>
            <div className="u-row" style={{ gap: 6 }}>
              <span className="u-muted" style={{ fontSize: 11.5 }}>减弱动效</span>
              <Switch
                size="sm"
                checked={motion === 'reduced'}
                onCheckedChange={(r) => setMotion(r ? 'reduced' : 'full')}
                aria-label="切换减弱动效模式"
              />
            </div>
          </div>

          <SlidingTabs
            pillVariant="soft"
            role="tablist"
            aria-label="三档弹簧曲线"
            style={{
              display: 'flex',
              padding: 3,
              borderRadius: 'var(--vl-radius-control)',
              border: '1px solid var(--vl-border)',
              backgroundColor: 'var(--vl-surface)',
            }}
          >
            {(
              [
                ['soft', '柔和 0% 过冲'],
                ['standard', '标准 ~3% 过冲'],
                ['snappy', '清脆回弹'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={springTab === id}
                className="stage-tab-btn vl-focusable"
                style={{ flex: 1, justifyContent: 'center', padding: '5px 8px', fontSize: 12 }}
                onClick={() => setSpringTab(id)}
              >
                {label}
              </button>
            ))}
          </SlidingTabs>

          <div className="u-row">
            <Button
              size="sm"
              variant="primary"
              status={okStatus}
              statusText={okStatus === 'loading' ? '构建中…' : '对勾描边完成'}
              onClick={triggerOk}
            >
              成功态落笔
            </Button>
            <Button
              size="sm"
              variant="outline"
              status={errStatus}
              statusText={errStatus === 'loading' ? '连接中…' : '连接拒绝'}
              onClick={triggerErr}
            >
              失败态轻抖
            </Button>
          </div>

          <div className="u-between">
            <Segmented
              size="sm"
              defaultValue="esm"
              options={[
                { value: 'esm', label: 'ESM' },
                { value: 'cjs', label: 'CJS' },
                { value: 'css', label: 'CSS' },
              ]}
            />
            <div className="u-row" style={{ gap: 8 }}>
              <span className="u-muted">自动加签</span>
              <Switch checked={autoSign} onCheckedChange={setAutoSign} aria-label="自动加签" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* —— Unit 3: Anti-Autofill Credentials & Stepper Controls —— */}
      <Card className="bento-span-6">
        <CardContent className="u-stack">
          <div className="bento-head" style={{ marginBottom: 0 }}>
            <div>
              <h2 className="bento-title">03 · 防误填密钥、精度步进与折叠多选</h2>
              <span className="u-muted">
                SecretInput 采用 -webkit-text-security 阻断浏览器保存密码弹窗
              </span>
            </div>
            <Badge size="sm" variant="code">NO_AUTOFILL</Badge>
          </div>

          <div className="u-grid-2">
            <Field label="Webhook 签名密钥" htmlFor="bento-secret">
              <SecretInput
                id="bento-secret"
                size="sm"
                mono
                value={secretVal}
                onChange={(e) => setSecretVal(e.target.value)}
              />
            </Field>
            <Field label="网关限流配额" htmlFor="bento-qps">
              <NumberInput
                id="bento-qps"
                size="sm"
                min={100}
                max={9000}
                step={100}
                suffix="req/s"
                value={rateLimit}
                onChange={setRateLimit}
              />
            </Field>
          </div>

          <Field label="按需引入组件包（maxTagCount=2 自动折叠 +N）" htmlFor="bento-combo">
            <Combobox
              id="bento-combo"
              size="sm"
              multiple
              clearable
              maxTagCount={2}
              value={selectedMods}
              onValueChange={(v) => setSelectedMods(v as string[])}
              options={[
                { value: 'table', label: 'table.css', group: '数据展示', description: '排序与半选表格' },
                { value: 'dialog', label: 'dialog.css', group: '浮层体系', description: '模态框与焦点锁' },
                { value: 'combobox', label: 'combobox.css', group: '表单控件', description: '多选搜索框' },
                { value: 'date-picker', label: 'date-picker.css', group: '选择器', description: '零依赖月历' },
              ]}
            />
          </Field>
        </CardContent>
      </Card>

      {/* —— Unit 4: Sortable CSS Bundle Micro-Table —— */}
      <Card className="bento-span-6" padding="none">
        <div style={{ padding: '14px 16px 10px' }} className="u-between">
          <div>
            <h2 className="bento-title">04 · 构建分包体积微表（点击表头实时排序）</h2>
            <span className="u-muted">升级版 Table 原生支持三态列排序与等宽数值右对齐</span>
          </div>
          <Button size="xs" variant="ghost" href={href('/docs/table')}>
            Table 文档 →
          </Button>
        </div>
        <Table
          dense
          rowKey={(r) => r.id}
          defaultSortKey="gzip"
          defaultSortOrder="asc"
          data={BUNDLE_SPECS}
          columns={[
            {
              key: 'pkg',
              header: '样式入口',
              sortable: (a, b) => a.pkg.localeCompare(b.pkg),
              render: (r) => <code className="vl-mono" style={{ fontSize: 12 }}>{r.pkg}</code>,
            },
            {
              key: 'role',
              header: '包含能力',
              ellipsis: true,
              render: (r) => <span className="u-muted">{r.role}</span>,
            },
            {
              key: 'gzip',
              header: 'Gzip',
              align: 'right',
              width: 96,
              sortable: (a, b) => a.gzip - b.gzip,
              render: (r) => <span className="vl-mono">{r.gzip.toFixed(1)} KB</span>,
            },
          ]}
        />
      </Card>

      {/* —— Unit 5: Global LIFO overlayStack Test Bench —— */}
      <Card className="bento-span-5">
        <CardContent className="u-stack">
          <div className="bento-head" style={{ marginBottom: 0 }}>
            <h2 className="bento-title">05 · 全局 overlayStack 栈顶隔离</h2>
            <Badge size="sm" variant="outline">10 类浮层统一管理</Badge>
          </div>

          <p className="u-muted" style={{ margin: 0, lineHeight: 1.6 }}>
            在模态框内继续展开下拉框、日历或二次确认框时，按 <code className="vl-mono">Escape</code>{' '}
            严格仅关闭最顶层浮层，绝不穿透误关外层表单。
          </p>

          <div className="u-row">
            <Button size="sm" variant="secondary" onClick={() => setStackDialogOpen(true)}>
              实测嵌套浮层出栈
            </Button>

            <Popover
              width={250}
              trigger={<Button size="sm" variant="outline">就近气泡 Popover</Button>}
            >
              {({ close }) => (
                <div className="u-stack-sm">
                  <strong style={{ fontSize: 13 }}>非模态轻量批注卡</strong>
                  <span className="u-muted">点击外部或按 ESC 立即出栈并归还焦点。</span>
                  <Button size="xs" variant="primary" onClick={close}>
                    明白了
                  </Button>
                </div>
              )}
            </Popover>
          </div>

          <Dialog
            open={stackDialogOpen}
            onClose={() => setStackDialogOpen(false)}
            title="嵌套浮层栈实测（第 1 层 Dialog）"
            description="请展开下方任意选择器（第 2 层）并按下键盘 Escape。"
            footer={
              <>
                <Button variant="ghost" onClick={() => setStackDialogOpen(false)}>
                  关闭弹窗
                </Button>
                <Button
                  variant="primary"
                  onClick={async () => {
                    const ok = await confirm({
                      title: '确认提交演练？（第 2 层 Confirm）',
                      description: '此时按 Escape 只会关闭本确认框，底层 Dialog 不会受影响。',
                    })
                    if (ok) {
                      toast.success('栈顶隔离校验通过')
                      setStackDialogOpen(false)
                    }
                  }}
                >
                  再叠一层 confirm()
                </Button>
              </>
            }
          >
            <div className="u-stack">
              <Badge variant="code">当前栈深：{Math.max(1, getOverlayStackDepth())}</Badge>
              <div className="u-grid-2">
                <Select
                  value={nestedCluster}
                  onValueChange={setNestedCluster}
                  options={[
                    { value: 'cn-east', label: '华东双活节点' },
                    { value: 'ap-sg', label: '新加坡边缘节点' },
                  ]}
                />
                <DatePicker value={nestedDate} onChange={setNestedDate} />
              </div>
            </div>
          </Dialog>
        </CardContent>
      </Card>

      {/* —— Unit 6: @layer components Zero-!important Override —— */}
      <Card className="bento-span-7">
        <CardContent className="u-stack">
          <div className="bento-head" style={{ marginBottom: 0 }}>
            <div>
              <h2 className="bento-title">06 · 原生 @layer components 零 !important 覆盖</h2>
              <span className="u-muted">
                全库 0 处 !important，宿主普通样式或 Tailwind CSS v4 @layer utilities 天然更高优先级
              </span>
            </div>
            <Badge size="sm" variant="verified">Tailwind v4 Ready</Badge>
          </div>

          <div className="u-between">
            <div className="u-row">
              <Button size="sm" variant="primary">
                默认几何圆角
              </Button>
              <Button size="sm" variant="primary" className="showcase-custom-pill">
                无 !important 胶囊覆写
              </Button>
            </div>
            <span className="vl-mono u-muted" style={{ fontSize: 11.5 }}>
              components &lt; unlayered / utilities
            </span>
          </div>

          <CodeBlock
            language="tsx"
            highlightLines={[3]}
            code={`// vellen-ui 组件样式全部处于 @layer components
<Button variant="primary">默认圆角</Button>
<Button variant="primary" className="rounded-full px-5">Tailwind v4 直接覆盖</Button>`}
          />
        </CardContent>
      </Card>
    </div>
  )
}

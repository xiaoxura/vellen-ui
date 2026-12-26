import { useState } from 'react'
import {
  Alert,
  Badge,
  Button,
  CodeBlock,
  DatePicker,
  DescriptionList,
  Dialog,
  Segmented,
  Select,
  Table,
  ThemeToggle,
  confirm,
  getOverlayStackDepth,
  toast,
  useVellen,
} from 'vellen-ui'
import { A11yNotes, Demo, DocPage, DocSection, PropsTable, type PropRow } from '../../doc/DocKit'

const STYLE_ENTRIES = [
  {
    entry: 'vellen-ui/styles.css',
    scope: '基础令牌、动效与全部组件样式合集',
    note: '推荐常规项目引入，规则全部位于 @layer components',
  },
  {
    entry: 'vellen-ui/themes.css',
    scope: '内置 16 套浅色与深色主题配色（12 浅 + 4 暗）',
    note: '使用内置主题时引入，纯自定义配色可省略',
  },
  {
    entry: 'vellen-ui/page.css',
    scope: '页面背景色、默认行高、选区高亮与细滚动条',
    note: '独立存放 html/body 样式，默认不污染宿主全局布局',
  },
  {
    entry: 'vellen-ui/tailwind.css',
    scope: 'Tailwind CSS v4 @theme inline 语义令牌桥接',
    note: '提供 bg-bg、bg-surface、bg-fill、text-accent、text-accent-text 等工具类',
  },
  {
    entry: 'vellen-ui/styles/base.css',
    scope: '按需引入时的前置基础包（令牌、动效与焦点环）',
    note: '配合单组件样式实现最小体积加载',
  },
  {
    entry: 'vellen-ui/styles/<name>.css',
    scope: '43 份独立单组件样式（如 button.css、table.css）',
    note: '自动包含内部子组件样式，无需手动补齐依赖',
  },
]

const PROVIDER_PROPS: PropRow[] = [
  {
    name: 'children',
    type: 'React.ReactNode',
    required: true,
    description: '应用内容节点。',
  },
  {
    name: 'defaultTheme',
    type: 'VellenThemeId',
    default: "'qingxing'",
    description: '初始默认主题 ID，支持 16 套内置主题或自定义主题名。',
  },
  {
    name: 'defaultDarkTheme',
    type: 'VellenThemeId',
    default: "'wuye'",
    description: '首次切换至深色模式时使用的暗色主题 ID。',
  },
  {
    name: 'defaultColorMode',
    type: "'light' | 'dark' | 'auto'",
    default: "'auto'",
    description: '色彩模式；auto 会根据当前主题自动匹配浅色或深色派生规则。',
  },
  {
    name: 'defaultDensity',
    type: "'compact' | 'comfortable'",
    default: "'comfortable'",
    description: '默认尺寸密度：comfortable（40px 标准高度）或 compact（36px 紧凑高度）。',
  },
  {
    name: 'defaultMotion',
    type: "'auto' | 'full' | 'reduced'",
    default: "'auto'",
    description: '动效策略；auto 会跟随系统「减弱动态效果」设置。',
  },
  {
    name: 'themeTransition',
    type: 'boolean',
    default: 'true',
    description: '切换主题时是否从点击位置触发圆形扩散过渡动画。',
  },
  {
    name: 'storageKey',
    type: 'string',
    description: '传入后自动将主题、密度与动效偏好保存在 localStorage。',
  },
]

export function GettingStartedPage() {
  return (
    <DocPage
      title="快速开始"
      lead="vellen-ui 是一套零第三方运行时依赖的 React 组件库。全部组件样式位于 CSS @layer components 中，可直接搭配原生 CSS 或 Tailwind CSS v4 使用。"
    >
      <DocSection
        title="安装"
        description="仅依赖宿主项目的 react >= 18 与 react-dom >= 18，不包含任何第三方运行时子包。"
      >
        <CodeBlock
          filename="terminal"
          language="bash"
          code={`npm install vellen-ui

# 本地多项目联调（package.json）
{
  "dependencies": {
    "vellen-ui": "file:../vellen-ui"
  }
}`}
        />
      </DocSection>

      <DocSection
        title="入口配置"
        description="组件源码不隐式引入 CSS，请在应用入口显式加载样式文件，并用 VellenProvider 包裹根组件。"
      >
        <CodeBlock
          filename="src/main.tsx"
          showLineNumbers
          highlightLines={[1, 2, 16, 28, 29]}
          code={`import 'vellen-ui/styles.css'
import 'vellen-ui/themes.css'
import 'vellen-ui/page.css' // 可选：页面底色与滚动条

import {
  Button,
  ConfirmViewport,
  ThemeToggle,
  ToastViewport,
  VellenProvider,
  confirm,
  toast,
} from 'vellen-ui'

export function App() {
  return (
    <VellenProvider
      defaultTheme="qingxing"
      defaultDarkTheme="wuye"
      storageKey="app-appearance"
    >
      <ThemeToggle />
      <Button
        onClick={async () => {
          const ok = await confirm({ title: '确认保存更改？' })
          if (ok) toast.success('更改已保存')
        }}
      >
        保存更改
      </Button>
      <ConfirmViewport />
      <ToastViewport />
    </VellenProvider>
  )
}`}
        />
      </DocSection>

      <DocSection
        title="样式入口"
        description="支持一次性全量引入，也支持在对首屏体积敏感的场景下按单组件拆分引入。"
      >
        <Table
          rowKey={(r) => r.entry}
          data={STYLE_ENTRIES}
          columns={[
            {
              key: 'entry',
              header: '路径',
              width: '28%',
              render: (r) => <code className="vl-mono">{r.entry}</code>,
            },
            { key: 'scope', header: '包含内容', render: (r) => r.scope },
            {
              key: 'note',
              header: '说明',
              render: (r) => <span className="u-muted">{r.note}</span>,
            },
          ]}
        />
      </DocSection>

      <DocSection
        title="配合 Tailwind CSS v4"
        description="全库零 !important，Tailwind 的 @layer utilities 优先级天然高于 @layer components，可直接用 className 覆盖任意组件样式。"
      >
        <CodeBlock
          filename="src/styles/app.css"
          language="css"
          showLineNumbers
          code={`@import "tailwindcss";
@import "vellen-ui/styles.css";
@import "vellen-ui/themes.css";
@import "vellen-ui/tailwind.css";

/* 可直接在组件上使用工具类调整尺寸或圆角：
   <Button className="w-full rounded-full px-6">立即开始</Button> */`}
        />
        <Alert
          tone="info"
          title="三套字体分工"
          description="--vl-font-ui 负责界面正文，--vl-font-serif 用于长文与刊物标题点缀，--vl-font-code 优先使用 Maple Mono 渲染代码与等宽数字。"
        />
      </DocSection>

      <DocSection title="API">
        <PropsTable title="VellenProviderProps" rows={PROVIDER_PROPS} />
      </DocSection>
    </DocPage>
  )
}

const MOTION_TOKENS = [
  {
    token: '--vl-ms',
    val: '1（减弱动效时为 0）',
    usage: '全局动效时长倍率，所有过渡与动画时长均乘以该变量',
  },
  {
    token: '--vl-dur-1 / 2 / 3 / 4',
    val: '90 / 150 / 240 / 340ms',
    usage: '按压反馈、颜色渐变、浮层展开与抽屉滑出的四档基准时长',
  },
  {
    token: '--vl-spring-soft',
    val: 'linear(...) · 460ms',
    usage: '无过冲柔和弹簧，用于对话框、折叠面板与进度条',
  },
  {
    token: '--vl-spring',
    val: 'linear(...) · 420ms',
    usage: '带轻微回弹的标准弹簧，用于导航滑块、分段控制与开关',
  },
  {
    token: '--vl-spring-snappy',
    val: 'linear(...) · 300ms',
    usage: '轻快短促弹簧，用于按钮按压、复选框勾选与悬停提示',
  },
]

const OVERLAY_HOOKS_ROWS: PropRow[] = [
  {
    name: 'useOverlayEscape(active, onEscape, disabled?)',
    type: '(boolean, () => void, boolean?) => void',
    description: '注册到全局叠层栈，按下 Escape 时仅关闭最顶层浮层。',
  },
  {
    name: 'useBodyScrollLock(active)',
    type: '(boolean) => void',
    description: '引用计数式页面滚动锁，多层弹窗全部关闭后自动恢复滚动。',
  },
  {
    name: 'useFocusTrap(active, containerRef)',
    type: '(boolean, RefObject<HTMLElement | null>) => void',
    description: '将 Tab 焦点约束在顶层弹窗内，并在关闭后把焦点归还给触发按钮。',
  },
  {
    name: 'getOverlayStackDepth()',
    type: '() => number',
    description: '返回当前已打开的浮层栈层数。',
  },
]

export function MotionGuidePage() {
  const { motion, setMotion } = useVellen()
  const [pulse, setPulse] = useState(false)
  const [stackModalOpen, setStackModalOpen] = useState(false)
  const [city, setCity] = useState('shanghai')
  const [planDate, setPlanDate] = useState('2026-12-28')

  return (
    <DocPage
      title="动效与浮层栈"
      lead="使用纯 CSS linear() 弹簧曲线、View Transition 圆形换肤与统一的 overlayStack 叠层管理，无需额外动画库即可获得自然的交互手感。"
    >
      <DocSection
        title="弹簧曲线"
        description="点击按钮对比三档 CSS 弹簧的位移节奏；切换为「减弱动效」后所有过渡会立即归零。"
      >
        <Demo
          layout="col"
          code={`const { motion, setMotion } = useVellen()
// 所有动画时长均乘以 var(--vl-ms)，自动响应系统减弱动效偏好`}
        >
          <div className="u-row" style={{ gap: 12 }}>
            <Button size="sm" variant="secondary" onClick={() => setPulse((v) => !v)}>
              播放弹簧对比
            </Button>
            <Segmented
              size="sm"
              aria-label="动效模式"
              value={motion}
              onChange={setMotion}
              options={[
                { value: 'auto', label: '跟随系统' },
                { value: 'full', label: '完整动效' },
                { value: 'reduced', label: '减弱动效' },
              ]}
            />
            <ThemeToggle />
          </div>

          <div className="u-stack-sm" style={{ width: '100%', maxWidth: 520 }}>
            {[
              { name: 'spring-soft · 柔和无过冲', curve: 'var(--vl-spring-soft)', dur: 'var(--vl-spring-soft-dur)' },
              { name: 'spring · 标准微回弹', curve: 'var(--vl-spring)', dur: 'var(--vl-spring-dur)' },
              { name: 'spring-snappy · 轻快短回弹', curve: 'var(--vl-spring-snappy)', dur: 'var(--vl-spring-snappy-dur)' },
            ].map((row) => (
              <div
                key={row.name}
                style={{
                  height: 36,
                  borderRadius: 'var(--vl-radius-control)',
                  backgroundColor: 'var(--vl-fill)',
                  padding: '4px 6px',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <div
                  style={{
                    padding: '0 12px',
                    height: 26,
                    borderRadius: 'var(--vl-radius-sm)',
                    backgroundColor: 'var(--vl-ink)',
                    color: 'var(--vl-ink-fg)',
                    fontSize: 12,
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    transform: pulse ? 'translateX(150px)' : 'translateX(0px)',
                    transition: `transform ${row.dur} ${row.curve}`,
                  }}
                >
                  {row.name}
                </div>
              </div>
            ))}
          </div>
        </Demo>

        <Table
          rowKey={(r) => r.token}
          data={MOTION_TOKENS}
          columns={[
            { key: 'token', header: '令牌', width: '28%', render: (r) => <code className="vl-mono">{r.token}</code> },
            { key: 'val', header: '默认值', width: '24%', render: (r) => <Badge variant="code">{r.val}</Badge> },
            { key: 'usage', header: '用途', render: (r) => r.usage },
          ]}
        />
      </DocSection>

      <DocSection
        title="嵌套弹窗"
        description="打开对话框后，在内部继续展开下拉框、日历或二次确认框，连续按下 Escape 会按后进先出顺序逐层关闭。"
      >
        <Demo
          code={`<Dialog open={open} onClose={() => setOpen(false)} title="安排日程">
  <Select value={city} onValueChange={setCity} options={...} />
  <DatePicker value={date} onChange={setDate} />
  <Button onClick={() => confirm({ title: '确认发布日程？' })}>二次确认</Button>
</Dialog>`}
        >
          <Button variant="primary" onClick={() => setStackModalOpen(true)}>
            体验多层嵌套弹窗
          </Button>
        </Demo>

        <Dialog
          open={stackModalOpen}
          onClose={() => setStackModalOpen(false)}
          title="新建团队日程"
          description="展开下拉菜单或二次确认框后按 Escape，只会关闭当前最上层浮层。"
          footer={
            <>
              <Button variant="ghost" onClick={() => setStackModalOpen(false)}>
                取消
              </Button>
              <Button
                variant="primary"
                onClick={async () => {
                  const ok = await confirm({
                    title: '确认发送日程邀请？',
                    description: '此时按 Escape 仅关闭确认框，外层对话框会保持打开。',
                  })
                  if (ok) {
                    toast.success('日程邀请已发送')
                    setStackModalOpen(false)
                  }
                }}
              >
                发送邀请
              </Button>
            </>
          }
        >
          <div className="u-stack">
            <div className="u-between">
              <span className="u-label">当前浮层栈深度</span>
              <Badge variant="accent">depth = {Math.max(1, getOverlayStackDepth())}</Badge>
            </div>
            <div className="u-grid-2">
              <div className="u-stack-sm">
                <span className="u-label">会议地点</span>
                <Select
                  value={city}
                  onValueChange={setCity}
                  options={[
                    { value: 'shanghai', label: '上海办公室', description: '3 楼木兰会议室' },
                    { value: 'hangzhou', label: '杭州办公室', description: '西溪园区 B 座' },
                    { value: 'online', label: '线上语音室', description: '自动生成会议链接' },
                  ]}
                />
              </div>
              <div className="u-stack-sm">
                <span className="u-label">活动日期</span>
                <DatePicker value={planDate} onChange={setPlanDate} />
              </div>
            </div>
          </div>
        </Dialog>

        <DescriptionList
          columns={3}
          items={[
            {
              label: '统一管理的 11 类浮层',
              value: 'Dialog、Drawer、Confirm、CommandPalette、Select、Combobox、DatePicker、ColorPicker、DropdownMenu/ContextMenu、Popover、Tooltip',
            },
            {
              label: '滚动锁定',
              value: '多层模态框叠加打开时按引用计数锁定页面滚动，关闭内层确认框不会提前释放外层锁定。',
            },
            {
              label: '焦点归还',
              value: '弹窗打开时自动将焦点移入面板或 data-autofocus 元素，关闭后准确退回原触发按钮。',
            },
          ]}
        />
      </DocSection>

      <DocSection title="API">
        <PropsTable title="overlayStack Exports" rows={OVERLAY_HOOKS_ROWS} />
        <A11yNotes
          items={[
            <>开启系统「减弱动态效果」或设置 <code>data-vl-motion=&quot;reduced&quot;</code> 时，<code>--vl-ms</code> 自动变为 <code>0</code>，所有动画瞬时完成，加载图标自动转为静态显示。</>,
            <>中文输入法组词期间（<code>isComposing === true</code>）按下 <code>Escape</code> 仅取消候选词，不会误关当前弹窗。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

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
    scope: '全量样式（Tokens + Motion + Base + 全部组件无重复合集）',
    note: '推荐常规项目一键接入，全包裹在 @layer components 内',
  },
  {
    entry: 'vellen-ui/themes.css',
    scope: '内置 16 套纸墨浅/暗色主题预设（12 浅 + 4 暗）',
    note: '按需引入；纯自定义品牌色项目可省略',
  },
  {
    entry: 'vellen-ui/page.css',
    scope: '可选页面画布背景、排版行高、选区高亮与细滚动条',
    note: '严格隔离 html/body 规则，默认绝不污染宿主全局布局',
  },
  {
    entry: 'vellen-ui/tailwind.css',
    scope: 'Tailwind CSS v4 @theme inline 语义令牌桥接',
    note: '直接解锁 bg-bg / bg-surface / text-accent / font-mono 等工具类',
  },
  {
    entry: 'vellen-ui/styles/base.css',
    scope: '按需加载时的唯一前置基础包（Tokens + Motion + 焦点环）',
    note: '搭配 vellen-ui/styles/<name>.css 实现极致体积裁剪',
  },
  {
    entry: 'vellen-ui/styles/<name>.css',
    scope: '43 份自洽单组件样式（如 table.css、context-menu.css、dialog.css）',
    note: '自动内联内部组合组件样式依赖，加载顺序 100% 由宿主掌控',
  },
]

const PROVIDER_PROPS: PropRow[] = [
  {
    name: 'children',
    type: 'React.ReactNode',
    required: true,
    description: '应用子树内容。',
  },
  {
    name: 'defaultTheme',
    type: 'VellenThemeId',
    default: "'qingxing'",
    description: '初始浅色（或默认）主题 ID，支持 16 套内置预设或自定义扩展主题名。',
  },
  {
    name: 'defaultDarkTheme',
    type: 'VellenThemeId',
    default: "'wuye'",
    description: '首次调用 toggleColorMode() 切入夜间模式时采用的默认暗色主题 ID。',
  },
  {
    name: 'defaultColorMode',
    type: "'light' | 'dark' | 'auto'",
    default: "'auto'",
    description: '色彩模式策略；auto 会根据当前主题自动推断浅色或暗色色阶派生规则。',
  },
  {
    name: 'defaultDensity',
    type: "'compact' | 'comfortable'",
    default: "'comfortable'",
    description: '控件高度、圆角与容器内边距几何档位（默认 40px 舒展标准档 vs 36px 紧凑工程档）。',
  },
  {
    name: 'defaultMotion',
    type: "'auto' | 'full' | 'reduced'",
    default: "'auto'",
    description: '全局动效策略；auto 自动监听操作系统 prefers-reduced-motion 偏好。',
  },
  {
    name: 'themeTransition',
    type: 'boolean',
    default: 'true',
    description: '切换主题或日夜模式时，是否从最近一次指针点击坐标触发 View Transition 圆形扩散动画。',
  },
  {
    name: 'storageKey',
    type: 'string',
    description: '传入后自动将用户选择的主题、密度与动效偏好持久化至 localStorage。',
  },
]

export function GettingStartedPage() {
  return (
    <DocPage
      title="快速开始"
      subtitle="Getting Started"
      lead="vellen-ui 是一套零第三方运行时依赖的 React 组件库。组件样式全部声明在原生 CSS @layer components 中，既可独立构建安静克制的纸墨工程界面，也可与 Tailwind CSS v4 零权重冲突协同。"
      importCode="import { VellenProvider, Button, ToastViewport, ConfirmViewport } from 'vellen-ui'"
      styleEntry="vellen-ui/styles.css"
    >
      <DocSection
        title="1. 安装与多项目本地联调"
        description="dependencies 字段始终保持为空，仅依赖宿主环境的 react >= 18 与 react-dom >= 18。"
      >
        <CodeBlock
          filename="terminal"
          language="bash"
          code={`# 标准 npm 安装
npm install vellen-ui

# 多项目源码联调（宿主项目 package.json）
{
  "dependencies": {
    "vellen-ui": "file:../vellen-ui"
  }
}`}
        />
      </DocSection>

      <DocSection
        title="2. 应用入口配置"
        description="组件源码不隐式 import CSS，由宿主入口显式决定样式层顺序。若使用命令式 toast() 或 confirm()，在根节点各挂载一次对应 Viewport 即可。"
      >
        <CodeBlock
          filename="src/main.tsx"
          showLineNumbers
          highlightLines={[1, 2, 16, 29, 30]}
          code={`import 'vellen-ui/styles.css'
import 'vellen-ui/themes.css'
import 'vellen-ui/page.css' // 可选：设置 html/body 画布底色、平滑字体与滚动条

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
      defaultDensity="compact"
      storageKey="my-product-appearance"
    >
      <ThemeToggle />
      <Button
        onClick={async () => {
          const ok = await confirm({
            title: '确认归档当前构建产物？',
            description: '归档后签名指纹将写入只读审计日志。',
          })
          if (ok) toast.success('构建产物已归档')
        }}
      >
        归档产物
      </Button>
      <ConfirmViewport />
      <ToastViewport />
    </VellenProvider>
  )
}`}
        />
      </DocSection>

      <DocSection
        title="3. 样式分包与按需加载矩阵"
        description="全量引入仅约 16 KB (gzip)；在对首屏字节极致敏感的嵌入式插件或微前端子应用中，可按单组件粒度引入 CSS。"
      >
        <Table
          rowKey={(r) => r.entry}
          data={STYLE_ENTRIES}
          columns={[
            {
              key: 'entry',
              header: '导出路径',
              width: '28%',
              render: (r) => <code className="vl-mono">{r.entry}</code>,
            },
            { key: 'scope', header: '覆盖范围', render: (r) => r.scope },
            {
              key: 'note',
              header: '架构约束说明',
              render: (r) => <span className="u-muted">{r.note}</span>,
            },
          ]}
        />
      </DocSection>

      <DocSection
        title="4. 与 Tailwind CSS v4 零冲突协同"
        description="vellen-ui 所有组件规则均包裹在 @layer components 且全库零 !important；Tailwind CSS v4 的 @layer utilities 天然拥有更高层叠优先级。"
      >
        <CodeBlock
          filename="src/styles/app.css"
          language="css"
          showLineNumbers
          code={`@import "tailwindcss";
@import "vellen-ui/styles.css";
@import "vellen-ui/themes.css";
@import "vellen-ui/tailwind.css"; /* 将 --vl-* 映射为 bg-bg / bg-surface / text-accent 等语义类 */

/* 在 JSX 中直接用 Tailwind className 覆盖宽度、间距或圆角，无需 !important：
   <Button className="w-full rounded-full px-6">自定义胶囊主按钮</Button> */`}
        />
        <Alert
          tone="info"
          title="三层独立字体秩序（UI 无衬线 × 出版衬线 × Maple Mono 等宽）"
          description="--vl-font-ui 默认采用高清晰度系统与现代无衬线字体保障大段中文阅读；--vl-font-serif 用于编辑部风格标题点缀；--vl-font-code 优先调用 Maple Mono NF CN 渲染代码块、哈希与等宽数值刻度。"
        />
      </DocSection>

      <DocSection title="VellenProvider API">
        <PropsTable title="VellenProviderProps" rows={PROVIDER_PROPS} />
      </DocSection>
    </DocPage>
  )
}

const MOTION_TOKENS = [
  {
    token: '--vl-ms',
    val: '1（减弱动效下自动置 0）',
    usage: '全局动效时长倍率，全库每一个 transition / animation 时长均乘以该系数',
  },
  {
    token: '--vl-dur-1 / 2 / 3 / 4',
    val: '90 / 150 / 240 / 340ms',
    usage: '微按压反馈、色彩过渡、浮层入场与侧滑抽屉的四档标准时长',
  },
  {
    token: '--vl-spring-soft',
    val: 'linear(...) · 460ms',
    usage: '0% 过冲临界阻尼弹簧，用于 Dialog、Accordion 展开与 Progress 推进',
  },
  {
    token: '--vl-spring',
    val: 'linear(...) · 420ms',
    usage: '~3% 微过冲标准物理弹簧，驱动 SlidingNav、SlidingTabs、Segmented 与 Switch',
  },
  {
    token: '--vl-spring-snappy',
    val: 'linear(...) · 300ms',
    usage: '清脆短促回弹弹簧，用于 Button 按压释放、Checkbox 对勾与 Tooltip 入场',
  },
]

const OVERLAY_HOOKS_ROWS: PropRow[] = [
  {
    name: 'useOverlayEscape(active, onEscape, disabled?)',
    type: '(boolean, () => void, boolean?) => void',
    description: '将浮层压入全局 LIFO 叠层栈；按下 Escape 严格只触发栈顶浮层的 onEscape 并阻止冒泡穿透。',
  },
  {
    name: 'useBodyScrollLock(active)',
    type: '(boolean) => void',
    description: '引用计数式 body 滚动锁；多层模态框嵌套打开时计数递增，最后一层卸载时精确恢复原 overflow。',
  },
  {
    name: 'useFocusTrap(active, containerRef)',
    type: '(boolean, RefObject<HTMLElement | null>) => void',
    description: '仅对当前最顶层模态容器拦截 Tab / Shift+Tab 循环焦点，并在关闭后将焦点无损归还至原触发按钮。',
  },
  {
    name: 'getOverlayStackDepth()',
    type: '() => number',
    description: '读取当前处于激活态的全局浮层栈深度，便于调试或编写嵌套自动化断言。',
  },
]

export function MotionGuidePage() {
  const { motion, setMotion } = useVellen()
  const [pulse, setPulse] = useState(false)
  const [stackModalOpen, setStackModalOpen] = useState(false)
  const [envVal, setEnvVal] = useState('prod-cn')
  const [releaseDate, setReleaseDate] = useState('2026-12-28')

  return (
    <DocPage
      title="动效与浮层栈"
      subtitle="Motion & Overlay Stack"
      lead="不引入任何 JS 动画引擎，完全依靠现代 CSS linear() 采样物理弹簧、View Transition API 圆形扩散与统一 LIFO 浮层栈（overlayStack），兼具克制手感与严格无障碍契约。"
      importCode="import { useOverlayEscape, useBodyScrollLock, useFocusTrap } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/base.css"
    >
      <DocSection
        title="1. 物理弹簧曲线与 --vl-ms 无障碍总闸"
        description="切换动效模式后点击位移测试按钮或右侧日夜切换图标，观察完整弹簧过冲与零延迟无障碍降级（--vl-ms: 0）的差异。"
      >
        <Demo
          layout="col"
          controls={
            <div className="u-between" style={{ width: '100%' }}>
              <Segmented
                size="sm"
                aria-label="全局动效模式"
                value={motion}
                onChange={setMotion}
                options={[
                  { value: 'auto', label: '跟随系统 (auto)' },
                  { value: 'full', label: '完整弹簧 (full)' },
                  { value: 'reduced', label: '减弱动效 (reduced)' },
                ]}
              />
              <div className="u-row">
                <span className="u-muted">View Transition 圆形揭幕：</span>
                <ThemeToggle />
              </div>
            </div>
          }
          code={`const { motion, setMotion } = useVellen()
// 在 CSS 中所有自定义动画均遵循 var(--vl-ms) 乘子：
// transition: transform var(--vl-spring-dur) var(--vl-spring);`}
        >
          <div className="u-row" style={{ gap: 12 }}>
            <Button size="sm" variant="secondary" onClick={() => setPulse((v) => !v)}>
              触发三档弹簧对比
            </Button>
            <Badge variant="code">--vl-ms: {motion === 'reduced' ? '0' : '1'}</Badge>
          </div>

          <div className="u-stack-sm">
            {[
              { name: 'spring-soft (0% 过冲)', curve: 'var(--vl-spring-soft)', dur: 'var(--vl-spring-soft-dur)' },
              { name: 'spring (~3% 物理过冲)', curve: 'var(--vl-spring)', dur: 'var(--vl-spring-dur)' },
              { name: 'spring-snappy (轻快回弹)', curve: 'var(--vl-spring-snappy)', dur: 'var(--vl-spring-snappy-dur)' },
            ].map((row) => (
              <div
                key={row.name}
                style={{
                  height: 34,
                  borderRadius: 'var(--vl-radius-control)',
                  backgroundColor: 'var(--vl-card)',
                  border: '1px solid var(--vl-border)',
                  padding: '3px 6px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div
                  style={{
                    padding: '0 10px',
                    height: 24,
                    borderRadius: 'var(--vl-radius-xs)',
                    backgroundColor: 'var(--vl-accent)',
                    color: 'var(--vl-accent-fg)',
                    fontSize: 11.5,
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    transform: pulse ? 'translateX(160px)' : 'translateX(0px)',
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
            { key: 'token', header: '动效令牌', width: '28%', render: (r) => <code className="vl-mono">{r.token}</code> },
            { key: 'val', header: '曲线与基准时长', width: '24%', render: (r) => <Badge variant="code">{r.val}</Badge> },
            { key: 'usage', header: '设计职责', render: (r) => r.usage },
          ]}
        />
      </DocSection>

      <DocSection
        title="2. 全局叠层栈（overlayStack）三层嵌套实测"
        description="打开下方 Dialog 后，在弹窗内继续展开 Select、DatePicker 或触发 confirm()，然后连续按键盘 Escape：你会看到浮层严格按『后进先出』逐层关闭，绝不会误关外层对话框。"
      >
        <Demo
          code={`// Dialog 内嵌套 Select / DatePicker / confirm() 共享同一 LIFO overlayStack
<Dialog open={open} onClose={() => setOpen(false)} title="生产变更窗口审批">
  <Select value={env} onValueChange={setEnv} options={...} />
  <DatePicker value={date} onChange={setDate} />
  <Button onClick={() => confirm({ title: '确认锁定变更窗口？' })}>二次确认</Button>
</Dialog>`}
        >
          <Button variant="primary" onClick={() => setStackModalOpen(true)}>
            打开三层嵌套浮层实验室
          </Button>
          <span className="u-muted">
            实测路径：打开 Dialog → 展开下拉或日历 → 按 <code>Escape</code> 仅收起下拉框
          </span>
        </Demo>

        <Dialog
          open={stackModalOpen}
          onClose={() => setStackModalOpen(false)}
          title="生产变更窗口审批（第 1 层浮层）"
          description="尝试在下方打开下拉框或二次确认框（第 2 层），然后按键盘 Escape 验证栈顶隔离。"
          footer={
            <>
              <Button variant="ghost" onClick={() => setStackModalOpen(false)}>
                取消
              </Button>
              <Button
                variant="primary"
                onClick={async () => {
                  const ok = await confirm({
                    title: '确认锁定生产发版窗口？（第 2 层浮层）',
                    description: '此时按 Escape 仅关闭本确认框，外层审批弹窗将保持开启。',
                  })
                  if (ok) {
                    toast.success('变更窗口已锁定')
                    setStackModalOpen(false)
                  }
                }}
              >
                触发第 2 层 confirm()
              </Button>
            </>
          }
        >
          <div className="u-stack">
            <div className="u-between">
              <span className="u-label">当前激活栈深（含本弹窗）：</span>
              <Badge variant="accent">depth = {Math.max(1, getOverlayStackDepth())}</Badge>
            </div>
            <div className="u-grid-2">
              <div className="u-stack-sm">
                <span className="u-label">目标集群（展开后为第 2 层）</span>
                <Select
                  value={envVal}
                  onValueChange={setEnvVal}
                  options={[
                    { value: 'prod-cn', label: '华东生产集群 (prod-cn)', description: '双活网关 · 零停机滚动' },
                    { value: 'prod-sg', label: '亚太边缘节点 (prod-sg)', description: '低延迟就近路由' },
                    { value: 'staging', label: '预发演练环境 (staging)', description: '镜像流量回放' },
                  ]}
                />
              </div>
              <div className="u-stack-sm">
                <span className="u-label">执行日期（展开后为第 2 层）</span>
                <DatePicker value={releaseDate} onChange={setReleaseDate} />
              </div>
            </div>
          </div>
        </Dialog>

        <DescriptionList
          columns={3}
          items={[
            {
              label: '已接入的 11 类浮层',
              value: 'Dialog、Drawer、Confirm、CommandPalette、Select、Combobox、DatePicker、ColorPicker、DropdownMenu/ContextMenu、Popover、Tooltip',
            },
            {
              label: '引用计数滚动锁',
              value: 'Dialog 内再弹 Confirm 时计数由 1 增至 2，关闭 Confirm 后外层 Dialog 依旧维持页面滚动锁定。',
            },
            {
              label: '无蓝框突兀聚焦',
              value: '模态框开启时默认聚焦面板容器或 [data-autofocus="true"] 元素，关闭后焦点精准退回原触发按钮。',
            },
          ]}
        />
      </DocSection>

      <DocSection title="底层浮层原语 API（可供宿主自定义业务弹层直接复用）">
        <PropsTable title="overlayStack Exports" rows={OVERLAY_HOOKS_ROWS} />
        <A11yNotes
          items={[
            <>当操作系统开启 <code>prefers-reduced-motion: reduce</code>（或手动设置 <code>data-vl-motion=&quot;reduced&quot;</code>）时，<code>--vl-ms</code> 自动归零，所有过渡瞬时完成，<code>.vl-spin</code> 自动停止旋转降级为静态柔和半透明指示，View Transition 圆形裁切自动旁路。</>,
            <>在输入法候选词组合期间（<code>KeyboardEvent.isComposing === true</code>）按下 <code>Escape</code> 仅取消输入法组词，绝不会误触浮层出栈。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

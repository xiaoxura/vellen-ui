import { useEffect, useState } from 'react'
import {
  Alert,
  Badge,
  Button,
  CodeBlock,
  ColorPicker,
  DescriptionList,
  Group,
  Row,
  Table,
  VELLEN_THEMES,
  toast,
  useVellen,
} from 'vellen-ui'
import { Demo, DocPage, DocSection } from '../doc/DocKit'

const STYLE_ENTRIES = [
  { entry: 'vellen-ui/styles.css', scope: '全量样式（Tokens + Motion + Base + 全部组件）', note: '推荐快速接入，gzip 约 15 KB' },
  { entry: 'vellen-ui/themes.css', scope: '内置 16 套浅/暗色主题预设', note: '按需引入，自定义主题可不引' },
  { entry: 'vellen-ui/page.css', scope: '可选页面画布、字体、选区与滚动条样式', note: '不强迫污染宿主 html/body' },
  { entry: 'vellen-ui/tailwind.css', scope: 'Tailwind CSS v4 @theme inline 映射桥接', note: '启用 bg-bg / text-accent 等类' },
  { entry: 'vellen-ui/styles/base.css', scope: '按需加载时的唯一前置基础包', note: '先引 base.css 再引单组件 CSS' },
  { entry: 'vellen-ui/styles/<name>.css', scope: '43 个独立组件 CSS（如 button.css、dialog.css）', note: '全部分包独立零隐式耦合' },
]

export function GettingStartedPage() {
  return (
    <DocPage
      title="快速开始"
      subtitle="Getting Started"
      lead="vellen-ui 是一套零第三方运行时依赖的 React 组件库。组件样式全部声明在原生 CSS @layer components 中，既可独立使用，也可与 Tailwind CSS v4 零冲突共存。"
    >
      <DocSection title="1. 安装或本地联调" description="支持通过 npm 安装，也支持在多项目开发期直接用本地相对路径联调。">
        <CodeBlock
          filename="terminal"
          code={`# 从 npm 安装
npm install vellen-ui

# 本地多项目开发联调（在宿主项目的 package.json 中）
"dependencies": {
  "vellen-ui": "file:../vellen-ui"
}`}
        />
      </DocSection>

      <DocSection
        title="2. 入口引入与 Provider 挂载"
        description="组件 JS 不主动 import CSS，由应用入口显式控制样式加载顺序，杜绝重复打包与样式权重失控。"
      >
        <CodeBlock
          filename="src/main.tsx"
          code={`import 'vellen-ui/styles.css'
import 'vellen-ui/themes.css'
import 'vellen-ui/page.css' // 可选：应用默认画布、字体与滚动条

import {
  Button,
  ConfirmViewport,
  ToastViewport,
  VellenProvider,
  confirm,
  toast,
} from 'vellen-ui'

export function App() {
  return (
    <VellenProvider
      defaultTheme="qingxing"
      defaultDensity="compact"
      storageKey="my-app-appearance"
    >
      <Button
        onClick={async () => {
          if (await confirm({ title: '确认提交？', description: '提交后立即生效' })) {
            toast.success('已提交')
          }
        }}
      >
        开始使用
      </Button>

      {/* 在根节点各挂载一次即可全局调用 toast.* 与 confirm() */}
      <ConfirmViewport />
      <ToastViewport />
    </VellenProvider>
  )
}`}
        />
      </DocSection>

      <DocSection
        title="3. 样式导出入口一览"
        description="全量引入最省心；对产物体积敏感的场景，可先引入 base.css 再按需引入对应组件的 styles/<name>.css。"
      >
        <Table
          rowKey={(r) => r.entry}
          data={STYLE_ENTRIES}
          columns={[
            { key: 'entry', header: '导入路径', render: (r) => <code className="vl-mono">{r.entry}</code> },
            { key: 'scope', header: '包含内容', render: (r) => r.scope },
            { key: 'note', header: '说明', render: (r) => <span className="u-muted">{r.note}</span> },
          ]}
        />
      </DocSection>

      <DocSection
        title="4. 与 Tailwind CSS v4 协同"
        description="因为 vellen-ui 默认样式全部位于 @layer components，宿主项目中 Tailwind v4 的工具类位于优先级更高的 @layer utilities，直接通过 className 覆写圆角、宽度或间距无需 !important。"
      >
        <CodeBlock
          filename="src/styles/index.css"
          code={`@import "tailwindcss";
@import "vellen-ui/styles.css";
@import "vellen-ui/themes.css";
@import "vellen-ui/tailwind.css"; /* 将 --vl-* 暴露为 bg-bg / bg-surface / text-accent 等工具类 */`}
        />
        <Alert
          tone="info"
          title="字体建议"
          description="默认字体栈优先使用 Maple Mono NF CN，并回退至系统无衬线/等宽字体。若希望复刻文档站字体质感，只需在项目 public/ 中引入开源 Maple Mono NF CN 并在 index.html 加载样式表。"
        />
      </DocSection>
    </DocPage>
  )
}

const TOKEN_SPEC = [
  { token: '--vl-bg', role: '页面主画布底色', example: '#FFFFFF / #0D1117' },
  { token: '--vl-surface', role: '侧栏、次级面板与舞台底色', example: '#F7F7F7 / #161B22' },
  { token: '--vl-card', role: '卡片与浮起容器表面（浅色默认取 --vl-bg）', example: '自动派生' },
  { token: '--vl-text', role: '主文字与高对比前景色', example: '#0D0D0D / #E6EDF3' },
  { token: '--vl-text-muted / subtle', role: '次级说明文字与占位符（color-mix 自动混合）', example: '62% / 45%' },
  { token: '--vl-accent / accent-fg', role: '主强调色及其上方文字色', example: '#0169CC / #FFFFFF' },
  { token: '--vl-border / border-strong', role: '发丝线分割与控件描边（color-mix 自动混合）', example: '11% / 20%' },
  { token: '--vl-h-xs / sm / md / lg', role: '控件高度体系（随 density 切换）', example: '28 / 32 / 36 / 44px' },
  { token: '--vl-radius-control / card / panel', role: '按钮输入、卡片与弹窗圆角（随 density 切换）', example: '6 / 8 / 10px' },
  { token: '--vl-ms', role: '全局动效时长倍率（reduced 模式下自动归 0）', example: '1 或 0' },
]

export function ThemingPage() {
  const { theme, density, setTheme, setDensity } = useVellen()
  const [customAccent, setCustomAccent] = useState('#0169CC')
  const [customBg, setCustomBg] = useState('#FFFFFF')
  const [customSurface, setCustomSurface] = useState('#F7F7F7')
  const [customText, setCustomText] = useState('#0D0D0D')
  const [livePreview, setLivePreview] = useState(false)

  useEffect(() => {
    const root = document.documentElement
    if (!livePreview) {
      root.style.removeProperty('--vl-accent')
      root.style.removeProperty('--vl-bg')
      root.style.removeProperty('--vl-surface')
      root.style.removeProperty('--vl-text')
      return
    }
    root.style.setProperty('--vl-accent', customAccent)
    root.style.setProperty('--vl-bg', customBg)
    root.style.setProperty('--vl-surface', customSurface)
    root.style.setProperty('--vl-text', customText)
    return () => {
      root.style.removeProperty('--vl-accent')
      root.style.removeProperty('--vl-bg')
      root.style.removeProperty('--vl-surface')
      root.style.removeProperty('--vl-text')
    }
  }, [livePreview, customAccent, customBg, customSurface, customText])

  const generatedCss = `:root {
  --vl-accent: ${customAccent};
  --vl-bg: ${customBg};
  --vl-surface: ${customSurface};
  --vl-text: ${customText};
}`

  return (
    <DocPage
      title="主题与多项目定制"
      subtitle="Theming & Tokens"
      lead="多项目复用一套组件库时，视觉统一来自“间距节奏、交互手感与组件结构”，项目差异来自“色板、密度与圆角”。vellen-ui 通过 6 项基础色 + color-mix() 自动派生整套语义体系。"
    >
      <DocSection
        title="实时自定义主题调色台"
        description="调整下方 4 个核心颜色并开启「实时应用到当前页面」，立即观察所有边框、柔化强调、悬停底色与骨架屏如何自动派生。"
      >
        <Demo layout="col">
          <div className="u-row" style={{ gap: 16 }}>
            <div className="u-row" style={{ gap: 8 }}>
              <ColorPicker size="sm" value={customAccent} onChange={setCustomAccent} aria-label="主强调色" />
              <span className="u-label">accent {customAccent}</span>
            </div>
            <div className="u-row" style={{ gap: 8 }}>
              <ColorPicker size="sm" value={customBg} onChange={setCustomBg} aria-label="画布底色" />
              <span className="u-label">bg {customBg}</span>
            </div>
            <div className="u-row" style={{ gap: 8 }}>
              <ColorPicker size="sm" value={customSurface} onChange={setCustomSurface} aria-label="表面底色" />
              <span className="u-label">surface {customSurface}</span>
            </div>
            <div className="u-row" style={{ gap: 8 }}>
              <ColorPicker size="sm" value={customText} onChange={setCustomText} aria-label="文字主色" />
              <span className="u-label">text {customText}</span>
            </div>
          </div>

          <div className="u-row">
            <Button
              size="sm"
              variant={livePreview ? 'primary' : 'secondary'}
              onClick={() => {
                setLivePreview((v) => !v)
                toast.info(livePreview ? '已还原预设主题' : '已实时应用自定义色板')
              }}
            >
              {livePreview ? '恢复预设主题' : '实时应用到当前页面'}
            </Button>
          </div>
          <CodeBlock filename="project-theme.css" code={generatedCss} />
        </Demo>
      </DocSection>

      <DocSection title="双密度档位对比（compact / comfortable）" description="根据项目形态一键切换整站控件高度与圆角节奏。">
        <Group>
          <Row
            label="密集工作台（compact · 默认）"
            description="控件高度 28 / 32 / 36 / 44px，圆角 6 / 8 / 10px，适合后台、工具与桌面工作台"
            control={<Badge variant={density === 'compact' ? 'accent' : 'default'}>compact</Badge>}
            onClick={() => setDensity('compact')}
          />
          <Row
            label="舒展阅读与触控（comfortable）"
            description="控件高度 32 / 36 / 42 / 48px，圆角 9 / 12 / 14px，适合门户、内容站与触屏场景"
            control={<Badge variant={density === 'comfortable' ? 'accent' : 'default'}>comfortable</Badge>}
            onClick={() => setDensity('comfortable')}
          />
        </Group>
      </DocSection>

      <DocSection title="核心语义令牌速查表">
        <Table
          rowKey={(r) => r.token}
          data={TOKEN_SPEC}
          columns={[
            { key: 'token', header: 'CSS 变量', render: (r) => <code className="vl-mono">{r.token}</code> },
            { key: 'role', header: '语义用途', render: (r) => r.role },
            { key: 'example', header: '默认值 / 规则', render: (r) => <code className="vl-mono">{r.example}</code> },
          ]}
        />
      </DocSection>

      <DocSection title="内置 16 套主题预设（点击即刻圆形扩散切换）">
        <div className="theme-grid">
          {VELLEN_THEMES.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={theme === item.id}
              className="theme-option vl-focusable"
              onClick={() => {
                setLivePreview(false)
                setTheme(item.id)
              }}
            >
              <span className="theme-swatch" style={{ backgroundColor: item.swatches.bg }}>
                <span className="theme-swatch__dot" style={{ backgroundColor: item.swatches.accent }} />
              </span>
              <span>
                <div style={{ fontWeight: 600 }}>{item.name}</div>
                <div className="u-muted" style={{ fontSize: 11 }}>{item.id} · {item.colorMode}</div>
              </span>
            </button>
          ))}
        </div>
        <DescriptionList
          columns={2}
          items={[
            { label: '浅色主题', value: '12 套（清行、草稿、林地、源码、炉火、轨道、宁静、聚焦、绽放、现代派、印刷、暖纸）' },
            { label: '暗色主题', value: '4 套（午夜、文集、画布、碳夜代码）' },
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

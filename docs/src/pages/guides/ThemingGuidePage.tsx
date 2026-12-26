import { useEffect, useState } from 'react'
import {
  Badge,
  Button,
  Card,
  CardContent,
  ColorPicker,
  DescriptionList,
  Group,
  Row,
  Segmented,
  Table,
  VELLEN_THEMES,
  toast,
  useVellen,
} from 'vellen-ui'
import { Demo, DocPage, DocSection } from '../../doc/DocKit'

const CORE_6_TOKENS = [
  {
    token: '--vl-accent',
    role: '品牌主强调色（驱动主按钮、焦点环、激活指示条与柔光派生源）',
    derived: '--vl-accent-soft (11% / 16%)、--vl-accent-border (30% / 36%)、--vl-accent-hover',
  },
  {
    token: '--vl-accent-fg',
    role: '主强调色背景上的前景色（确保高对比可读性）',
    derived: '用于主按钮文字、选中复选框对勾与激活胶囊文字',
  },
  {
    token: '--vl-bg',
    role: '页面一级主画布底色（浅色纯白或米纸色，暗色深炭色）',
    derived: '浅色模式下 --vl-card 默认取 --vl-bg 并叠加微物理纸张阴影',
  },
  {
    token: '--vl-surface',
    role: '二级托盘、侧栏、演示底板与次级按钮表面',
    derived: '--vl-surface-hover、--vl-well、--vl-well-2 及暗色下 --vl-card (72% 混合)',
  },
  {
    token: '--vl-text',
    role: '一级高对比正文与图标墨色',
    derived: '--vl-text-muted (66% / 74%)、--vl-text-subtle (52% / 60%)、--vl-border (13% / 15%)',
  },
  {
    token: '--vl-code-bg',
    role: '行内代码胶囊、快捷键 Kbd 与 CodeBlock 底色',
    derived: '与 --vl-font-code (Maple Mono NF CN) 共同构成工程刻度层',
  },
]

const DENSITY_SPEC = [
  {
    metric: '四档控件基准高度 (--vl-h-xs..lg)',
    compact: '28px / 32px / 36px / 44px',
    comfortable: '32px / 36px / 42px / 48px',
  },
  {
    metric: '三级几何圆角 (--vl-radius-control/card/panel)',
    compact: '6px / 8px / 10px',
    comfortable: '9px / 12px / 14px',
  },
  {
    metric: '卡片与表头内边距 (--vl-pad-card / header)',
    compact: '16px / 13px 16px',
    comfortable: '20px / 16px 20px',
  },
  {
    metric: '表格单元格与列表行 (--vl-table-cell-pad / row-pad)',
    compact: '9px 14px / 11px 14px',
    comfortable: '12px 16px / 14px 18px',
  },
]

export function ThemingPage() {
  const { theme, density, setTheme, setDensity } = useVellen()
  const [accent, setAccent] = useState('#1F6E58')
  const [accentFg, setAccentFg] = useState('#FFFFFF')
  const [bg, setBg] = useState('#F7FAF8')
  const [surface, setSurface] = useState('#EDF4F0')
  const [text, setText] = useState('#10211B')
  const [codeBg, setCodeBg] = useState('#E5EFE9')
  const [livePreview, setLivePreview] = useState(false)

  useEffect(() => {
    const root = document.documentElement
    const keys = [
      ['--vl-accent', accent],
      ['--vl-accent-fg', accentFg],
      ['--vl-bg', bg],
      ['--vl-surface', surface],
      ['--vl-text', text],
      ['--vl-code-bg', codeBg],
    ] as const
    if (!livePreview) {
      for (const [k] of keys) root.style.removeProperty(k)
      return
    }
    for (const [k, v] of keys) root.style.setProperty(k, v)
    return () => {
      for (const [k] of keys) root.style.removeProperty(k)
    }
  }, [livePreview, accent, accentFg, bg, surface, text, codeBg])

  const generatedCss = `:root {
  --vl-accent: ${accent};
  --vl-accent-fg: ${accentFg};
  --vl-bg: ${bg};
  --vl-surface: ${surface};
  --vl-text: ${text};
  --vl-code-bg: ${codeBg};
}`

  return (
    <DocPage
      title="主题与多项目定制"
      subtitle="Theming & Tokens"
      lead="多项目共享同一套组件库时，高辨识度来自『色温、字体层次与几何密度』，高稳定性来自『统一的交互骨架与无障碍状态机』。vellen-ui 只需定义 6 个基础调色板变量，即可经由 CSS color-mix() 自动推演 28+ 语义令牌。"
      importCode="import { VELLEN_THEMES, useVellen } from 'vellen-ui'"
      styleEntry="vellen-ui/themes.css"
    >
      <DocSection
        title="1. 6 基础色 → 全套语义色阶实时调色台"
        description="任意修改下方 6 个输入变量并点击「实时应用到整站」，观察描边深浅、柔光标签底色、表格悬浮态与卡片层次如何全自动派生。"
      >
        <Demo
          layout="col"
          controls={
            <div className="u-between" style={{ width: '100%' }}>
              <span className="u-label">6 项核心调色板输入（Core 6 Palette Inputs）</span>
              <Button
                size="xs"
                variant={livePreview ? 'primary' : 'secondary'}
                onClick={() => {
                  setLivePreview((v) => !v)
                  toast.info(livePreview ? '已恢复内置预设主题' : '已将自定义 6 色应用到当前文档站')
                }}
              >
                {livePreview ? '还原预设主题' : '实时应用到整站'}
              </Button>
            </div>
          }
          code={generatedCss}
        >
          <div className="u-grid-2">
            {[
              { label: '--vl-accent 主强调色', val: accent, set: setAccent },
              { label: '--vl-accent-fg 强调前景色', val: accentFg, set: setAccentFg },
              { label: '--vl-bg 一级纸面画布', val: bg, set: setBg },
              { label: '--vl-surface 二级表面托盘', val: surface, set: setSurface },
              { label: '--vl-text 一级正文墨色', val: text, set: setText },
              { label: '--vl-code-bg 代码与刻度底', val: codeBg, set: setCodeBg },
            ].map((item) => (
              <div
                key={item.label}
                className="u-between"
                style={{
                  padding: '8px 12px',
                  borderRadius: 'var(--vl-radius-control)',
                  border: '1px solid var(--vl-border)',
                  backgroundColor: 'var(--vl-card)',
                }}
              >
                <span className="vl-mono" style={{ fontSize: 12 }}>
                  {item.label}
                </span>
                <div className="u-row" style={{ gap: 8 }}>
                  <code className="vl-mono" style={{ fontSize: 11.5, color: 'var(--vl-text-muted)' }}>
                    {item.val}
                  </code>
                  <ColorPicker
                    size="sm"
                    value={item.val}
                    onChange={item.set}
                    aria-label={item.label}
                  />
                </div>
              </div>
            ))}
          </div>
        </Demo>

        <Table
          rowKey={(r) => r.token}
          data={CORE_6_TOKENS}
          columns={[
            { key: 'token', header: '输入变量', width: '22%', render: (r) => <code className="vl-mono">{r.token}</code> },
            { key: 'role', header: '视觉角色', width: '38%', render: (r) => r.role },
            { key: 'derived', header: 'color-mix() 自动派生链', render: (r) => <span className="u-muted">{r.derived}</span> },
          ]}
        />
      </DocSection>

      <DocSection
        title="2. 三层字体秩序（UI Sans × Editorial Serif × Maple Mono）"
        description="解耦后的三套字体令牌各司其职：界面正文清爽耐读、出版标题富有书卷呼吸感、工程数值与代码严整对齐。"
      >
        <div className="u-stack">
          <Card>
            <CardContent className="u-stack-sm">
              <div className="u-between">
                <Badge variant="outline">--vl-font-ui</Badge>
                <code className="vl-mono u-muted">Inter / Geist / PingFang SC / Noto Sans SC</code>
              </div>
              <div style={{ fontSize: 15, lineHeight: 1.65 }}>
                现代屏显无衬线承载全部控件标签、表单说明与长篇中文段落，在高分屏与紧凑字号下依然保持干脆利落的字怀清晰度。
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="u-stack-sm">
              <div className="u-between">
                <Badge variant="outline">--vl-font-serif · .vl-serif</Badge>
                <code className="vl-mono u-muted">Newsreader / Source Serif 4 / Noto Serif SC</code>
              </div>
              <div className="vl-serif" style={{ fontSize: 21, fontWeight: 600, lineHeight: 1.4 }}>
                纸墨有度，锋利无声 —— 专为长文导语、刊物章节与品牌主标题预留的人文衬线声部。
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="u-stack-sm">
              <div className="u-between">
                <Badge variant="code">--vl-font-code · .vl-mono</Badge>
                <code className="vl-mono u-muted">Maple Mono NF CN / JetBrains Mono / SF Mono</code>
              </div>
              <div className="vl-mono vl-tabular-nums" style={{ fontSize: 13 }}>
                sha256:9f86d081884c · P99 = 14.8ms · ⌘K · --vl-spring-snappy
              </div>
            </CardContent>
          </Card>
        </div>
      </DocSection>

      <DocSection
        title="3. 双密度档位（Compact vs Comfortable）"
        description="不仅切换按钮与输入框高度，还同步伸缩卡片、表头、表格单元格与设置列表行的联动间距令牌（支持 data-vl-density 或无前缀 data-density）。"
      >
        <Demo
          layout="col"
          controls={
            <div className="u-between" style={{ width: '100%' }}>
              <span className="u-label">实时切换全站密度档位</span>
              <Segmented
                size="sm"
                aria-label="切换密度档位"
                value={density}
                onChange={setDensity}
                options={[
                  { value: 'compact', label: '紧凑 Compact (36px)' },
                  { value: 'comfortable', label: '舒展 Comfortable (42px)' },
                ]}
              />
            </div>
          }
          code={`<VellenProvider defaultDensity="comfortable">
  {/* 或在任意局部子树覆盖：<section data-density="compact">...</section> */}
</VellenProvider>`}
        >
          <Group>
            <Row
              label="紧凑工程工作台（compact · 默认）"
              description="适合研发运维控制台、IDE 侧边面板、高密度数据表格与桌面效率工具"
              control={<Badge variant={density === 'compact' ? 'accent' : 'outline'}>36px 基准</Badge>}
              onClick={() => setDensity('compact')}
            />
            <Row
              label="舒展内容与触控应用（comfortable）"
              description="适合文档门户、数字出版阅读器、面向公众的表单向导与平板触屏界面"
              control={<Badge variant={density === 'comfortable' ? 'accent' : 'outline'}>42px 基准</Badge>}
              onClick={() => setDensity('comfortable')}
            />
          </Group>
        </Demo>

        <Table
          rowKey={(r) => r.metric}
          data={DENSITY_SPEC}
          columns={[
            { key: 'metric', header: '几何联动维度', render: (r) => r.metric },
            { key: 'compact', header: 'Compact 紧凑档', render: (r) => <code className="vl-mono">{r.compact}</code> },
            { key: 'comfortable', header: 'Comfortable 舒展档', render: (r) => <code className="vl-mono">{r.comfortable}</code> },
          ]}
        />
      </DocSection>

      <DocSection
        title="4. 内置 16 套纸墨主题速查（点击即刻圆形扩散切换）"
        description="涵盖冷白高净度、暖白手稿纸、植物松柏绿、胶版印刷米纸及 4 款低眩光夜间主题；所有主题次级文字均通过 WCAG AA 对比度校准。"
      >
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
                <span
                  className="theme-swatch__dot"
                  style={{ backgroundColor: item.swatches.accent }}
                />
              </span>
              <span style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 600 }}>{item.name}</div>
                <div className="u-muted" style={{ fontSize: 11 }}>
                  <code className="vl-mono" style={{ fontSize: 10.5 }}>{item.id}</code> · {item.description}
                </div>
              </span>
            </button>
          ))}
        </div>
        <DescriptionList
          columns={2}
          items={[
            {
              label: '12 套浅色主题',
              value: 'qingxing（清行）、caogao（草稿）、lindi（林地）、yuanma（源码）、luhuo（炉火）、guidao（轨道）、ningjing（宁静）、jujiao（聚焦）、zhanfang（绽放）、xiandaipai（现代派）、yinshua（印刷）、nuanzhi（暖纸）',
            },
            {
              label: '4 套暗色主题',
              value: 'wuye（午夜 · 默认夜间）、wenji（文集 · 暖炭夜读）、huabu（画布 · 专业蓝灰）、tanye（碳夜代码 · 高锐极客）',
            },
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

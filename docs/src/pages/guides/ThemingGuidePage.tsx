import { useEffect, useRef, useState } from 'react'
import {
  Badge,
  Button,
  Card,
  CardContent,
  ColorPicker,
  DescriptionList,
  Group,
  Row,
  Table,
  VELLEN_THEMES,
  toast,
  useVellen,
} from 'vellen-ui'
import { Demo, DocPage, DocSection } from '../../doc/DocKit'

const CORE_6_TOKENS = [
  {
    token: '--vl-accent',
    role: '品牌强调色，用于强调按钮、焦点环与选中高亮',
    derived: '--vl-accent-soft、--vl-accent-soft-hover、--vl-accent-text、--vl-accent-border',
  },
  {
    token: '--vl-accent-fg',
    role: '品牌强调色背景上的文字与图标颜色',
    derived: '用于强调按钮文字、复选框对勾与激活标签文字',
  },
  {
    token: '--vl-bg',
    role: '页面主画布底色（浅色微灰或暖纸色，深色深炭色）',
    derived: '与纯白卡片形成自然明度差，无需满屏灰描边',
  },
  {
    token: '--vl-surface',
    role: '展示舞台与悬浮托盘底色',
    derived: '派生 --vl-card、--vl-fill / --vl-well 无框凹槽底色',
  },
  {
    token: '--vl-text',
    role: '主正文与图标墨色',
    derived: '--vl-ink 深墨主按钮、--vl-text-muted、--vl-border 极淡发丝线',
  },
  {
    token: '--vl-code-bg',
    role: '行内代码、快捷键与代码块底色',
    derived: '搭配 --vl-font-code 呈现清晰的等宽代码区域',
  },
]

const DENSITY_SPEC = [
  {
    metric: '控件高度 (--vl-h-xs..lg)',
    comfortable: '28px / 32px / 40px / 48px',
    compact: '26px / 30px / 36px / 42px',
  },
  {
    metric: '圆角阶梯 (--vl-radius-field/control/card/panel)',
    comfortable: '胶囊 / 12px / 22px / 26px',
    compact: '胶囊 / 10px / 16px / 18px',
  },
  {
    metric: '卡片与表头内边距',
    comfortable: '20px / 16px 20px',
    compact: '16px / 13px 16px',
  },
  {
    metric: '表格单元格与设置行内边距',
    comfortable: '13px 20px / 14px 18px',
    compact: '9px 14px / 11px 14px',
  },
]

const PREVIEW_TOKEN_KEYS = [
  '--vl-accent',
  '--vl-accent-fg',
  '--vl-bg',
  '--vl-surface',
  '--vl-text',
  '--vl-code-bg',
] as const

function hexLuminance(hex: string): number {
  const clean = /^#[0-9a-fA-F]{6}$/.test(hex) ? hex : '#F7F9F8'
  const toLinear = (offset: number) => {
    const c = Number.parseInt(clean.slice(offset, offset + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * toLinear(1) + 0.7152 * toLinear(3) + 0.0722 * toLinear(5)
}

function restoreProviderDom(root: HTMLElement, targetTheme: string, targetMode: 'light' | 'dark') {
  for (const key of PREVIEW_TOKEN_KEYS) root.style.removeProperty(key)
  root.removeAttribute('data-color-mode')
  root.setAttribute('data-vl-theme', targetTheme)
  root.setAttribute('data-vl-color-mode', targetMode)
  root.style.colorScheme = targetMode
}

export function ThemingPage() {
  const { theme, colorMode, density, motion, setTheme, setDensity } = useVellen()
  const [accent, setAccent] = useState('#1F6E58')
  const [accentFg, setAccentFg] = useState('#FFFFFF')
  const [bg, setBg] = useState('#F7F9F8')
  const [surface, setSurface] = useState('#FCFDFC')
  const [text, setText] = useState('#13201B')
  const [codeBg, setCodeBg] = useState('#EBF1EE')
  const [livePreview, setLivePreview] = useState(false)

  const latestProviderRef = useRef({ theme, colorMode })
  latestProviderRef.current = { theme, colorMode }
  const prevProviderRef = useRef({ theme, colorMode })

  const previewMode: 'light' | 'dark' = hexLuminance(bg) < 0.2 ? 'dark' : 'light'

  useEffect(() => {
    const root = document.documentElement
    const prev = prevProviderRef.current
    const providerChanged = prev.theme !== theme || prev.colorMode !== colorMode
    prevProviderRef.current = { theme, colorMode }

    if (providerChanged) {
      if (livePreview) setLivePreview(false)
      restoreProviderDom(root, theme, colorMode)
      return
    }

    if (!livePreview) {
      restoreProviderDom(root, theme, colorMode)
      return
    }

    root.setAttribute('data-vl-theme', 'custom-preview')
    root.setAttribute('data-vl-color-mode', previewMode)
    root.setAttribute('data-color-mode', previewMode)
    root.style.colorScheme = previewMode

    const entries = [
      ['--vl-accent', accent],
      ['--vl-accent-fg', accentFg],
      ['--vl-bg', bg],
      ['--vl-surface', surface],
      ['--vl-text', text],
      ['--vl-code-bg', codeBg],
    ] as const
    for (const [k, v] of entries) root.style.setProperty(k, v)
  }, [
    livePreview,
    previewMode,
    accent,
    accentFg,
    bg,
    surface,
    text,
    codeBg,
    theme,
    colorMode,
    density,
    motion,
  ])

  useEffect(() => {
    return () => {
      const { theme: t, colorMode: m } = latestProviderRef.current
      restoreProviderDom(document.documentElement, t, m)
    }
  }, [])

  const selector = previewMode === 'dark' ? ':root[data-color-mode="dark"]' : ':root'
  const generatedCss = `${selector} {
  color-scheme: ${previewMode};
  --vl-accent: ${accent};
  --vl-accent-fg: ${accentFg};
  --vl-bg: ${bg};
  --vl-surface: ${surface};
  --vl-text: ${text};
  --vl-code-bg: ${codeBg};
}`

  return (
    <DocPage
      title="主题与定制"
      lead="每套主题只需定义 6 个基础颜色变量，其余填充凹槽、卡片明度、次级文字与极淡边线均由 CSS color-mix() 自动推演生成。"
    >
      <DocSection
        title="六色定制"
        description="调整下方 6 项基础色并点击「应用到当前页」，即可实时预览整站派生效果。"
      >
        <Demo layout="col" code={generatedCss}>
          <div className="u-grid-2" style={{ width: '100%' }}>
            {[
              { label: '--vl-accent 强调色', val: accent, set: setAccent },
              { label: '--vl-accent-fg 强调前景色', val: accentFg, set: setAccentFg },
              { label: '--vl-bg 画布底色', val: bg, set: setBg },
              { label: '--vl-surface 舞台底色', val: surface, set: setSurface },
              { label: '--vl-text 正文墨色', val: text, set: setText },
              { label: '--vl-code-bg 代码底色', val: codeBg, set: setCodeBg },
            ].map((item) => (
              <div
                key={item.label}
                className="u-between"
                style={{
                  padding: '10px 14px',
                  borderRadius: 'var(--vl-radius-control)',
                  backgroundColor: 'var(--vl-card)',
                  border: '1px solid var(--vl-border)',
                }}
              >
                <span className="vl-mono" style={{ fontSize: 12 }}>
                  {item.label}
                </span>
                <div className="u-row" style={{ gap: 8 }}>
                  <code className="vl-mono u-muted">{item.val}</code>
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
          <Button
            size="sm"
            variant={livePreview ? 'primary' : 'secondary'}
            onClick={() => {
              setLivePreview((v) => !v)
              toast.info(livePreview ? '已恢复预设主题' : '已应用自定义配色')
            }}
          >
            {livePreview ? '恢复预设主题' : '应用到当前页'}
          </Button>
        </Demo>

        <Table
          rowKey={(r) => r.token}
          data={CORE_6_TOKENS}
          columns={[
            { key: 'token', header: '基础变量', width: '22%', render: (r) => <code className="vl-mono">{r.token}</code> },
            { key: 'role', header: '用途', width: '38%', render: (r) => r.role },
            { key: 'derived', header: '自动派生令牌', render: (r) => <span className="u-muted">{r.derived}</span> },
          ]}
        />
      </DocSection>

      <DocSection
        title="字体层次"
        description="界面无衬线、人文衬线与等宽代码字体各自独立，可按产品气质单独替换。"
      >
        <div className="u-stack">
          <Card>
            <CardContent className="u-stack-sm">
              <div className="u-between">
                <Badge variant="default">--vl-font-ui</Badge>
                <code className="vl-mono u-muted">Inter / Geist / PingFang SC / Noto Sans SC</code>
              </div>
              <div style={{ fontSize: 15, lineHeight: 1.65 }}>
                清晰利落的现代无衬线字体，用于所有控件文字、表单说明与日常正文阅读。
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="u-stack-sm">
              <div className="u-between">
                <Badge variant="default">--vl-font-serif · .vl-serif</Badge>
                <code className="vl-mono u-muted">Newsreader / Source Serif 4 / Noto Serif SC</code>
              </div>
              <div className="vl-serif" style={{ fontSize: 20, fontWeight: 600, lineHeight: 1.45 }}>
                温润克制的出版级衬线字体，适合文章标题、专栏导语与阅读视图。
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
                ¥ 42,860.00 · v0.4.2 · ⌘K · 2026-12-26 14:30
              </div>
            </CardContent>
          </Card>
        </div>
      </DocSection>

      <DocSection
        title="尺寸密度"
        description="默认采用 40px 舒展档位（comfortable），同时保留 36px 紧凑档位（compact）供高信息量后台一键切换。"
      >
        <Demo
          layout="block"
          code={`<VellenProvider defaultDensity="comfortable">
  {/* 也可在局部容器单独覆盖：<aside data-density="compact">...</aside> */}
</VellenProvider>`}
        >
          <Group>
            <Row
              label="舒展密度（comfortable · 默认）"
              description="40px 标准高度与更大圆角留白，适合大多数日常应用、文档站与移动端触控界面"
              control={<Badge variant={density === 'comfortable' ? 'accent' : 'default'}>40px 基准</Badge>}
              onClick={() => setDensity('comfortable')}
            />
            <Row
              label="紧凑密度（compact）"
              description="36px 标准高度与收敛内边距，适合数据密集的后台面板与侧边工具栏"
              control={<Badge variant={density === 'compact' ? 'accent' : 'default'}>36px 基准</Badge>}
              onClick={() => setDensity('compact')}
            />
          </Group>
        </Demo>

        <Table
          rowKey={(r) => r.metric}
          data={DENSITY_SPEC}
          columns={[
            { key: 'metric', header: '几何维度', render: (r) => r.metric },
            { key: 'comfortable', header: '舒展档 (默认)', render: (r) => <code className="vl-mono">{r.comfortable}</code> },
            { key: 'compact', header: '紧凑档', render: (r) => <code className="vl-mono">{r.compact}</code> },
          ]}
        />
      </DocSection>

      <DocSection
        title="内置主题"
        description="内置 12 套浅色主题与 4 套深色主题，点击任意色卡即可切换全站配色。"
      >
        <div className="theme-grid">
          {VELLEN_THEMES.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={!livePreview && theme === item.id}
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
              label: '4 套深色主题',
              value: 'wuye（午夜）、wenji（文集）、huabu（画布）、tanye（碳夜代码）',
            },
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

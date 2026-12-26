import { useMemo, useState } from 'react'
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CodeBlock,
  ColorPicker,
  Field,
  Input,
  Segmented,
  Select,
  Switch,
  Tabs,
  type VellenDensity,
  toast,
} from 'vellen-ui'

interface ProjectPalette {
  accent: string
  accentFg: string
  bg: string
  surface: string
  text: string
  codeBg: string
}

interface ProjectRecipe {
  id: string
  name: string
  subtitle: string
  density: VellenDensity
  dark: boolean
  palette: ProjectPalette
}

const PROJECT_RECIPES: readonly ProjectRecipe[] = [
  {
    id: 'ops-console',
    name: '高密研发运维台',
    subtitle: 'Compact · 冷钢蓝锐利刻度',
    density: 'compact',
    dark: false,
    palette: {
      accent: '#0969DA',
      accentFg: '#FFFFFF',
      bg: '#F8FAFC',
      surface: '#EEF2F6',
      text: '#0F172A',
      codeBg: '#E2E8F0',
    },
  },
  {
    id: 'warm-docs',
    name: '暖纸知识文档站',
    subtitle: 'Comfortable · 陶土米纸耐读',
    density: 'comfortable',
    dark: false,
    palette: {
      accent: '#B8522E',
      accentFg: '#FFFFFF',
      bg: '#FAF7F2',
      surface: '#F2ECE1',
      text: '#1F1D1A',
      codeBg: '#EAE2D3',
    },
  },
  {
    id: 'botany-portal',
    name: '松柏绿博物志门户',
    subtitle: 'Comfortable · 标本馆松石绿',
    density: 'comfortable',
    dark: false,
    palette: {
      accent: '#1F6E58',
      accentFg: '#FFFFFF',
      bg: '#F7FAF8',
      surface: '#EBF3EE',
      text: '#10211B',
      codeBg: '#E0ECE5',
    },
  },
  {
    id: 'carbon-terminal',
    name: '极简碳夜效率工具',
    subtitle: 'Compact · 低眩光深碳高锐',
    density: 'compact',
    dark: true,
    palette: {
      accent: '#38BDF8',
      accentFg: '#081018',
      bg: '#0B0C0E',
      surface: '#14171C',
      text: '#F1F5F9',
      codeBg: '#1B2028',
    },
  },
]

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim()
  if (clean.length === 3) {
    return [
      Number.parseInt(clean[0] + clean[0], 16) || 0,
      Number.parseInt(clean[1] + clean[1], 16) || 0,
      Number.parseInt(clean[2] + clean[2], 16) || 0,
    ]
  }
  const n = Number.parseInt(clean.padEnd(6, '0').slice(0, 6), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const chan = (c: number) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * chan(r) + 0.7152 * chan(g) + 0.0722 * chan(b)
}

function contrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexToRgb(hexA))
  const l2 = relativeLuminance(hexToRgb(hexB))
  const bright = Math.max(l1, l2)
  const dark = Math.min(l1, l2)
  return (bright + 0.05) / (dark + 0.05)
}

function mixRgb(fgHex: string, bgHex: string, fgWeight: number): string {
  const [r1, g1, b1] = hexToRgb(fgHex)
  const [r2, g2, b2] = hexToRgb(bgHex)
  const toHex = (v: number) => Math.round(v).toString(16).padStart(2, '0')
  return `#${toHex(r1 * fgWeight + r2 * (1 - fgWeight))}${toHex(
    g1 * fgWeight + g2 * (1 - fgWeight),
  )}${toHex(b1 * fgWeight + b2 * (1 - fgWeight))}`
}

function WcagBadge({ ratio }: { ratio: number }) {
  const grade = ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : '低对比预警'
  const variant = ratio >= 7 ? 'verified' : ratio >= 4.5 ? 'accent' : 'warning'
  return (
    <Badge size="sm" variant={variant}>
      {ratio.toFixed(2)}:1 · {grade}
    </Badge>
  )
}

export function ThemeFoundryExample() {
  const [activeId, setActiveId] = useState(PROJECT_RECIPES[0].id)
  const [palette, setPalette] = useState<ProjectPalette>(PROJECT_RECIPES[0].palette)
  const [localDensity, setLocalDensity] = useState<VellenDensity>(PROJECT_RECIPES[0].density)
  const [isDarkSandbox, setIsDarkSandbox] = useState(false)
  const [sandboxEnv, setSandboxEnv] = useState('prod')
  const [sandboxGuard, setSandboxGuard] = useState(true)

  const applyRecipe = (recipe: ProjectRecipe) => {
    setActiveId(recipe.id)
    setPalette(recipe.palette)
    setLocalDensity(recipe.density)
    setIsDarkSandbox(recipe.dark)
  }

  const updateColor = (key: keyof ProjectPalette, val: string) => {
    setActiveId('custom')
    setPalette((prev) => ({ ...prev, [key]: val }))
  }

  const textOnBgRatio = useMemo(() => contrastRatio(palette.text, palette.bg), [palette])
  const mutedHex = useMemo(
    () => mixRgb(palette.text, palette.bg, isDarkSandbox ? 0.74 : 0.66),
    [isDarkSandbox, palette],
  )
  const mutedOnBgRatio = useMemo(() => contrastRatio(mutedHex, palette.bg), [mutedHex, palette.bg])
  const accentFgRatio = useMemo(
    () => contrastRatio(palette.accentFg, palette.accent),
    [palette],
  )

  const sandboxVars = useMemo<React.CSSProperties>(
    () =>
      ({
        '--vl-accent': palette.accent,
        '--vl-accent-fg': palette.accentFg,
        '--vl-bg': palette.bg,
        '--vl-surface': palette.surface,
        '--vl-text': palette.text,
        '--vl-code-bg': palette.codeBg,
        '--vl-text-muted': `color-mix(in srgb, ${palette.text} ${isDarkSandbox ? '74%' : '66%'}, ${palette.bg})`,
        '--vl-text-subtle': `color-mix(in srgb, ${palette.text} ${isDarkSandbox ? '60%' : '52%'}, ${palette.bg})`,
        '--vl-border': `color-mix(in srgb, ${palette.text} ${isDarkSandbox ? '15%' : '13%'}, ${palette.bg})`,
        '--vl-border-strong': `color-mix(in srgb, ${palette.text} ${isDarkSandbox ? '26%' : '22%'}, ${palette.bg})`,
        '--vl-accent-soft': `color-mix(in srgb, ${palette.accent} ${isDarkSandbox ? '16%' : '11%'}, ${palette.bg})`,
        '--vl-accent-border': `color-mix(in srgb, ${palette.accent} ${isDarkSandbox ? '36%' : '30%'}, ${palette.bg})`,
        '--vl-accent-hover': `color-mix(in srgb, ${palette.accent} 88%, ${isDarkSandbox ? '#FFFFFF' : palette.text})`,
        '--vl-card': isDarkSandbox
          ? `color-mix(in srgb, ${palette.surface} 72%, ${palette.bg})`
          : palette.bg,
      }) as React.CSSProperties,
    [isDarkSandbox, palette],
  )

  const cssExportCode = `/* 宿主项目自定义主题配方（仅 6 个基础色自动推演全套组件语义色阶） */
:root {
  --vl-accent: ${palette.accent};
  --vl-accent-fg: ${palette.accentFg};
  --vl-bg: ${palette.bg};
  --vl-surface: ${palette.surface};
  --vl-text: ${palette.text};
  --vl-code-bg: ${palette.codeBg};
}`

  const tailwindExportCode = `@import "tailwindcss";
@import "vellen-ui/styles.css";
@import "vellen-ui/tailwind.css";

${cssExportCode}

/* 入口挂载：<VellenProvider defaultDensity="${localDensity}">...</VellenProvider> */`

  return (
    <div className="ex-frame">
      <div className="ex-topbar">
        <div className="u-row" style={{ gap: 8 }}>
          <strong style={{ fontSize: 14 }}>多项目令牌工坊与 WCAG 对比度实时校验器</strong>
          <Badge size="sm" variant="accent">一套库服务 N 个项目</Badge>
        </div>
        <div className="u-row" style={{ gap: 6 }}>
          {PROJECT_RECIPES.map((r) => (
            <Button
              key={r.id}
              size="xs"
              variant={activeId === r.id ? 'primary' : 'outline'}
              onClick={() => {
                applyRecipe(r)
                toast.info(`已载入项目配方：${r.name}`)
              }}
            >
              {r.name}
            </Button>
          ))}
        </div>
      </div>

      <div className="ex-content">
        <div className="foundry-grid">
          {/* Left: 6-Color Editor + WCAG Contrast Audit */}
          <div className="u-stack">
            <div className="u-between">
              <span className="u-label">1. 调节 6 个基础调色板输入</span>
              <Segmented
                size="sm"
                aria-label="沙盒密度档位"
                value={localDensity}
                onChange={setLocalDensity}
                options={[
                  { value: 'compact', label: 'Compact 36px' },
                  { value: 'comfortable', label: 'Comfortable 42px' },
                ]}
              />
            </div>

            <div className="foundry-swatches">
              {(
                [
                  ['accent', '--vl-accent 强调色'],
                  ['accentFg', '--vl-accent-fg 强调前景'],
                  ['bg', '--vl-bg 一级画布'],
                  ['surface', '--vl-surface 二级表面'],
                  ['text', '--vl-text 正文主墨色'],
                  ['codeBg', '--vl-code-bg 代码底色'],
                ] as const
              ).map(([key, label]) => (
                <div
                  key={key}
                  className="u-between"
                  style={{
                    padding: '7px 10px',
                    borderRadius: 'var(--vl-radius-control)',
                    border: '1px solid var(--vl-border)',
                    backgroundColor: 'var(--vl-card)',
                  }}
                >
                  <span className="vl-mono" style={{ fontSize: 11.5 }}>{label}</span>
                  <div className="u-row" style={{ gap: 6 }}>
                    <code className="vl-mono u-muted" style={{ fontSize: 11 }}>{palette[key]}</code>
                    <ColorPicker
                      size="sm"
                      value={palette[key]}
                      onChange={(hex) => updateColor(key, hex)}
                      aria-label={label}
                    />
                  </div>
                </div>
              ))}
            </div>

            <Card>
              <CardHeader>
                <strong>2. WCAG 2.1 相对亮度对比度实时测算</strong>
              </CardHeader>
              <CardContent className="u-stack-sm">
                <div className="u-between">
                  <span className="u-muted">一级正文 / 主画布 (text vs bg)</span>
                  <WcagBadge ratio={textOnBgRatio} />
                </div>
                <div className="u-between">
                  <span className="u-muted">派生次级文字 / 主画布 (text-muted vs bg)</span>
                  <WcagBadge ratio={mutedOnBgRatio} />
                </div>
                <div className="u-between">
                  <span className="u-muted">主按钮文字 / 主强调色 (accent-fg vs accent)</span>
                  <WcagBadge ratio={accentFgRatio} />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right: Isolated Scoped Live Project Preview */}
          <div
            className="foundry-preview-box"
            data-vl-density={localDensity}
            data-vl-color-mode={isDarkSandbox ? 'dark' : 'light'}
            style={sandboxVars}
          >
            <div className="u-between">
              <div>
                <div style={{ fontWeight: 660, fontSize: 14.5 }}>
                  宿主项目局部沙盒实时预览
                </div>
                <span style={{ fontSize: 12, color: 'var(--vl-text-muted)' }}>
                  当前几何密度：<code className="vl-mono">{localDensity}</code> · 所有描边与柔光均由上方 6 色实时合成
                </span>
              </div>
              <Badge variant="accent">Live Sandbox</Badge>
            </div>

            <Card>
              <CardContent className="u-stack">
                <div className="u-grid-2">
                  <Field label="目标运行集群" htmlFor="fd-env">
                    <Select
                      id="fd-env"
                      value={sandboxEnv}
                      onValueChange={setSandboxEnv}
                      options={[
                        { value: 'prod', label: '生产主干集群 (prod)' },
                        { value: 'edge', label: '边缘推理节点 (edge)' },
                      ]}
                    />
                  </Field>
                  <Field label="单二进制配置路径" htmlFor="fd-cfg">
                    <Input id="fd-cfg" mono defaultValue="./config.yml" />
                  </Field>
                </div>

                <div className="u-between">
                  <div className="u-row" style={{ gap: 8 }}>
                    <Switch
                      checked={sandboxGuard}
                      onCheckedChange={setSandboxGuard}
                      aria-label="自动创建数据分目录"
                    />
                    <span style={{ fontSize: 13 }}>启动时自动初始化本地分类数据目录</span>
                  </div>
                  <div className="u-row" style={{ gap: 6 }}>
                    <Button size="sm" variant="secondary">
                      测试连通
                    </Button>
                    <Button size="sm" variant="primary">
                      保存配置
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {accentFgRatio < 4.5 && (
              <Alert
                tone="warning"
                title="主按钮前景色对比度偏低"
                description="建议将 --vl-accent-fg 切换为纯白 #FFFFFF 或深墨色 #0D0D0D 以达到 4.5:1 AA 标准。"
              />
            )}
          </div>
        </div>

        {/* Bottom: Real-time Generated Copyable Config */}
        <Tabs
          defaultValue="css"
          items={[
            {
              value: 'css',
              label: '导出纯 CSS 变量 (:root)',
              content: <CodeBlock filename="src/styles/theme.css" language="css" showLineNumbers code={cssExportCode} />,
            },
            {
              value: 'tailwind',
              label: '导出 Tailwind CSS v4 接入配置',
              content: <CodeBlock filename="src/styles/app.css" language="css" showLineNumbers code={tailwindExportCode} />,
            },
          ]}
        />
      </div>
    </div>
  )
}

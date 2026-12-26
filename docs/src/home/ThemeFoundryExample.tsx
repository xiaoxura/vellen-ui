import type React from 'react'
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
  toast,
  type VellenDensity,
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
  density: VellenDensity
  dark: boolean
  palette: ProjectPalette
}

const PROJECT_RECIPES: readonly ProjectRecipe[] = [
  {
    id: 'clean-light',
    name: '清行微灰',
    density: 'comfortable',
    dark: false,
    palette: {
      accent: '#2563EB',
      accentFg: '#FFFFFF',
      bg: '#F9F9FB',
      surface: '#FDFDFE',
      text: '#14151A',
      codeBg: '#F1F2F6',
    },
  },
  {
    id: 'warm-docs',
    name: '暖纸知识库',
    density: 'comfortable',
    dark: false,
    palette: {
      accent: '#B8522E',
      accentFg: '#FFFFFF',
      bg: '#F7F3EC',
      surface: '#FCF9F4',
      text: '#1F1D1A',
      codeBg: '#EFE9DE',
    },
  },
  {
    id: 'botany-portal',
    name: '林地松绿',
    density: 'comfortable',
    dark: false,
    palette: {
      accent: '#1F6E58',
      accentFg: '#FFFFFF',
      bg: '#F4F8F6',
      surface: '#FAFDFB',
      text: '#11201A',
      codeBg: '#E7F0EC',
    },
  },
  {
    id: 'carbon-terminal',
    name: '碳夜工作台',
    density: 'compact',
    dark: true,
    palette: {
      accent: '#38BDF8',
      accentFg: '#081018',
      bg: '#0B0C0E',
      surface: '#121418',
      text: '#F1F5F9',
      codeBg: '#181B20',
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
  const grade = ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : '对比度偏低'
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
    () => mixRgb(palette.text, palette.bg, isDarkSandbox ? 0.74 : 0.72),
    [isDarkSandbox, palette],
  )
  const mutedOnBgRatio = useMemo(() => contrastRatio(mutedHex, palette.bg), [mutedHex, palette.bg])
  const accentFgRatio = useMemo(
    () => contrastRatio(palette.accentFg, palette.accent),
    [palette],
  )

  const sandboxVars = useMemo<React.CSSProperties>(
    () => {
      const verified = isDarkSandbox ? '#34D399' : '#0F766E'
      const warning = isDarkSandbox ? '#FBBF24' : '#B45309'
      const danger = isDarkSandbox ? '#FB7185' : '#C92A2A'
      const fgAnchor = isDarkSandbox ? '#FFFFFF' : palette.text
      const softPct = isDarkSandbox ? '16%' : '10%'
      const softHoverPct = isDarkSandbox ? '22%' : '15%'
      return {
        '--vl-accent': palette.accent,
        '--vl-accent-fg': palette.accentFg,
        '--vl-bg': palette.bg,
        '--vl-surface': palette.surface,
        '--vl-text': palette.text,
        '--vl-code-bg': palette.codeBg,
        '--vl-verified': verified,
        '--vl-warning': warning,
        '--vl-danger': danger,
        '--vl-text-muted': `color-mix(in srgb, ${palette.text} ${isDarkSandbox ? '74%' : '72%'}, ${palette.bg})`,
        '--vl-text-subtle': `color-mix(in srgb, ${palette.text} ${isDarkSandbox ? '60%' : '63%'}, ${palette.bg})`,
        '--vl-border': `color-mix(in srgb, ${palette.text} ${isDarkSandbox ? '10%' : '6.5%'}, ${palette.bg})`,
        '--vl-border-strong': `color-mix(in srgb, ${palette.text} ${isDarkSandbox ? '18%' : '13%'}, ${palette.bg})`,
        '--vl-accent-soft': `color-mix(in srgb, ${palette.accent} ${softPct}, ${palette.bg})`,
        '--vl-accent-soft-hover': `color-mix(in srgb, ${palette.accent} ${softHoverPct}, ${palette.bg})`,
        '--vl-accent-text': `color-mix(in srgb, ${palette.accent} ${isDarkSandbox ? '82%' : '76%'}, ${fgAnchor})`,
        '--vl-accent-border': `color-mix(in srgb, ${palette.accent} ${isDarkSandbox ? '34%' : '26%'}, ${palette.bg})`,
        '--vl-accent-hover': `color-mix(in srgb, ${palette.accent} 88%, ${fgAnchor})`,
        '--vl-verified-soft': `color-mix(in srgb, ${verified} ${softPct}, ${palette.bg})`,
        '--vl-verified-soft-hover': `color-mix(in srgb, ${verified} ${softHoverPct}, ${palette.bg})`,
        '--vl-verified-text': `color-mix(in srgb, ${verified} ${isDarkSandbox ? '86%' : '78%'}, ${fgAnchor})`,
        '--vl-warning-soft': `color-mix(in srgb, ${warning} ${softPct}, ${palette.bg})`,
        '--vl-warning-soft-hover': `color-mix(in srgb, ${warning} ${softHoverPct}, ${palette.bg})`,
        '--vl-warning-text': `color-mix(in srgb, ${warning} ${isDarkSandbox ? '86%' : '72%'}, ${fgAnchor})`,
        '--vl-danger-soft': `color-mix(in srgb, ${danger} ${softPct}, ${palette.bg})`,
        '--vl-danger-soft-hover': `color-mix(in srgb, ${danger} ${softHoverPct}, ${palette.bg})`,
        '--vl-danger-text': `color-mix(in srgb, ${danger} ${isDarkSandbox ? '84%' : '76%'}, ${fgAnchor})`,
        '--vl-card': isDarkSandbox
          ? `color-mix(in srgb, ${palette.text} 5%, ${palette.surface})`
          : `color-mix(in srgb, ${palette.bg} 16%, #FFFFFF)`,
        '--vl-card-elevated': isDarkSandbox
          ? `color-mix(in srgb, ${palette.text} 9%, ${palette.surface})`
          : '#FFFFFF',
        '--vl-fill': isDarkSandbox
          ? `color-mix(in srgb, ${palette.text} 8%, ${palette.surface})`
          : `color-mix(in srgb, ${palette.text} 5.5%, ${palette.bg})`,
        '--vl-fill-hover': isDarkSandbox
          ? `color-mix(in srgb, ${palette.text} 12%, ${palette.surface})`
          : `color-mix(in srgb, ${palette.text} 8.5%, ${palette.bg})`,
        '--vl-well': 'var(--vl-fill)',
        '--vl-well-hover': 'var(--vl-fill-hover)',
        '--vl-well-2': isDarkSandbox
          ? `color-mix(in srgb, ${palette.text} 18%, ${palette.surface})`
          : `color-mix(in srgb, ${palette.text} 13%, ${palette.bg})`,
        '--vl-ink': isDarkSandbox
          ? palette.text
          : `color-mix(in srgb, ${palette.text} 96%, ${palette.bg})`,
        '--vl-ink-fg': isDarkSandbox ? palette.bg : '#FFFFFF',
        '--vl-ink-hover': `color-mix(in srgb, ${palette.text} ${isDarkSandbox ? '86%' : '84%'}, ${palette.bg})`,
      } as React.CSSProperties
    },
    [isDarkSandbox, palette],
  )

  const cssExportCode = `/* 仅需定义 6 个基础颜色变量，其余语义色自动推导 */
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

${cssExportCode}`

  return (
    <div className="ex-frame">
      <div className="ex-topbar">
        <strong style={{ fontSize: 14.5 }}>主题调色工坊</strong>
        <div className="u-row" style={{ gap: 6 }}>
          {PROJECT_RECIPES.map((r) => (
            <Button
              key={r.id}
              size="xs"
              pill
              variant={activeId === r.id ? 'primary' : 'secondary'}
              onClick={() => {
                applyRecipe(r)
                toast.info(`已切换至「${r.name}」`)
              }}
            >
              {r.name}
            </Button>
          ))}
        </div>
      </div>

      <div className="ex-content">
        <div className="foundry-grid">
          <div className="u-stack">
            <div className="u-between">
              <span className="u-label">基础色板（6 色输入）</span>
              <Segmented
                size="sm"
                aria-label="预览密度"
                value={localDensity}
                onChange={setLocalDensity}
                options={[
                  { value: 'comfortable', label: '舒展 40px' },
                  { value: 'compact', label: '紧凑 36px' },
                ]}
              />
            </div>

            <div className="foundry-swatches">
              {(
                [
                  ['accent', '品牌强调色'],
                  ['accentFg', '强调文字色'],
                  ['bg', '画布底色'],
                  ['surface', '舞台底色'],
                  ['text', '正文颜色'],
                  ['codeBg', '代码底色'],
                ] as const
              ).map(([key, label]) => (
                <div key={key} className="u-between foundry-swatch-item">
                  <span style={{ fontSize: 12.5 }}>{label}</span>
                  <div className="u-row" style={{ gap: 6 }}>
                    <code className="vl-mono u-muted" style={{ fontSize: 11 }}>
                      {palette[key]}
                    </code>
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
                <strong>对比度实时检查</strong>
              </CardHeader>
              <CardContent className="u-stack-sm">
                <div className="u-between">
                  <span className="u-muted">正文 / 画布底色</span>
                  <WcagBadge ratio={textOnBgRatio} />
                </div>
                <div className="u-between">
                  <span className="u-muted">次级文字 / 画布底色</span>
                  <WcagBadge ratio={mutedOnBgRatio} />
                </div>
                <div className="u-between">
                  <span className="u-muted">强调按钮文字 / 强调色</span>
                  <WcagBadge ratio={accentFgRatio} />
                </div>
              </CardContent>
            </Card>
          </div>

          <div
            className="foundry-preview-box"
            data-vl-density={localDensity}
            data-vl-color-mode={isDarkSandbox ? 'dark' : 'light'}
            style={sandboxVars}
          >
            <div className="u-between">
              <div>
                <div style={{ fontWeight: 660, fontSize: 14.5 }}>实时预览</div>
                <span style={{ fontSize: 12, color: 'var(--vl-text-muted)' }}>
                  下方卡片、浅灰输入框与按钮均由左侧 6 色实时推导
                </span>
              </div>
              <Badge variant="accent">{localDensity === 'comfortable' ? '40px' : '36px'}</Badge>
            </div>

            <Card>
              <CardContent className="u-stack">
                <div className="u-grid-2">
                  <Field label="运行环境" htmlFor="fd-env">
                    <Select
                      id="fd-env"
                      value={sandboxEnv}
                      onValueChange={setSandboxEnv}
                      options={[
                        { value: 'prod', label: '正式环境' },
                        { value: 'staging', label: '测试环境' },
                      ]}
                    />
                  </Field>
                  <Field label="配置文件" htmlFor="fd-cfg">
                    <Input id="fd-cfg" mono defaultValue="./config.yml" />
                  </Field>
                </div>

                <div className="u-between">
                  <div className="u-row" style={{ gap: 8 }}>
                    <Switch
                      checked={sandboxGuard}
                      onCheckedChange={setSandboxGuard}
                      aria-label="自动保存更改"
                    />
                    <span style={{ fontSize: 13 }}>自动保存更改</span>
                  </div>
                  <div className="u-row" style={{ gap: 8 }}>
                    <Button size="sm" variant="secondary">
                      取消
                    </Button>
                    <Button size="sm" variant="accent">
                      应用配色
                    </Button>
                    <Button size="sm" variant="primary">
                      保存
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {accentFgRatio < 4.5 && (
              <Alert
                tone="warning"
                title="强调按钮文字对比度偏低"
                description="建议将强调文字色调整为纯白 #FFFFFF 或深色 #14151A。"
              />
            )}
          </div>
        </div>

        <Tabs
          defaultValue="css"
          items={[
            {
              value: 'css',
              label: 'CSS 变量',
              content: (
                <CodeBlock
                  filename="theme.css"
                  language="css"
                  showLineNumbers
                  code={cssExportCode}
                />
              ),
            },
            {
              value: 'tailwind',
              label: 'Tailwind CSS v4',
              content: (
                <CodeBlock
                  filename="app.css"
                  language="css"
                  showLineNumbers
                  code={tailwindExportCode}
                />
              ),
            },
          ]}
        />
      </div>
    </div>
  )
}

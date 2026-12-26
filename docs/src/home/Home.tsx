import { useState } from 'react'
import {
  Badge,
  Button,
  LiveDot,
  SecretInput,
  Segmented,
  SlidingTabs,
  Switch,
  ThemeToggle,
  VELLEN_THEMES,
  useVellen,
  type BuiltinThemeId,
  type ButtonStatus,
  toast,
} from 'vellen-ui'
import { CheckIcon, CopyIcon } from '../../../src/core/icons'
import { DOC_PAGES } from '../pages/registry'
import { href } from '../router'
import { EditorialDeskExample } from './EditorialDeskExample'
import { ReleaseStudioExample } from './ReleaseStudioExample'
import { Showcase } from './Showcase'
import { ThemeFoundryExample } from './ThemeFoundryExample'

type StageId = 'architecture' | 'release' | 'editorial' | 'foundry'

const HERO_THEME_IDS: readonly BuiltinThemeId[] = [
  'qingxing',
  'caogao',
  'lindi',
  'yinshua',
  'wuye',
  'wenji',
]

const STAGES: ReadonlyArray<{ id: StageId; label: string; tag: string }> = [
  { id: 'architecture', label: '架构与组件标本墙', tag: '6 Bento' },
  { id: 'release', label: '发版与构件审阅台', tag: 'Compact' },
  { id: 'editorial', label: '手稿与出版校样室', tag: 'Paper & Ink' },
  { id: 'foundry', label: '多项目令牌工坊', tag: 'WCAG 导出' },
]

export function Home() {
  const { theme, density, setTheme, setDensity } = useVellen()
  const [stage, setStage] = useState<StageId>('architecture')
  const [cliCopied, setCliCopied] = useState(false)
  const [morphStatus, setMorphStatus] = useState<ButtonStatus>('idle')
  const [springOn, setSpringOn] = useState(true)
  const [tokenVal, setTokenVal] = useState('vl_live_paper_ink_2026')

  const heroThemes = HERO_THEME_IDS.map(
    (id) => VELLEN_THEMES.find((t) => t.id === id)!,
  )
  const activeThemeMeta = VELLEN_THEMES.find((t) => t.id === theme)
  const componentPageCount = DOC_PAGES.filter((p) => p.group !== '开始').length

  const copyInstallCmd = () => {
    const cmd = 'npm install vellen-ui'
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(cmd)
    }
    setCliCopied(true)
    toast.success('已复制安装命令：npm install vellen-ui')
    window.setTimeout(() => setCliCopied(false), 1800)
  }

  const runSpecimenMorph = () => {
    if (morphStatus !== 'idle') return
    setMorphStatus('loading')
    window.setTimeout(() => {
      setMorphStatus('success')
      window.setTimeout(() => setMorphStatus('idle'), 1600)
    }, 750)
  }

  return (
    <main className="home-main">
      {/* —— Editorial Split Hero —— */}
      <section className="hero-split" aria-label="vellen-ui 设计定位与实时标本台">
        <div className="hero-narrative">
          <div>
            <div className="hero-eyebrow">
              <span>ZERO RUNTIME DEPS</span>
              <span>·</span>
              <span>@LAYER COMPONENTS</span>
              <span>·</span>
              <span>SPRING PHYSICS</span>
            </div>

            <h1 className="hero-title">
              <span>纸墨有度，</span>
              <span className="hero-title__serif">锋利无声。</span>
            </h1>

            <p className="hero-lead">
              拒绝臃肿运行时依赖与千篇一律的荧光后台感。<strong>vellen-ui</strong> 内置{' '}
              <code className="vl-mono">16</code> 套浅暗纸墨主题预设（每套仅以{' '}
              <code className="vl-mono">6</code> 项基础色经 <code className="vl-mono">color-mix()</code>{' '}
              自动派生 28+ 语义令牌），将三层独立字体秩序、紧凑/舒展双密度几何与 CSS{' '}
              <code className="vl-mono">linear()</code> 物理弹簧凝聚进零 <code className="vl-mono">!important</code>{' '}
              的原生 <code className="vl-mono">@layer components</code> 架构。
            </p>
          </div>

          <div className="u-stack" style={{ gap: 18 }}>
            <div className="hero-actions">
              <Button variant="primary" href={href('/components')}>
                浏览全部组件 ({componentPageCount})
              </Button>
              <Button variant="secondary" href={href('/docs/getting-started')}>
                3 分钟快速接入
              </Button>
              <button
                type="button"
                className="hero-cli-pill vl-focusable"
                onClick={copyInstallCmd}
                title="点击复制安装命令"
              >
                <span className="u-muted">$</span>
                <span>npm install vellen-ui</span>
                <span style={{ color: cliCopied ? 'var(--vl-verified)' : 'var(--vl-text-subtle)', display: 'inline-flex' }}>
                  {cliCopied ? <CheckIcon size={13} /> : <CopyIcon size={13} />}
                </span>
              </button>
            </div>

            <div className="hero-metrics">
              <div>
                <div className="hero-metric__val">0 Deps</div>
                <div className="hero-metric__label">仅依赖 React &gt;= 18</div>
              </div>
              <div>
                <div className="hero-metric__val">6 → 28+</div>
                <div className="hero-metric__label">color-mix() 语义派生</div>
              </div>
              <div>
                <div className="hero-metric__val">36 / 42px</div>
                <div className="hero-metric__label">双密度几何联动</div>
              </div>
              <div>
                <div className="hero-metric__val">44 份 CSS</div>
                <div className="hero-metric__label">零 !important 自洽分包</div>
              </div>
            </div>
          </div>
        </div>

        {/* —— Interactive Design System Specimen Deck —— */}
        <div className="hero-specimen" aria-label="实时主题与几何密度标本台">
          <div className="hero-specimen__head">
            <div className="u-row" style={{ gap: 8 }}>
              <Badge size="sm" variant="verified">
                <LiveDot />
                实时标本台
              </Badge>
              <span className="vl-mono u-muted" style={{ fontSize: 11.5 }}>
                {activeThemeMeta?.name ?? theme} · {density === 'compact' ? '36px' : '42px'}
              </span>
            </div>
            <ThemeToggle />
          </div>

          <div className="u-stack-sm">
            <span className="u-label">1. 点选纸墨色卡（从指针处触发圆形扩散换肤）</span>
            <div className="hero-swatches">
              {heroThemes.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={theme === item.id}
                  className="hero-swatch-btn vl-focusable"
                  onClick={() => setTheme(item.id)}
                >
                  <span className="theme-swatch" style={{ width: 18, height: 18, backgroundColor: item.swatches.bg }}>
                    <span
                      className="theme-swatch__dot"
                      style={{ width: 8, height: 8, backgroundColor: item.swatches.accent }}
                    />
                  </span>
                  <span>{item.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="u-stack-sm">
            <span className="u-label">2. 切换几何密度（同步伸缩高度、圆角与卡片间距）</span>
            <Segmented
              size="sm"
              block
              aria-label="Hero 密度档位切换"
              value={density}
              onChange={setDensity}
              options={[
                { value: 'compact', label: '紧凑 Compact · 36px' },
                { value: 'comfortable', label: '舒展 Comfortable · 42px' },
              ]}
            />
          </div>

          <div className="hero-specimen__deck">
            <div className="u-between">
              <Button
                size="sm"
                variant="primary"
                status={morphStatus}
                statusText={morphStatus === 'loading' ? '签名校验中…' : '已落笔签发'}
                onClick={runSpecimenMorph}
              >
                点击体验过程态变形
              </Button>
              <div className="u-row" style={{ gap: 8 }}>
                <span className="u-muted">物理弹簧拨杆</span>
                <Switch
                  size="sm"
                  checked={springOn}
                  onCheckedChange={setSpringOn}
                  aria-label="物理弹簧开关示例"
                />
              </div>
            </div>

            <SecretInput
              size="sm"
              mono
              value={tokenVal}
              onChange={(e) => setTokenVal(e.target.value)}
              aria-label="防误填凭据框示例"
            />
          </div>
        </div>
      </section>

      {/* —— Stage Switcher —— */}
      <div className="stage-nav-wrap">
        <SlidingTabs
          className="stage-tabs"
          pillVariant="surface"
          role="tablist"
          aria-label="四大实测舞台切换"
        >
          {STAGES.map((item) => {
            const active = stage === item.id
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                className="stage-tab-btn vl-focusable"
                onClick={() => setStage(item.id)}
              >
                <span>{item.label}</span>
                <Badge size="sm" variant={active ? 'accent' : 'outline'}>
                  {item.tag}
                </Badge>
              </button>
            )
          })}
        </SlidingTabs>

        <div className="u-row" style={{ gap: 8 }}>
          <span className="u-muted">
            所有舞台均为 100% 真实受控组件，可随右上角主题与密度即时联动
          </span>
        </div>
      </div>

      {/* —— Active Stage Canvas —— */}
      <section className="stage-panel" aria-label="组件与场景实测舞台">
        {stage === 'architecture' && <Showcase />}
        {stage === 'release' && <ReleaseStudioExample />}
        {stage === 'editorial' && <EditorialDeskExample />}
        {stage === 'foundry' && <ThemeFoundryExample />}
      </section>

      <nav className="home-cta" aria-label="继续探索文档">
        <Button variant="primary" href={href('/components')}>
          查看全部 {componentPageCount} 项组件标本
        </Button>
        <Button variant="outline" href={href('/docs/table')}>
          检视升级版 Table 旗舰文档
        </Button>
        <Button variant="ghost" href={href('/docs/theming')}>
          阅读 6 色语义派生指南 →
        </Button>
      </nav>
    </main>
  )
}

import type React from 'react'
import { useEffect, useMemo, useState } from 'react'
import {
  Button,
  ColorPicker,
  CommandPalette,
  Dialog,
  Popover,
  Segmented,
  SlidingNav,
  ThemeToggle,
  Tooltip,
  VELLEN_THEMES,
  useVellen,
  type BuiltinThemeId,
  type CommandItem,
} from 'vellen-ui'
import { DensityIcon, PaletteIcon, SearchIcon } from '../../src/core/icons'
import { DOC_PAGES } from './pages/registry'
import { href, navigate } from './router'

const QUICK_THEME_IDS: readonly BuiltinThemeId[] = [
  'qingxing',
  'lindi',
  'luhuo',
  'zhanfang',
  'xiandaipai',
  'nuanzhi',
]

const GITHUB_REPO_URL = 'https://github.com/xiaoxura/vellen-ui'

function GitHubIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  )
}

function BrandLogo() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="site-brand__logo"
    >
      <path
        d="M12 1.5C18.8 1.5 22.5 5.2 22.5 12S18.8 22.5 12 22.5 1.5 18.8 1.5 12 5.2 1.5 12 1.5Z"
        fill="var(--vl-ink)"
      />
      <path
        d="M7.6 6.8c0-.66.54-1.2 1.2-1.2h6.6c.66 0 1.2.54 1.2 1.2v6.6c0 2.1-1.7 3.8-3.8 3.8H8.8c-.66 0-1.2-.54-1.2-1.2V6.8Z"
        fill="var(--vl-ink-fg)"
        fillOpacity="0.24"
      />
      <path
        d="M7.25 8.35a1.08 1.08 0 0 1 1.95-.64L12 11.62l2.8-3.91a1.08 1.08 0 1 1 1.76 1.26l-3.6 5.03a1.2 1.2 0 0 1-1.92 0L7.44 8.97c-.13-.18-.19-.4-.19-.62Z"
        fill="var(--vl-ink-fg)"
      />
    </svg>
  )
}

export function SiteHeader({ path }: { path: string }) {
  const { theme, density, setTheme, setDensity, toggleColorMode } = useVellen()
  const [themeOpen, setThemeOpen] = useState(false)
  const [customAccent, setCustomAccent] = useState<string | null>(null)

  const applyCustomAccent = (hex: string | null) => {
    setCustomAccent(hex)
    if (typeof document === 'undefined') return
    if (hex) document.documentElement.style.setProperty('--vl-accent', hex)
    else document.documentElement.style.removeProperty('--vl-accent')
  }
  const [searchOpen, setSearchOpen] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen((v) => !v)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const currentMeta = VELLEN_THEMES.find((t) => t.id === theme)
  const quickThemes = useMemo(
    () => QUICK_THEME_IDS.map((id) => VELLEN_THEMES.find((t) => t.id === id)!),
    [],
  )

  const commands = useMemo<CommandItem[]>(() => {
    const pageCmds: CommandItem[] = DOC_PAGES.map((p) => ({
      id: p.path,
      label: p.title,
      subtitle: p.subtitle,
      group: p.group,
      keywords: `${p.path} ${p.subtitle ?? ''}`,
      onSelect: () => navigate(p.path),
    }))
    const actionCmds: CommandItem[] = [
      {
        id: 'act-gallery',
        label: '浏览全部组件',
        subtitle: '/components',
        group: '导航',
        onSelect: () => navigate('/components'),
      },
      {
        id: 'act-examples',
        label: '查看示例应用',
        subtitle: '/examples',
        group: '导航',
        onSelect: () => navigate('/examples'),
      },
      {
        id: 'act-toggle-mode',
        label: '切换浅色 / 深色模式',
        group: '外观',
        onSelect: toggleColorMode,
      },
      {
        id: 'act-theme-picker',
        label: '查看全部 16 套主题预设',
        group: '外观',
        onSelect: () => setThemeOpen(true),
      },
      {
        id: 'act-density',
        label: density === 'compact' ? '切换为舒展密度 (40px)' : '切换为紧凑密度 (36px)',
        group: '外观',
        onSelect: () => setDensity(density === 'compact' ? 'comfortable' : 'compact'),
      },
      {
        id: 'act-github',
        label: '打开 GitHub 开源仓库',
        subtitle: 'github.com/xiaoxura/vellen-ui',
        keywords: 'github git repo source open source',
        group: '导航',
        onSelect: () => window.open(GITHUB_REPO_URL, '_blank', 'noopener,noreferrer'),
      },
    ]
    return [...actionCmds, ...pageCmds]
  }, [density, setDensity, toggleColorMode])

  const lightThemes = VELLEN_THEMES.filter((t) => t.colorMode === 'light')
  const darkThemes = VELLEN_THEMES.filter((t) => t.colorMode === 'dark')

  return (
    <>
      <header className="site-header">
        <div className="site-header__inner">
          <div className="site-header__left">
            <a href={href('/')} className="site-brand vl-focusable">
              <BrandLogo />
              <span className="site-brand__name">vellen-ui</span>
            </a>

            <SlidingNav className="site-nav" aria-label="主导航">
              <a
                href={href('/components')}
                className="site-nav__link vl-focusable"
                aria-current={path === '/components' ? 'page' : undefined}
              >
                组件
              </a>
              <a
                href={href('/docs/getting-started')}
                className="site-nav__link vl-focusable"
                aria-current={path.startsWith('/docs') ? 'page' : undefined}
              >
                文档
              </a>
              <a
                href={href('/examples')}
                className="site-nav__link vl-focusable"
                aria-current={path.startsWith('/examples') ? 'page' : undefined}
              >
                示例
              </a>
            </SlidingNav>
          </div>

          <div className="site-controls">
            <div className="site-dots" role="group" aria-label="快捷切换主题色">
              {quickThemes.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="site-color-dot vl-focusable"
                  aria-label={`切换主题：${item.name}`}
                  aria-pressed={!customAccent && theme === item.id}
                  title={item.name}
                  onClick={() => {
                    applyCustomAccent(null)
                    setTheme(item.id)
                  }}
                >
                  <span
                    className="site-color-dot__core"
                    style={{ '--dot-color': item.swatches.accent } as React.CSSProperties}
                  />
                </button>
              ))}
              <Popover
                width={236}
                align="end"
                trigger={
                  <button
                    type="button"
                    className="site-color-dot site-color-dot--custom vl-focusable"
                    aria-label="自定义强调色"
                    aria-pressed={Boolean(customAccent)}
                    title={customAccent ? `自定义强调色：${customAccent}` : '自定义强调色'}
                  >
                    <span
                      className="site-color-dot__core site-color-dot__core--rainbow"
                      style={
                        customAccent
                          ? ({ '--dot-color': customAccent } as React.CSSProperties)
                          : undefined
                      }
                    />
                  </button>
                }
              >
                {({ close }) => (
                  <div className="u-stack-sm">
                    <div className="u-between">
                      <strong style={{ fontSize: 13 }}>自定义强调色</strong>
                      {customAccent && (
                        <Button
                          size="xs"
                          variant="ghost"
                          onClick={() => {
                            applyCustomAccent(null)
                            close()
                          }}
                        >
                          恢复默认
                        </Button>
                      )}
                    </div>
                    <span className="u-muted">实时覆盖 --vl-accent，全站语义色自动派生。</span>
                    <div className="u-between">
                      <ColorPicker
                        size="sm"
                        aria-label="选择自定义强调色"
                        value={customAccent ?? currentMeta?.swatches.accent ?? '#2563EB'}
                        onChange={(hex) => applyCustomAccent(hex)}
                      />
                      <span className="vl-mono" style={{ fontSize: 12 }}>
                        {(customAccent ?? currentMeta?.swatches.accent ?? '#2563EB').toUpperCase()}
                      </span>
                    </div>
                  </div>
                )}
              </Popover>
            </div>

            <button
              type="button"
              className="site-icon-btn vl-focusable"
              aria-label={`更多主题（当前：${currentMeta?.name ?? theme}）`}
              title={`全部主题（当前：${currentMeta?.name ?? theme}）`}
              onClick={() => setThemeOpen(true)}
            >
              <PaletteIcon size={15} />
            </button>

            <button
              type="button"
              className="site-icon-btn vl-focusable"
              aria-label="搜索 (⌘K)"
              title="搜索 (⌘K)"
              onClick={() => setSearchOpen(true)}
            >
              <SearchIcon size={15} />
            </button>

            <button
              type="button"
              className="site-icon-btn site-hide-xs vl-focusable"
              aria-label={density === 'compact' ? '切换为舒展密度' : '切换为紧凑密度'}
              title={
                density === 'compact'
                  ? '当前紧凑 (36px)，点击切换为舒展 (40px)'
                  : '当前舒展 (40px)，点击切换为紧凑 (36px)'
              }
              onClick={() => setDensity(density === 'compact' ? 'comfortable' : 'compact')}
            >
              <DensityIcon size={15} />
            </button>

            <ThemeToggle />

            <Tooltip content="GitHub 开源仓库" side="bottom">
              <a
                href={GITHUB_REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="site-icon-btn vl-focusable"
                aria-label="GitHub 开源仓库"
              >
                <GitHubIcon size={16} />
              </a>
            </Tooltip>
          </div>
        </div>
      </header>

      <Dialog
        open={themeOpen}
        onClose={() => setThemeOpen(false)}
        size="lg"
        title="主题与尺寸密度"
        description="点击任意色卡即可切换全站配色，也可在舒展与紧凑两档控件尺寸间自由切换。"
      >
        <div className="u-stack" style={{ gap: 18 }}>
          <div className="u-between">
            <span className="u-label">控件密度</span>
            <Segmented
              size="sm"
              aria-label="全局密度档位"
              value={density}
              onChange={setDensity}
              options={[
                { value: 'comfortable', label: '舒展 (40px)' },
                { value: 'compact', label: '紧凑 (36px)' },
              ]}
            />
          </div>

          <div className="u-stack-sm">
            <span className="u-label">浅色主题</span>
            <div className="theme-grid">
              {lightThemes.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={theme === item.id}
                  className="theme-option vl-focusable"
                  onClick={() => setTheme(item.id)}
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
                      {item.description}
                    </div>
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="u-stack-sm">
            <span className="u-label">深色主题</span>
            <div className="theme-grid">
              {darkThemes.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={theme === item.id}
                  className="theme-option vl-focusable"
                  onClick={() => setTheme(item.id)}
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
                      {item.description}
                    </div>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </Dialog>

      <CommandPalette
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        commands={commands}
        placeholder="搜索组件、指南或切换外观…"
      />
    </>
  )
}

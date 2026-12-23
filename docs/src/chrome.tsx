import { useEffect, useMemo, useState } from 'react'
import {
  Badge,
  Button,
  CommandPalette,
  Dialog,
  SlidingNav,
  ThemeToggle,
  VELLEN_THEMES,
  useVellen,
  type CommandItem,
} from 'vellen-ui'
import { PaletteIcon, SearchIcon } from '../../src/core/icons'
import { href, navigate } from './router'
import { DOC_PAGES } from './pages/registry'

export function SiteHeader({ path }: { path: string }) {
  const { theme, density, setTheme, setDensity, toggleColorMode } = useVellen()
  const [scrolled, setScrolled] = useState(false)
  const [themeOpen, setThemeOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 6)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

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

  const commands = useMemo<CommandItem[]>(() => {
    const pageCmds: CommandItem[] = DOC_PAGES.map((p) => ({
      id: p.path,
      label: p.title,
      subtitle: p.subtitle,
      group: p.group,
      keywords: p.path,
      onSelect: () => navigate(p.path),
    }))
    const actionCmds: CommandItem[] = [
      {
        id: 'act-toggle-mode',
        label: '切换浅色 / 深色模式',
        subtitle: '圆形扩散过渡',
        group: '快捷操作',
        onSelect: toggleColorMode,
      },
      {
        id: 'act-theme-picker',
        label: '打开 16 套主题预设面板',
        group: '快捷操作',
        onSelect: () => setThemeOpen(true),
      },
      {
        id: 'act-density',
        label: density === 'compact' ? '切换为舒展密度 (Comfortable)' : '切换为紧凑密度 (Compact)',
        group: '快捷操作',
        onSelect: () => setDensity(density === 'compact' ? 'comfortable' : 'compact'),
      },
    ]
    return [...actionCmds, ...pageCmds]
  }, [density, setDensity, toggleColorMode])

  return (
    <>
      <header className="site-header" data-scrolled={scrolled ? 'true' : undefined}>
        <div className="site-header__inner">
          <div className="u-row" style={{ gap: 20 }}>
            <a href={href('/')} className="site-brand">
              <span className="site-brand__mark">V</span>
              <span>vellen-ui</span>
              <Badge variant="code">0.1</Badge>
            </a>

            <SlidingNav className="site-nav" aria-label="主导航">
              <a
                href={href('/')}
                className="site-nav__link"
                aria-current={path === '/' ? 'page' : undefined}
              >
                首页
              </a>
              <a
                href={href('/components')}
                className="site-nav__link"
                aria-current={path === '/components' ? 'page' : undefined}
              >
                组件
              </a>
              <a
                href={href('/docs/getting-started')}
                className="site-nav__link"
                aria-current={path.startsWith('/docs') ? 'page' : undefined}
              >
                文档
              </a>
            </SlidingNav>
          </div>

          <div className="site-controls">
            <Button
              size="sm"
              variant="outline"
              leading={<SearchIcon size={14} />}
              onClick={() => setSearchOpen(true)}
            >
              <span>搜索</span>
              <span className="site-kbd">⌘K</span>
            </Button>

            <Button
              size="sm"
              variant="secondary"
              leading={<PaletteIcon size={14} />}
              onClick={() => setThemeOpen(true)}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 999,
                  backgroundColor: 'var(--vl-accent)',
                  display: 'inline-block',
                }}
              />
              <span>{currentMeta?.name ?? theme}</span>
            </Button>

            <Button
              size="sm"
              variant="ghost"
              onClick={() => setDensity(density === 'compact' ? 'comfortable' : 'compact')}
              title="切换控件密度与圆角档位"
            >
              {density === 'compact' ? '紧凑' : '舒展'}
            </Button>

            <ThemeToggle />
          </div>
        </div>
      </header>

      <Dialog
        open={themeOpen}
        onClose={() => setThemeOpen(false)}
        size="lg"
        title="主题预设与密度"
        description="点击任意主题即刻触发 View Transition 圆形扩散换肤；仅 6 个基础色即可自动派生整套语义色板。"
      >
        <div className="u-stack" style={{ gap: 18 }}>
          <div className="u-between">
            <span className="u-label">
              当前密度：{density === 'compact' ? '紧凑（Compact · 36px 基准）' : '舒展（Comfortable · 42px 基准）'}
            </span>
            <div className="u-row">
              <Button
                size="xs"
                variant={density === 'compact' ? 'primary' : 'outline'}
                onClick={() => setDensity('compact')}
              >
                紧凑 Compact
              </Button>
              <Button
                size="xs"
                variant={density === 'comfortable' ? 'primary' : 'outline'}
                onClick={() => setDensity('comfortable')}
              >
                舒展 Comfortable
              </Button>
            </div>
          </div>

          <div className="theme-grid">
            {VELLEN_THEMES.map((item) => (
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
      </Dialog>

      <CommandPalette
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        commands={commands}
        placeholder="搜索组件、指南或快捷操作…"
      />
    </>
  )
}

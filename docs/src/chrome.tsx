import { useEffect, useMemo, useState } from 'react'
import {
  Badge,
  Button,
  CommandPalette,
  Dialog,
  Segmented,
  SlidingNav,
  ThemeToggle,
  VELLEN_THEMES,
  useVellen,
  type CommandItem,
} from 'vellen-ui'
import { PaletteIcon, SearchIcon } from '../../src/core/icons'
import { DOC_PAGES } from './pages/registry'
import { href, navigate } from './router'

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
  const componentCount = DOC_PAGES.filter((p) => p.group !== '开始').length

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
        label: `浏览组件总览墙 (${componentCount} 项)`,
        subtitle: '/components',
        group: '快捷导航',
        onSelect: () => navigate('/components'),
      },
      {
        id: 'act-toggle-mode',
        label: '切换浅色 / 深色模式',
        subtitle: 'View Transition 圆形扩散过渡',
        group: '外观操作',
        onSelect: toggleColorMode,
      },
      {
        id: 'act-theme-picker',
        label: '打开 16 套纸墨主题预设面板',
        group: '外观操作',
        onSelect: () => setThemeOpen(true),
      },
      {
        id: 'act-density',
        label:
          density === 'compact'
            ? '切换为舒展密度 (Comfortable · 42px)'
            : '切换为紧凑密度 (Compact · 36px)',
        group: '外观操作',
        onSelect: () => setDensity(density === 'compact' ? 'comfortable' : 'compact'),
      },
    ]
    return [...actionCmds, ...pageCmds]
  }, [componentCount, density, setDensity, toggleColorMode])

  const lightThemes = VELLEN_THEMES.filter((t) => t.colorMode === 'light')
  const darkThemes = VELLEN_THEMES.filter((t) => t.colorMode === 'dark')

  return (
    <>
      <header className="site-header" data-scrolled={scrolled ? 'true' : undefined}>
        <div className="site-header__inner">
          <div className="site-header__left">
            <a href={href('/')} className="site-brand">
              <span className="site-brand__mark">V</span>
              <span className="site-brand__name">vellen-ui</span>
              <Badge size="sm" variant="code" className="site-hide-xs">
                0.1
              </Badge>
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
              className="site-search-btn"
              aria-label="搜索文档 (⌘K)"
              leading={<SearchIcon size={14} />}
              onClick={() => setSearchOpen(true)}
            >
              <span className="site-hide-xs">搜索文档</span>
              <span className="site-kbd site-hide-xs">⌘K</span>
            </Button>

            <Button
              size="sm"
              variant="secondary"
              aria-label={`切换主题（当前：${currentMeta?.name ?? theme}）`}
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
                  flexShrink: 0,
                }}
              />
              <span className="site-theme-name">{currentMeta?.name ?? theme}</span>
            </Button>

            <Button
              size="sm"
              variant="ghost"
              className="site-hide-xs"
              onClick={() => setDensity(density === 'compact' ? 'comfortable' : 'compact')}
              title="切换控件密度与圆角几何档位"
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
        title="纸墨主题预设与几何密度"
        description="点击任意色卡即从指针坐标触发 View Transition 圆形扩散换肤；每套主题仅定义 6 项基础色，其余 20+ 语义变量由 color-mix() 实时推演。"
      >
        <div className="u-stack" style={{ gap: 18 }}>
          <div className="u-between">
            <span className="u-label">控件几何密度（同步调整高度、圆角与容器内边距）</span>
            <Segmented
              size="sm"
              aria-label="全局密度档位"
              value={density}
              onChange={setDensity}
              options={[
                { value: 'compact', label: '紧凑 Compact (36px)' },
                { value: 'comfortable', label: '舒展 Comfortable (42px)' },
              ]}
            />
          </div>

          <div className="u-stack-sm">
            <span className="u-label">浅色纸墨主题（12 套）</span>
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
            <span className="u-label">暗色夜间主题（4 套）</span>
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
        placeholder="搜索 50 篇组件专页、架构指南或切换外观…"
      />
    </>
  )
}

import { useMemo, useState } from 'react'
import {
  Badge,
  Button,
  ConfirmViewport,
  Drawer,
  Input,
  SlidingNav,
  ToastViewport,
} from 'vellen-ui'
import { SearchIcon } from '../../src/core/icons'
import { SiteHeader } from './chrome'
import { DocNavContext } from './doc/DocKit'
import { Gallery } from './gallery/Gallery'
import { Home } from './home/Home'
import { DOC_GROUPS, DOC_PAGES } from './pages/registry'
import { href, useRoutePath } from './router'

function SidebarList({
  activePath,
  query,
  onNavigate,
}: {
  activePath: string
  query: string
  onNavigate?: () => void
}) {
  const q = query.trim().toLowerCase()

  return (
    <SlidingNav className="docs-sidebar__nav" aria-label="文档导航">
      {DOC_GROUPS.map((group) => {
        const items = DOC_PAGES.filter((p) => {
          if (p.group !== group) return false
          if (!q) return true
          return `${p.title} ${p.subtitle ?? ''} ${p.path}`.toLowerCase().includes(q)
        })
        if (items.length === 0) return null
        return (
          <div key={group} className="docs-group">
            <div className="docs-group__label">
              <span>{group}</span>
              <span className="docs-group__count">{items.length}</span>
            </div>
            <div className="u-stack-sm" style={{ gap: 2 }}>
              {items.map((item) => (
                <a
                  key={item.path}
                  href={href(item.path)}
                  className="docs-link"
                  aria-current={item.path === activePath ? 'page' : undefined}
                  onClick={onNavigate}
                >
                  <span>{item.title}</span>
                </a>
              ))}
            </div>
          </div>
        )
      })}
    </SlidingNav>
  )
}

function DocsLayout({ path }: { path: string }) {
  const [filter, setFilter] = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)
  const activePage = DOC_PAGES.find((p) => p.path === path) ?? DOC_PAGES[0]

  const navCtx = useMemo(
    () => ({
      currentPath: activePage.path,
      pages: DOC_PAGES,
    }),
    [activePage.path],
  )

  return (
    <DocNavContext.Provider value={navCtx}>
      <div className="docs-shell">
        <div className="docs-mobile-bar">
          <div className="u-row" style={{ gap: 8 }}>
            <Badge size="sm" variant="outline">
              {activePage.group}
            </Badge>
            <span style={{ fontSize: 13, fontWeight: 600 }}>{activePage.title}</span>
          </div>
          <Button size="xs" variant="secondary" onClick={() => setMobileOpen(true)}>
            全部目录 ({DOC_PAGES.length})
          </Button>
        </div>

        <aside className="docs-sidebar docs-sidebar--desktop" aria-label="文档目录">
          <div className="docs-sidebar__filter">
            <Input
              size="sm"
              clearable
              leading={<SearchIcon size={13} />}
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder={`筛选 ${DOC_PAGES.length} 篇文档…`}
              aria-label="筛选文档目录"
            />
          </div>
          <SidebarList activePath={activePage.path} query={filter} />
        </aside>

        <Drawer
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          side="left"
          size="sm"
          title="文档与组件目录"
          description={`共 ${DOC_PAGES.length} 篇独立指南与组件专页`}
        >
          <div className="u-stack" style={{ gap: 14 }}>
            <Input
              size="sm"
              clearable
              leading={<SearchIcon size={13} />}
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="输入组件名快速过滤…"
              aria-label="筛选移动端目录"
            />
            <SidebarList
              activePath={activePage.path}
              query={filter}
              onNavigate={() => setMobileOpen(false)}
            />
          </div>
        </Drawer>

        <main key={activePage.path} style={{ minWidth: 0 }}>
          {activePage.render()}
        </main>
      </div>
    </DocNavContext.Provider>
  )
}

export function App() {
  const path = useRoutePath()

  return (
    <div className="site-root">
      <SiteHeader path={path} />
      {path === '/' ? (
        <Home />
      ) : path === '/components' ? (
        <Gallery />
      ) : (
        <DocsLayout path={path} />
      )}
      <ConfirmViewport />
      <ToastViewport />
    </div>
  )
}

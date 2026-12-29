import { useMemo, useState } from 'react'
import { Button, ConfirmViewport, Drawer, SlidingNav, ToastViewport } from 'vellen-ui'
import { SiteHeader } from './chrome'
import { DocNavContext } from './doc/DocKit'
import { Gallery } from './gallery/Gallery'
import { ExamplePage, ExamplesIndex } from './examples/ExamplePages'
import { Home } from './home/Home'
import { DOC_GROUPS, DOC_PAGES } from './pages/registry'
import { href, useRoutePath } from './router'

function SidebarList({
  activePath,
  onNavigate,
}: {
  activePath: string
  onNavigate?: () => void
}) {
  return (
    <SlidingNav className="docs-sidebar__nav" pillVariant="raised" aria-label="文档导航">
      {DOC_GROUPS.map((group) => {
        const items = DOC_PAGES.filter((p) => p.group === group)
        if (items.length === 0) return null
        return (
          <div key={group} className="docs-group">
            <div className="docs-group__label">{group}</div>
            <div className="docs-group__list">
              {items.map((item) => (
                <a
                  key={item.path}
                  href={href(item.path)}
                  className="docs-link vl-focusable"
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
          <span className="docs-mobile-bar__title">{activePage.title}</span>
          <Button size="xs" variant="secondary" pill onClick={() => setMobileOpen(true)}>
            目录
          </Button>
        </div>

        <aside className="docs-sidebar docs-sidebar--desktop" aria-label="文档目录">
          <SidebarList activePath={activePage.path} />
        </aside>

        <Drawer
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          side="left"
          size="sm"
          title="目录"
        >
          <SidebarList
            activePath={activePage.path}
            onNavigate={() => setMobileOpen(false)}
          />
        </Drawer>

        <main key={activePage.path} className="docs-main">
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
      ) : path === '/examples' ? (
        <ExamplesIndex />
      ) : path.startsWith('/examples/') ? (
        <ExamplePage slug={path.slice('/examples/'.length)} />
      ) : (
        <DocsLayout path={path} />
      )}
      <ConfirmViewport />
      <ToastViewport />
    </div>
  )
}

import { ConfirmViewport, SlidingNav, ToastViewport } from 'vellen-ui'
import { SiteHeader } from './chrome'
import { Gallery } from './gallery/Gallery'
import { Home } from './home/Home'
import { DOC_GROUPS, DOC_PAGES } from './pages/registry'
import { href, useRoutePath } from './router'

function DocsLayout({ path }: { path: string }) {
  const activePage = DOC_PAGES.find((p) => p.path === path) ?? DOC_PAGES[0]

  return (
    <div className="docs-shell">
      <aside className="docs-sidebar" aria-label="文档目录">
        <SlidingNav className="docs-sidebar__nav" aria-label="文档导航">
          {DOC_GROUPS.map((group) => {
            const items = DOC_PAGES.filter((p) => p.group === group)
            if (items.length === 0) return null
            return (
              <div key={group} className="docs-group">
                <div className="docs-group__label">{group}</div>
                <div className="u-stack-sm" style={{ gap: 2 }}>
                  {items.map((item) => (
                    <a
                      key={item.path}
                      href={href(item.path)}
                      className="docs-link"
                      aria-current={item.path === activePage.path ? 'page' : undefined}
                    >
                      <span>{item.title}</span>
                    </a>
                  ))}
                </div>
              </div>
            )
          })}
        </SlidingNav>
      </aside>

      <main>{activePage.render()}</main>
    </div>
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

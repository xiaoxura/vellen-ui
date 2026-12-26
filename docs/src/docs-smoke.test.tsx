import { readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { act, fireEvent, render, screen } from '@testing-library/react'
import ts from 'typescript'
import { describe, expect, it, vi } from 'vitest'
import { VellenProvider } from 'vellen-ui'
import { App } from './App'
import { DocNavContext } from './doc/DocKit'
import { Gallery } from './gallery/Gallery'
import { GALLERY_PREVIEWS } from './gallery/galleryPreviews'
import { Home } from './home/Home'
import { DOC_GROUPS, DOC_PAGES } from './pages/registry'
import { LEGACY_ROUTE_REDIRECTS, resolveRoutePath } from './router'

describe('docs site architecture, routing & 50-page suite', () => {
  it('registers 50 distinct pages across 7 groups and maps all 47 component gallery previews', () => {
    expect(DOC_GROUPS).toHaveLength(7)
    expect(DOC_PAGES).toHaveLength(50)

    const uniquePaths = new Set(DOC_PAGES.map((p) => p.path))
    expect(uniquePaths.size).toBe(50)

    const componentPages = DOC_PAGES.filter((p) => p.group !== '开始')
    expect(componentPages).toHaveLength(47)
    for (const page of componentPages) {
      expect(typeof GALLERY_PREVIEWS[page.path]).toBe('function')
    }
  })

  it('redirects all legacy composite routes and resets scroll position on hashchange', () => {
    expect(resolveRoutePath('/docs/structure')).toBe('/docs/breadcrumb')
    expect(resolveRoutePath('/docs/feedback')).toBe('/docs/alert')
    expect(resolveRoutePath('/docs/data')).toBe('/docs/table')
    expect(resolveRoutePath('/docs/display')).toBe('/docs/card')
    expect(resolveRoutePath('/docs/selection')).toBe('/docs/checkbox')
    expect(resolveRoutePath('/docs/number-pin')).toBe('/docs/number-input')
    expect(resolveRoutePath('/docs/file-drop-tag')).toBe('/docs/file-drop')
    expect(resolveRoutePath('/docs/overlays')).toBe('/docs/dialog')
    expect(resolveRoutePath('/docs/popover-context')).toBe('/docs/popover')

    for (const target of Object.values(LEGACY_ROUTE_REDIRECTS)) {
      expect(DOC_PAGES.some((p) => p.path === target)).toBe(true)
    }

    const scrollSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    window.location.hash = '#/docs/button'
    const view = render(
      <VellenProvider>
        <App />
      </VellenProvider>,
    )
    scrollSpy.mockClear()

    act(() => {
      window.location.hash = '#/docs/table'
      window.dispatchEvent(new HashChangeEvent('hashchange'))
    })

    expect(scrollSpy).toHaveBeenCalledWith({ top: 0, behavior: 'instant' })
    scrollSpy.mockRestore()
    window.location.hash = ''
    view.unmount()
  })

  it('guards mobile/tablet CSS cascade order and minmax(0, 1fr) overflow safety', () => {
    const siteCss = readFileSync(resolve(__dirname, 'site.css'), 'utf8')
    const docCss = readFileSync(resolve(__dirname, 'doc/doc.css'), 'utf8')
    const homeCss = readFileSync(resolve(__dirname, 'home/home.css'), 'utf8')
    const segDoc = readFileSync(
      resolve(__dirname, 'pages/navigation/SegmentedTabsDocPages.tsx'),
      'utf8',
    )

    const sidebarIdx = siteCss.indexOf('.docs-sidebar {')
    const hideDesktopIdx = siteCss.indexOf('.docs-sidebar.docs-sidebar--desktop')
    expect(sidebarIdx).toBeGreaterThan(-1)
    expect(hideDesktopIdx).toBeGreaterThan(sidebarIdx)

    const kbdIdx = siteCss.indexOf('.site-kbd {')
    const hideXsIdx = siteCss.indexOf('.site-hide-xs.site-hide-xs')
    expect(kbdIdx).toBeGreaterThan(-1)
    expect(hideXsIdx).toBeGreaterThan(kbdIdx)
    expect(siteCss).toContain('@media (max-width: 520px)')
    expect(siteCss).toContain('white-space: nowrap;')

    for (const css of [siteCss, docCss, homeCss]) {
      expect(css).not.toMatch(/grid-template-columns:\s*1fr\s*;/)
    }
    expect(docCss).toContain('.demo-stage > *')
    expect(segDoc).toContain("min(100%, 520px)")
  })

  it('keeps 100% of exported component Props and extends contracts aligned between src/ and docs/', () => {
    function walkFiles(dir: string): string[] {
      const out: string[] = []
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const full = join(dir, entry.name)
        if (entry.isDirectory()) out.push(...walkFiles(full))
        else if (
          (full.endsWith('.tsx') || full.endsWith('.ts')) &&
          !full.endsWith('.test.tsx') &&
          !full.endsWith('.test.ts')
        ) {
          out.push(full)
        }
      }
      return out.sort()
    }

    const repoRoot = resolve(__dirname, '../..')
    const srcFiles = [
      ...walkFiles(join(repoRoot, 'src/components')),
      join(repoRoot, 'src/core/VellenProvider.tsx'),
    ]

    const srcInterfaces = new Map<string, { hasExtends: boolean; props: string[] }>()
    for (const file of srcFiles) {
      const code = readFileSync(file, 'utf8')
      const sf = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true)
      sf.forEachChild((node) => {
        if (
          ts.isInterfaceDeclaration(node) &&
          node.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)
        ) {
          const name = node.name.text
          if (!name.endsWith('Props') && !['ConfirmOptions', 'ToastOptions'].includes(name)) return
          if (name === 'IconProps' || name === 'SortIconProps') return
          const hasExtends = Boolean(node.heritageClauses?.length)
          const props = node.members
            .filter(ts.isPropertySignature)
            .map((m) => m.name.getText(sf).replace(/^['"]|['"]$/g, ''))
          srcInterfaces.set(name, { hasExtends, props })
        }
      })
    }

    expect(srcInterfaces.size).toBeGreaterThanOrEqual(45)

    const docTables: Array<{ title: string; extendsNote: string; propNames: string[] }> = []
    for (const file of walkFiles(join(repoRoot, 'docs/src/pages'))) {
      const code = readFileSync(file, 'utf8')
      const sf = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true)
      const rowArrays = new Map<string, string[]>()

      const collectRows = (node: ts.Node) => {
        if (
          ts.isVariableDeclaration(node) &&
          node.initializer &&
          ts.isArrayLiteralExpression(node.initializer)
        ) {
          const names: string[] = []
          for (const el of node.initializer.elements) {
            if (ts.isObjectLiteralExpression(el)) {
              const np = el.properties.find(
                (p) => ts.isPropertyAssignment(p) && p.name.getText(sf) === 'name',
              )
              if (np && ts.isPropertyAssignment(np) && ts.isStringLiteral(np.initializer)) {
                for (const part of np.initializer.text.split('/').map((s) => s.trim())) {
                  names.push(part)
                }
              }
            }
          }
          if (names.length > 0) rowArrays.set(node.name.getText(sf), names)
        }
        ts.forEachChild(node, collectRows)
      }
      collectRows(sf)

      const collectTables = (node: ts.Node) => {
        if (ts.isJsxSelfClosingElement(node) && node.tagName.getText(sf) === 'PropsTable') {
          let title = ''
          let extendsNote = ''
          let rowsVar = ''
          for (const attr of node.attributes.properties) {
            if (!ts.isJsxAttribute(attr) || !attr.initializer) continue
            const key = attr.name.getText(sf)
            const val = attr.initializer
            if (key === 'title' && ts.isStringLiteral(val)) title = val.text
            if (key === 'extendsNote' && ts.isStringLiteral(val)) extendsNote = val.text
            if (key === 'rows' && ts.isJsxExpression(val) && val.expression) {
              rowsVar = val.expression.getText(sf)
            }
          }
          docTables.push({ title, extendsNote, propNames: rowArrays.get(rowsVar) ?? [] })
        }
        ts.forEachChild(node, collectTables)
      }
      collectTables(sf)
    }

    for (const [iface, info] of srcInterfaces.entries()) {
      const matcher = new RegExp(`\\b${iface}\\b`)
      const table = docTables.find((t) => matcher.test(t.title))
      expect(table, `Missing PropsTable for ${iface}`).toBeDefined()
      if (info.hasExtends) {
        expect(table!.extendsNote, `Missing extendsNote for ${iface}`).not.toBe('')
      }
      for (const prop of info.props) {
        expect(table!.propNames, `Missing prop "${prop}" in ${iface}`).toContain(prop)
      }
    }
  })

  it('renders Home Split Hero and switches cleanly across all 4 interactive stages', () => {
    render(
      <VellenProvider>
        <Home />
      </VellenProvider>,
    )

    expect(screen.getByText('纸墨有度，')).toBeInTheDocument()
    expect(screen.getByText(/01 · 6 基础色/)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('tab', { name: /发版与构件审阅台/ }))
    expect(screen.getByText('本地制品签名与 S3 发布台')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('tab', { name: /手稿与出版校样室/ }))
    expect(screen.getByText('《界面排印与工程备忘》清样校对室')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('tab', { name: /多项目令牌工坊/ }))
    expect(screen.getByText('多项目令牌工坊与 WCAG 对比度实时校验器')).toBeInTheDocument()
  })

  it('renders Component Gallery and all 50 individual documentation pages cleanly', () => {
    const gallery = render(
      <VellenProvider>
        <Gallery />
      </VellenProvider>,
    )
    expect(screen.getByText('组件总览')).toBeInTheDocument()
    gallery.unmount()

    for (const page of DOC_PAGES) {
      const view = render(
        <VellenProvider>
          <DocNavContext.Provider value={{ currentPath: page.path, pages: DOC_PAGES }}>
            {page.render()}
          </DocNavContext.Provider>
        </VellenProvider>,
      )
      expect(view.container.querySelector('h1.doc-head__title')).not.toBeNull()
      view.unmount()
    }
  })
})

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { VellenProvider } from 'vellen-ui'
import { App } from './App'
import { SiteHeader } from './chrome'
import { Demo, DocNavContext, DocPage, PropsTable } from './doc/DocKit'
import { ExamplePage, ExamplesIndex } from './examples/ExamplePages'
import { EXAMPLES } from './examples/registry'
import { Gallery } from './gallery/Gallery'
import { GALLERY_PREVIEWS } from './gallery/galleryPreviews'
import { Home } from './home/Home'
import { DOC_GROUPS, DOC_PAGES } from './pages/registry'
import { LEGACY_ROUTE_REDIRECTS, resolveRoutePath } from './router'

describe('docs site architecture, routing & 63-page suite', () => {
  it('registers 63 distinct pages across 8 groups and maps all 60 component gallery previews', () => {
    expect(DOC_GROUPS).toHaveLength(8)
    expect(DOC_PAGES).toHaveLength(63)

    const uniquePaths = new Set(DOC_PAGES.map((p) => p.path))
    expect(uniquePaths.size).toBe(63)

    const componentPages = DOC_PAGES.filter((p) => p.group !== '开始')
    expect(componentPages).toHaveLength(60)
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
    const showcaseCss = readFileSync(resolve(__dirname, 'home/showcase.css'), 'utf8')
    const exampleCss = ['examples/examples.css', 'examples/analytics/analytics.css', 'examples/mail/mail.css', 'examples/shop/shop.css', 'examples/ai-studio/ai-studio.css']
      .map((f) => readFileSync(resolve(__dirname, f), 'utf8'))

    const sidebarIdx = siteCss.indexOf('.docs-sidebar {')
    const hideDesktopIdx = siteCss.indexOf('.docs-sidebar.docs-sidebar--desktop')
    expect(sidebarIdx).toBeGreaterThan(-1)
    expect(hideDesktopIdx).toBeGreaterThan(sidebarIdx)

    const iconBtnIdx = siteCss.indexOf('.site-icon-btn {')
    const hideXsIdx = siteCss.indexOf('.site-hide-xs.site-hide-xs')
    expect(iconBtnIdx).toBeGreaterThan(-1)
    expect(hideXsIdx).toBeGreaterThan(iconBtnIdx)
    expect(siteCss).toContain('@media (max-width: 680px)')
    expect(siteCss).toContain('@media (max-width: 520px)')
    expect(siteCss).toContain('white-space: nowrap;')

    for (const css of [siteCss, docCss, homeCss, showcaseCss, ...exampleCss]) {
      expect(css).not.toMatch(/grid-template-columns:\s*1fr\s*;/)
      expect(css).not.toContain('!important')
      // Every :hover rule in docs stylesheets must be guarded inside @media (hover: hover)
      const stripped = css
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/@media\s*\(hover:\s*hover\)\s*\{[\s\S]*?\n\}/g, '')
      expect(stripped).not.toContain(':hover')
    }
    expect(docCss).toContain('.demo-stage > *')
    expect(docCss).toContain('color: var(--vl-danger-text);')
    expect(showcaseCss).toContain('column-count: 4;')
    expect(homeCss).toContain('color: var(--vl-verified-text);')
  })

  it('renders minimal borderless topbar, single-layer Demo stage, and clean PropsTable', () => {
    const headerView = render(
      <VellenProvider>
        <SiteHeader path="/components" />
      </VellenProvider>,
    )
    expect(screen.getByRole('link', { name: '组件' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: '文档' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'GitHub 开源仓库' })).toHaveAttribute(
      'href',
      'https://github.com/xiaoxura/vellen-ui',
    )
    expect(screen.queryByRole('link', { name: '首页' })).toBeNull()
    expect(screen.getByRole('group', { name: '快捷切换主题色' }).querySelectorAll('button')).toHaveLength(7)
    fireEvent.click(screen.getByRole('button', { name: '切换主题：林地' }))
    expect(document.documentElement.getAttribute('data-vl-theme')).toBe('lindi')
    headerView.unmount()

    const docView = render(
      <VellenProvider>
        <DocPage title="Button 按钮" lead="用于触发操作。">
          <Demo code="<Button>保存</Button>">
            <span>示例内容</span>
          </Demo>
          <PropsTable
            title="ButtonProps"
            rows={[
              { name: 'variant', type: 'string', required: true, description: '样式变体' },
            ]}
          />
        </DocPage>
      </VellenProvider>,
    )
    expect(docView.container.querySelector('.doc-toc')).toBeNull()
    expect(docView.container.querySelector('.doc-head__eyebrow')).toBeNull()
    expect(docView.container.querySelector('.doc-meta-bar')).toBeNull()
    expect(docView.container.querySelector('.demo-controls')).toBeNull()
    expect(docView.container.querySelector('.demo-toolbar')).toBeNull()

    const codeToggle = screen.getByRole('button', { name: '查看代码' })
    fireEvent.click(codeToggle)
    expect(screen.getByRole('button', { name: '收起代码' })).toBeInTheDocument()
    expect(docView.container.querySelector('.props-required')?.textContent).toBe('*')
    docView.unmount()
  })

  it('renders Home micro-card masonry and switches cleanly across all 4 tabs', () => {
    const view = render(
      <VellenProvider>
        <Home />
      </VellenProvider>,
    )

    expect(view.container.querySelectorAll('.micro-card')).toHaveLength(28)
    expect(view.container.querySelectorAll('.micro-card--media')).toHaveLength(2)
    expect(screen.getByRole('slider', { name: '画面亮度' })).toHaveAttribute('aria-valuenow', '64')
    expect(screen.getByText('林夏')).toBeInTheDocument()
    expect(screen.getByText('净收入')).toBeInTheDocument()
    expect(screen.getByRole('group', { name: '切换站点主题色' })).toBeInTheDocument()
    expect(screen.getByRole('progressbar', { name: '存储空间' })).toHaveAttribute('aria-valuenow', '72')

    for (const [tab, title] of [['数据分析', '数据分析看板'], ['邮箱', '邮箱'], ['电商', '电商商城'], ['AI 工坊', 'AI 对话与生图工作台']] as const) {
      fireEvent.click(screen.getByRole('tab', { name: tab }))
      expect(view.container.querySelector('.app-embed__title')?.textContent).toBe(title)
      expect(view.container.querySelector('.app-embed .app-shell')).not.toBeNull()
      expect(screen.getByRole('link', { name: /全屏打开/ })).toHaveAttribute('href', expect.stringContaining('#/examples/'))
    }

    fireEvent.click(screen.getByRole('tab', { name: '调色工坊' }))
    expect(screen.getByText('主题调色工坊')).toBeInTheDocument()
    view.unmount()
  })

  it('renders the examples index and every example app page', () => {
    const index = render(
      <VellenProvider>
        <ExamplesIndex />
      </VellenProvider>,
    )
    expect(screen.getByText('示例应用')).toBeInTheDocument()
    expect(index.container.querySelectorAll('.examples-card')).toHaveLength(EXAMPLES.length)
    index.unmount()

    for (const ex of EXAMPLES) {
      const view = render(
        <VellenProvider>
          <ExamplePage slug={ex.slug} />
        </VellenProvider>,
      )
      expect(view.container.querySelector('.examples-page-bar__title')?.textContent).toBe(ex.title)
      if (ex.kind === 'full') {
        expect(view.container.querySelector('.app-page .app-shell')).not.toBeNull()
      }
      view.unmount()
    }
  })

  it('renders Component Gallery and all 63 individual documentation pages cleanly', () => {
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
      expect(view.container.querySelector('.demo-controls')).toBeNull()
      expect(view.container.querySelector('.demo-toolbar')).toBeNull()

      const headings = [...view.container.querySelectorAll('h2.doc-section__h2')].map(
        (el) => el.textContent ?? '',
      )
      for (const h of headings) {
        expect(h).not.toMatch(/交互概览与视觉层级|过程态原位变形|真实业务组合|API 参考/)
      }

      if (page.group !== '开始') {
        expect(
          view.container.querySelector('.demo-stage'),
          `Missing Demo stage on ${page.path}`,
        ).not.toBeNull()
        expect(
          view.container.querySelector('.props-table-card'),
          `Missing PropsTable on ${page.path}`,
        ).not.toBeNull()
      }
      view.unmount()
    }

    // Verify ColorPicker local theme sandbox & Theming live preview adapt cleanly under dark mode
    const colorPage = DOC_PAGES.find((p) => p.path === '/docs/color-picker')!
    const darkColorView = render(
      <VellenProvider defaultTheme="wuye">
        <DocNavContext.Provider value={{ currentPath: colorPage.path, pages: DOC_PAGES }}>
          {colorPage.render()}
        </DocNavContext.Provider>
      </VellenProvider>,
    )
    const sandboxBtn = screen.getByRole('button', { name: '品牌强调按钮' })
    const sandboxWrap = sandboxBtn.closest('[style*="--vl-accent-fg"]') as HTMLElement | null
    expect(sandboxWrap).not.toBeNull()
    expect(sandboxWrap?.style.getPropertyValue('--vl-accent-fg')).toBe('#FFFFFF')
    expect(sandboxWrap?.style.getPropertyValue('--vl-accent-soft')).toContain('16%')
    expect(sandboxWrap?.style.getPropertyValue('--vl-accent-text')).toContain('#FFFFFF')
    darkColorView.unmount()

    const themingPage = DOC_PAGES.find((p) => p.path === '/docs/theming')!
    const tokensCss = readFileSync(resolve(__dirname, '../../src/styles/tokens.css'), 'utf8')
    const darkSelectorMatch = tokensCss.match(
      /(\[data-color-mode="dark"\][\s\S]*?:not\(\[data-vl-color-mode="light"\]\))\s*\{/,
    )
    expect(darkSelectorMatch).not.toBeNull()
    const darkRootSelector = darkSelectorMatch![1]!.replace(/\s+/g, ' ').trim()

    const root = document.documentElement
    const snapshotRootPreview = () => ({
      vlTheme: root.getAttribute('data-vl-theme'),
      vlMode: root.getAttribute('data-vl-color-mode'),
      mode: root.getAttribute('data-color-mode'),
      scheme: root.style.colorScheme,
      matchesDarkTokensRule: root.matches(darkRootSelector),
      matchesAnyPresetDarkTheme: root.matches(
        '[data-vl-theme="wuye"], [data-vl-theme="wenji"], [data-vl-theme="huabu"], [data-vl-theme="tanye"]',
      ),
      accent: root.style.getPropertyValue('--vl-accent'),
      accentFg: root.style.getPropertyValue('--vl-accent-fg'),
      bg: root.style.getPropertyValue('--vl-bg'),
      surface: root.style.getPropertyValue('--vl-surface'),
      text: root.style.getPropertyValue('--vl-text'),
      codeBg: root.style.getPropertyValue('--vl-code-bg'),
    })

    // 1. Apply the default light 6-color recipe from Qingxing (light)
    const lightThemingView = render(
      <VellenProvider defaultTheme="qingxing" themeTransition={false}>
        <DocNavContext.Provider value={{ currentPath: themingPage.path, pages: DOC_PAGES }}>
          {themingPage.render()}
        </DocNavContext.Provider>
      </VellenProvider>,
    )
    fireEvent.click(screen.getByRole('button', { name: '应用到当前页' }))
    const previewFromLight = snapshotRootPreview()
    expect(previewFromLight.vlTheme).toBe('custom-preview')
    expect(previewFromLight.vlMode).toBe('light')
    expect(previewFromLight.mode).toBe('light')
    expect(previewFromLight.scheme).toBe('light')
    expect(previewFromLight.matchesDarkTokensRule).toBe(false)
    expect(previewFromLight.matchesAnyPresetDarkTheme).toBe(false)
    lightThemingView.unmount()
    expect(root.getAttribute('data-vl-theme')).toBe('qingxing')
    expect(root.getAttribute('data-color-mode')).toBeNull()
    expect(root.style.getPropertyValue('--vl-bg')).toBe('')

    // 2. Apply the exact same light 6-color recipe from Wuye (dark): effective mode, tokens.css selector match & color-scheme must match 100%
    const darkThemingView = render(
      <VellenProvider defaultTheme="wuye" themeTransition={false}>
        <SiteHeader path="/docs/theming" />
        <DocNavContext.Provider value={{ currentPath: themingPage.path, pages: DOC_PAGES }}>
          {themingPage.render()}
        </DocNavContext.Provider>
      </VellenProvider>,
    )
    expect(root.getAttribute('data-vl-theme')).toBe('wuye')
    expect(root.getAttribute('data-vl-color-mode')).toBe('dark')
    expect(root.style.colorScheme).toBe('dark')
    expect(root.matches(darkRootSelector)).toBe(true)

    fireEvent.click(screen.getByRole('button', { name: '应用到当前页' }))
    const previewFromDark = snapshotRootPreview()
    expect(previewFromDark).toEqual(previewFromLight)

    // 3. Manual restore returns cleanly to Wuye dark state with zero residue
    fireEvent.click(screen.getByRole('button', { name: '恢复预设主题' }))
    expect(root.getAttribute('data-vl-theme')).toBe('wuye')
    expect(root.getAttribute('data-vl-color-mode')).toBe('dark')
    expect(root.getAttribute('data-color-mode')).toBeNull()
    expect(root.style.colorScheme).toBe('dark')
    expect(root.matches(darkRootSelector)).toBe(true)
    expect(root.style.getPropertyValue('--vl-accent')).toBe('')

    // 4. Switching theme from header while preview is active exits preview and applies the chosen theme cleanly
    fireEvent.click(screen.getByRole('button', { name: '应用到当前页' }))
    expect(root.matches(darkRootSelector)).toBe(false)
    fireEvent.click(screen.getByRole('button', { name: '切换主题：林地' }))
    expect(root.getAttribute('data-vl-theme')).toBe('lindi')
    expect(root.getAttribute('data-vl-color-mode')).toBe('light')
    expect(root.getAttribute('data-color-mode')).toBeNull()
    expect(root.style.getPropertyValue('--vl-bg')).toBe('')
    expect(screen.getByRole('button', { name: '应用到当前页' })).toBeInTheDocument()

    // 5. Leaving page (unmount) while preview is active under dark mode restores Provider dark state cleanly
    fireEvent.click(screen.getByRole('button', { name: '切换至深色模式' }))
    expect(root.getAttribute('data-vl-theme')).toBe('wuye')
    expect(root.matches(darkRootSelector)).toBe(true)
    fireEvent.click(screen.getByRole('button', { name: '应用到当前页' }))
    expect(root.matches(darkRootSelector)).toBe(false)
    expect(root.style.colorScheme).toBe('light')
    darkThemingView.unmount()
    expect(root.getAttribute('data-vl-theme')).toBe('wuye')
    expect(root.getAttribute('data-vl-color-mode')).toBe('dark')
    expect(root.getAttribute('data-color-mode')).toBeNull()
    expect(root.style.colorScheme).toBe('dark')
    expect(root.matches(darkRootSelector)).toBe(true)
    expect(root.style.getPropertyValue('--vl-bg')).toBe('')
  })
})

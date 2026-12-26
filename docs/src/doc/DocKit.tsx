import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react'
import { Badge, Button, CodeBlock, Table, toast } from 'vellen-ui'
import { CheckIcon, ChevronLeftIcon, ChevronRightIcon, CopyIcon } from '../../../src/core/icons'
import { href } from '../router'

export interface DocNavLink {
  path: string
  title: string
  subtitle?: string
  group: string
}

interface DocNavContextValue {
  currentPath: string
  pages: readonly DocNavLink[]
}

export const DocNavContext = createContext<DocNavContextValue>({
  currentPath: '',
  pages: [],
})

interface TocSectionItem {
  id: string
  title: string
  order: number
}

interface TocContextValue {
  registerSection: (id: string, title: string, el: HTMLElement | null) => void
  unregisterSection: (id: string) => void
}

const TocContext = createContext<TocContextValue | null>(null)

function copyToClipboard(text: string, label: string, onCopied?: () => void) {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    void navigator.clipboard.writeText(text).then(() => {
      onCopied?.()
      toast.success(`已复制${label}`)
    })
  } else {
    onCopied?.()
    toast.success(`已复制${label}`)
  }
}

function CopySnippetPill({
  label,
  code,
}: {
  label: string
  code: string
}) {
  const [copied, setCopied] = useState(false)

  return (
    <button
      type="button"
      className="doc-meta-pill vl-focusable"
      title={`点击复制 ${code}`}
      onClick={() => {
        copyToClipboard(code, label, () => {
          setCopied(true)
          window.setTimeout(() => setCopied(false), 1600)
        })
      }}
    >
      <span className="doc-meta-pill__tag">{label}</span>
      <code className="doc-meta-pill__code">{code}</code>
      <span className="doc-meta-pill__icon" aria-hidden="true">
        {copied ? <CheckIcon size={12} /> : <CopyIcon size={12} />}
      </span>
    </button>
  )
}

export function DocPage({
  title,
  subtitle,
  lead,
  importCode,
  styleEntry,
  children,
}: {
  title: string
  subtitle?: string
  lead?: React.ReactNode
  /** 按需组件导入语句，如 `import { Table } from 'vellen-ui'` */
  importCode?: string
  /** 按需独立样式包路径，如 `vellen-ui/styles/table.css` */
  styleEntry?: string
  children: React.ReactNode
}) {
  const { currentPath, pages } = useContext(DocNavContext)
  const elementsRef = useRef<Map<string, { title: string; el: HTMLElement }>>(new Map())
  const [sections, setSections] = useState<TocSectionItem[]>([])
  const [activeId, setActiveId] = useState<string>('')

  const syncSections = useCallback(() => {
    const entries = Array.from(elementsRef.current.entries()).map(([id, item]) => ({
      id,
      title: item.title,
      top: item.el.getBoundingClientRect().top,
    }))
    entries.sort((a, b) => a.top - b.top)
    setSections(entries.map((e, idx) => ({ id: e.id, title: e.title, order: idx })))
    setActiveId((prev) => (prev && elementsRef.current.has(prev) ? prev : (entries[0]?.id ?? '')))
  }, [])

  const registerSection = useCallback(
    (id: string, sectionTitle: string, el: HTMLElement | null) => {
      if (!el) return
      elementsRef.current.set(id, { title: sectionTitle, el })
      syncSections()
    },
    [syncSections],
  )

  const unregisterSection = useCallback(
    (id: string) => {
      elementsRef.current.delete(id)
      syncSections()
    },
    [syncSections],
  )

  useEffect(() => {
    if (sections.length === 0 || typeof window === 'undefined') return
    const updateActive = () => {
      let current = sections[0]?.id ?? ''
      for (const sec of sections) {
        const record = elementsRef.current.get(sec.id)
        if (!record) continue
        const rect = record.el.getBoundingClientRect()
        if (rect.top <= 128) {
          current = sec.id
        }
      }
      setActiveId(current)
    }
    updateActive()
    window.addEventListener('scroll', updateActive, { passive: true })
    return () => window.removeEventListener('scroll', updateActive)
  }, [sections])

  const tocCtx = useMemo<TocContextValue>(
    () => ({ registerSection, unregisterSection }),
    [registerSection, unregisterSection],
  )

  const currentIdx = pages.findIndex((p) => p.path === currentPath)
  const prevPage = currentIdx > 0 ? pages[currentIdx - 1] : undefined
  const nextPage = currentIdx >= 0 && currentIdx < pages.length - 1 ? pages[currentIdx + 1] : undefined
  const currentGroup = currentIdx >= 0 ? pages[currentIdx]?.group : undefined

  return (
    <TocContext.Provider value={tocCtx}>
      <div className="doc-page-grid">
        <article className="doc-article">
          <header className="doc-head">
            {currentGroup && <div className="doc-head__eyebrow">{currentGroup}</div>}
            <h1 className="doc-head__title">
              <span>{title}</span>
              {subtitle && <span className="doc-head__sub">{subtitle}</span>}
            </h1>
            {lead && <p className="doc-head__lead">{lead}</p>}

            {(importCode || styleEntry) && (
              <div className="doc-meta-bar" aria-label="组件引入与按需样式路径">
                {importCode && <CopySnippetPill label="ESM" code={importCode} />}
                {styleEntry && <CopySnippetPill label="按需 CSS" code={styleEntry} />}
              </div>
            )}
          </header>

          {children}

          {(prevPage || nextPage) && (
            <nav className="doc-pager" aria-label="上下文翻页">
              {prevPage ? (
                <a href={href(prevPage.path)} className="doc-pager__card vl-focusable">
                  <span className="doc-pager__dir">
                    <ChevronLeftIcon size={13} />
                    <span>上一篇 · {prevPage.group}</span>
                  </span>
                  <span className="doc-pager__title">{prevPage.title}</span>
                </a>
              ) : (
                <div />
              )}
              {nextPage ? (
                <a
                  href={href(nextPage.path)}
                  className="doc-pager__card doc-pager__card--next vl-focusable"
                >
                  <span className="doc-pager__dir">
                    <span>{nextPage.group} · 下一篇</span>
                    <ChevronRightIcon size={13} />
                  </span>
                  <span className="doc-pager__title">{nextPage.title}</span>
                </a>
              ) : (
                <div />
              )}
            </nav>
          )}
        </article>

        {sections.length > 1 && (
          <aside className="doc-toc" aria-label="本页目录">
            <div className="doc-toc__title">本页目录</div>
            <ul className="doc-toc__list">
              {sections.map((sec) => {
                const isActive = sec.id === activeId
                return (
                  <li key={sec.id}>
                    <button
                      type="button"
                      data-active={isActive ? 'true' : undefined}
                      className="doc-toc__link vl-focusable"
                      onClick={() => {
                        const target = elementsRef.current.get(sec.id)?.el
                        target?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                        setActiveId(sec.id)
                      }}
                    >
                      {sec.title}
                    </button>
                  </li>
                )
              })}
            </ul>
          </aside>
        )}
      </div>
    </TocContext.Provider>
  )
}

export function DocSection({
  title,
  description,
  children,
}: {
  title: string
  description?: React.ReactNode
  children: React.ReactNode
}) {
  const id = useId()
  const toc = useContext(TocContext)
  const headingRef = useRef<HTMLHeadingElement | null>(null)

  useEffect(() => {
    if (!toc) return
    toc.registerSection(id, title, headingRef.current)
    return () => toc.unregisterSection(id)
  }, [toc, id, title])

  return (
    <section className="doc-section" aria-labelledby={id}>
      <h2 ref={headingRef} id={id} className="doc-section__h2">
        {title}
      </h2>
      {description && <p className="doc-section__desc">{description}</p>}
      {children}
    </section>
  )
}

export function Demo({
  code,
  layout = 'row',
  controls,
  defaultBg = 'surface',
  defaultOpen = false,
  highlightLines,
  children,
}: {
  code?: string
  layout?: 'row' | 'col' | 'block'
  /** 顶部交互参数控制栏槽位 */
  controls?: React.ReactNode
  /** 初始画布底色层级：surface 次级托盘底 / bg 纯纸面画布底 */
  defaultBg?: 'surface' | 'bg'
  defaultOpen?: boolean
  highlightLines?: readonly number[]
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(defaultOpen)
  const [stageBg, setStageBg] = useState<'surface' | 'bg'>(defaultBg)
  const [copied, setCopied] = useState(false)

  return (
    <figure className="demo-figure">
      <div className="demo-box">
        {controls && <div className="demo-controls">{controls}</div>}

        <div className="demo-stage" data-layout={layout} data-bg={stageBg}>
          {children}
        </div>

        <div className="demo-toolbar">
          <div className="demo-bg-toggle" role="group" aria-label="切换舞台背景层级">
            <span className="demo-bg-toggle__label">底色</span>
            <button
              type="button"
              className="demo-bg-btn vl-focusable"
              aria-pressed={stageBg === 'surface'}
              onClick={() => setStageBg('surface')}
            >
              托盘 surface
            </button>
            <button
              type="button"
              className="demo-bg-btn vl-focusable"
              aria-pressed={stageBg === 'bg'}
              onClick={() => setStageBg('bg')}
            >
              画布 bg
            </button>
          </div>

          {code && (
            <div className="u-row" style={{ gap: 6 }}>
              <Button
                size="xs"
                variant="ghost"
                leading={copied ? <CheckIcon size={12} /> : <CopyIcon size={12} />}
                onClick={() => {
                  copyToClipboard(code, '示例代码', () => {
                    setCopied(true)
                    window.setTimeout(() => setCopied(false), 1600)
                  })
                }}
              >
                {copied ? '已复制' : '复制代码'}
              </Button>
              <Button
                size="xs"
                variant={open ? 'secondary' : 'outline'}
                aria-expanded={open}
                onClick={() => setOpen((v) => !v)}
              >
                {open ? '收起源码' : '展开 TSX'}
              </Button>
            </div>
          )}
        </div>
      </div>

      {code && open && (
        <div className="demo-code-panel">
          <CodeBlock
            code={code}
            language="tsx"
            showLineNumbers
            highlightLines={highlightLines}
          />
        </div>
      )}
    </figure>
  )
}

export interface PropRow {
  name: string
  type: string
  default?: string
  required?: boolean
  description: React.ReactNode
}

export function PropsTable({
  title = '属性 Props',
  extendsNote,
  rows,
}: {
  title?: string
  /** 说明底层原生 HTML 属性透传与 ref 转发关系 */
  extendsNote?: React.ReactNode
  rows: PropRow[]
}) {
  return (
    <div className="props-wrap">
      <div className="props-head">
        <h3 className="props-title">{title}</h3>
        {extendsNote && <span className="props-extends">{extendsNote}</span>}
      </div>
      <Table
        rowKey={(r) => r.name}
        data={rows}
        columns={[
          {
            key: 'name',
            header: '属性',
            width: '21%',
            render: (r) => (
              <span className="u-row" style={{ gap: 6, flexWrap: 'nowrap' }}>
                <code className="vl-mono" style={{ fontWeight: 600 }}>
                  {r.name}
                </code>
                {r.required && (
                  <Badge size="sm" variant="accent">
                    必填
                  </Badge>
                )}
              </span>
            ),
          },
          {
            key: 'type',
            header: '类型',
            width: '28%',
            render: (r) => (
              <code className="vl-mono" style={{ color: 'var(--vl-text-muted)', fontSize: 12 }}>
                {r.type}
              </code>
            ),
          },
          {
            key: 'default',
            header: '默认值',
            width: '13%',
            render: (r) =>
              r.default ? (
                <code className="vl-mono" style={{ fontSize: 12 }}>
                  {r.default}
                </code>
              ) : (
                <span className="u-muted">—</span>
              ),
          },
          {
            key: 'description',
            header: '说明',
            render: (r) => r.description,
          },
        ]}
      />
    </div>
  )
}

export function A11yNotes({ items }: { items: React.ReactNode[] }) {
  return (
    <div className="props-wrap">
      <h3 className="props-title">无障碍与键盘交互契约</h3>
      <div className="a11y-card">
        <ul className="a11y-list">
          {items.map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}

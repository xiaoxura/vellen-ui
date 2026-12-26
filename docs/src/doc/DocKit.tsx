import type React from 'react'
import { createContext, useContext, useId, useState } from 'react'
import { CodeBlock, Table } from 'vellen-ui'
import { ChevronLeftIcon, ChevronRightIcon } from '../../../src/core/icons'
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

export function DocPage({
  title,
  lead,
  children,
}: {
  title: string
  subtitle?: string
  lead?: React.ReactNode
  importCode?: string
  styleEntry?: string
  children: React.ReactNode
}) {
  const { currentPath, pages } = useContext(DocNavContext)
  const currentIdx = pages.findIndex((p) => p.path === currentPath)
  const prevPage = currentIdx > 0 ? pages[currentIdx - 1] : undefined
  const nextPage =
    currentIdx >= 0 && currentIdx < pages.length - 1 ? pages[currentIdx + 1] : undefined

  return (
    <article className="doc-article">
      <header className="doc-head">
        <h1 className="doc-head__title">{title}</h1>
        {lead && <p className="doc-head__lead">{lead}</p>}
      </header>

      {children}

      {(prevPage || nextPage) && (
        <nav className="doc-pager" aria-label="上下篇导航">
          {prevPage ? (
            <a href={href(prevPage.path)} className="doc-pager__card vl-focusable">
              <span className="doc-pager__dir">
                <ChevronLeftIcon size={13} />
                <span>上一篇</span>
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
                <span>下一篇</span>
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

  return (
    <section className="doc-section" aria-labelledby={id}>
      <h2 id={id} className="doc-section__h2">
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
  defaultOpen = false,
  highlightLines,
  children,
}: {
  code?: string
  layout?: 'row' | 'col' | 'block'
  /** @deprecated Removed in minimalist single-stage Demo; accepted during page migration */
  controls?: React.ReactNode
  /** @deprecated Removed in minimalist single-stage Demo; accepted during page migration */
  defaultBg?: 'surface' | 'bg'
  defaultOpen?: boolean
  highlightLines?: readonly number[]
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <figure className="demo-figure">
      <div className="demo-stage" data-layout={layout}>
        {children}
      </div>

      {code && (
        <div className="demo-actions">
          <button
            type="button"
            className="demo-code-btn vl-focusable"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? '收起代码' : '查看代码'}
          </button>
        </div>
      )}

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
  title = 'API',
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
      <div className="props-table-card">
        <Table
          rowKey={(r) => r.name}
          data={rows}
          columns={[
            {
              key: 'name',
              header: '属性',
              width: '21%',
              render: (r) => (
                <span className="props-prop">
                  <code className="vl-mono props-prop__code">{r.name}</code>
                  {r.required && (
                    <span className="props-required" title="必填" aria-label="必填">
                      *
                    </span>
                  )}
                </span>
              ),
            },
            {
              key: 'type',
              header: '类型',
              width: '28%',
              render: (r) => <code className="vl-mono props-type">{r.type}</code>,
            },
            {
              key: 'default',
              header: '默认值',
              width: '13%',
              render: (r) =>
                r.default ? (
                  <code className="vl-mono props-default">{r.default}</code>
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
    </div>
  )
}

export function A11yNotes({ items }: { items: React.ReactNode[] }) {
  return (
    <div className="props-wrap">
      <h3 className="props-title">键盘与无障碍</h3>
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

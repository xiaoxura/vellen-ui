import React, { useId, useState } from 'react'
import { Button, CodeBlock, Table } from 'vellen-ui'

export function DocPage({
  title,
  subtitle,
  lead,
  children,
}: {
  title: string
  subtitle?: string
  lead?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <article className="doc-article">
      <header>
        <h1 className="doc-head__title">
          {title}
          {subtitle && <span className="doc-head__sub">{subtitle}</span>}
        </h1>
        {lead && <p className="doc-head__lead">{lead}</p>}
      </header>
      {children}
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
  children,
}: {
  code?: string
  layout?: 'row' | 'col' | 'block'
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(false)
  return (
    <figure className="demo-figure">
      <div className="demo-stage" data-layout={layout}>
        {children}
      </div>
      {code && (
        <div className="demo-code-bar">
          <Button
            size="xs"
            variant="ghost"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? '收起代码' : '查看代码'}
          </Button>
          {open && <CodeBlock code={code} language="tsx" />}
        </div>
      )}
    </figure>
  )
}

export interface PropRow {
  name: string
  type: string
  default?: string
  description: React.ReactNode
}

export function PropsTable({ title = '属性 Props', rows }: { title?: string; rows: PropRow[] }) {
  return (
    <div className="props-wrap">
      <h3 className="props-title">{title}</h3>
      <Table
        rowKey={(r) => r.name}
        data={rows}
        columns={[
          {
            key: 'name',
            header: '属性',
            render: (r) => <code className="vl-mono">{r.name}</code>,
          },
          {
            key: 'type',
            header: '类型',
            render: (r) => (
              <code className="vl-mono" style={{ color: 'var(--vl-text-muted)' }}>
                {r.type}
              </code>
            ),
          },
          {
            key: 'default',
            header: '默认值',
            render: (r) => (r.default ? <code className="vl-mono">{r.default}</code> : '—'),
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
      <h3 className="props-title">无障碍与键盘交互</h3>
      <ul className="a11y-list">
        {items.map((item, idx) => (
          <li key={idx}>{item}</li>
        ))}
      </ul>
    </div>
  )
}

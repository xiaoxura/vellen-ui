import { useMemo, useState } from 'react'
import { Badge, Input } from 'vellen-ui'
import { DOC_GROUPS, DOC_PAGES } from '../pages/registry'
import { href } from '../router'

export function Gallery() {
  const [query, setQuery] = useState('')

  const componentPages = useMemo(
    () => DOC_PAGES.filter((p) => p.group !== '开始'),
    [],
  )

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase()
    return DOC_GROUPS.filter((g) => g !== '开始')
      .map((group) => ({
        group,
        items: componentPages.filter((p) => {
          if (p.group !== group) return false
          if (!q) return true
          return `${p.title} ${p.subtitle ?? ''} ${p.group}`.toLowerCase().includes(q)
        }),
      }))
      .filter((g) => g.items.length > 0)
  }, [componentPages, query])

  return (
    <main className="gal-main">
      <div className="gal-head">
        <div>
          <h1 className="gal-title">组件总览</h1>
          <p className="u-muted" style={{ margin: '4px 0 0' }}>
            共 {componentPages.length} 组零依赖组件，点击任意卡片进入交互文档、源码与属性表。
          </p>
        </div>
        <div style={{ width: 260 }}>
          <Input
            size="sm"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="按名称筛选组件…"
            aria-label="筛选组件"
          />
        </div>
      </div>

      {groups.map(({ group, items }) => (
        <section key={group} className="gal-group">
          <h2 className="gal-group__title">
            <span>{group}</span>
            <Badge variant="code">{items.length}</Badge>
          </h2>
          <div className="gal-grid">
            {items.map((item) => (
              <a key={item.path} href={href(item.path)} className="gal-card vl-focusable">
                <div className="gal-card__preview" aria-hidden="true">
                  {item.preview?.()}
                </div>
                <div className="gal-card__meta">
                  <span className="gal-card__name">{item.title}</span>
                  {item.subtitle && <span className="gal-card__sub">{item.subtitle}</span>}
                </div>
              </a>
            ))}
          </div>
        </section>
      ))}

      {groups.length === 0 && (
        <p className="u-muted" style={{ padding: '40px 0', textAlign: 'center' }}>
          没有找到匹配「{query}」的组件，换个关键词试试。
        </p>
      )}
    </main>
  )
}

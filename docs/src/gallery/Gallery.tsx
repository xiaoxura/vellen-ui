import { useMemo, useState } from 'react'
import { Button, EmptyState, Input, Tag } from 'vellen-ui'
import { SearchIcon } from '../../../src/core/icons'
import { DOC_GROUPS, DOC_PAGES } from '../pages/registry'
import { href } from '../router'
import { GALLERY_PREVIEWS } from './galleryPreviews'

export function Gallery() {
  const [query, setQuery] = useState('')
  const [activeGroup, setActiveGroup] = useState<string>('全部')

  const componentGroups = useMemo(() => DOC_GROUPS.filter((g) => g !== '开始'), [])
  const componentPages = useMemo(() => DOC_PAGES.filter((p) => p.group !== '开始'), [])

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase()
    return componentGroups
      .filter((group) => activeGroup === '全部' || group === activeGroup)
      .map((group) => ({
        group,
        items: componentPages.filter((p) => {
          if (p.group !== group) return false
          if (!q) return true
          return `${p.title} ${p.subtitle ?? ''} ${p.group} ${p.path}`
            .toLowerCase()
            .includes(q)
        }),
      }))
      .filter((g) => g.items.length > 0)
  }, [activeGroup, componentGroups, componentPages, query])

  return (
    <main className="gal-main">
      <div className="gal-head">
        <h1 className="gal-title">组件总览</h1>
        <div style={{ width: 260, maxWidth: '100%' }}>
          <Input
            size="sm"
            clearable
            leading={<SearchIcon size={14} />}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索组件…"
            aria-label="筛选组件"
          />
        </div>
      </div>

      <div className="gal-filter-bar" role="group" aria-label="按分类筛选">
        <Tag selected={activeGroup === '全部'} onSelect={() => setActiveGroup('全部')}>
          全部
        </Tag>
        {componentGroups.map((g) => (
          <Tag
            key={g}
            selected={activeGroup === g}
            onSelect={() => setActiveGroup(g)}
          >
            {g}
          </Tag>
        ))}
      </div>

      {groups.map(({ group, items }) => (
        <section key={group} className="gal-group">
          <h2 className="gal-group__title">
            {group}
            <span className="gal-group__count">{items.length}</span>
          </h2>
          <div className="gal-grid">
            {items.map((item) => (
              <a key={item.path} href={href(item.path)} className="gal-card vl-focusable">
                <div className="gal-card__preview" aria-hidden="true">
                  {GALLERY_PREVIEWS[item.path]?.()}
                </div>
                <div className="gal-card__meta">
                  <span className="gal-card__name">{item.title}</span>
                </div>
              </a>
            ))}
          </div>
        </section>
      ))}

      {groups.length === 0 && (
        <EmptyState
          title={`未找到匹配「${query}」的组件`}
          description="试试输入组件名称或重置分类筛选。"
          action={
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setQuery('')
                setActiveGroup('全部')
              }}
            >
              重置筛选
            </Button>
          }
        />
      )}
    </main>
  )
}

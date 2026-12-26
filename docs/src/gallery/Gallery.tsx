import { useMemo, useState } from 'react'
import { Badge, Button, EmptyState, Input, Tag } from 'vellen-ui'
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
        <div>
          <h1 className="gal-title">组件总览</h1>
          <p className="u-muted" style={{ margin: '6px 0 0', fontSize: 13.5 }}>
            共 <strong>{componentPages.length}</strong> 个职责单一的零依赖组件专页（覆盖 6 大职能域），点击任意标本卡片查看交互舞台、边界态验证与完整 API 表。
          </p>
        </div>
        <div style={{ width: 280, maxWidth: '100%' }}>
          <Input
            size="sm"
            clearable
            leading={<SearchIcon size={14} />}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="按中英文名或标签搜索组件…"
            aria-label="筛选组件"
          />
        </div>
      </div>

      <div className="gal-filter-bar" role="group" aria-label="按职能分类筛选">
        <div className="u-row" style={{ gap: 6 }}>
          <Tag
            selected={activeGroup === '全部'}
            onSelect={() => setActiveGroup('全部')}
          >
            全部 ({componentPages.length})
          </Tag>
          {componentGroups.map((g) => {
            const count = componentPages.filter((p) => p.group === g).length
            return (
              <Tag
                key={g}
                selected={activeGroup === g}
                onSelect={() => setActiveGroup(g)}
              >
                {g} ({count})
              </Tag>
            )
          })}
        </div>
        <span className="u-muted">当前主题与密度实时作用于下方所有预览卡</span>
      </div>

      {groups.map(({ group, items }) => (
        <section key={group} className="gal-group">
          <h2 className="gal-group__title">
            <span>{group}</span>
            <Badge size="sm" variant="code">
              {items.length}
            </Badge>
          </h2>
          <div className="gal-grid">
            {items.map((item) => (
              <a key={item.path} href={href(item.path)} className="gal-card vl-focusable">
                <div className="gal-card__preview" aria-hidden="true">
                  {GALLERY_PREVIEWS[item.path]?.()}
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
        <EmptyState
          title={`未找到匹配「${query}」的组件`}
          description="尝试输入英文组件名（如 Table、Combobox、SecretInput）或重置分类筛选。"
          action={
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setQuery('')
                setActiveGroup('全部')
              }}
            >
              重置筛选条件
            </Button>
          }
        />
      )}
    </main>
  )
}

import { useMemo, useState } from 'react'
import { Button, EmptyState, Select, Switch, Tag } from 'vellen-ui'
import { SearchIcon } from '../../../../src/core/icons'
import { CATEGORIES, type CategoryId, type Product } from './data'
import { ProductCard } from './ProductCard'

export type SortMode = 'default' | 'price-asc' | 'price-desc' | 'rating'
export type PriceBand = 'all' | 'under-120' | '120-200' | 'over-200'

export interface CatalogViewProps {
  products: Product[]
  category: CategoryId
  searchQuery: string
  favorites: ReadonlySet<string>
  onCategoryChange: (category: CategoryId) => void
  onClearSearch: () => void
  onToggleFavorite: (productId: string) => void
  onAddToCart: (product: Product) => void
  onSelectProduct: (product: Product) => void
}

const SORT_OPTIONS = [
  { value: 'default', label: '综合推荐' },
  { value: 'price-asc', label: '价格从低到高' },
  { value: 'price-desc', label: '价格从高到低' },
  { value: 'rating', label: '好评优先' },
] as const

const PRICE_OPTIONS = [
  { value: 'all', label: '全部价位' },
  { value: 'under-120', label: '¥120 以下' },
  { value: '120-200', label: '¥120 – ¥200' },
  { value: 'over-200', label: '¥200 以上' },
] as const

export function CatalogView({
  products,
  category,
  searchQuery,
  favorites,
  onCategoryChange,
  onClearSearch,
  onToggleFavorite,
  onAddToCart,
  onSelectProduct,
}: CatalogViewProps) {
  const [sort, setSort] = useState<SortMode>('default')
  const [priceBand, setPriceBand] = useState<PriceBand>('all')
  const [inStockOnly, setInStockOnly] = useState(false)

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const list = products.filter((p) => {
      if (category !== 'all' && p.category !== category) return false
      if (inStockOnly && p.stock <= 0) return false
      if (priceBand === 'under-120' && p.price >= 120) return false
      if (priceBand === '120-200' && (p.price < 120 || p.price > 200)) return false
      if (priceBand === 'over-200' && p.price <= 200) return false
      if (q) {
        const hay = `${p.name} ${p.subtitle} ${p.categoryLabel}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })

    if (sort === 'price-asc') return [...list].sort((a, b) => a.price - b.price)
    if (sort === 'price-desc') return [...list].sort((a, b) => b.price - a.price)
    if (sort === 'rating') {
      return [...list].sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount)
    }
    return list
  }, [products, category, searchQuery, inStockOnly, priceBand, sort])

  const hasFilters = category !== 'all' || inStockOnly || priceBand !== 'all' || searchQuery.trim().length > 0

  const resetAll = () => {
    onCategoryChange('all')
    setPriceBand('all')
    setInStockOnly(false)
    setSort('default')
    onClearSearch()
  }

  return (
    <div className="sh-stack">
      <div className="sh-filter-bar app-panel">
        <div className="sh-filter-bar__cats" role="group" aria-label="按分类筛选">
          {CATEGORIES.map((c) => (
            <Tag
              key={c.id}
              tone={category === c.id ? 'accent' : 'default'}
              selected={category === c.id}
              onSelect={() => onCategoryChange(c.id)}
            >
              {c.label}
            </Tag>
          ))}
        </div>

        <div className="sh-filter-bar__controls">
          <label className="sh-switch-label">
            <Switch
              size="sm"
              checked={inStockOnly}
              onCheckedChange={setInStockOnly}
              aria-label="仅看有货商品"
            />
            <span>仅看有货</span>
          </label>

          <Select
            size="sm"
            aria-label="价位筛选"
            value={priceBand}
            onValueChange={(v) => setPriceBand(v as PriceBand)}
            options={PRICE_OPTIONS}
            className="sh-filter-select"
          />

          <Select
            size="sm"
            aria-label="排序方式"
            value={sort}
            onValueChange={(v) => setSort(v as SortMode)}
            options={SORT_OPTIONS}
            className="sh-filter-select"
          />
        </div>
      </div>

      <div className="sh-catalog-meta">
        <span className="app-muted">
          共 <strong className="sh-strong app-num">{filtered.length}</strong> 件商品
          {searchQuery.trim() ? ` · 搜索“${searchQuery.trim()}”` : ''}
        </span>
        {hasFilters && (
          <Button size="xs" variant="ghost" onClick={resetAll}>
            重置筛选
          </Button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="app-panel">
          <EmptyState
            icon={<SearchIcon size={22} />}
            title="没有找到符合条件的商品"
            description="试试切换分类、放宽价位范围，或清空搜索关键词。"
            action={
              <Button size="sm" variant="primary" onClick={resetAll}>
                查看全部商品
              </Button>
            }
          />
        </div>
      ) : (
        <div className="sh-product-grid">
          {filtered.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isFavorite={favorites.has(product.id)}
              onToggleFavorite={onToggleFavorite}
              onAddToCart={onAddToCart}
              onSelect={onSelectProduct}
            />
          ))}
        </div>
      )}
    </div>
  )
}

import type React from 'react'
import { Badge, Button, Rating } from 'vellen-ui'
import { BagIcon, HeartIcon } from '../../home/showcaseArt'
import { ProductArt } from './art'
import { formatMoney, type Product } from './data'

export interface ProductCardProps {
  product: Product
  isFavorite: boolean
  onToggleFavorite: (productId: string) => void
  onAddToCart: (product: Product) => void
  onSelect: (product: Product) => void
}

export function ProductCard({
  product,
  isFavorite,
  onToggleFavorite,
  onAddToCart,
  onSelect,
}: ProductCardProps) {
  const defaultSwatch = product.swatches[0]
  const outOfStock = product.stock <= 0
  const discountPercent = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : null

  const handleCardKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.target !== e.currentTarget) return
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onSelect(product)
    }
  }

  return (
    <article
      className="sh-card vl-focusable"
      tabIndex={0}
      aria-label={`查看商品：${product.name}，${formatMoney(product.price)}`}
      onClick={() => onSelect(product)}
      onKeyDown={handleCardKeyDown}
    >
      <div className="sh-card__media">
        <ProductArt kind={product.art} hue={defaultSwatch?.hex} />

        <div className="sh-card__badges">
          {outOfStock ? (
            <Badge size="sm" variant="warning">暂时缺货</Badge>
          ) : discountPercent && discountPercent >= 10 ? (
            <Badge size="sm" variant="accent">-{discountPercent}%</Badge>
          ) : product.badge ? (
            <Badge size="sm" variant="default">{product.badge}</Badge>
          ) : null}
        </div>

        <button
          type="button"
          className={isFavorite ? 'sh-fav-btn is-on vl-focusable' : 'sh-fav-btn vl-focusable'}
          aria-label={isFavorite ? `取消收藏 ${product.name}` : `收藏 ${product.name}`}
          aria-pressed={isFavorite}
          onClick={(e) => {
            e.stopPropagation()
            onToggleFavorite(product.id)
          }}
        >
          <HeartIcon size={15} filled={isFavorite} />
        </button>
      </div>

      <div className="sh-card__body">
        <div className="sh-card__head">
          <span className="sh-card__cat">{product.categoryLabel}</span>
          <div className="sh-card__swatches" aria-hidden="true">
            {product.swatches.map((s) => (
              <span
                key={s.id}
                className="sh-swatch-dot"
                style={{ '--sh-swatch': s.hex } as React.CSSProperties}
              />
            ))}
          </div>
        </div>

        <h3 className="sh-card__title">{product.name}</h3>
        <p className="sh-card__meta">{product.subtitle}</p>

        <div className="sh-card__rating">
          <Rating value={product.rating} readOnly size="sm" />
          <span className="sh-card__rating-num app-num">{product.rating.toFixed(1)}</span>
          <span className="sh-card__rating-cnt app-num">({product.reviewCount})</span>
        </div>

        <div className="sh-card__foot">
          <div className="sh-price-wrap">
            <span className="sh-price app-num">{formatMoney(product.price)}</span>
            {product.originalPrice && (
              <span className="sh-price-orig app-num">{formatMoney(product.originalPrice)}</span>
            )}
          </div>

          <Button
            size="sm"
            variant={outOfStock ? 'secondary' : 'primary'}
            disabled={outOfStock}
            leading={<BagIcon size={14} />}
            onClick={(e) => {
              e.stopPropagation()
              onAddToCart(product)
            }}
          >
            {outOfStock ? '已售罄' : '加入购物车'}
          </Button>
        </div>
      </div>
    </article>
  )
}

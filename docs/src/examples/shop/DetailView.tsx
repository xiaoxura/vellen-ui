import type React from 'react'
import { useEffect, useState } from 'react'
import {
  Avatar,
  Badge,
  Button,
  DescriptionList,
  Divider,
  NumberInput,
  Rating,
  Tabs,
  Tag,
  Textarea,
  toast,
} from 'vellen-ui'
import { BagIcon, HeartIcon } from '../../home/showcaseArt'
import { ProductArt } from './art'
import { formatMoney, FREE_SHIPPING_THRESHOLD, type Product, type ProductReview } from './data'
import { ArrowLeftIcon, GiftIcon, ShieldCheckIcon, TruckIcon } from './icons'

export interface DetailViewProps {
  product: Product
  isFavorite: boolean
  backLabel: string
  onBack: () => void
  onToggleFavorite: (productId: string) => void
  onAddToCart: (product: Product, swatchId: string, quantity: number) => void
  onBuyNow: (product: Product, swatchId: string, quantity: number) => void
  onSubmitReview: (productId: string, review: ProductReview) => void
}

export function DetailView({
  product,
  isFavorite,
  backLabel,
  onBack,
  onToggleFavorite,
  onAddToCart,
  onBuyNow,
  onSubmitReview,
}: DetailViewProps) {
  const [swatchId, setSwatchId] = useState(product.swatches[0]?.id ?? '')
  const [quantity, setQuantity] = useState(1)
  const [reviewOpen, setReviewOpen] = useState(false)
  const [draftRating, setDraftRating] = useState(5)
  const [draftText, setDraftText] = useState('')

  useEffect(() => {
    setSwatchId(product.swatches[0]?.id ?? '')
    setQuantity(1)
    setReviewOpen(false)
    setDraftText('')
    setDraftRating(5)
  }, [product.id])

  const activeSwatch = product.swatches.find((s) => s.id === swatchId) ?? product.swatches[0]
  const outOfStock = product.stock <= 0
  const discountPercent = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : null

  const handlePostReview = (e: React.FormEvent) => {
    e.preventDefault()
    const content = draftText.trim()
    if (!content) {
      toast.warning('请填写一点使用感受再提交')
      return
    }
    onSubmitReview(product.id, {
      id: `rev-${Date.now()}`,
      author: '林知夏',
      date: '2026-12-29',
      rating: draftRating || 5,
      swatch: activeSwatch?.name ?? '默认款',
      content,
    })
    setDraftText('')
    setReviewOpen(false)
    toast.success('感谢评价，已发布到商品详情页')
  }

  const tabItems = [
    {
      value: 'story',
      label: '详情',
      content: (
        <div className="sh-detail-story">
          <p className="sh-detail-story__lead">{product.story}</p>
          <ul className="sh-detail-highlights">
            {product.highlights.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>
      ),
    },
    {
      value: 'specs',
      label: '规格',
      content: (
        <div className="sh-detail-specs">
          <DescriptionList items={product.specs} columns={2} variant="bordered" />
        </div>
      ),
    },
    {
      value: 'reviews',
      label: `评价 (${product.reviews.length})`,
      content: (
        <div className="sh-reviews">
          <div className="sh-reviews__summary">
            <div className="sh-reviews__score">
              <span className="sh-reviews__big app-num">{product.rating.toFixed(1)}</span>
              <div>
                <Rating value={product.rating} readOnly size="sm" />
                <div className="app-muted">基于 {product.reviewCount} 条真实购买评价</div>
              </div>
            </div>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setReviewOpen((v) => !v)}
            >
              {reviewOpen ? '收起评价框' : '写一条评价'}
            </Button>
          </div>

          {reviewOpen && (
            <form className="sh-review-form" onSubmit={handlePostReview}>
              <div className="sh-review-form__row">
                <span className="sh-review-form__label">综合评分</span>
                <Rating
                  value={draftRating}
                  onValueChange={(v) => setDraftRating(v || 5)}
                  size="md"
                  allowClear={false}
                />
              </div>
              <Textarea
                rows={3}
                placeholder="聊聊材质手感、包装或日常使用体验…"
                value={draftText}
                onChange={(e) => setDraftText(e.target.value)}
              />
              <div className="sh-review-form__actions">
                <Button size="sm" variant="ghost" onClick={() => setReviewOpen(false)}>
                  取消
                </Button>
                <Button size="sm" variant="primary" type="submit">
                  发布评价
                </Button>
              </div>
            </form>
          )}

          <div className="sh-review-list">
            {product.reviews.map((rev) => (
              <div key={rev.id} className="sh-review-item">
                <div className="sh-review-item__head">
                  <div className="sh-review-item__author">
                    <Avatar name={rev.author} size="sm" />
                    <div>
                      <div className="sh-review-item__name">{rev.author}</div>
                      <div className="sh-review-item__meta">
                        <span className="app-num">{rev.date}</span>
                        <span>·</span>
                        <span>款式：{rev.swatch}</span>
                      </div>
                    </div>
                  </div>
                  <Rating value={rev.rating} readOnly size="sm" />
                </div>
                <p className="sh-review-item__body">{rev.content}</p>
              </div>
            ))}
          </div>
        </div>
      ),
    },
  ]

  return (
    <div className="sh-stack">
      <div className="sh-detail-nav">
        <Button size="sm" variant="ghost" leading={<ArrowLeftIcon size={15} />} onClick={onBack}>
          {backLabel}
        </Button>
      </div>

      <section className="sh-detail-hero app-panel">
        <div className="sh-detail-media">
          <ProductArt kind={product.art} hue={activeSwatch?.hex} className="sh-art--detail" />
        </div>

        <div className="sh-detail-info">
          <div className="sh-detail-top">
            <div className="sh-detail-tags">
              <Tag size="sm">{product.categoryLabel}</Tag>
              {product.badge && <Badge size="sm" variant="accent">{product.badge}</Badge>}
              {outOfStock && <Badge size="sm" variant="warning">暂时缺货</Badge>}
            </div>

            <Button
              size="icon"
              variant="secondary"
              aria-label={isFavorite ? '取消收藏' : '收藏商品'}
              aria-pressed={isFavorite}
              className={isFavorite ? 'sh-fav-inline is-on' : 'sh-fav-inline'}
              onClick={() => onToggleFavorite(product.id)}
            >
              <HeartIcon size={16} filled={isFavorite} />
            </Button>
          </div>

          <h2 className="sh-detail-title">{product.name}</h2>
          <p className="sh-detail-sub">{product.subtitle}</p>

          <div className="sh-detail-rating">
            <Rating value={product.rating} readOnly size="sm" />
            <span className="sh-strong app-num">{product.rating.toFixed(1)}</span>
            <span className="app-muted app-num">{product.reviewCount} 条评价</span>
          </div>

          <div className="sh-detail-price-row">
            <span className="sh-detail-price app-num">{formatMoney(product.price)}</span>
            {product.originalPrice && (
              <span className="sh-price-orig sh-price-orig--lg app-num">
                {formatMoney(product.originalPrice)}
              </span>
            )}
            {discountPercent && discountPercent >= 10 && (
              <Badge size="sm" variant="accent">省 {discountPercent}%</Badge>
            )}
          </div>

          <Divider />

          <div className="sh-detail-group">
            <div className="sh-detail-label">
              <span>颜色款式</span>
              <span className="sh-strong">{activeSwatch?.name}</span>
            </div>
            <div className="sh-swatch-picker" role="radiogroup" aria-label="选择颜色款式">
              {product.swatches.map((s) => {
                const checked = s.id === activeSwatch?.id
                return (
                  <button
                    key={s.id}
                    type="button"
                    role="radio"
                    aria-checked={checked}
                    className={checked ? 'sh-swatch-chip is-active vl-focusable' : 'sh-swatch-chip vl-focusable'}
                    onClick={() => setSwatchId(s.id)}
                  >
                    <span
                      className="sh-swatch-dot sh-swatch-dot--md"
                      style={{ '--sh-swatch': s.hex } as React.CSSProperties}
                      aria-hidden="true"
                    />
                    <span>{s.name}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="sh-detail-group sh-detail-qty-row">
            <div className="sh-detail-label">
              <span>购买数量</span>
              <span className="app-muted app-num">
                {outOfStock ? '预计 5 日内补货' : `库存 ${product.stock} 件`}
              </span>
            </div>
            <NumberInput
              value={quantity}
              onChange={setQuantity}
              min={1}
              max={Math.max(1, product.stock)}
              disabled={outOfStock}
              aria-label="购买数量"
              className="sh-qty-input"
            />
          </div>

          <div className="sh-detail-actions">
            <Button
              size="lg"
              variant="secondary"
              disabled={outOfStock}
              leading={<BagIcon size={16} />}
              onClick={() => activeSwatch && onAddToCart(product, activeSwatch.id, quantity)}
            >
              加入购物车
            </Button>
            <Button
              size="lg"
              variant="accent"
              disabled={outOfStock}
              onClick={() => activeSwatch && onBuyNow(product, activeSwatch.id, quantity)}
            >
              {outOfStock ? '暂时缺货' : '立即购买'}
            </Button>
          </div>

          <div className="sh-detail-promises">
            <span><TruckIcon size={14} /> 满 ¥{FREE_SHIPPING_THRESHOLD} 包邮</span>
            <span><GiftIcon size={14} /> 环保缓冲礼盒</span>
            <span><ShieldCheckIcon size={14} /> 7 天无理由退换</span>
          </div>
        </div>
      </section>

      <section className="app-panel">
        <Tabs items={tabItems} defaultValue="story" aria-label="商品信息标签页" />
      </section>
    </div>
  )
}

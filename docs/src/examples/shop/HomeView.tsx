import { Badge, Button, toast } from 'vellen-ui'
import { CopyIcon } from '../../../../src/core/icons'
import { HeroStillLifeArt, ProductArt } from './art'
import {
  CATEGORIES,
  FREE_SHIPPING_THRESHOLD,
  VALID_COUPON_CODE,
  type CategoryId,
  type Product,
} from './data'
import { ArrowRightIcon, GiftIcon, ShieldCheckIcon, TruckIcon } from './icons'
import { ProductCard } from './ProductCard'

export interface HomeViewProps {
  products: Product[]
  favorites: ReadonlySet<string>
  onToggleFavorite: (productId: string) => void
  onAddToCart: (product: Product) => void
  onSelectProduct: (product: Product) => void
  onBrowseCategory: (category: CategoryId) => void
}

export function HomeView({
  products,
  favorites,
  onToggleFavorite,
  onAddToCart,
  onSelectProduct,
  onBrowseCategory,
}: HomeViewProps) {
  const featured = products.filter((p) => p.featured).slice(0, 4)
  const displayCategories = CATEGORIES.filter((c) => c.id !== 'all')

  const copyCoupon = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(VALID_COUPON_CODE).catch(() => {})
    }
    toast.success(`已复制优惠码 ${VALID_COUPON_CODE}，结算立享 9 折`)
  }

  return (
    <div className="sh-stack">
      <section className="sh-hero" aria-label="当季主推">
        <div className="sh-hero__content">
          <div className="sh-hero__eyebrow">
            <Badge size="sm" variant="accent">2026 冬季器物辑</Badge>
            <span className="app-muted">满 ¥{FREE_SHIPPING_THRESHOLD} 全国包邮</span>
          </div>

          <h2 className="sh-hero__title">让日常书桌，安放更长久的安静</h2>
          <p className="sh-hero__desc">
            精选景德镇哑光瓷器、高显色阅读台灯与无酸道林纸本，以克制的材质与触感，陪伴专注工作与独处时刻。
          </p>

          <div className="sh-hero__actions">
            <Button
              variant="accent"
              size="md"
              trailing={<ArrowRightIcon size={15} />}
              onClick={() => onBrowseCategory('all')}
            >
              浏览全部商品
            </Button>
            <Button
              variant="secondary"
              size="md"
              onClick={() => {
                const lamp = products.find((p) => p.id === 'p-lamp')
                if (lamp) onSelectProduct(lamp)
              }}
            >
              查看本周主角 · 弧光台灯
            </Button>
          </div>
        </div>

        <div className="sh-hero__visual">
          <HeroStillLifeArt />
        </div>
      </section>

      <section aria-labelledby="sh-cat-heading">
        <div className="sh-section-head">
          <div>
            <h3 id="sh-cat-heading" className="sh-section-title">按器物分类探索</h3>
            <p className="sh-section-sub">五个日常场景，快速找到趁手好物</p>
          </div>
          <Button
            size="sm"
            variant="ghost"
            trailing={<ArrowRightIcon size={14} />}
            onClick={() => onBrowseCategory('all')}
          >
            全部分类
          </Button>
        </div>

        <div className="sh-cat-grid">
          {displayCategories.map((cat) => {
            const count = products.filter((p) => p.category === cat.id).length
            return (
              <button
                key={cat.id}
                type="button"
                className="sh-cat-tile vl-focusable"
                onClick={() => onBrowseCategory(cat.id)}
              >
                <div className="sh-cat-tile__thumb">
                  <ProductArt kind={cat.sampleArt} hue={cat.hue} />
                </div>
                <div className="sh-cat-tile__info">
                  <div className="sh-cat-tile__row">
                    <span className="sh-cat-tile__name">{cat.label}</span>
                    <span className="sh-cat-tile__count app-num">{count} 件</span>
                  </div>
                  <span className="sh-cat-tile__blurb">{cat.blurb}</span>
                </div>
              </button>
            )
          })}
        </div>
      </section>

      <section aria-labelledby="sh-featured-heading">
        <div className="sh-section-head">
          <div>
            <h3 id="sh-featured-heading" className="sh-section-title">本周精选</h3>
            <p className="sh-section-sub">近 7 天复购与好评率最高的四件日常器物</p>
          </div>
          <Button
            size="sm"
            variant="ghost"
            trailing={<ArrowRightIcon size={14} />}
            onClick={() => onBrowseCategory('all')}
          >
            查看全部 {products.length} 件
          </Button>
        </div>

        <div className="sh-product-grid">
          {featured.map((product) => (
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
      </section>

      <section className="sh-promo-strip app-panel" aria-label="门店礼遇与保障">
        <div className="sh-promo-strip__perks">
          <div className="sh-perk">
            <span className="sh-perk__icon"><TruckIcon size={16} /></span>
            <div>
              <div className="sh-perk__title">满 ¥{FREE_SHIPPING_THRESHOLD} 免运费</div>
              <div className="sh-perk__desc">易碎器物全额破损包赔</div>
            </div>
          </div>
          <div className="sh-perk">
            <span className="sh-perk__icon"><GiftIcon size={16} /></span>
            <div>
              <div className="sh-perk__title">环保礼盒免费封装</div>
              <div className="sh-perk__desc">结算页可附手写贺卡留言</div>
            </div>
          </div>
          <div className="sh-perk">
            <span className="sh-perk__icon"><ShieldCheckIcon size={16} /></span>
            <div>
              <div className="sh-perk__title">7 天无理由退换</div>
              <div className="sh-perk__desc">灯具类享两年官方质保</div>
            </div>
          </div>
        </div>

        <div className="sh-promo-strip__coupon">
          <span className="sh-promo-strip__label">礼遇优惠码</span>
          <Badge variant="code" size="md">{VALID_COUPON_CODE}</Badge>
          <Button
            size="sm"
            variant="secondary"
            leading={<CopyIcon size={13} />}
            onClick={copyCoupon}
          >
            复制 9 折码
          </Button>
        </div>
      </section>
    </div>
  )
}

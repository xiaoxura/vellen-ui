import type React from 'react'
import { useState } from 'react'
import {
  Button,
  Divider,
  EmptyState,
  Field,
  Input,
  NumberInput,
  Progress,
  Tag,
  toast,
} from 'vellen-ui'
import { BagIcon } from '../../home/showcaseArt'
import { ProductArt } from './art'
import {
  COUPON_RATE,
  formatMoney,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
  VALID_COUPON_CODE,
  type CartItem,
  type Product,
} from './data'
import { ArrowRightIcon, TagIcon, TrashIcon, TruckIcon } from './icons'

export interface CartViewProps {
  items: CartItem[]
  products: Product[]
  appliedCoupon: string | null
  onUpdateQty: (key: string, quantity: number) => void
  onRemoveItem: (key: string) => void
  onApplyCoupon: (code: string | null) => void
  onSelectProduct: (product: Product) => void
  onGoCatalog: () => void
  onGoCheckout: () => void
}

export function CartView({
  items,
  products,
  appliedCoupon,
  onUpdateQty,
  onRemoveItem,
  onApplyCoupon,
  onSelectProduct,
  onGoCatalog,
  onGoCheckout,
}: CartViewProps) {
  const [couponInput, setCouponInput] = useState('')
  const [couponError, setCouponError] = useState<string | null>(null)

  const resolved = items
    .map((item) => {
      const product = products.find((p) => p.id === item.productId)
      return product ? { item, product } : null
    })
    .filter((entry): entry is { item: CartItem; product: Product } => entry !== null)

  const subtotal = resolved.reduce((sum, e) => sum + e.product.price * e.item.quantity, 0)
  const totalCount = resolved.reduce((sum, e) => sum + e.item.quantity, 0)
  const discount = appliedCoupon ? Math.round(subtotal * COUPON_RATE * 100) / 100 : 0
  const afterDiscount = Math.max(0, subtotal - discount)
  const shippingFee = afterDiscount >= FREE_SHIPPING_THRESHOLD || resolved.length === 0 ? 0 : STANDARD_SHIPPING_FEE
  const total = afterDiscount + shippingFee
  const freeShipGap = Math.max(0, FREE_SHIPPING_THRESHOLD - afterDiscount)

  const handleCouponSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const code = couponInput.trim().toUpperCase()
    if (!code) {
      setCouponError('请输入优惠码（可试 VELLEN10）')
      return
    }
    if (code === VALID_COUPON_CODE) {
      onApplyCoupon(code)
      setCouponError(null)
      setCouponInput('')
      toast.success(`已启用优惠码 ${code}，享全单 9 折`)
    } else {
      setCouponError(`优惠码“${code}”无效或已过期，请输入 ${VALID_COUPON_CODE}`)
    }
  }

  if (resolved.length === 0) {
    return (
      <div className="app-panel">
        <EmptyState
          icon={<BagIcon size={24} />}
          title="购物车还是空的"
          description="挑几件称手的陶瓷器皿或纸品文具，满 ¥199 即可免运费。"
          action={
            <Button variant="accent" onClick={onGoCatalog}>
              去逛逛全部商品
            </Button>
          }
        />
      </div>
    )
  }

  return (
    <div className="sh-cart-layout">
      <div className="sh-cart-main">
        <div className="app-panel sh-free-ship-card">
          <div className="sh-free-ship-card__head">
            <span className="sh-free-ship-card__text">
              <TruckIcon size={15} />
              {freeShipGap === 0 ? (
                <>已享 <strong>满 ¥{FREE_SHIPPING_THRESHOLD} 免运费</strong></>
              ) : (
                <>再凑 <strong className="app-num">{formatMoney(freeShipGap)}</strong> 即可免 ¥{STANDARD_SHIPPING_FEE} 运费</>
              )}
            </span>
            {freeShipGap > 0 && (
              <Button size="xs" variant="ghost" onClick={onGoCatalog}>
                去凑单
              </Button>
            )}
          </div>
          <Progress
            value={Math.min(afterDiscount, FREE_SHIPPING_THRESHOLD)}
            max={FREE_SHIPPING_THRESHOLD}
            tone={freeShipGap === 0 ? 'verified' : 'accent'}
            size="sm"
          />
        </div>

        <div className="app-panel sh-cart-list-panel">
          <div className="app-panel__head">
            <h3 className="app-panel__title">已选商品（{totalCount} 件）</h3>
            <Button size="xs" variant="ghost" onClick={onGoCatalog}>
              继续选购
            </Button>
          </div>

          <ul className="sh-cart-list">
            {resolved.map(({ item, product }) => (
              <li key={item.key} className="sh-cart-row">
                <button
                  type="button"
                  className="sh-cart-thumb vl-focusable"
                  aria-label={`查看 ${product.name}`}
                  onClick={() => onSelectProduct(product)}
                >
                  <ProductArt kind={product.art} hue={item.swatchHex} />
                </button>

                <div className="sh-cart-row__info">
                  <button
                    type="button"
                    className="sh-cart-row__title vl-focusable"
                    onClick={() => onSelectProduct(product)}
                  >
                    {product.name}
                  </button>
                  <div className="sh-cart-row__meta">
                    <span
                      className="sh-swatch-dot"
                      style={{ '--sh-swatch': item.swatchHex } as React.CSSProperties}
                      aria-hidden="true"
                    />
                    <span>{item.swatchName}</span>
                    <span>·</span>
                    <span className="app-num">单价 {formatMoney(product.price)}</span>
                  </div>
                </div>

                <div className="sh-cart-row__actions">
                  <NumberInput
                    size="sm"
                    value={item.quantity}
                    onChange={(next) => onUpdateQty(item.key, next)}
                    min={1}
                    max={Math.max(1, product.stock)}
                    aria-label={`${product.name} 数量`}
                    className="sh-qty-input sh-qty-input--sm"
                  />
                  <span className="sh-cart-row__sub app-num">
                    {formatMoney(product.price * item.quantity)}
                  </span>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={`移出 ${product.name}`}
                    onClick={() => onRemoveItem(item.key)}
                  >
                    <TrashIcon size={15} />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <aside className="sh-cart-aside">
        <div className="app-panel sh-summary-card">
          <div className="app-panel__head">
            <h3 className="app-panel__title">订单摘要</h3>
          </div>

          <form className="sh-coupon-form" onSubmit={handleCouponSubmit}>
            <Field
              label="优惠码"
              hint={`输入 ${VALID_COUPON_CODE} 享 9 折`}
              error={couponError ?? undefined}
            >
              <div className="sh-coupon-row">
                <Input
                  size="sm"
                  placeholder="输入优惠码，如 VELLEN10"
                  value={couponInput}
                  error={Boolean(couponError)}
                  leading={<TagIcon size={14} />}
                  onChange={(e) => {
                    setCouponInput(e.target.value)
                    if (couponError) setCouponError(null)
                  }}
                />
                <Button size="sm" variant="secondary" type="submit">
                  使用
                </Button>
              </div>
            </Field>
          </form>

          {appliedCoupon && (
            <div className="sh-coupon-applied">
              <Tag
                tone="verified"
                size="sm"
                onClose={() => {
                  onApplyCoupon(null)
                  toast.info('已取消优惠码')
                }}
                closeLabel="移除优惠码"
              >
                {appliedCoupon} · 9 折已生效
              </Tag>
            </div>
          )}

          <Divider />

          <dl className="sh-summary-lines">
            <div>
              <dt>商品小计</dt>
              <dd className="app-num">{formatMoney(subtotal)}</dd>
            </div>
            <div>
              <dt>运费</dt>
              <dd className="app-num">
                {shippingFee === 0 ? <span className="sh-verified-text">免运费</span> : formatMoney(shippingFee)}
              </dd>
            </div>
            {discount > 0 && (
              <div>
                <dt>优惠码立减</dt>
                <dd className="app-num sh-verified-text">−{formatMoney(discount)}</dd>
              </div>
            )}
          </dl>

          <Divider />

          <div className="sh-summary-total">
            <span>预计合计</span>
            <strong className="sh-summary-total__num app-num">{formatMoney(total)}</strong>
          </div>

          <Button
            variant="accent"
            size="lg"
            block
            trailing={<ArrowRightIcon size={16} />}
            onClick={onGoCheckout}
          >
            去结算
          </Button>
        </div>
      </aside>
    </div>
  )
}

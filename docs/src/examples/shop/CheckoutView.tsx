import { useMemo, useState } from 'react'
import {
  Alert,
  Badge,
  Button,
  Divider,
  Field,
  Input,
  RadioGroup,
  Steps,
  Textarea,
  toast,
} from 'vellen-ui'
import { CheckCircleIcon } from '../../../../src/core/icons'
import { ProductArt } from './art'
import {
  COUPON_RATE,
  formatMoney,
  FREE_SHIPPING_THRESHOLD,
  PAYMENT_OPTIONS,
  SHIPPING_OPTIONS,
  type Address,
  type CartItem,
  type Order,
  type Product,
} from './data'
import { ArrowLeftIcon, ArrowRightIcon } from './icons'

export interface CheckoutViewProps {
  items: CartItem[]
  products: Product[]
  addresses: Address[]
  appliedCoupon: string | null
  ecoGiftWrapDefault: boolean
  onBackToCart: () => void
  onPlaceOrder: (order: Order) => void
  onViewOrders: () => void
  onContinueShopping: () => void
}

interface AddressForm {
  recipient: string
  phone: string
  region: string
  detail: string
  note: string
}

type ShippingId = (typeof SHIPPING_OPTIONS)[number]['value']
type PaymentId = (typeof PAYMENT_OPTIONS)[number]['value']

const STEP_ITEMS = [
  { title: '收货地址' },
  { title: '配送方式' },
  { title: '支付方式' },
  { title: '下单完成' },
]

export function CheckoutView({
  items,
  products,
  addresses,
  appliedCoupon,
  ecoGiftWrapDefault,
  onBackToCart,
  onPlaceOrder,
  onViewOrders,
  onContinueShopping,
}: CheckoutViewProps) {
  const defaultAddr = addresses.find((a) => a.isDefault) ?? addresses[0]
  const [step, setStep] = useState(0)
  const [selectedAddrId, setSelectedAddrId] = useState<string>(defaultAddr?.id ?? '')
  const [form, setForm] = useState<AddressForm>({
    recipient: defaultAddr?.recipient ?? '',
    phone: defaultAddr?.phone ?? '',
    region: defaultAddr?.region ?? '',
    detail: defaultAddr?.detail ?? '',
    note: ecoGiftWrapDefault ? '请使用环保礼盒封装' : '',
  })
  const [errors, setErrors] = useState<Partial<Record<keyof AddressForm, string>>>({})
  const [shipping, setShipping] = useState<ShippingId>('standard')
  const [payment, setPayment] = useState<PaymentId>('wechat')
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null)

  const resolved = useMemo(
    () =>
      items
        .map((item) => {
          const product = products.find((p) => p.id === item.productId)
          return product ? { item, product } : null
        })
        .filter((entry): entry is { item: CartItem; product: Product } => entry !== null),
    [items, products],
  )

  const subtotal = resolved.reduce((sum, e) => sum + e.product.price * e.item.quantity, 0)
  const discount = appliedCoupon ? Math.round(subtotal * COUPON_RATE * 100) / 100 : 0
  const afterDiscount = Math.max(0, subtotal - discount)
  const shippingOption = SHIPPING_OPTIONS.find((s) => s.value === shipping) ?? SHIPPING_OPTIONS[0]
  const shippingFee =
    shipping === 'standard' && afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : shippingOption.fee
  const total = afterDiscount + shippingFee

  const applySavedAddress = (addr: Address) => {
    setSelectedAddrId(addr.id)
    setForm((prev) => ({
      ...prev,
      recipient: addr.recipient,
      phone: addr.phone,
      region: addr.region,
      detail: addr.detail,
    }))
    setErrors({})
  }

  const validateAddress = (): boolean => {
    const next: Partial<Record<keyof AddressForm, string>> = {}
    if (!form.recipient.trim()) next.recipient = '请填写收件人姓名'
    if (!form.phone.trim() || form.phone.trim().length < 7) next.phone = '请填写有效的联系电话'
    if (!form.region.trim()) next.region = '请填写所在省市区'
    if (!form.detail.trim() || form.detail.trim().length < 4) next.detail = '请填写完整街道与门牌号'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleNextFromAddress = () => {
    if (!validateAddress()) {
      toast.warning('请完善收货地址信息')
      return
    }
    setStep(1)
  }

  const handleConfirmOrder = () => {
    const orderNo = `QW-20261229-${String(Math.floor(1000 + Math.random() * 9000))}`
    const payLabel = PAYMENT_OPTIONS.find((p) => p.value === payment)?.label ?? '微信支付'
    const newOrder: Order = {
      id: orderNo,
      createdAt: '2026-12-29 11:25',
      status: 'pending',
      carrier: shippingOption.carrier,
      trackingNo: shipping === 'pickup' ? '自提码 4920' : '待仓库出库生成',
      addressSummary: `${form.recipient.trim()} · ${form.region.trim()}${form.detail.trim()}`,
      paymentMethod: payLabel,
      subtotal,
      shippingFee,
      discount,
      total,
      items: resolved.map(({ item, product }) => ({
        productId: product.id,
        name: product.name,
        art: product.art,
        swatchName: item.swatchName,
        swatchHex: item.swatchHex,
        price: product.price,
        quantity: item.quantity,
      })),
      logistics: [
        {
          id: `lg-${Date.now()}-1`,
          title: shipping === 'pickup' ? '门店备货中' : '仓库已接单，准备打包质检',
          time: '12-29 11:25',
          description:
            shipping === 'pickup'
              ? '预计 2 小时后备好，凭自提码至杭州天目里 B1 领取'
              : `已分配 ${shippingOption.carrier}，发出后自动同步运单号`,
          tone: 'warning',
        },
        {
          id: `lg-${Date.now()}-2`,
          title: '订单支付成功',
          time: '12-29 11:25',
          description: `${payLabel} ${formatMoney(total)}${appliedCoupon ? `（优惠码 ${appliedCoupon}）` : ''}`,
          tone: 'verified',
        },
      ],
    }
    setCompletedOrder(newOrder)
    onPlaceOrder(newOrder)
    setStep(3)
    toast.success(`下单成功，订单号 ${orderNo}`)
  }

  return (
    <div className="sh-stack">
      <div className="app-panel sh-steps-panel">
        <Steps
          items={STEP_ITEMS}
          current={step}
          onChange={step < 3 ? (idx) => { if (idx < step) setStep(idx) } : undefined}
        />
      </div>

      {step === 3 && completedOrder ? (
        <div className="app-panel sh-checkout-done">
          <div className="sh-checkout-done__icon">
            <CheckCircleIcon size={28} />
          </div>
          <h2 className="sh-checkout-done__title">订单已提交，感谢惠顾栖物</h2>
          <p className="sh-checkout-done__sub">
            订单号 <Badge variant="code" size="sm">{completedOrder.id}</Badge> · 实付{' '}
            <strong className="app-num">{formatMoney(completedOrder.total)}</strong>
          </p>
          <p className="app-muted">
            收货信息：{completedOrder.addressSummary}（{completedOrder.carrier}）
          </p>
          <div className="sh-checkout-done__actions">
            <Button variant="accent" onClick={onViewOrders}>
              查看我的订单
            </Button>
            <Button variant="secondary" onClick={onContinueShopping}>
              继续逛逛
            </Button>
          </div>
        </div>
      ) : (
        <div className="sh-cart-layout">
          <div className="sh-cart-main">
            {step === 0 && (
              <div className="app-panel sh-checkout-card">
                <div className="app-panel__head">
                  <h3 className="app-panel__title">填写收货地址</h3>
                  <Button size="xs" variant="ghost" leading={<ArrowLeftIcon size={13} />} onClick={onBackToCart}>
                    返回购物车
                  </Button>
                </div>

                {addresses.length > 0 && (
                  <div className="sh-quick-addr">
                    <span className="sh-detail-label">常用地址快速填入</span>
                    <div className="sh-quick-addr__list">
                      {addresses.map((addr) => (
                        <button
                          key={addr.id}
                          type="button"
                          className={
                            selectedAddrId === addr.id
                              ? 'sh-addr-pill is-active vl-focusable'
                              : 'sh-addr-pill vl-focusable'
                          }
                          onClick={() => applySavedAddress(addr)}
                        >
                          <span className="sh-addr-pill__top">
                            <strong>{addr.recipient}</strong>
                            <Badge size="sm" variant={addr.isDefault ? 'accent' : 'default'}>
                              {addr.tag}
                            </Badge>
                          </span>
                          <span className="sh-addr-pill__text">{addr.region} {addr.detail}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="sh-form-grid">
                  <Field label="收件人" htmlFor="sh-recipient" required error={errors.recipient}>
                    <Input
                      id="sh-recipient"
                      value={form.recipient}
                      error={Boolean(errors.recipient)}
                      placeholder="请输入姓名"
                      onChange={(e) => {
                        setForm((f) => ({ ...f, recipient: e.target.value }))
                        if (errors.recipient) setErrors((er) => ({ ...er, recipient: undefined }))
                      }}
                    />
                  </Field>

                  <Field label="联系电话" htmlFor="sh-phone" required error={errors.phone}>
                    <Input
                      id="sh-phone"
                      value={form.phone}
                      error={Boolean(errors.phone)}
                      placeholder="11 位手机号"
                      onChange={(e) => {
                        setForm((f) => ({ ...f, phone: e.target.value }))
                        if (errors.phone) setErrors((er) => ({ ...er, phone: undefined }))
                      }}
                    />
                  </Field>

                  <Field label="所在地区" htmlFor="sh-region" required error={errors.region} className="sh-form-span-2">
                    <Input
                      id="sh-region"
                      value={form.region}
                      error={Boolean(errors.region)}
                      placeholder="省 / 市 / 区"
                      onChange={(e) => {
                        setForm((f) => ({ ...f, region: e.target.value }))
                        if (errors.region) setErrors((er) => ({ ...er, region: undefined }))
                      }}
                    />
                  </Field>

                  <Field label="详细地址" htmlFor="sh-detail" required error={errors.detail} className="sh-form-span-2">
                    <Input
                      id="sh-detail"
                      value={form.detail}
                      error={Boolean(errors.detail)}
                      placeholder="街道、楼栋与门牌号"
                      onChange={(e) => {
                        setForm((f) => ({ ...f, detail: e.target.value }))
                        if (errors.detail) setErrors((er) => ({ ...er, detail: undefined }))
                      }}
                    />
                  </Field>

                  <Field label="订单备注" htmlFor="sh-note" hint="选填" className="sh-form-span-2">
                    <Textarea
                      id="sh-note"
                      rows={2}
                      value={form.note}
                      placeholder="如需要手写礼卡留言或指定派送时段，可在此说明"
                      onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
                    />
                  </Field>
                </div>

                <div className="sh-checkout-footer">
                  <Button variant="secondary" onClick={onBackToCart}>
                    返回修改商品
                  </Button>
                  <Button variant="accent" trailing={<ArrowRightIcon size={15} />} onClick={handleNextFromAddress}>
                    下一步：选择配送方式
                  </Button>
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="app-panel sh-checkout-card">
                <div className="app-panel__head">
                  <h3 className="app-panel__title">选择配送方式</h3>
                </div>

                <RadioGroup
                  variant="card"
                  name="shop-shipping"
                  value={shipping}
                  onValueChange={(v) => setShipping(v as ShippingId)}
                  options={SHIPPING_OPTIONS.map((opt) => ({
                    value: opt.value,
                    label: (
                      <span className="sh-radio-label">
                        <span>{opt.label}</span>
                        <span className="sh-radio-price app-num">
                          {opt.value === 'standard' && afterDiscount >= FREE_SHIPPING_THRESHOLD
                            ? '免运费'
                            : opt.fee === 0
                              ? '免费'
                              : formatMoney(opt.fee)}
                        </span>
                      </span>
                    ),
                    description: opt.description,
                  }))}
                />

                <div className="sh-checkout-footer">
                  <Button variant="secondary" leading={<ArrowLeftIcon size={15} />} onClick={() => setStep(0)}>
                    上一步
                  </Button>
                  <Button variant="accent" trailing={<ArrowRightIcon size={15} />} onClick={() => setStep(2)}>
                    下一步：支付方式
                  </Button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="app-panel sh-checkout-card">
                <div className="app-panel__head">
                  <h3 className="app-panel__title">选择支付方式并确认</h3>
                </div>

                <Alert
                  tone="info"
                  title="示例环境提示"
                  description="点击确认支付后将生成模拟订单并清空当前购物车，不会产生真实扣款。"
                />

                <RadioGroup
                  variant="card"
                  name="shop-payment"
                  value={payment}
                  onValueChange={(v) => setPayment(v as PaymentId)}
                  options={PAYMENT_OPTIONS}
                />

                <div className="sh-confirm-addr-box">
                  <div className="sh-confirm-addr-box__row">
                    <span className="app-muted">收货信息</span>
                    <span>{form.recipient} · {form.phone} · {form.region} {form.detail}</span>
                  </div>
                  <div className="sh-confirm-addr-box__row">
                    <span className="app-muted">配送方式</span>
                    <span>{shippingOption.label}（{shippingOption.carrier}）</span>
                  </div>
                </div>

                <div className="sh-checkout-footer">
                  <Button variant="secondary" leading={<ArrowLeftIcon size={15} />} onClick={() => setStep(1)}>
                    上一步
                  </Button>
                  <Button variant="accent" size="lg" onClick={handleConfirmOrder}>
                    确认支付 {formatMoney(total)}
                  </Button>
                </div>
              </div>
            )}
          </div>

          <aside className="sh-cart-aside">
            <div className="app-panel sh-summary-card">
              <div className="app-panel__head">
                <h3 className="app-panel__title">商品清单（{resolved.reduce((s, e) => s + e.item.quantity, 0)}）</h3>
              </div>

              <ul className="sh-mini-items">
                {resolved.map(({ item, product }) => (
                  <li key={item.key} className="sh-mini-item">
                    <div className="sh-mini-item__thumb">
                      <ProductArt kind={product.art} hue={item.swatchHex} />
                    </div>
                    <div className="sh-mini-item__info">
                      <div className="sh-mini-item__name">{product.name}</div>
                      <div className="sh-mini-item__meta">
                        {item.swatchName} × {item.quantity}
                      </div>
                    </div>
                    <span className="sh-mini-item__price app-num">
                      {formatMoney(product.price * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <Divider />

              <dl className="sh-summary-lines">
                <div>
                  <dt>商品小计</dt>
                  <dd className="app-num">{formatMoney(subtotal)}</dd>
                </div>
                <div>
                  <dt>运费（{shippingOption.label}）</dt>
                  <dd className="app-num">
                    {shippingFee === 0 ? <span className="sh-verified-text">免运费</span> : formatMoney(shippingFee)}
                  </dd>
                </div>
                {discount > 0 && (
                  <div>
                    <dt>优惠码 {appliedCoupon}</dt>
                    <dd className="app-num sh-verified-text">−{formatMoney(discount)}</dd>
                  </div>
                )}
              </dl>

              <Divider />

              <div className="sh-summary-total">
                <span>应付总额</span>
                <strong className="sh-summary-total__num app-num">{formatMoney(total)}</strong>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  )
}

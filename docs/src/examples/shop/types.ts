export type ShopView = 'home' | 'catalog' | 'detail' | 'cart' | 'checkout' | 'orders' | 'account'

export type CategoryId = 'all' | 'vessel' | 'lighting' | 'stationery' | 'scent' | 'living'

export type ArtKind =
  | 'mug'
  | 'lamp'
  | 'notebook'
  | 'planter'
  | 'candle'
  | 'tote'
  | 'pen'
  | 'clock'
  | 'teapot'
  | 'tray'
  | 'cushion'
  | 'diffuser'

export interface ProductSwatch {
  id: string
  name: string
  hex: string
}

export interface ProductReview {
  id: string
  author: string
  date: string
  rating: number
  swatch: string
  content: string
}

export interface Product {
  id: string
  name: string
  subtitle: string
  category: Exclude<CategoryId, 'all'>
  categoryLabel: string
  art: ArtKind
  price: number
  originalPrice?: number
  rating: number
  reviewCount: number
  stock: number
  featured?: boolean
  badge?: string
  swatches: ProductSwatch[]
  story: string
  highlights: string[]
  specs: { label: string; value: string }[]
  reviews: ProductReview[]
}

export interface CartItem {
  key: string
  productId: string
  swatchId: string
  swatchName: string
  swatchHex: string
  quantity: number
}

export type OrderStatus = 'pending' | 'shipping' | 'delivered'

export interface OrderLogisticsStep {
  id: string
  title: string
  time: string
  description: string
  tone: 'default' | 'accent' | 'verified' | 'warning'
}

export interface OrderItemSnapshot {
  productId: string
  name: string
  art: ArtKind
  swatchName: string
  swatchHex: string
  price: number
  quantity: number
}

export interface Order {
  id: string
  createdAt: string
  status: OrderStatus
  carrier: string
  trackingNo: string
  addressSummary: string
  paymentMethod: string
  subtotal: number
  shippingFee: number
  discount: number
  total: number
  items: OrderItemSnapshot[]
  logistics: OrderLogisticsStep[]
}

export interface Address {
  id: string
  recipient: string
  phone: string
  region: string
  detail: string
  tag: string
  isDefault?: boolean
}

export interface UserPreferences {
  logisticsPush: boolean
  newArrivalAlert: boolean
  ecoGiftWrap: boolean
  smsOptOut: boolean
}

export const FREE_SHIPPING_THRESHOLD = 199
export const STANDARD_SHIPPING_FEE = 12
export const VALID_COUPON_CODE = 'VELLEN10'
export const COUPON_RATE = 0.1

export function formatMoney(n: number): string {
  return Number.isInteger(n) ? `¥${n}` : `¥${n.toFixed(2)}`
}

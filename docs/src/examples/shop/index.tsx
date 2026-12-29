import { useCallback, useMemo, useRef, useState } from 'react'
import { Badge, Button, Input, SlidingNav, toast } from 'vellen-ui'
import { SearchIcon } from '../../../../src/core/icons'
import { BagIcon, UserIcon } from '../../home/showcaseArt'
import { AccountView } from './AccountView'
import { CartView } from './CartView'
import { CatalogView } from './CatalogView'
import { CheckoutView } from './CheckoutView'
import {
  INITIAL_ADDRESSES,
  INITIAL_CART,
  INITIAL_ORDERS,
  INITIAL_PREFERENCES,
  PRODUCTS,
  type Address,
  type CartItem,
  type CategoryId,
  type Order,
  type Product,
  type ProductReview,
  type ShopView,
  type UserPreferences,
} from './data'
import { DetailView } from './DetailView'
import { HomeView } from './HomeView'
import { GridIcon, HomeIcon, PackageIcon, QiwuLogoIcon } from './icons'
import { OrdersView } from './OrdersView'

const VIEW_HEADER: Record<ShopView, { title: string; sub: string }> = {
  home: { title: '精选主页', sub: '2026 冬季器物辑 · 日常生活与纸品文具' },
  catalog: { title: '全部商品', sub: '按器物分类、价位与评分自由筛选' },
  detail: { title: '商品详情', sub: '材质工艺、款式色板与真实购买评价' },
  cart: { title: '购物车', sub: '满 ¥199 免运费 · 支持优惠码 VELLEN10' },
  checkout: { title: '确认结算', sub: '四步完成下单 · 模拟订单自动同步至订单页' },
  orders: { title: '我的订单', sub: '查看发货状态、物流轨迹或一键复购' },
  account: { title: '个人中心', sub: '会员权益、收货地址簿与通知偏好' },
}

export function ShopApp() {
  const [view, setView] = useState<ShopView>('home')
  const [prevListView, setPrevListView] = useState<'home' | 'catalog'>('home')
  const [products, setProducts] = useState<Product[]>(PRODUCTS)
  const [selectedProductId, setSelectedProductId] = useState<string>(PRODUCTS[0].id)
  const [catalogCategory, setCatalogCategory] = useState<CategoryId>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [cart, setCart] = useState<CartItem[]>(INITIAL_CART)
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null)
  const [favorites, setFavorites] = useState<Set<string>>(() => new Set(['p-mug', 'p-lamp']))
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS)
  const [addresses, setAddresses] = useState<Address[]>(INITIAL_ADDRESSES)
  const [preferences, setPreferences] = useState<UserPreferences>(INITIAL_PREFERENCES)

  const scrollRef = useRef<HTMLDivElement | null>(null)

  const scrollTop = useCallback(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0
    }
  }, [])

  const navigate = useCallback(
    (next: ShopView) => {
      setView(next)
      scrollTop()
    },
    [scrollTop],
  )

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart])

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === selectedProductId) ?? products[0],
    [products, selectedProductId],
  )

  const favoriteProducts = useMemo(
    () => products.filter((p) => favorites.has(p.id)),
    [products, favorites],
  )

  const addToCart = useCallback((product: Product, swatchId?: string, quantity = 1) => {
    if (product.stock <= 0) {
      toast.warning(`「${product.name}」暂时缺货`)
      return
    }
    const swatch = product.swatches.find((s) => s.id === swatchId) ?? product.swatches[0]
    if (!swatch) return
    const key = `${product.id}::${swatch.id}`

    setCart((prev) => {
      const idx = prev.findIndex((i) => i.key === key)
      if (idx >= 0) {
        const next = [...prev]
        const cur = next[idx]
        next[idx] = { ...cur, quantity: Math.min(product.stock, cur.quantity + quantity) }
        return next
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          swatchId: swatch.id,
          swatchName: swatch.name,
          swatchHex: swatch.hex,
          quantity: Math.min(product.stock, quantity),
        },
      ]
    })

    toast.success(`已加入购物车：${product.name}（${swatch.name}）`)
  }, [])

  const updateCartQty = useCallback((key: string, quantity: number) => {
    setCart((prev) =>
      prev.map((item) => (item.key === key ? { ...item, quantity: Math.max(1, quantity) } : item)),
    )
  }, [])

  const removeCartItem = useCallback(
    (key: string) => {
      const removed = cart.find((item) => item.key === key)
      if (!removed) return
      const product = products.find((p) => p.id === removed.productId)
      setCart((prev) => prev.filter((item) => item.key !== key))

      toast.info(`已移出「${product?.name ?? '商品'}」`, {
        duration: 4500,
        action: {
          label: '撤销',
          onClick: () => {
            setCart((prev) => {
              if (prev.some((i) => i.key === removed.key)) return prev
              return [...prev, removed]
            })
          },
        },
      })
    },
    [cart, products],
  )

  const toggleFavorite = useCallback((productId: string) => {
    setFavorites((prev) => {
      const next = new Set(prev)
      if (next.has(productId)) {
        next.delete(productId)
        toast.info('已移出心愿单')
      } else {
        next.add(productId)
        toast.success('已加入心愿单')
      }
      return next
    })
  }, [])

  const openProduct = useCallback(
    (product: Product) => {
      if (view === 'home' || view === 'catalog') {
        setPrevListView(view)
      }
      setSelectedProductId(product.id)
      navigate('detail')
    },
    [view, navigate],
  )

  const handleBrowseCategory = useCallback(
    (category: CategoryId) => {
      setCatalogCategory(category)
      navigate('catalog')
    },
    [navigate],
  )

  const handleBuyNow = useCallback(
    (product: Product, swatchId: string, quantity: number) => {
      addToCart(product, swatchId, quantity)
      navigate('checkout')
    },
    [addToCart, navigate],
  )

  const handlePlaceOrder = useCallback((order: Order) => {
    setOrders((prev) => [order, ...prev])
    setCart([])
    setAppliedCoupon(null)
  }, [])

  const handleReorder = useCallback(
    (order: Order) => {
      let added = 0
      for (const snap of order.items) {
        const product = products.find((p) => p.id === snap.productId)
        if (!product || product.stock <= 0) continue
        const swatch = product.swatches.find((s) => s.name === snap.swatchName) ?? product.swatches[0]
        if (!swatch) continue
        const key = `${product.id}::${swatch.id}`
        setCart((prev) => {
          const idx = prev.findIndex((i) => i.key === key)
          if (idx >= 0) {
            const next = [...prev]
            next[idx] = { ...next[idx], quantity: Math.min(product.stock, next[idx].quantity + snap.quantity) }
            return next
          }
          return [
            ...prev,
            {
              key,
              productId: product.id,
              swatchId: swatch.id,
              swatchName: swatch.name,
              swatchHex: swatch.hex,
              quantity: Math.min(product.stock, snap.quantity),
            },
          ]
        })
        added += snap.quantity
      }
      if (added > 0) {
        toast.success(`已将 ${added} 件商品重新加入购物车`)
        navigate('cart')
      } else {
        toast.warning('该订单中的商品当前暂时缺货')
      }
    },
    [products, navigate],
  )

  const handleSubmitReview = useCallback((productId: string, review: ProductReview) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p
        const nextReviews = [review, ...p.reviews]
        const nextCount = p.reviewCount + 1
        const nextRating =
          Math.round(((p.rating * p.reviewCount + review.rating) / nextCount) * 10) / 10
        return { ...p, reviews: nextReviews, reviewCount: nextCount, rating: nextRating }
      }),
    )
  }, [])

  const handleSetDefaultAddress = useCallback((id: string) => {
    setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })))
  }, [])

  const handleAddAddress = useCallback((addr: Omit<Address, 'id'>) => {
    setAddresses((prev) => [...prev, { ...addr, id: `addr-${Date.now()}` }])
  }, [])

  const handleUpdatePreferences = useCallback((patch: Partial<UserPreferences>) => {
    setPreferences((prev) => ({ ...prev, ...patch }))
  }, [])

  const handleSearchChange = (value: string) => {
    setSearchQuery(value)
    if (value.trim() && view !== 'catalog') {
      setView('catalog')
    }
  }

  const navSection: ShopView =
    view === 'detail' ? prevListView : view === 'checkout' ? 'cart' : view
  const headerMeta = VIEW_HEADER[view]

  return (
    <div className="app-shell sh-shell">
      <aside className="app-sidebar" aria-label="栖物商店导航">
        <div className="app-brand">
          <span className="app-brand__mark" aria-hidden="true">
            <QiwuLogoIcon size={16} />
          </span>
          <div className="sh-brand-text">
            <span>栖物商店</span>
            <span className="sh-brand-sub">生活与文具</span>
          </div>
        </div>

        <SlidingNav className="app-nav" pillVariant="raised" aria-label="商店主导航">
          <div className="app-nav__label">选购</div>
          <button
            type="button"
            className="app-nav__item vl-focusable"
            aria-current={navSection === 'home' ? 'page' : undefined}
            onClick={() => navigate('home')}
          >
            <HomeIcon size={16} />
            <span>首页</span>
          </button>

          <button
            type="button"
            className="app-nav__item vl-focusable"
            aria-current={navSection === 'catalog' ? 'page' : undefined}
            onClick={() => navigate('catalog')}
          >
            <GridIcon size={16} />
            <span>全部商品</span>
            <span className="app-nav__count">{products.length}</span>
          </button>

          <button
            type="button"
            className="app-nav__item vl-focusable"
            aria-current={navSection === 'cart' ? 'page' : undefined}
            onClick={() => navigate('cart')}
          >
            <BagIcon size={16} />
            <span>购物车</span>
            {cartCount > 0 && <span className="app-nav__count">{cartCount}</span>}
          </button>

          <div className="app-nav__label">个人</div>
          <button
            type="button"
            className="app-nav__item vl-focusable"
            aria-current={navSection === 'orders' ? 'page' : undefined}
            onClick={() => navigate('orders')}
          >
            <PackageIcon size={16} />
            <span>订单</span>
            <span className="app-nav__count">{orders.length}</span>
          </button>

          <button
            type="button"
            className="app-nav__item vl-focusable"
            aria-current={navSection === 'account' ? 'page' : undefined}
            onClick={() => navigate('account')}
          >
            <UserIcon size={16} />
            <span>我的</span>
          </button>
        </SlidingNav>

        <div className="sh-sidebar-note">
          <div className="sh-sidebar-note__title">满 ¥199 免运费</div>
          <div className="sh-sidebar-note__desc">
            结算输入 <span className="sh-code-inline">VELLEN10</span> 享全单 9 折
          </div>
        </div>
      </aside>

      <div className="app-main">
        <header className="app-topbar">
          <div className="sh-topbar-left">
            <h1 className="app-topbar__title">{headerMeta.title}</h1>
            <p className="app-topbar__sub">{headerMeta.sub}</p>
          </div>

          <div className="sh-topbar-right">
            <Input
              size="sm"
              clearable
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              onClear={() => setSearchQuery('')}
              leading={<SearchIcon size={14} />}
              placeholder="搜索马克杯、台灯、手账…"
              aria-label="搜索商品"
              wrapperClassName="sh-search-input"
            />

            <Button
              size="sm"
              variant={navSection === 'cart' ? 'accent' : 'secondary'}
              leading={<BagIcon size={15} />}
              aria-label={`打开购物车，当前 ${cartCount} 件商品`}
              onClick={() => navigate('cart')}
              className="sh-cart-trigger"
            >
              <span>购物车</span>
              {cartCount > 0 && (
                <Badge
                  size="sm"
                  variant={navSection === 'cart' ? 'default' : 'accent'}
                  className={
                    navSection === 'cart'
                      ? 'sh-cart-badge sh-cart-badge--on-accent app-num'
                      : 'sh-cart-badge app-num'
                  }
                >
                  {cartCount}
                </Badge>
              )}
            </Button>
          </div>
        </header>

        <div ref={scrollRef} className="app-scroll">
          {view === 'home' && (
            <HomeView
              products={products}
              favorites={favorites}
              onToggleFavorite={toggleFavorite}
              onAddToCart={(p) => addToCart(p)}
              onSelectProduct={openProduct}
              onBrowseCategory={handleBrowseCategory}
            />
          )}

          {view === 'catalog' && (
            <CatalogView
              products={products}
              category={catalogCategory}
              searchQuery={searchQuery}
              favorites={favorites}
              onCategoryChange={setCatalogCategory}
              onClearSearch={() => setSearchQuery('')}
              onToggleFavorite={toggleFavorite}
              onAddToCart={(p) => addToCart(p)}
              onSelectProduct={openProduct}
            />
          )}

          {view === 'detail' && (
            <DetailView
              product={selectedProduct}
              isFavorite={favorites.has(selectedProduct.id)}
              backLabel={prevListView === 'catalog' ? '返回全部商品' : '返回精选主页'}
              onBack={() => navigate(prevListView)}
              onToggleFavorite={toggleFavorite}
              onAddToCart={addToCart}
              onBuyNow={handleBuyNow}
              onSubmitReview={handleSubmitReview}
            />
          )}

          {view === 'cart' && (
            <CartView
              items={cart}
              products={products}
              appliedCoupon={appliedCoupon}
              onUpdateQty={updateCartQty}
              onRemoveItem={removeCartItem}
              onApplyCoupon={setAppliedCoupon}
              onSelectProduct={openProduct}
              onGoCatalog={() => navigate('catalog')}
              onGoCheckout={() => navigate('checkout')}
            />
          )}

          {view === 'checkout' && (
            <CheckoutView
              items={cart}
              products={products}
              addresses={addresses}
              appliedCoupon={appliedCoupon}
              ecoGiftWrapDefault={preferences.ecoGiftWrap}
              onBackToCart={() => navigate('cart')}
              onPlaceOrder={handlePlaceOrder}
              onViewOrders={() => navigate('orders')}
              onContinueShopping={() => navigate('catalog')}
            />
          )}

          {view === 'orders' && (
            <OrdersView
              orders={orders}
              onReorder={handleReorder}
              onGoCatalog={() => navigate('catalog')}
            />
          )}

          {view === 'account' && (
            <AccountView
              orderCount={orders.length}
              favoriteProducts={favoriteProducts}
              addresses={addresses}
              preferences={preferences}
              onSetDefaultAddress={handleSetDefaultAddress}
              onAddAddress={handleAddAddress}
              onUpdatePreferences={handleUpdatePreferences}
              onSelectProduct={openProduct}
              onGoOrders={() => navigate('orders')}
            />
          )}
        </div>
      </div>
    </div>
  )
}

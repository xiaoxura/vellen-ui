import { useMemo, useState } from 'react'
import {
  Badge,
  Button,
  DescriptionList,
  Divider,
  Drawer,
  EmptyState,
  Segmented,
  Timeline,
  type BadgeVariant,
} from 'vellen-ui'
import { ProductArt } from './art'
import { formatMoney, type Order, type OrderStatus } from './data'
import { PackageIcon, TruckIcon } from './icons'

export interface OrdersViewProps {
  orders: Order[]
  onReorder: (order: Order) => void
  onGoCatalog: () => void
}

type OrderFilter = 'all' | OrderStatus

const STATUS_META: Record<OrderStatus, { label: string; variant: BadgeVariant }> = {
  pending: { label: '待发货', variant: 'warning' },
  shipping: { label: '运输中', variant: 'accent' },
  delivered: { label: '已签收', variant: 'verified' },
}

const FILTER_OPTIONS: ReadonlyArray<{ value: OrderFilter; label: string }> = [
  { value: 'all', label: '全部订单' },
  { value: 'pending', label: '待发货' },
  { value: 'shipping', label: '运输中' },
  { value: 'delivered', label: '已签收' },
]

export function OrdersView({ orders, onReorder, onGoCatalog }: OrdersViewProps) {
  const [filter, setFilter] = useState<OrderFilter>('all')
  const [activeOrder, setActiveOrder] = useState<Order | null>(null)

  const visibleOrders = useMemo(
    () => (filter === 'all' ? orders : orders.filter((o) => o.status === filter)),
    [orders, filter],
  )

  return (
    <div className="sh-stack">
      <div className="sh-orders-toolbar">
        <Segmented
          size="sm"
          value={filter}
          onChange={setFilter}
          options={FILTER_OPTIONS}
          aria-label="按订单状态筛选"
        />
        <span className="app-muted app-num">共 {visibleOrders.length} 笔订单</span>
      </div>

      {visibleOrders.length === 0 ? (
        <div className="app-panel">
          <EmptyState
            icon={<PackageIcon size={24} />}
            title="当前状态下暂无订单"
            description="切换到“全部订单”或前往商城挑几件心仪好物。"
            action={
              <Button size="sm" variant="primary" onClick={onGoCatalog}>
                去逛逛
              </Button>
            }
          />
        </div>
      ) : (
        <div className="sh-order-list">
          {visibleOrders.map((order) => {
            const meta = STATUS_META[order.status]
            return (
              <article key={order.id} className="app-panel sh-order-card">
                <div className="sh-order-card__head">
                  <div className="sh-order-card__id">
                    <span className="sh-strong app-num">{order.id}</span>
                    <span className="app-muted app-num">{order.createdAt}</span>
                  </div>
                  <Badge variant={meta.variant} size="sm">{meta.label}</Badge>
                </div>

                <ul className="sh-order-items">
                  {order.items.map((item, idx) => (
                    <li key={`${order.id}-${idx}`} className="sh-order-item">
                      <div className="sh-order-item__thumb">
                        <ProductArt kind={item.art} hue={item.swatchHex} />
                      </div>
                      <div className="sh-order-item__info">
                        <div className="sh-order-item__name">{item.name}</div>
                        <div className="app-muted">款式：{item.swatchName} · 数量 × {item.quantity}</div>
                      </div>
                      <div className="sh-order-item__price app-num">
                        {formatMoney(item.price * item.quantity)}
                      </div>
                    </li>
                  ))}
                </ul>

                <Divider />

                <div className="sh-order-card__foot">
                  <div className="sh-order-card__meta">
                    <span className="app-muted">{order.carrier} · {order.paymentMethod}</span>
                    <span className="sh-order-card__total">
                      实付 <strong className="app-num">{formatMoney(order.total)}</strong>
                    </span>
                  </div>

                  <div className="sh-order-card__actions">
                    <Button
                      size="sm"
                      variant="secondary"
                      leading={<TruckIcon size={14} />}
                      onClick={() => setActiveOrder(order)}
                    >
                      查看物流
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onReorder(order)}
                    >
                      再次购买
                    </Button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      <Drawer
        open={activeOrder !== null}
        onClose={() => setActiveOrder(null)}
        side="right"
        size="md"
        title="物流详情"
        description={activeOrder ? `订单号 ${activeOrder.id}` : undefined}
        footer={
          activeOrder && (
            <div className="sh-drawer-foot">
              <Button variant="secondary" onClick={() => setActiveOrder(null)}>
                关闭
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  onReorder(activeOrder)
                  setActiveOrder(null)
                }}
              >
                再次购买
              </Button>
            </div>
          )
        }
      >
        {activeOrder && (
          <div className="sh-logistics-body">
            <div className="sh-logistics-status">
              <Badge variant={STATUS_META[activeOrder.status].variant}>
                {STATUS_META[activeOrder.status].label}
              </Badge>
              <span className="app-muted">{activeOrder.carrier}</span>
            </div>

            <DescriptionList
              columns={1}
              variant="bordered"
              items={[
                { label: '运单号', value: <span className="app-num">{activeOrder.trackingNo}</span> },
                { label: '收货信息', value: activeOrder.addressSummary },
                { label: '实付金额', value: <span className="app-num">{formatMoney(activeOrder.total)}</span> },
              ]}
            />

            <Divider label="物流轨迹" />

            <Timeline items={activeOrder.logistics} />
          </div>
        )}
      </Drawer>
    </div>
  )
}

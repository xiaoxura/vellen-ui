import type React from 'react'
import { useState } from 'react'
import {
  Avatar,
  Badge,
  Button,
  Dialog,
  Divider,
  Field,
  Input,
  Switch,
  toast,
} from 'vellen-ui'
import { PlusIcon } from '../../home/showcaseArt'
import { ProductArt } from './art'
import {
  formatMoney,
  VALID_COUPON_CODE,
  type Address,
  type Product,
  type UserPreferences,
} from './data'
import { MapPinIcon } from './icons'

export interface AccountViewProps {
  orderCount: number
  favoriteProducts: Product[]
  addresses: Address[]
  preferences: UserPreferences
  onSetDefaultAddress: (id: string) => void
  onAddAddress: (address: Omit<Address, 'id'>) => void
  onUpdatePreferences: (patch: Partial<UserPreferences>) => void
  onSelectProduct: (product: Product) => void
  onGoOrders: () => void
}

export function AccountView({
  orderCount,
  favoriteProducts,
  addresses,
  preferences,
  onSetDefaultAddress,
  onAddAddress,
  onUpdatePreferences,
  onSelectProduct,
  onGoOrders,
}: AccountViewProps) {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [recipient, setRecipient] = useState('')
  const [phone, setPhone] = useState('')
  const [region, setRegion] = useState('')
  const [detail, setDetail] = useState('')
  const [tag, setTag] = useState('家')
  const [error, setError] = useState<string | null>(null)

  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault()
    if (!recipient.trim() || !phone.trim() || !region.trim() || !detail.trim()) {
      setError('请完整填写收件人、电话、地区与详细地址')
      return
    }
    onAddAddress({
      recipient: recipient.trim(),
      phone: phone.trim(),
      region: region.trim(),
      detail: detail.trim(),
      tag: tag.trim() || '其他',
    })
    setRecipient('')
    setPhone('')
    setRegion('')
    setDetail('')
    setTag('家')
    setError(null)
    setDialogOpen(false)
    toast.success('已添加新收货地址')
  }

  const togglePref = (key: keyof UserPreferences, label: string, checked: boolean) => {
    onUpdatePreferences({ [key]: checked })
    toast.info(`${label}已${checked ? '开启' : '关闭'}`)
  }

  return (
    <div className="sh-stack">
      <section className="app-panel sh-profile-card">
        <div className="sh-profile-card__left">
          <Avatar name="林知夏" size="xl" className="sh-profile-avatar" />
          <div>
            <div className="sh-profile-card__name-row">
              <h2 className="sh-profile-card__name">林知夏</h2>
              <Badge variant="accent" size="sm">栖物黑卡会员</Badge>
            </div>
            <p className="app-muted">linzhixia@qiwu.life · 会员有效期至 2027-12-31</p>
          </div>
        </div>

        <dl className="sh-profile-stats">
          <div>
            <dt>历史订单</dt>
            <dd className="app-num">
              <button type="button" className="sh-stat-link vl-focusable" onClick={onGoOrders}>
                {orderCount}
              </button>
            </dd>
          </div>
          <div>
            <dt>心愿单</dt>
            <dd className="app-num">{favoriteProducts.length}</dd>
          </div>
          <div>
            <dt>可用优惠码</dt>
            <dd>
              <Badge variant="code" size="sm">{VALID_COUPON_CODE}</Badge>
            </dd>
          </div>
        </dl>
      </section>

      <div className="sh-account-grid">
        <section className="app-panel">
          <div className="app-panel__head">
            <h3 className="app-panel__title">收货地址</h3>
            <Button
              size="xs"
              variant="secondary"
              leading={<PlusIcon size={13} />}
              onClick={() => setDialogOpen(true)}
            >
              新增地址
            </Button>
          </div>

          <div className="sh-addr-list">
            {addresses.map((addr) => (
              <div key={addr.id} className="sh-addr-item">
                <div className="sh-addr-item__head">
                  <div className="sh-addr-item__person">
                    <MapPinIcon size={14} />
                    <strong>{addr.recipient}</strong>
                    <span className="app-muted app-num">{addr.phone}</span>
                  </div>
                  <div className="sh-addr-item__badges">
                    <Badge size="sm" variant="default">{addr.tag}</Badge>
                    {addr.isDefault ? (
                      <Badge size="sm" variant="verified">默认</Badge>
                    ) : (
                      <Button
                        size="xs"
                        variant="ghost"
                        onClick={() => {
                          onSetDefaultAddress(addr.id)
                          toast.success('已设为默认收货地址')
                        }}
                      >
                        设为默认
                      </Button>
                    )}
                  </div>
                </div>
                <p className="sh-addr-item__detail">
                  {addr.region} {addr.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="app-panel">
          <div className="app-panel__head">
            <h3 className="app-panel__title">购物与通知偏好</h3>
          </div>

          <div className="sh-pref-list">
            <div className="sh-pref-row">
              <div>
                <div className="sh-pref-row__title">物流状态实时通知</div>
                <div className="app-muted">出库、派送及签收节点第一时间提醒</div>
              </div>
              <Switch
                checked={preferences.logisticsPush}
                onCheckedChange={(v) => togglePref('logisticsPush', '物流状态通知', v)}
                aria-label="物流状态实时通知"
              />
            </div>

            <Divider />

            <div className="sh-pref-row">
              <div>
                <div className="sh-pref-row__title">限定器物上架提醒</div>
                <div className="app-muted">每季手工陶瓷与限定香调开售前推送</div>
              </div>
              <Switch
                checked={preferences.newArrivalAlert}
                onCheckedChange={(v) => togglePref('newArrivalAlert', '限定器物上架提醒', v)}
                aria-label="限定器物上架提醒"
              />
            </div>

            <Divider />

            <div className="sh-pref-row">
              <div>
                <div className="sh-pref-row__title">默认启用环保礼盒封装</div>
                <div className="app-muted">使用无漂白瓦楞纸盒与可降解蜂窝缓冲纸</div>
              </div>
              <Switch
                checked={preferences.ecoGiftWrap}
                onCheckedChange={(v) => togglePref('ecoGiftWrap', '环保礼盒封装', v)}
                aria-label="默认启用环保礼盒封装"
              />
            </div>

            <Divider />

            <div className="sh-pref-row">
              <div>
                <div className="sh-pref-row__title">静默模式（退订营销短信）</div>
                <div className="app-muted">仅保留订单与售后相关必要通知</div>
              </div>
              <Switch
                checked={preferences.smsOptOut}
                onCheckedChange={(v) => togglePref('smsOptOut', '营销短信静默模式', v)}
                aria-label="静默模式（退订营销短信）"
              />
            </div>
          </div>
        </section>
      </div>

      {favoriteProducts.length > 0 && (
        <section className="app-panel">
          <div className="app-panel__head">
            <h3 className="app-panel__title">我的收藏（{favoriteProducts.length}）</h3>
          </div>
          <div className="sh-fav-grid">
            {favoriteProducts.map((p) => (
              <button
                key={p.id}
                type="button"
                className="sh-fav-tile vl-focusable"
                onClick={() => onSelectProduct(p)}
              >
                <div className="sh-fav-tile__thumb">
                  <ProductArt kind={p.art} hue={p.swatches[0]?.hex} />
                </div>
                <div className="sh-fav-tile__info">
                  <div className="sh-fav-tile__name">{p.name}</div>
                  <div className="sh-fav-tile__price app-num">{formatMoney(p.price)}</div>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title="新增收货地址"
        description="添加后可在结算页一键填入。"
        size="sm"
        footer={
          <div className="sh-drawer-foot">
            <Button variant="secondary" onClick={() => setDialogOpen(false)}>取消</Button>
            <Button variant="accent" onClick={handleSaveAddress}>保存地址</Button>
          </div>
        }
      >
        <form className="sh-dialog-form" onSubmit={handleSaveAddress}>
          <Field label="收件人" htmlFor="sh-new-name" required>
            <Input id="sh-new-name" value={recipient} onChange={(e) => setRecipient(e.target.value)} placeholder="姓名" />
          </Field>
          <Field label="联系电话" htmlFor="sh-new-phone" required>
            <Input id="sh-new-phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="手机号" />
          </Field>
          <Field label="所在地区" htmlFor="sh-new-region" required>
            <Input id="sh-new-region" value={region} onChange={(e) => setRegion(e.target.value)} placeholder="如：上海市 静安区" />
          </Field>
          <Field label="详细地址" htmlFor="sh-new-detail" required>
            <Input id="sh-new-detail" value={detail} onChange={(e) => setDetail(e.target.value)} placeholder="街道与门牌号" />
          </Field>
          <Field label="地址标签" htmlFor="sh-new-tag">
            <Input id="sh-new-tag" value={tag} onChange={(e) => setTag(e.target.value)} placeholder="家 / 公司 / 工作室" />
          </Field>
          {error && <p role="alert" className="sh-form-err">{error}</p>}
        </form>
      </Dialog>
    </div>
  )
}

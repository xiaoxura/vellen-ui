import {
  STANDARD_SHIPPING_FEE,
  type Address,
  type ArtKind,
  type CartItem,
  type CategoryId,
  type Order,
  type UserPreferences,
} from './types'

export * from './types'
export { PRODUCTS } from './products'

export const CATEGORIES: ReadonlyArray<{
  id: CategoryId
  label: string
  blurb: string
  sampleArt: ArtKind
  hue: string
}> = [
  { id: 'all', label: '全部', blurb: '全线生活器物与桌面文具', sampleArt: 'mug', hue: '#4F7CFF' },
  { id: 'vessel', label: '器皿茶具', blurb: '窑变粗陶与日常杯壶', sampleArt: 'mug', hue: '#C47D52' },
  { id: 'lighting', label: '桌面灯具', blurb: '低眩光漫反射阅读灯', sampleArt: 'lamp', hue: '#D9984A' },
  { id: 'stationery', label: '纸品文具', blurb: '钢笔、线装本与桌案时钟', sampleArt: 'notebook', hue: '#5577CC' },
  { id: 'scent', label: '香氛扩香', blurb: '植物大豆蜡与木质藤条', sampleArt: 'candle', hue: '#9A74B8' },
  { id: 'living', label: '绿植织物', blurb: '透气陶盆、托特与棉麻抱枕', sampleArt: 'planter', hue: '#4E9A74' },
]

export const SHIPPING_OPTIONS = [
  {
    value: 'standard',
    label: '标准快递',
    description: '满 ¥199 免运费（未满 ¥12）· 预计 2–3 日送达',
    fee: STANDARD_SHIPPING_FEE,
    carrier: '中通严选',
  },
  {
    value: 'express',
    label: '顺丰次日达',
    description: '恒温防震专件包装 · ¥18 · 预计明日 18:00 前送达',
    fee: 18,
    carrier: '顺丰速运',
  },
  {
    value: 'pickup',
    label: '门店自提',
    description: '杭州天目里 B1 栖物展厅 · 免费 · 下单 2 小时后可取',
    fee: 0,
    carrier: '栖物杭州天目里自提点',
  },
] as const

export const PAYMENT_OPTIONS = [
  { value: 'wechat', label: '微信支付', description: '推荐 · 支持零钱与绑定银行卡免密支付' },
  { value: 'alipay', label: '支付宝', description: '支持余额宝及花呗 3 期免息' },
  { value: 'card', label: '银联 / 信用卡', description: '支持 Visa、Mastercard 及国内储蓄卡' },
] as const

export const INITIAL_CART: CartItem[] = [
  {
    key: 'p-mug::mist-blue',
    productId: 'p-mug',
    swatchId: 'mist-blue',
    swatchName: '霁蓝',
    swatchHex: '#4B72B0',
    quantity: 1,
  },
  {
    key: 'p-notebook::indigo',
    productId: 'p-notebook',
    swatchId: 'indigo',
    swatchName: '青黛蓝',
    swatchHex: '#4968A6',
    quantity: 2,
  },
]

export const INITIAL_ADDRESSES: Address[] = [
  {
    id: 'addr-1',
    recipient: '林知夏',
    phone: '138****4920',
    region: '浙江省 杭州市 西湖区',
    detail: '天目山路 398 号天目里 11 号楼 402',
    tag: '公司',
    isDefault: true,
  },
  {
    id: 'addr-2',
    recipient: '林知夏',
    phone: '138****4920',
    region: '浙江省 杭州市 滨江区',
    detail: '闻涛路 188 号钱塘云居 6 幢 1201',
    tag: '家',
  },
]

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'QW-20261226-4812',
    createdAt: '2026-12-26 14:22',
    status: 'shipping',
    carrier: '顺丰速运',
    trackingNo: 'SF169482037114',
    addressSummary: '林知夏 · 浙江省杭州市西湖区天目山路 398 号',
    paymentMethod: '微信支付',
    subtotal: 487,
    shippingFee: 0,
    discount: 48.7,
    total: 438.3,
    items: [
      {
        productId: 'p-lamp',
        name: '弧光折叠阅读台灯',
        art: 'lamp',
        swatchName: '暖沙金',
        swatchHex: '#D49449',
        price: 329,
        quantity: 1,
      },
      {
        productId: 'p-candle',
        name: '雪松与雨后苔藓香氛蜡烛',
        art: 'candle',
        swatchName: '雾紫玻璃',
        swatchHex: '#8C6BA8',
        price: 158,
        quantity: 1,
      },
    ],
    logistics: [
      {
        id: 'l1',
        title: '快件已到达【杭州西湖集散中心】',
        time: '12-29 08:15',
        description: '正在分配派送员，预计今日 18:00 前送达',
        tone: 'accent',
      },
      {
        id: 'l2',
        title: '离开【上海青浦转运中心】',
        time: '12-28 21:40',
        description: '下一站：杭州西湖集散中心',
        tone: 'default',
      },
      {
        id: 'l3',
        title: '栖物松江仓已打包交寄',
        time: '12-27 10:12',
        description: '已使用防震瓦楞纸箱与环保填充加固',
        tone: 'default',
      },
      {
        id: 'l4',
        title: '订单支付成功',
        time: '12-26 14:22',
        description: '微信支付 ¥438.30（已使用优惠码 VELLEN10）',
        tone: 'verified',
      },
    ],
  },
  {
    id: 'QW-20261214-2095',
    createdAt: '2026-12-14 20:05',
    status: 'delivered',
    carrier: '中通严选',
    trackingNo: 'ZT784192055310',
    addressSummary: '林知夏 · 浙江省杭州市滨江区闻涛路 188 号',
    paymentMethod: '支付宝',
    subtotal: 218,
    shippingFee: 0,
    discount: 0,
    total: 218,
    items: [
      {
        productId: 'p-pen',
        name: '黄铜六角配重钢笔',
        art: 'pen',
        swatchName: '本色黄铜',
        swatchHex: '#C29A49',
        price: 218,
        quantity: 1,
      },
    ],
    logistics: [
      {
        id: 'l21',
        title: '已签收 · 本人签收',
        time: '12-16 15:30',
        description: '感谢在栖物购物，期待器物长久相伴',
        tone: 'verified',
      },
      {
        id: 'l22',
        title: '【杭州滨江网点】派送中',
        time: '12-16 09:05',
        description: '派送员：周师傅（157****8812）',
        tone: 'default',
      },
      {
        id: 'l23',
        title: '栖物杭州仓已发出',
        time: '12-15 11:20',
        description: '商品完成质检并出库',
        tone: 'default',
      },
    ],
  },
  {
    id: 'QW-20261229-6104',
    createdAt: '2026-12-29 09:48',
    status: 'pending',
    carrier: '中通严选',
    trackingNo: '待生成运单号',
    addressSummary: '林知夏 · 浙江省杭州市西湖区天目山路 398 号',
    paymentMethod: '微信支付',
    subtotal: 208,
    shippingFee: 0,
    discount: 0,
    total: 208,
    items: [
      {
        productId: 'p-tray',
        name: '黑胡桃木桌面收纳托盘',
        art: 'tray',
        swatchName: '北美黑胡桃',
        swatchHex: '#7D5C43',
        price: 112,
        quantity: 1,
      },
      {
        productId: 'p-planter',
        name: '呼吸陶土桌面绿植盆',
        art: 'planter',
        swatchName: '松绿釉',
        swatchHex: '#4B8E69',
        price: 96,
        quantity: 1,
      },
    ],
    logistics: [
      {
        id: 'l31',
        title: '仓库备货质检中',
        time: '12-29 10:05',
        description: '预计 24 小时内发出，发出后将同步运单号',
        tone: 'warning',
      },
      {
        id: 'l32',
        title: '订单支付成功',
        time: '12-29 09:48',
        description: '微信支付 ¥208.00',
        tone: 'verified',
      },
    ],
  },
]

export const INITIAL_PREFERENCES: UserPreferences = {
  logisticsPush: true,
  newArrivalAlert: true,
  ecoGiftWrap: true,
  smsOptOut: false,
}

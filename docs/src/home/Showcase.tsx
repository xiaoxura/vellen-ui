import { useLayoutEffect, useRef, useState } from 'react'
import {
  AvatarGroup, Avatar, Badge, Button, Checkbox, Divider, DropdownMenu, Field, Input, LiveDot,
  PinInput, RadioGroup, Rating, Segmented, Select, SidestepSlider, Slider, Spinner, Switch, Tabs,
  Progress, Tooltip, toast, type ButtonStatus, type SidestepLetterMotion,
} from 'vellen-ui'
import {
  BagIcon, ClipIcon, CommentIcon, HeartIcon, ImageIcon, KeyIcon, LinkIcon, MailIcon, MoreIcon,
  MugArt, PhoneIcon, PlusIcon, TrendUpIcon, UndoIcon, UserIcon,
} from './showcaseArt'
import { MicroCard } from './MicroCard'
import { ShowcaseMore } from './ShowcaseMore'

const REVENUE = {
  d7: { amount: '¥21,380', delta: '+6.8%' },
  m1: { amount: '¥94,500', delta: '+12.4%' },
  y1: { amount: '¥1,086,200', delta: '+31.0%' },
} as const

const MEMBERS = [
  { name: '林夏', tone: 'blue' },
  { name: '周舟', tone: 'amber' },
  { name: 'Mia Chen', tone: 'pink' },
  { name: '陈默', tone: 'green' },
  { name: '许言', tone: 'violet' },
  { name: '宋眠', tone: 'blue' },
] as const

export function Showcase() {
  const [email, setEmail] = useState('')
  const [city, setCity] = useState('')
  const [weekly, setWeekly] = useState(true)
  const [quiet, setQuiet] = useState(true)
  const [billing, setBilling] = useState('year')
  const [price, setPrice] = useState(680)
  const [sidestepMotion, setSidestepMotion] = useState<SidestepLetterMotion>('slide')
  const [faved, setFaved] = useState(false)
  const [cartHop, setCartHop] = useState(0)
  const [toolAction, setToolAction] = useState('')
  const [saveStatus, setSaveStatus] = useState<ButtonStatus>('idle')
  const [range, setRange] = useState<keyof typeof REVENUE>('m1')
  const [pin, setPin] = useState('382')

  const triggerSave = () => {
    if (saveStatus !== 'idle') return
    setSaveStatus('loading')
    window.setTimeout(() => {
      setSaveStatus('success')
      window.setTimeout(() => setSaveStatus('idle'), 1500)
    }, 700)
  }

  const rev = REVENUE[range]

  // 给每张卡片写入序号，CSS 据此错开入场动画（减弱动效时 --vl-ms 为 0，动画自动跳过）
  const masonryRef = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    masonryRef.current?.querySelectorAll<HTMLElement>(':scope > .micro-card').forEach((card, i) => {
      card.style.setProperty('--card-i', String(i))
    })
  }, [])

  return (
    <div className="showcase-masonry" ref={masonryRef}>
      <MicroCard title="输入框">
        <Field label="邮箱" htmlFor="home-email" description="只用来发送登录链接。">
          <Input
            id="home-email"
            type="email"
            clearable
            leading={<MailIcon size={15} />}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
          />
        </Field>
      </MicroCard>

      <MicroCard title="下拉选择">
        <Field label="所在城市" required>
          <Select
            value={city}
            onValueChange={setCity}
            aria-label="所在城市"
            placeholder="请选择"
            options={[
              { value: 'sh', label: '上海', description: '华东' },
              { value: 'bj', label: '北京', description: '华北' },
              { value: 'hz', label: '杭州', description: '华东' },
              { value: 'cd', label: '成都', description: '西南' },
            ]}
          />
        </Field>
      </MicroCard>

      <MicroCard title="选择控件">
        <div className="u-row" style={{ gap: 20 }}>
          <Checkbox checked={weekly} onChange={(e) => setWeekly(e.target.checked)} label="订阅周报" />
          <label className="micro-switch">
            <Switch checked={quiet} onCheckedChange={setQuiet} aria-label="免打扰" />
            <span>免打扰</span>
          </label>
        </div>
        <RadioGroup
          orientation="row"
          aria-label="付费周期"
          value={billing}
          onValueChange={setBilling}
          options={[
            { value: 'month', label: '月付' },
            { value: 'year', label: '年付' },
          ]}
        />
        <div className="micro-sync">
          <Spinner size="sm" label="同步中" />
        </div>
      </MicroCard>

      <MicroCard title="价格上限" extra={<span className="micro-num">¥{price}</span>}>
        <div>
          <Slider min={0} max={2000} step={20} value={price} onChange={setPrice} aria-label="价格上限" />
          <div className="micro-scale"><span>¥0</span><span>¥2000</span></div>
        </div>
      </MicroCard>

      <MicroCard title="侧步滑块" extra="双击复位">
        <SidestepSlider
          label="画面亮度"
          unit="%"
          defaultValue={64}
          letterMotion={sidestepMotion}
          height={52}
          textSize={15}
        />
        <Segmented
          block
          size="sm"
          aria-label="侧步让位动效"
          value={sidestepMotion}
          onChange={setSidestepMotion}
          options={[
            { value: 'slide', label: '滑移' },
            { value: 'hop', label: '跃过' },
            { value: 'roll', label: '翻滚' },
          ]}
        />
      </MicroCard>

      <MicroCard media={<MugArt />}>
        <div className="u-between" style={{ alignItems: 'flex-start' }}>
          <div>
            <h2 className="micro-product__name">釉色马克杯</h2>
            <p className="micro-product__meta">手工陶瓷 · 350 ml</p>
          </div>
          <Badge size="sm" variant="verified">新品</Badge>
        </div>
        <div className="micro-stars">
          <Rating readOnly value={4.6} size="sm" />
          <span className="micro-stars__text">4.6（128 条评价）</span>
        </div>
        <div className="u-between">
          <span className="micro-price">¥68</span>
          <div className="u-row" style={{ gap: 6 }}>
            <Button
              size="icon"
              variant="ghost"
              aria-label="收藏"
              aria-pressed={faved}
              className={faved ? 'micro-icon-btn micro-fav is-on' : 'micro-icon-btn micro-fav'}
              onClick={() => setFaved((v) => !v)}
            >
              <HeartIcon size={18} filled={faved} />
            </Button>
            <Button
              variant="primary"
              className="micro-cart-btn"
              leading={
                <span key={cartHop} className={cartHop > 0 ? 'micro-cart-icon is-hop' : 'micro-cart-icon'}>
                  <BagIcon size={15} />
                </span>
              }
              onClick={() => {
                setCartHop((n) => n + 1)
                toast.success('已加入购物车')
              }}
            >
              加入购物车
            </Button>
          </div>
        </div>
      </MicroCard>

      <MicroCard title="按钮">
        <div className="u-row" style={{ gap: 8 }}>
          <Button variant="primary">主要</Button>
          <Button variant="accent">强调</Button>
          <Button variant="secondary">柔和</Button>
          <Button variant="outline">描边</Button>
          <Button variant="ghost">文字</Button>
          <Button variant="danger">删除</Button>
        </div>
        <Button
          variant="primary"
          block
          status={saveStatus}
          statusText={saveStatus === 'loading' ? '保存中…' : '已保存'}
          onClick={triggerSave}
        >
          保存改动
        </Button>
      </MicroCard>

      <MicroCard title="收入">
        <Segmented
          block
          size="sm"
          aria-label="时间范围"
          value={range}
          onChange={setRange}
          options={[
            { value: 'd7', label: '7 天' },
            { value: 'm1', label: '1 月' },
            { value: 'y1', label: '1 年' },
          ]}
        />
        <div>
          <div className="micro-label">净收入</div>
          <div className="micro-metric">{rev.amount}</div>
        </div>
        <div className="u-row" style={{ gap: 8 }}>
          <Badge variant="verified"><TrendUpIcon size={12} />{rev.delta}</Badge>
          <span className="micro-hint">与上一周期相比</span>
        </div>
      </MicroCard>

      <MicroCard title="头像组">
        <div className="u-between">
          <AvatarGroup max={4} size="md" aria-label="项目成员">
            {MEMBERS.map((m) => (
              <Avatar key={m.name} name={m.name} className={`micro-avatar micro-avatar--${m.tone}`} />
            ))}
          </AvatarGroup>
          <Button size="sm" variant="secondary" leading={<PlusIcon size={14} />}>邀请</Button>
        </div>
      </MicroCard>

      <MicroCard title="验证码">
        <Field label="验证账户" description="已发送到 138****6620">
          <PinInput length={6} value={pin} onChange={setPin} aria-label="验证账户" />
        </Field>
        <div className="u-row" style={{ gap: 4 }}>
          <span className="micro-hint">没收到？</span>
          <Button size="xs" variant="ghost" onClick={() => toast.info('验证码已重新发送')}>重新发送</Button>
        </div>
      </MicroCard>

      <MicroCard title="创建账户">
        <span className="micro-signup__icon" aria-hidden="true"><UserIcon size={20} /></span>
        <div>
          <h3 className="micro-signup__title">开始使用 vellen</h3>
          <p className="micro-hint" style={{ margin: '2px 0 0' }}>一个账户，所有设备同步。</p>
        </div>
        <Button variant="primary" block onClick={() => toast.success('注册链接已发送')}>用邮箱注册</Button>
        <Divider label="或" />
        <Button variant="secondary" block leading={<PhoneIcon size={15} />}>使用手机号</Button>
        <Button variant="secondary" block leading={<KeyIcon size={15} />}>使用通行密钥</Button>
      </MicroCard>

      <MicroCard title="提示与菜单" extra={toolAction || undefined}>
        <div className="micro-toolbar" role="toolbar" aria-label="编辑工具">
          {([
            ['插入链接', '⌘K', <LinkIcon key="l" size={16} />],
            ['插入图片', undefined, <ImageIcon key="i" size={16} />],
            ['添加附件', undefined, <ClipIcon key="c" size={16} />],
            ['评论', '⌘⌥M', <CommentIcon key="m" size={16} />],
            ['撤销', '⌘Z', <UndoIcon key="u" size={16} />],
          ] as const).map(([label, shortcut, icon]) => (
            <Tooltip key={label} content={label} shortcut={shortcut}>
              <Button
                size="icon"
                variant="ghost"
                aria-label={label}
                onClick={() => setToolAction(label)}
              >
                {icon}
              </Button>
            </Tooltip>
          ))}
          <DropdownMenu
            trigger={<Button size="icon" variant="ghost" aria-label="更多操作"><MoreIcon size={16} /></Button>}
            items={[
              { id: 'dup', label: '创建副本', shortcut: '⌘D', onSelect: () => { setToolAction('已创建副本'); toast.info('已创建副本') } },
              { id: 'share', label: '复制分享链接', onSelect: () => { setToolAction('已复制链接'); toast.success('链接已复制') } },
              { kind: 'separator' },
              { id: 'del', label: '移至回收站', danger: true, onSelect: () => { setToolAction('已移至回收站'); toast.warning('已移至回收站') } },
            ]}
          />
        </div>
      </MicroCard>

      <MicroCard title="标签页">
        <Tabs
          aria-label="项目视图"
          defaultValue="overview"
          items={[
            {
              value: 'overview',
              label: '概览',
              content: (
                <div className="micro-tabpanel">
                  <Progress label="迭代进度" value={64} showValue />
                  <span className="micro-hint"><LiveDot />3 位成员正在编辑</span>
                </div>
              ),
            },
            { value: 'members', label: '成员', content: <p className="micro-tabpanel micro-hint">6 位成员 · 2 位管理员</p> },
            { value: 'files', label: '文件', content: <p className="micro-tabpanel micro-hint">24 个文件 · 共 186 MB</p> },
          ]}
        />
      </MicroCard>

      <ShowcaseMore />
    </div>
  )
}

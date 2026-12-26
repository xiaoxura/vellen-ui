import type React from 'react'
import { useState } from 'react'
import {
  Accordion, Avatar, Badge, Button, Checkbox, ColorPicker, Combobox, DatePicker,
  DropdownMenu, Input, LiveDot, NumberInput, PinInput, Popover, Progress,
  SecretInput, Segmented, Select, Slider, Spinner, Switch, Tag, Textarea, Tooltip,
  VELLEN_THEMES, confirm, toast, useVellen, type BuiltinThemeId, type ButtonStatus,
} from 'vellen-ui'
import { SearchIcon } from '../../../src/core/icons'
import { href } from '../router'

const SWATCH_THEME_IDS: readonly BuiltinThemeId[] = [
  'qingxing', 'lindi', 'luhuo', 'zhanfang', 'xiandaipai', 'nuanzhi',
]

const REVENUE_BY_PERIOD = {
  month: { amount: '¥ 42,860', delta: '+14.2%', progress: 76, hint: '月度目标已完成 76%' },
  quarter: { amount: '¥ 128,400', delta: '+18.6%', progress: 84, hint: '季度目标已完成 84%' },
  year: { amount: '¥ 496,200', delta: '+24.0%', progress: 91, hint: '年度目标已完成 91%' },
} as const

function MicroCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <article className="micro-card">
      <h2 className="micro-card__title">{title}</h2>
      <div className="micro-card__body">{children}</div>
    </article>
  )
}

export function Showcase() {
  const { theme, setTheme } = useVellen()
  const [saveStatus, setSaveStatus] = useState<ButtonStatus>('idle')
  const [searchKw, setSearchKw] = useState('设计规范')
  const [domain, setDomain] = useState('vellen.dev')
  const [memoText, setMemoText] = useState('')
  const [following, setFollowing] = useState(true)
  const [timezone, setTimezone] = useState('Asia/Shanghai')
  const [topics, setTopics] = useState<string[]>(['design', 'frontend', 'docs'])
  const [period, setPeriod] = useState<'month' | 'quarter' | 'year'>('month')
  const [notifyOn, setNotifyOn] = useState(true)
  const [backupOn, setBackupOn] = useState(false)
  const [keepSigned, setKeepSigned] = useState(true)
  const [inboxFilter, setInboxFilter] = useState('all')
  const [activeTags, setActiveTags] = useState<string[]>(['设计', '组件库'])
  const [customTags, setCustomTags] = useState<string[]>(['深色模式', '无障碍'])
  const [volume, setVolume] = useState(72)
  const [brightness, setBrightness] = useState(86)
  const [pinCode, setPinCode] = useState('28')
  const [apiKey, setApiKey] = useState('sk_live_vellen_2026')
  const [pickDate, setPickDate] = useState('2026-12-26')
  const [pickTime, setPickTime] = useState('14:30')
  const [seats, setSeats] = useState(12)
  const [timeoutSec, setTimeoutSec] = useState(30)
  const [customColor, setCustomColor] = useState('#2563EB')

  const triggerSave = () => {
    if (saveStatus !== 'idle') return
    setSaveStatus('loading')
    window.setTimeout(() => {
      setSaveStatus('success')
      window.setTimeout(() => setSaveStatus('idle'), 1500)
    }, 650)
  }

  const toggleTag = (tag: string) => {
    setActiveTags((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag],
    )
  }

  const rev = REVENUE_BY_PERIOD[period]
  const swatchThemes = SWATCH_THEME_IDS.map((id) => VELLEN_THEMES.find((t) => t.id === id)!)

  return (
    <div className="showcase-masonry">
      {/* 1. 按钮 */}
      <MicroCard title="按钮">
        <div className="u-row" style={{ gap: 8 }}>
          <Button
            size="sm"
            variant="primary"
            status={saveStatus}
            statusText={saveStatus === 'loading' ? '保存中…' : '已保存'}
            onClick={triggerSave}
          >
            保存更改
          </Button>
          <Button size="sm" variant="accent" onClick={() => toast.success('欢迎体验 vellen-ui')}>
            立即体验
          </Button>
          <Button size="sm" variant="secondary">稍后</Button>
        </div>
        <div className="u-row" style={{ gap: 8 }}>
          <Button size="xs" variant="subtle" pill>+ 新建项目</Button>
          <Button size="xs" variant="ghost" pill>复制链接</Button>
          <Button size="xs" variant="danger" pill>移除</Button>
        </div>
      </MicroCard>

      {/* 2. 输入框 */}
      <MicroCard title="输入框">
        <Input
          size="sm"
          clearable
          leading={<SearchIcon size={14} />}
          value={searchKw}
          onChange={(e) => setSearchKw(e.target.value)}
          placeholder="搜索文档或成员…"
          aria-label="搜索关键词"
        />
        <Input
          size="sm"
          leading={<span className="u-muted">https://</span>}
          value={domain}
          onChange={(e) => setDomain(e.target.value)}
          placeholder="输入站点域名"
          aria-label="站点域名"
        />
        <Textarea
          rows={2}
          autoResize
          value={memoText}
          onChange={(e) => setMemoText(e.target.value)}
          placeholder="写一条简短备忘…"
          aria-label="简短备忘"
        />
      </MicroCard>

      {/* 3. 个人名片 */}
      <MicroCard title="个人名片">
        <div className="micro-profile">
          <Avatar size="md" name="林知微" />
          <div style={{ minWidth: 0, flex: 1 }}>
            <div className="u-row" style={{ gap: 6 }}>
              <strong style={{ fontSize: 14 }}>林知微</strong>
              <Badge size="sm" variant="verified"><LiveDot />在线</Badge>
            </div>
            <div className="u-muted" style={{ marginTop: 2 }}>产品设计与前端工程</div>
          </div>
        </div>
        <div className="u-row" style={{ gap: 8 }}>
          <Button
            size="sm"
            variant="primary"
            style={{ flex: 1 }}
            onClick={() => toast.info('已打开与林知微的对话')}
          >
            发消息
          </Button>
          <Button
            size="sm"
            variant={following ? 'secondary' : 'accent'}
            style={{ flex: 1 }}
            onClick={() => setFollowing((v) => !v)}
          >
            {following ? '已关注' : '+ 关注'}
          </Button>
        </div>
      </MicroCard>

      {/* 4. 轻提示 */}
      <MicroCard title="轻提示">
        <div className="u-row" style={{ gap: 8 }}>
          <Button size="sm" variant="secondary" onClick={() => toast.success('已保存更改')}>
            保存成功
          </Button>
          <Button size="sm" variant="secondary" onClick={() => toast.info('网络已恢复连接')}>
            恢复通知
          </Button>
        </div>
        <Button
          size="sm"
          variant="ghost"
          onClick={async () => {
            const ok = await confirm({
              title: '确认归档当前项目？',
              description: '归档后项目将移入历史列表，随时可以恢复。',
              confirmText: '确认归档',
            })
            if (ok) toast.success('项目已归档')
          }}
        >
          打开二次确认弹窗 →
        </Button>
      </MicroCard>

      {/* 5. 下拉选择 */}
      <MicroCard title="下拉选择">
        <Select
          size="sm"
          value={timezone}
          onValueChange={setTimezone}
          aria-label="选择时区"
          options={[
            { value: 'Asia/Shanghai', label: 'UTC+08:00 北京 / 上海', description: '中国标准时间' },
            { value: 'Asia/Tokyo', label: 'UTC+09:00 东京', description: '日本标准时间' },
            { value: 'Europe/London', label: 'UTC+00:00 伦敦', description: '格林尼治时间' },
          ]}
        />
        <Combobox
          size="sm"
          multiple
          clearable
          maxTagCount={2}
          value={topics}
          onValueChange={(v) => setTopics(v as string[])}
          placeholder="选择关注标签…"
          aria-label="选择关注标签"
          options={[
            { value: 'design', label: '界面设计' },
            { value: 'frontend', label: '前端组件' },
            { value: 'docs', label: '交互文档' },
            { value: 'theme', label: '主题配色' },
          ]}
        />
      </MicroCard>

      {/* 6. 本月收入 */}
      <MicroCard title="本月收入">
        <div className="u-between">
          <span className="micro-metric">{rev.amount}</span>
          <Badge size="sm" variant="verified">{rev.delta}</Badge>
        </div>
        <Progress value={rev.progress} size="sm" tone="accent" />
        <div className="u-between">
          <span className="u-muted" style={{ fontSize: 12 }}>{rev.hint}</span>
          <Segmented
            size="sm"
            aria-label="收入统计周期"
            value={period}
            onChange={setPeriod}
            options={[
              { value: 'month', label: '月' },
              { value: 'quarter', label: '季' },
              { value: 'year', label: '年' },
            ]}
          />
        </div>
      </MicroCard>

      {/* 7. 选择控件 */}
      <MicroCard title="选择控件">
        <div className="u-between">
          <span style={{ fontSize: 13.5 }}>消息提醒</span>
          <Switch size="sm" checked={notifyOn} onCheckedChange={setNotifyOn} aria-label="消息提醒" />
        </div>
        <div className="u-between">
          <span style={{ fontSize: 13.5 }}>自动云端备份</span>
          <Switch size="sm" checked={backupOn} onCheckedChange={setBackupOn} aria-label="自动云端备份" />
        </div>
        <Checkbox
          checked={keepSigned}
          onChange={(e) => setKeepSigned(e.target.checked)}
          label="在此设备保持登录"
        />
        <Segmented
          size="sm"
          block
          aria-label="列表筛选"
          value={inboxFilter}
          onChange={setInboxFilter}
          options={[
            { value: 'all', label: '全部' },
            { value: 'unread', label: '未读' },
            { value: 'starred', label: '星标' },
          ]}
        />
      </MicroCard>

      {/* 8. 徽标标签 */}
      <MicroCard title="徽标标签">
        <div className="u-row" style={{ gap: 6 }}>
          <Badge size="sm" variant="verified"><LiveDot />运行中</Badge>
          <Badge size="sm" variant="accent">已完成</Badge>
          <Badge size="sm" variant="warning">待确认</Badge>
          <Badge size="sm">草稿</Badge>
        </div>
        <div className="u-row" style={{ gap: 6 }}>
          {(['设计', '组件库', '动效'] as const).map((tag) => (
            <Tag key={tag} size="sm" selected={activeTags.includes(tag)} onSelect={() => toggleTag(tag)}>
              {tag}
            </Tag>
          ))}
          {customTags.map((tag) => (
            <Tag
              key={tag}
              size="sm"
              onClose={() => setCustomTags((prev) => prev.filter((t) => t !== tag))}
            >
              {tag}
            </Tag>
          ))}
        </div>
      </MicroCard>

      {/* 9. 滑块调节 */}
      <MicroCard title="滑块调节">
        <div className="u-stack-sm">
          <div className="u-between">
            <span className="u-muted">媒体音量</span>
            <span className="vl-mono" style={{ fontSize: 12 }}>{volume}%</span>
          </div>
          <Slider value={volume} onChange={setVolume} aria-label="媒体音量" />
        </div>
        <div className="u-stack-sm">
          <div className="u-between">
            <span className="u-muted">屏幕亮度</span>
            <span className="vl-mono" style={{ fontSize: 12 }}>{brightness}%</span>
          </div>
          <Slider value={brightness} onChange={setBrightness} aria-label="屏幕亮度" />
        </div>
      </MicroCard>

      {/* 10. 验证码 */}
      <MicroCard title="验证码">
        <PinInput size="sm" length={4} value={pinCode} onChange={setPinCode} aria-label="四位验证码" />
        <SecretInput
          size="sm"
          mono
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          aria-label="访问密钥"
        />
      </MicroCard>

      {/* 11. 日期选择 */}
      <MicroCard title="日期选择">
        <DatePicker size="sm" value={pickDate} onChange={setPickDate} aria-label="选择日期" />
        <DatePicker size="sm" mode="time" value={pickTime} onChange={setPickTime} aria-label="选择时间" />
      </MicroCard>

      {/* 12. 进度状态 */}
      <MicroCard title="进度状态">
        <Progress label="云端空间" value={68} showValue size="sm" />
        <Progress label="资源同步" value={100} tone="verified" showValue size="sm" />
        <div className="micro-soft-row">
          <Spinner size="sm" label="正在同步最新笔记…" />
        </div>
      </MicroCard>

      {/* 13. 步进数值 */}
      <MicroCard title="步进数值">
        <div className="u-between">
          <span className="u-muted">成员席位</span>
          <div style={{ width: 148 }}>
            <NumberInput size="sm" min={1} max={99} suffix="人" value={seats} onChange={setSeats} aria-label="成员席位" />
          </div>
        </div>
        <div className="u-between">
          <span className="u-muted">超时时间</span>
          <div style={{ width: 148 }}>
            <NumberInput size="sm" min={5} max={120} step={5} suffix="秒" value={timeoutSec} onChange={setTimeoutSec} aria-label="超时时间" />
          </div>
        </div>
      </MicroCard>

      {/* 14. 圆点颜色 */}
      <MicroCard title="圆点颜色">
        <div className="micro-dots" role="group" aria-label="切换站点主题色">
          {swatchThemes.map((item) => (
            <button
              key={item.id}
              type="button"
              className="site-color-dot vl-focusable"
              aria-label={`切换主题：${item.name}`}
              aria-pressed={theme === item.id}
              title={item.name}
              onClick={() => {
                setTheme(item.id)
                setCustomColor(item.swatches.accent)
              }}
            >
              <span
                className="site-color-dot__core"
                style={{ '--dot-color': item.swatches.accent } as React.CSSProperties}
              />
            </button>
          ))}
        </div>
        <div className="u-between">
          <ColorPicker size="sm" value={customColor} onChange={setCustomColor} aria-label="自定义点缀色" />
          <span className="micro-color-pill">
            <span
              className="micro-color-pill__dot"
              style={{ backgroundColor: customColor }}
              aria-hidden="true"
            />
            <span className="vl-mono">{customColor.toUpperCase()}</span>
          </span>
        </div>
      </MicroCard>

      {/* 15. 快捷菜单 */}
      <MicroCard title="快捷菜单">
        <div className="u-row" style={{ gap: 8 }}>
          <DropdownMenu
            trigger={<Button size="sm" variant="secondary">操作菜单 ▾</Button>}
            items={[
              { id: 'dup', label: '创建副本', shortcut: '⌘D', onSelect: () => toast.info('已创建副本') },
              { id: 'share', label: '复制分享链接', onSelect: () => toast.success('链接已复制') },
              { kind: 'separator' },
              { id: 'del', label: '移至回收站', danger: true, onSelect: () => toast.warning('已移至回收站') },
            ]}
          />
          <Popover width={220} trigger={<Button size="sm" variant="secondary">轻量气泡</Button>}>
            {({ close }) => (
              <div className="u-stack-sm">
                <strong style={{ fontSize: 13 }}>快捷说明</strong>
                <span className="u-muted">点击外部或按 ESC 即可收起气泡。</span>
                <Button size="xs" variant="primary" onClick={close}>知道了</Button>
              </div>
            )}
          </Popover>
        </div>
        <div className="u-between">
          <span className="u-muted" style={{ fontSize: 12 }}>共 47 个独立组件</span>
          <Tooltip content="浏览全部组件">
            <Button size="xs" variant="ghost" pill href={href('/components')}>查看全部 →</Button>
          </Tooltip>
        </div>
      </MicroCard>

      {/* 16. 折叠面板 */}
      <MicroCard title="折叠面板">
        <Accordion
          variant="plain"
          defaultOpenIds={['faq-1']}
          items={[
            {
              id: 'faq-1',
              title: '支持按需引入样式吗？',
              content: '每个组件均提供独立 CSS 入口，也可一行引入完整样式表。',
            },
            {
              id: 'faq-2',
              title: '如何自定义品牌主题色？',
              content: '只需覆盖 6 个基础 CSS 变量，其余语义色由浏览器自动派生。',
            },
            {
              id: 'faq-3',
              title: '键盘与无障碍体验如何？',
              content: '全系支持 Tab、方向键与多层弹窗 Escape 栈顶逐级关闭。',
            },
          ]}
        />
      </MicroCard>
    </div>
  )
}

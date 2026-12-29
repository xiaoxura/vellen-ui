import type React from 'react'
import { useState } from 'react'
import {
  Accordion, Avatar, Badge, Button, ColorPicker, DatePicker, Dialog, Drawer, Field, Input, LiveDot,
  ImageGeneration, NumberInput, PasswordConfirm, Progress, ProgressRing, Rating, StreamingText, Table, Tag, Textarea, Thinking, ToolCall, VELLEN_THEMES, confirm, toast, useVellen,
  type BuiltinThemeId,
} from 'vellen-ui'
import {
  BellIcon, MailIcon, PlusIcon, SheetIcon, SidebarIcon, ThumbArt, WindowIcon,
  type ThumbKind,
} from './showcaseArt'
import { MicroCard } from './MicroCard'
import { AI_DEMO_STUDIO_ART } from '../pages/ai/ThinkingAndImageDocPages'

const SWATCH_THEME_IDS: readonly BuiltinThemeId[] = [
  'qingxing', 'lindi', 'luhuo', 'zhanfang', 'xiandaipai', 'nuanzhi',
]

type TaskRow = { id: string; task: string; status: 'doing' | 'done' | 'todo' }

const TASKS: readonly TaskRow[] = [
  { id: 't1', task: '首页改版', status: 'doing' },
  { id: 't2', task: '深色主题', status: 'done' },
  { id: 't3', task: '无障碍走查', status: 'todo' },
  { id: 't4', task: '发布 1.0', status: 'todo' },
]

const STATUS_BADGE = {
  doing: { variant: 'accent', label: '进行中' },
  done: { variant: 'verified', label: '完成' },
  todo: { variant: 'default', label: '待办' },
} as const

const MOOD = ['', '很差', '一般', '还行', '满意', '超赞'] as const

const THUMBS: ReadonlyArray<{ kind: ThumbKind; label: string }> = [
  { kind: 'lamp', label: '燕麦色台灯' },
  { kind: 'plant', label: '琴叶榕盆栽' },
  { kind: 'camera', label: '胶片相机' },
]

export function ShowcaseMore() {
  const { theme, setTheme } = useVellen()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [following, setFollowing] = useState(false)
  const [tags, setTags] = useState<string[]>(['设计', '前端', '文档', '紧急'])
  const [due, setDue] = useState('2026-12-31')
  const [seats, setSeats] = useState(12)
  const [timeoutSec, setTimeoutSec] = useState(30)
  const [customColor, setCustomColor] = useState('#2563EB')
  const [thumb, setThumb] = useState<ThumbKind>('lamp')
  const [stars, setStars] = useState(4)
  const [feedback, setFeedback] = useState('')
  const [aiImgReady, setAiImgReady] = useState(false)

  const swatchThemes = SWATCH_THEME_IDS.map((id) => VELLEN_THEMES.find((t) => t.id === id)!)

  return (
    <>
      <MicroCard title="浮层">
        <div className="u-row" style={{ gap: 8 }}>
          <Button variant="secondary" leading={<WindowIcon size={15} />} onClick={() => setDialogOpen(true)}>对话框</Button>
          <Button variant="secondary" leading={<SidebarIcon size={15} />} onClick={() => setDrawerOpen(true)}>抽屉</Button>
          <Button variant="secondary" leading={<SheetIcon size={15} />} onClick={() => setSheetOpen(true)}>
            底部面板
          </Button>
        </div>
        <Dialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          size="sm"
          title="重命名项目"
          description="新名称会同步给所有成员。"
          footer={(
            <>
              <Button variant="secondary" onClick={() => setDialogOpen(false)}>取消</Button>
              <Button variant="primary" onClick={() => { setDialogOpen(false); toast.success('已重命名') }}>保存</Button>
            </>
          )}
        >
          <Input defaultValue="vellen 官网改版" aria-label="项目名称" />
        </Dialog>
        <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title="通知设置" size="sm">
          <div className="u-stack-sm">
            <Progress label="本月推送额度" value={42} showValue />
            <p className="micro-hint">抽屉从侧边滑入，按 Esc 或点击遮罩关闭。</p>
          </div>
        </Drawer>
        <Drawer
          open={sheetOpen}
          onClose={() => setSheetOpen(false)}
          side="bottom"
          size="sm"
          title="快捷操作"
          description="向下拖动顶部小横条或按 Esc 即可收起底部面板。"
          footer={
            <Button
              variant="primary"
              onClick={async () => {
                setSheetOpen(false)
                const ok = await confirm({
                  title: '确认归档当前项目？',
                  description: '归档后项目会移到历史列表，随时可以恢复。',
                  confirmText: '确认归档',
                })
                if (ok) toast.success('项目已归档')
              }}
            >
              归档项目…
            </Button>
          }
        >
          <p className="micro-hint">适合移动端筛选、分享菜单与轻量确认流程。</p>
        </Drawer>
      </MicroCard>

      <MicroCard media={<div className="micro-cover" aria-hidden="true" />}>
        <div className="micro-profile__avatar">
          <Avatar size="xl" name="林夏" className="micro-avatar micro-avatar--blue" />
          <span className="micro-profile__status" aria-label="在线" />
        </div>
        <div>
          <h2 className="micro-profile__name">林夏</h2>
          <p className="micro-hint" style={{ margin: '2px 0 0' }}>@linxia · 产品设计师</p>
        </div>
        <div className="u-row" style={{ gap: 6 }}>
          <Badge size="sm">界面</Badge>
          <Badge size="sm">插画</Badge>
          <Badge size="sm" variant="accent">上海</Badge>
        </div>
        <dl className="micro-stats">
          <div><dt>作品</dt><dd>128</dd></div>
          <div><dt>关注者</dt><dd>{following ? '3,201' : '3,200'}</dd></div>
          <div><dt>获赞</dt><dd>18k</dd></div>
        </dl>
        <div className="u-row" style={{ gap: 8, flexWrap: 'nowrap' }}>
          <Button
            variant={following ? 'secondary' : 'primary'}
            style={{ flex: 1 }}
            leading={following ? undefined : <PlusIcon size={15} />}
            onClick={() => setFollowing((v) => !v)}
          >
            {following ? '已关注' : '关注'}
          </Button>
          <Button size="icon" variant="secondary" aria-label="发私信" className="micro-icon-btn" onClick={() => toast.info('已打开对话')}>
            <MailIcon size={16} />
          </Button>
        </div>
      </MicroCard>

      <MicroCard title="徽标与标签">
        <div className="u-row" style={{ gap: 6 }}>
          <Badge variant="verified"><LiveDot />已上线</Badge>
          <Badge variant="warning">审核中</Badge>
          <Badge variant="danger">3</Badge>
          <Badge variant="accent">新</Badge>
          <Badge variant="outline">草稿</Badge>
        </div>
        <div className="u-row" style={{ gap: 6 }}>
          {tags.map((tag) => (
            <Tag key={tag} onClose={() => setTags((prev) => prev.filter((t) => t !== tag))}>{tag}</Tag>
          ))}
          {tags.length === 0 && (
            <Button size="xs" variant="ghost" onClick={() => setTags(['设计', '前端', '文档', '紧急'])}>恢复标签</Button>
          )}
        </div>
      </MicroCard>

      <MicroCard title="日期选择">
        <Field label="截止日期" description="跨年前完成发布。">
          <DatePicker value={due} onChange={setDue} aria-label="截止日期" />
        </Field>
      </MicroCard>

      <MicroCard title="表格">
        <Table<TaskRow>
          dense
          caption="本周任务"
          rowKey={(row) => row.id}
          data={TASKS}
          columns={[
            { key: 'task', header: '任务', sortable: (a, b) => a.task.localeCompare(b.task, 'zh'), render: (row) => row.task },
            {
              key: 'status',
              header: '状态',
              align: 'right',
              render: (row) => (
                <Badge size="sm" variant={STATUS_BADGE[row.status].variant}>{STATUS_BADGE[row.status].label}</Badge>
              ),
            },
          ]}
        />
      </MicroCard>

      <MicroCard title="进度">
        <div className="micro-progress">
          <ProgressRing value={72} size={88} strokeWidth={10} label="存储空间" />
          <div className="micro-progress__bars">
            <Progress label="上传 4 / 6 个文件" value={66} />
            <Progress label="备份完成" value={100} tone="verified" />
          </div>
        </div>
      </MicroCard>

      <MicroCard title="通知">
        <div className="u-row" style={{ gap: 8 }}>
          <Button variant="secondary" onClick={() => toast.success('已保存更改')}>成功</Button>
          <Button variant="secondary" onClick={() => toast.warning('存储空间即将用完')}>警告</Button>
          <Button
            variant="secondary"
            leading={<BellIcon size={15} />}
            onClick={() => toast.info('已删除 3 封邮件', { action: { label: '撤销', onClick: () => toast.success('已恢复') } })}
          >
            可撤销
          </Button>
        </div>
      </MicroCard>

      <MicroCard title="评分" extra={MOOD[stars] || '未评分'}>
        <Rating size="lg" aria-label="这次服务" value={stars} onValueChange={setStars} />
        <Textarea
          rows={2}
          autoResize
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
          placeholder="说说哪里做得好（选填）"
          aria-label="补充说明"
        />
      </MicroCard>

      <MicroCard title="密码逐位确认" extra="对比">
        <PasswordConfirm
          defaultValue="vellen-2026"
          defaultConfirmValue="vellen-2025"
        />
      </MicroCard>

      <MicroCard title="步进数值">
        <div className="u-between">
          <span className="micro-hint">成员席位</span>
          <div style={{ width: 150 }}>
            <NumberInput size="sm" min={1} max={99} suffix="人" value={seats} onChange={setSeats} aria-label="成员席位" />
          </div>
        </div>
        <div className="u-between">
          <span className="micro-hint">超时时间</span>
          <div style={{ width: 150 }}>
            <NumberInput size="sm" min={5} max={120} step={5} suffix="秒" value={timeoutSec} onChange={setTimeoutSec} aria-label="超时时间" />
          </div>
        </div>
      </MicroCard>

      <MicroCard title="AI 思考" extra="流式">
        <Thinking
          status="thinking"
          duration={3.6}
          defaultOpen
          steps={['校对 16 套主题对比度', '合成弥散光晕层次…']}
        />
        <ToolCall name="web_search" summary="vellen-ui tokens" status="success" duration={290} />
        <StreamingText text="已基于语义令牌推导浅深两套配色" streaming cursor="dot" />
      </MicroCard>

      <MicroCard
        title="图片生成"
        extra={
          <Button
            size="xs"
            variant="ghost"
            onClick={() => setAiImgReady((v) => !v)}
          >
            {aiImgReady ? '重播生成' : '查看成图'}
          </Button>
        }
      >
        <ImageGeneration
          status={aiImgReady ? 'ready' : 'generating'}
          src={AI_DEMO_STUDIO_ART}
          aspectRatio="16 / 10"
          progress={aiImgReady ? undefined : 68}
          stage="细化陶瓷釉面…"
          prompt="清晨窗边的手工陶瓷杯"
        />
      </MicroCard>

      <MicroCard title="折叠面板">
        <Accordion
          defaultOpenIds={['faq-1']}
          items={[
            { id: 'faq-1', title: '支持按需引入样式吗？', content: '每个组件都有独立的 CSS 入口，也可以一行引入完整样式表。' },
            { id: 'faq-2', title: '怎么换成品牌色？', content: '覆盖 6 个基础 CSS 变量即可，其余颜色由浏览器自动推导。' },
            { id: 'faq-3', title: '键盘操作完整吗？', content: '支持 Tab、方向键，多层弹窗按 Esc 逐层关闭。' },
          ]}
        />
      </MicroCard>

      <MicroCard
        title="主题色"
        extra={VELLEN_THEMES.find((t) => t.id === theme)?.name}
      >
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
          <ColorPicker size="sm" value={customColor} onChange={setCustomColor} aria-label="自定义点缀色" />
        </div>
      </MicroCard>

      <MicroCard title="图片" extra={THUMBS.find((t) => t.kind === thumb)?.label}>
        <div className="micro-gallery" role="radiogroup" aria-label="选择图片">
          {THUMBS.map((t) => (
            <button
              key={t.kind}
              type="button"
              role="radio"
              aria-checked={thumb === t.kind}
              aria-label={t.label}
              className="micro-gallery__item vl-focusable"
              onClick={() => setThumb(t.kind)}
            >
              <ThumbArt kind={t.kind} />
            </button>
          ))}
        </div>
      </MicroCard>
    </>
  )
}

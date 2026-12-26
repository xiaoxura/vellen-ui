import { useState } from 'react'
import {
  Avatar,
  AvatarGroup,
  Badge,
  Button,
  LiveDot,
  Tag,
  getAvatarInitials,
  toast,
} from 'vellen-ui'
import { CheckCircleIcon, PaletteIcon } from '../../../../src/core/icons'
import { A11yNotes, Demo, DocPage, DocSection, PropsTable, type PropRow } from '../../doc/DocKit'

const BADGE_PROPS: PropRow[] = [
  {
    name: 'variant',
    type: "'default' | 'accent' | 'outline' | 'verified' | 'warning' | 'danger' | 'code'",
    default: "'default'",
    description: '7 种样式：柔和灰底、品牌强调、细描边、通过绿、提醒琥珀、警示红与等宽代码胶囊。',
  },
  {
    name: 'size',
    type: "'sm' | 'md'",
    default: "'md'",
    description: '尺寸档位；sm 适合表格单元格与标题角标。',
  },
]

const LIVE_DOT_PROPS: PropRow[] = [
  {
    name: 'tone',
    type: "'success' | 'accent' | 'warning'",
    default: "'success'",
    description: '圆点色调：在线正常（success）、进行中（accent）或提醒（warning）。',
  },
  {
    name: 'size',
    type: "'sm' | 'md'",
    default: "'sm'",
    description: '圆点直径规格。',
  },
]

export function BadgeDocPage() {
  return (
    <DocPage
      title="Badge & LiveDot 徽标"
      lead="只读胶囊徽标与实时呼吸指示圆点，用于标注状态、版本号或分类计数。"
    >
      <DocSection
        title="变体"
        description="默认均为无边框柔和底色胶囊，仅 outline 保留细边线。"
      >
        <Demo
          code={`<Badge variant="default">默认</Badge>
<Badge variant="accent">进行中</Badge>
<Badge variant="outline">草稿</Badge>
<Badge variant="verified">已完成</Badge>
<Badge variant="warning">待确认</Badge>
<Badge variant="danger">已逾期</Badge>
<Badge variant="code">v0.4.2</Badge>`}
        >
          <Badge variant="default">默认</Badge>
          <Badge variant="accent">进行中</Badge>
          <Badge variant="outline">草稿</Badge>
          <Badge variant="verified">已完成</Badge>
          <Badge variant="warning">待确认</Badge>
          <Badge variant="danger">已逾期</Badge>
          <Badge variant="code">v0.4.2</Badge>
        </Demo>
      </DocSection>

      <DocSection
        title="尺寸与状态点"
        description="支持 sm 与 md 两档尺寸，可内嵌 LiveDot 表达实时在线或同步状态。"
      >
        <Demo
          code={`<Badge size="sm" variant="accent">小号 sm</Badge>
<Badge size="md" variant="accent">标准 md</Badge>
<Badge variant="verified"><LiveDot tone="success" />在线</Badge>
<Badge variant="accent"><LiveDot tone="accent" />同步中</Badge>
<Badge variant="warning"><LiveDot tone="warning" />网络波动</Badge>`}
        >
          <Badge size="sm" variant="default">小号 sm</Badge>
          <Badge size="md" variant="default">标准 md</Badge>
          <Badge variant="verified">
            <LiveDot tone="success" />
            服务在线
          </Badge>
          <Badge variant="accent">
            <LiveDot tone="accent" />
            正在同步
          </Badge>
          <Badge variant="warning">
            <LiveDot tone="warning" />
            网络波动
          </Badge>
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="BadgeProps"
          extendsNote="继承 React.HTMLAttributes<HTMLSpanElement>，支持 ref 转发"
          rows={BADGE_PROPS}
        />
        <PropsTable
          title="LiveDotProps"
          extendsNote="继承 React.HTMLAttributes<HTMLSpanElement>，支持 ref 转发"
          rows={LIVE_DOT_PROPS}
        />
        <A11yNotes
          items={[
            <><code>LiveDot</code> 默认标记 <code>aria-hidden=&quot;true&quot;</code>，请搭配文字一同表达状态；开启系统减弱动效后脉冲波纹会自动静止。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

const TAG_PROPS: PropRow[] = [
  {
    name: 'tone',
    type: "'default' | 'accent' | 'verified' | 'warning' | 'danger'",
    default: "'default'",
    description: '标签色调。',
  },
  {
    name: 'size',
    type: "'sm' | 'md'",
    default: "'md'",
    description: '高度与字号档位。',
  },
  {
    name: 'icon',
    type: 'React.ReactNode',
    description: '左侧小图标。',
  },
  {
    name: 'selected',
    type: 'boolean',
    description: '搭配 onSelect 表示当前筛选激活态，同步更新 aria-pressed。',
  },
  {
    name: 'onSelect',
    type: '() => void',
    description: '传入后渲染独立可点击按钮，支持点选切换。',
  },
  {
    name: 'onClose',
    type: '() => void',
    description: '传入后在末尾显示独立移除按钮，与点选操作互不干扰。',
  },
  {
    name: 'closeLabel',
    type: 'string',
    default: "'移除标签'",
    description: '关闭按钮的无障碍 aria-label。',
  },
]

const INITIAL_TOPICS = ['界面设计', '无边框层次', '大圆角', '浅暗主题']

export function TagDocPage() {
  const [selectedFilters, setSelectedFilters] = useState<string[]>(['design', 'a11y'])
  const [topics, setTopics] = useState<string[]>(INITIAL_TOPICS)

  const toggleFilter = (id: string) => {
    setSelectedFilters((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    )
  }

  return (
    <DocPage
      title="Tag 交互标签"
      lead="支持点击筛选切换与单项关闭移除的交互标签，常用于分类筛选栏与已选词条。"
    >
      <DocSection
        title="色调与尺寸"
        description="提供五种语义色调，以及 sm 与 md 两档尺寸。"
      >
        <Demo
          code={`<Tag tone="default">默认</Tag>
<Tag tone="accent">主题</Tag>
<Tag tone="verified">已核对</Tag>
<Tag tone="warning">待补充</Tag>
<Tag tone="danger">需修改</Tag>
<Tag size="sm">紧凑 sm</Tag>`}
        >
          <Tag tone="default">默认</Tag>
          <Tag tone="accent">主题</Tag>
          <Tag tone="verified">已核对</Tag>
          <Tag tone="warning">待补充</Tag>
          <Tag tone="danger">需修改</Tag>
          <Tag size="sm" tone="accent">紧凑 sm</Tag>
        </Demo>
      </DocSection>

      <DocSection
        title="点选与移除"
        description="第一排点击可多选筛选；第二排点击右侧关闭图标可逐项移除。"
      >
        <Demo
          layout="col"
          code={`<Tag selected={selected} onSelect={() => toggleFilter('design')}>视觉规范</Tag>
<Tag tone="accent" onClose={() => removeTopic(t)}>{t}</Tag>`}
        >
          <div className="u-row" style={{ gap: 8 }}>
            {[
              { id: 'design', label: '视觉规范', icon: <PaletteIcon size={12} /> },
              { id: 'a11y', label: '键盘无障碍', icon: <CheckCircleIcon size={12} /> },
              { id: 'mobile', label: '移动端适配' },
            ].map((f) => (
              <Tag
                key={f.id}
                icon={f.icon}
                selected={selectedFilters.includes(f.id)}
                onSelect={() => toggleFilter(f.id)}
              >
                {f.label}
              </Tag>
            ))}
          </div>

          <div className="u-row" style={{ gap: 8 }}>
            {topics.map((t) => (
              <Tag
                key={t}
                tone="accent"
                closeLabel={`移除 ${t}`}
                onClose={() => {
                  setTopics((prev) => prev.filter((x) => x !== t))
                  toast.info(`已移除：${t}`)
                }}
              >
                {t}
              </Tag>
            ))}
            {topics.length < INITIAL_TOPICS.length && (
              <Button size="xs" variant="ghost" onClick={() => setTopics(INITIAL_TOPICS)}>
                恢复全部
              </Button>
            )}
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="TagProps"
          extendsNote="继承 React.HTMLAttributes<HTMLSpanElement>，支持 ref 转发"
          rows={TAG_PROPS}
        />
        <A11yNotes
          items={[
            <>同时传入 <code>onSelect</code> 与 <code>onClose</code> 时，点选按钮与关闭按钮作为平级兄弟节点渲染，互不嵌套且键盘回车完全隔离。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

const AVATAR_PROPS: PropRow[] = [
  {
    name: 'name',
    type: 'string',
    required: true,
    description: '用户或团队名称；未传图片或图片加载失败时自动提取中文首字或英文双首字母作为缩写。',
  },
  {
    name: 'src',
    type: 'string',
    description: '头像图片地址；失效时自动隐藏破损图片并回退为文字缩写。',
  },
  {
    name: 'size',
    type: "'sm' | 'md' | 'lg' | 'xl'",
    default: "'md'",
    description: '头像直径规格（26 / 32 / 40 / 52px）。',
  },
]

const AVATAR_GROUP_PROPS: PropRow[] = [
  {
    name: 'max',
    type: 'number',
    description: '最多展开显示的头像数，超出部分自动收敛为 "+N"。',
  },
  {
    name: 'size',
    type: "'sm' | 'md' | 'lg' | 'xl'",
    description: '统一指定组内子头像的尺寸。',
  },
]

const INLINE_SVG_AVATAR =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#1F6E58"/><circle cx="32" cy="24" r="11" fill="#EDF4F0"/><path d="M14 56c3-11 11-16 18-16s15 5 18 16" fill="#EDF4F0"/></svg>',
  )

export function AvatarDocPage() {
  return (
    <DocPage
      title="Avatar & AvatarGroup 头像"
      lead="自动提取中英文首字缩写的圆形头像与叠放头像组，图片加载失败时平滑回退为文字缩写，不会露出裂图图标。"
    >
      <DocSection
        title="尺寸与缩写"
        description="提供 sm、md、lg、xl 四档直径，中文自动取首字，英文双词取首字母组合。"
      >
        <Demo
          code={`<Avatar size="sm" name="林知微" />
<Avatar size="md" name="Ada Lovelace" />
<Avatar size="lg" name="陈思远" src={avatarUrl} />
<Avatar size="xl" name="Vellen Studio" />`}
        >
          <Avatar size="sm" name="林知微" />
          <Avatar size="md" name="Ada Lovelace" />
          <Avatar size="lg" name="陈思远" src={INLINE_SVG_AVATAR} />
          <Avatar size="xl" name="Vellen Studio" />
          <Badge variant="code">
            getAvatarInitials(&quot;林知微&quot;) = &quot;{getAvatarInitials('林知微')}&quot;
          </Badge>
        </Demo>
      </DocSection>

      <DocSection
        title="头像组"
        description="通过 AvatarGroup 实现协作者头像叠放，设置 max 可将超出人数折叠为 +N。"
      >
        <Demo
          code={`<AvatarGroup size="sm" max={3}>...</AvatarGroup>
<AvatarGroup size="md" max={3}>...</AvatarGroup>
<AvatarGroup size="lg" max={4}>...</AvatarGroup>`}
        >
          <AvatarGroup size="sm" max={3}>
            <Avatar name="林知微" src={INLINE_SVG_AVATAR} />
            <Avatar name="周明轩" />
            <Avatar name="Ada Lovelace" />
            <Avatar name="陈思远" />
            <Avatar name="沈清秋" />
          </AvatarGroup>

          <AvatarGroup size="md" max={3}>
            <Avatar name="林知微" src={INLINE_SVG_AVATAR} />
            <Avatar name="周明轩" />
            <Avatar name="Ada Lovelace" />
            <Avatar name="陈思远" />
            <Avatar name="沈清秋" />
          </AvatarGroup>

          <AvatarGroup size="lg" max={4}>
            <Avatar name="林知微" src={INLINE_SVG_AVATAR} />
            <Avatar name="周明轩" />
            <Avatar name="Ada Lovelace" />
            <Avatar name="陈思远" />
            <Avatar name="沈清秋" />
          </AvatarGroup>
        </Demo>
      </DocSection>

      <DocSection
        title="加载失败回退"
        description="图片地址失效时自动回退为姓名首字缩写，空姓名则兜底显示问号。"
      >
        <Demo code={`<Avatar name="沈清秋" src="data:image/gif;base64,invalid" />`}>
          <Avatar name="沈清秋" src="data:image/gif;base64,invalid" />
          <Avatar name="" />
          <span className="u-muted">左：失效图片回退为「沈」；右：空名称显示「?」</span>
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="AvatarProps"
          extendsNote="继承 React.HTMLAttributes<HTMLSpanElement>，支持 ref 转发"
          rows={AVATAR_PROPS}
        />
        <PropsTable
          title="AvatarGroupProps"
          extendsNote="继承 React.HTMLAttributes<HTMLDivElement>，支持 ref 转发"
          rows={AVATAR_GROUP_PROPS}
        />
        <A11yNotes
          items={[
            <>图片有效时由 <code>&lt;img alt=&#123;name&#125;&gt;</code> 提供名称；回退为文字缩写时外层保留 <code>role=&quot;img&quot; aria-label=&#123;name&#125;</code> 完整姓名。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

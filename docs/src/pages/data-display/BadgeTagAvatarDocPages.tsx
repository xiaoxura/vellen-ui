import { useState } from 'react'
import {
  Avatar,
  AvatarGroup,
  Badge,
  Button,
  Card,
  CardContent,
  LiveDot,
  Segmented,
  Tag,
  getAvatarInitials,
  type AvatarSize,
  type BadgeSize,
  type TagSize,
  toast,
} from 'vellen-ui'
import { CheckCircleIcon, PaletteIcon } from '../../../../src/core/icons'
import { A11yNotes, Demo, DocPage, DocSection, PropsTable, type PropRow } from '../../doc/DocKit'

const BADGE_PROPS: PropRow[] = [
  {
    name: 'variant',
    type: "'default' | 'accent' | 'outline' | 'verified' | 'warning' | 'danger' | 'code'",
    default: "'default'",
    description: '7 种语义变体：中性灰、强调色、细描边、验证通过绿、告警琥珀、危险红与 Maple Mono 等宽代码胶囊。',
  },
  {
    name: 'size',
    type: "'sm' | 'md'",
    default: "'md'",
    description: '徽标尺寸；sm 专为高密表格行内、侧栏计数器与必填角标优化。',
  },
]

const LIVE_DOT_PROPS: PropRow[] = [
  {
    name: 'tone',
    type: "'success' | 'accent' | 'warning'",
    default: "'success'",
    description: '脉冲状态点色调：在线正常（success）、同步进行中（accent）或亚健康降级（warning）。',
  },
  {
    name: 'size',
    type: "'sm' | 'md'",
    default: "'sm'",
    description: '圆点直径规格。',
  },
]

export function BadgeDocPage() {
  const [size, setSize] = useState<BadgeSize>('md')

  return (
    <DocPage
      title="Badge & LiveDot 徽标"
      subtitle="Badge · LiveDot"
      lead="只读紧凑状态胶囊与实时脉冲呼吸指示点。所有状态底色（verified-soft / warning-soft / danger-soft）均由 color-mix() 随当前浅暗画布自动调和，绝不刺眼。"
      importCode="import { Badge, LiveDot } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/badge.css"
    >
      <DocSection
        title="7 种语义变体、双档尺寸与 LiveDot 组合"
        description="需要点击选择或关闭移除时请使用 Tag；纯状态标注、版本号与计数器请使用 Badge。"
      >
        <Demo
          layout="col"
          controls={
            <div className="u-between" style={{ width: '100%' }}>
              <span className="u-label">切换徽标尺寸（size）</span>
              <Segmented
                size="sm"
                aria-label="Badge 尺寸"
                value={size}
                onChange={setSize}
                options={[
                  { value: 'sm', label: '紧凑 sm' },
                  { value: 'md', label: '标准 md' },
                ]}
              />
            </div>
          }
          code={`<Badge size="${size}" variant="verified"><LiveDot tone="success" />节点在线</Badge>
<Badge size="${size}" variant="accent"><LiveDot tone="accent" />正在同步</Badge>
<Badge size="${size}" variant="code">v0.1.0</Badge>`}
        >
          <div className="u-row">
            <Badge size={size} variant="default">默认 default</Badge>
            <Badge size={size} variant="accent">强调 accent</Badge>
            <Badge size={size} variant="outline">描边 outline</Badge>
            <Badge size={size} variant="verified">已验证 verified</Badge>
            <Badge size={size} variant="warning">预警 warning</Badge>
            <Badge size={size} variant="danger">阻断 danger</Badge>
            <Badge size={size} variant="code">sha256:faf9138</Badge>
          </div>

          <div className="u-row">
            <Badge size={size} variant="verified">
              <LiveDot tone="success" />
              主集群健康
            </Badge>
            <Badge size={size} variant="accent">
              <LiveDot tone="accent" />
              增量索引构建中
            </Badge>
            <Badge size={size} variant="warning">
              <LiveDot tone="warning" />
              备节点高延迟
            </Badge>
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API 参考">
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
            <><code>LiveDot</code> 默认标记 <code>aria-hidden=&quot;true&quot;</code>，请始终搭配可视文字（如「节点在线」）表达状态，切勿仅靠单一颜色圆点传递关键告警；减弱动效模式下外圈扩散波纹自动静止。</>,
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
    description: '标签语义色调。',
  },
  {
    name: 'size',
    type: "'sm' | 'md'",
    default: "'md'",
    description: '标签高度与字号档位。',
  },
  {
    name: 'icon',
    type: 'React.ReactNode',
    description: '前置小图标槽位。',
  },
  {
    name: 'selected',
    type: 'boolean',
    description: '与 onSelect 配合表示筛选器标签的当前激活态（自动高亮描边并同步 aria-pressed）。',
  },
  {
    name: 'onSelect',
    type: '() => void',
    description: '传入后在标签内渲染独立的原生 <button type="button" className="vl-tag__action"> 筛选触发器（与关闭按钮平级兄弟节点，避免交互角色嵌套）。',
  },
  {
    name: 'onClose',
    type: '() => void',
    description: '传入后在末尾渲染独立的 <button type="button" className="vl-tag__close"> 移除按钮，与 onSelect 在点击和键盘 Enter/Space 下完全隔离互不串扰。',
  },
  {
    name: 'closeLabel',
    type: 'string',
    default: "'移除标签'",
    description: '关闭按钮的无障碍 aria-label。',
  },
]

const INITIAL_TOPICS = ['零运行时依赖', '@layer components', '物理弹簧', '16 套纸墨主题']

export function TagDocPage() {
  const [size, setSize] = useState<TagSize>('md')
  const [selectedFilters, setSelectedFilters] = useState<string[]>(['p0', 'a11y'])
  const [topics, setTopics] = useState<string[]>(INITIAL_TOPICS)

  const toggleFilter = (id: string) => {
    setSelectedFilters((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    )
  }

  return (
    <DocPage
      title="Tag 交互标签"
      subtitle="Tag"
      lead="支持前置图标、多选过滤切换（selected + onSelect）与单项关闭移除（onClose）的交互式胶囊标签。广泛用于筛选工具栏、多选分类及 Combobox 已选令牌。"
      importCode="import { Tag } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/tag.css"
    >
      <DocSection
        title="多选过滤胶囊与可移除标签列表"
        description="点击第一排筛选标签切换选中态；点击第二排右侧关闭图标移除条目。"
      >
        <Demo
          layout="col"
          controls={
            <div className="u-between" style={{ width: '100%' }}>
              <Segmented
                size="sm"
                aria-label="Tag 尺寸"
                value={size}
                onChange={setSize}
                options={[
                  { value: 'sm', label: '小号 sm' },
                  { value: 'md', label: '标准 md' },
                ]}
              />
              {topics.length < INITIAL_TOPICS.length && (
                <Button size="xs" variant="ghost" onClick={() => setTopics(INITIAL_TOPICS)}>
                  恢复全部标签
                </Button>
              )}
            </div>
          }
          code={`<Tag
  size="${size}"
  icon={<CheckCircleIcon size={12} />}
  selected={selected}
  onSelect={() => toggleFilter('a11y')}
>
  WCAG AA 已核验
</Tag>
<Tag size="${size}" tone="accent" onClose={() => removeTopic(t)}>{t}</Tag>`}
        >
          <div className="u-stack-sm">
            <span className="u-label">1. 多选筛选栏（onSelect + selected）：</span>
            <div className="u-row" style={{ gap: 6 }}>
              {[
                { id: 'p0', label: '核心重构组件', icon: <PaletteIcon size={12} /> },
                { id: 'a11y', label: 'WCAG AA 已核验', icon: <CheckCircleIcon size={12} /> },
                { id: 'overlay', label: '接入 overlayStack' },
              ].map((f) => (
                <Tag
                  key={f.id}
                  size={size}
                  icon={f.icon}
                  selected={selectedFilters.includes(f.id)}
                  onSelect={() => toggleFilter(f.id)}
                >
                  {f.label}
                </Tag>
              ))}
            </div>
          </div>

          <div className="u-stack-sm">
            <span className="u-label">2. 可移除专题词条（onClose + 五种色调）：</span>
            <div className="u-row" style={{ gap: 6 }}>
              {topics.map((t) => (
                <Tag
                  key={t}
                  size={size}
                  tone="accent"
                  closeLabel={`移除 ${t}`}
                  onClose={() => {
                    setTopics((prev) => prev.filter((x) => x !== t))
                    toast.info(`已移除标签：${t}`)
                  }}
                >
                  {t}
                </Tag>
              ))}
              <Tag size={size} tone="verified">verified</Tag>
              <Tag size={size} tone="warning">warning</Tag>
              <Tag size={size} tone="danger">danger</Tag>
            </div>
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API 参考">
        <PropsTable
          title="TagProps"
          extendsNote="继承 React.HTMLAttributes<HTMLSpanElement>，支持 ref 转发"
          rows={TAG_PROPS}
        />
        <A11yNotes
          items={[
            <>外层 <code>&lt;span&gt;</code> 始终作为非交互容器承载 <code>ref</code> 与 <code>data-selected</code>：传入 <code>onSelect</code> 时内部渲染独立的原生 <code>&lt;button type=&quot;button&quot;&gt;</code> 并维护 <code>aria-pressed</code>，与 <code>onClose</code> 关闭按钮作为平级兄弟节点彻底隔离，杜绝交互角色嵌套，同时组合透传原生 <code>onClick</code> / <code>onKeyDown</code> 并尊重 <code>e.preventDefault()</code>。</>,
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
    description: '用户或实体名称；在未传 src 或远程图片加载失败（onError）时自动提取中文首字或英文双首字母作为缩写回退，并作为 img alt。',
  },
  {
    name: 'src',
    type: 'string',
    description: '可选图片 URL；当 URL 失效触发 onError 时自动隐藏裂图并优雅降级回首字缩写，更换新 src 后自动重试。',
  },
  {
    name: 'size',
    type: "'sm' | 'md' | 'lg' | 'xl'",
    default: "'md'",
    description: '头像直径规格（26px / 32px / 40px / 52px）。',
  },
]

const AVATAR_GROUP_PROPS: PropRow[] = [
  {
    name: 'max',
    type: 'number',
    description: '最多展开显示的头像个数；超出部分自动截断并在末尾生成同尺寸 "+N" 溢出计数头像。',
  },
  {
    name: 'size',
    type: "'sm' | 'md' | 'lg' | 'xl'",
    description: '统一注入组内未显式指定 size 的子 Avatar 尺寸。',
  },
]

const INLINE_SVG_AVATAR =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#1F6E58"/><circle cx="32" cy="24" r="11" fill="#EDF4F0"/><path d="M14 56c3-11 11-16 18-16s15 5 18 16" fill="#EDF4F0"/></svg>',
  )

export function AvatarDocPage() {
  const [groupSize, setGroupSize] = useState<AvatarSize>('md')
  const [maxCount, setMaxCount] = useState<number>(3)

  return (
    <DocPage
      title="Avatar & AvatarGroup 头像"
      subtitle="Avatar · AvatarGroup"
      lead="智能识别中英文姓名的纸墨圆形头像与叠放协作者组。内置图片加载失败（onError）自动回退首字缩写机制与 AvatarGroup 的 max 溢出 +N 折叠，彻底消灭浏览器裂图图标。"
      importCode="import { Avatar, AvatarGroup, getAvatarInitials } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/avatar.css"
    >
      <DocSection
        title="四档尺寸、图片与中英文缩写提取"
        description="中文姓名提取首个有效汉字（如『林知微』→『林』），英文双词提取双首字母（如『Ada Lovelace』→『AL』）。"
      >
        <Demo
          code={`<Avatar size="sm" name="林知微" />
<Avatar size="md" name="Ada Lovelace" />
<Avatar size="lg" name="陈思远" src={avatarUrl} />
<Avatar size="xl" name="Vellen Core" />`}
        >
          <Avatar size="sm" name="林知微" />
          <Avatar size="md" name="Ada Lovelace" />
          <Avatar size="lg" name="陈思远" src={INLINE_SVG_AVATAR} />
          <Avatar size="xl" name="Vellen Core" />
          <Badge variant="code">
            getAvatarInitials(&quot;林知微&quot;) = &quot;{getAvatarInitials('林知微')}&quot;
          </Badge>
        </Demo>
      </DocSection>

      <DocSection
        title="AvatarGroup 叠放与 max 溢出折叠（+N）"
        description="每个叠放头像外圈带 2px --vl-avatar-ring（默认取 --vl-bg，置于托盘内可覆盖为 --vl-surface），传入 max 自动归并超额协作者。"
      >
        <Demo
          layout="col"
          controls={
            <div className="u-between" style={{ width: '100%' }}>
              <Segmented
                size="sm"
                aria-label="头像组尺寸"
                value={groupSize}
                onChange={setGroupSize}
                options={[
                  { value: 'sm', label: 'sm' },
                  { value: 'md', label: 'md' },
                  { value: 'lg', label: 'lg' },
                ]}
              />
              <Segmented
                size="sm"
                aria-label="最大展示数"
                value={String(maxCount) as '2' | '3' | '5'}
                onChange={(v) => setMaxCount(Number(v))}
                options={[
                  { value: '2', label: 'max=2' },
                  { value: '3', label: 'max=3' },
                  { value: '5', label: 'max=5' },
                ]}
              />
            </div>
          }
          code={`<AvatarGroup size="${groupSize}" max={${maxCount}}>
  <Avatar name="林知微" src={avatarUrl} />
  <Avatar name="周明轩" />
  <Avatar name="Ada Lovelace" />
  <Avatar name="陈思远" />
  <Avatar name="Ken Thompson" />
</AvatarGroup>`}
        >
          <Card style={{ maxWidth: 'min(100%, 460px)' }}>
            <CardContent className="u-between">
              <div>
                <div style={{ fontWeight: 600, fontSize: 13.5 }}>v0.2 发版评审委员会</div>
                <span className="u-muted">共 5 位维护者已签署批准</span>
              </div>
              <AvatarGroup size={groupSize} max={maxCount}>
                <Avatar name="林知微" src={INLINE_SVG_AVATAR} />
                <Avatar name="周明轩" />
                <Avatar name="Ada Lovelace" />
                <Avatar name="陈思远" />
                <Avatar name="Ken Thompson" />
              </AvatarGroup>
            </CardContent>
          </Card>
        </Demo>
      </DocSection>

      <DocSection
        title="边界状态：无效图片源自动零裂图回退"
        description="下方头像传入了损坏的图片数据 URI，触发 img onError 后无缝回退为清晰的首字缩写，既不裸露破损图片框也不产生网络 404 噪音。"
      >
        <Demo code={`<Avatar name="沈清秋" src="data:image/gif;base64,invalid" />`}>
          <Avatar name="沈清秋" src="data:image/gif;base64,invalid" />
          <Avatar name="" />
          <span className="u-muted">
            左：损坏图片自动触发 onError 回退「沈」；右：空字符串 name 安全兜底为「?」
          </span>
        </Demo>
      </DocSection>

      <DocSection title="API 参考">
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
            <>有有效图片时内部 <code>&lt;img alt=&#123;name&#125;&gt;</code> 暴露可访问名称；回退为缩写文字时外层 <code>&lt;span role=&quot;img&quot; aria-label=&#123;name&#125;&gt;</code> 依然保留完整姓名而非单个截断汉字。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

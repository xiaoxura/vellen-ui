import { useState } from 'react'
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  DescriptionList,
  Group,
  Row,
  Segmented,
  Select,
  Switch,
  type CardPadding,
  type CardVariant,
  toast,
} from 'vellen-ui'
import { PaletteIcon } from '../../../../src/core/icons'
import { A11yNotes, Demo, DocPage, DocSection, PropsTable, type PropRow } from '../../doc/DocKit'

const CARD_PROPS: PropRow[] = [
  {
    name: 'variant',
    type: "'default' | 'surface' | 'elevated'",
    default: "'default'",
    description: '表面层次：纯纸面微阴影（default）、次级灰底（surface）或抬升浮起表面（elevated）。',
  },
  {
    name: 'padding',
    type: "'default' | 'sm' | 'none'",
    default: "'default'",
    description: '内容区间距规格；内嵌满宽 Table、Group 或图片封面时使用 padding="none" 可实现零缝隙贴边。',
  },
  {
    name: 'interactive',
    type: 'boolean',
    default: 'false',
    description: '开启悬停上浮阴影与焦点环反馈，适合整卡可点击的导航卡片或模板卡。',
  },
]

export function CardDocPage() {
  const [variant, setVariant] = useState<CardVariant>('default')
  const [padding, setPadding] = useState<CardPadding>('default')

  return (
    <DocPage
      title="Card 复合卡片"
      subtitle="Card · Header · Content · Footer"
      lead="承载独立信息单元的纸面容器。升级后配备极克制的微物理纸张阴影（--vl-shadow-card）与随密度自动伸缩的内边距令牌（--vl-pad-card），在白底画布与次级托盘上皆具清晰边界。"
      importCode="import { Card, CardHeader, CardContent, CardFooter } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/card.css"
    >
      <DocSection
        title="三种表面层级与内边距控制"
        description="点击下方底色按钮切换『托盘 surface / 画布 bg』，直观检验微物理纸张阴影在纯白画布上的分层质感。"
      >
        <Demo
          layout="block"
          defaultBg="bg"
          controls={
            <div className="u-between" style={{ width: '100%' }}>
              <Segmented
                size="sm"
                aria-label="卡片变体"
                value={variant}
                onChange={setVariant}
                options={[
                  { value: 'default', label: 'default' },
                  { value: 'surface', label: 'surface' },
                  { value: 'elevated', label: 'elevated' },
                ]}
              />
              <Segmented
                size="sm"
                aria-label="内边距规格"
                value={padding}
                onChange={setPadding}
                options={[
                  { value: 'default', label: 'padding: default' },
                  { value: 'sm', label: 'padding: sm' },
                  { value: 'none', label: 'padding: none' },
                ]}
              />
            </div>
          }
          code={`<Card variant="${variant}" padding="${padding}">
  <CardHeader>...</CardHeader>
  <CardContent>...</CardContent>
  <CardFooter>...</CardFooter>
</Card>`}
        >
          <Card variant={variant} padding={padding} style={{ maxWidth: 'min(100%, 480px)' }}>
            <CardHeader>
              <div className="u-between">
                <strong>边缘缓存节点 · ap-east-1</strong>
                <Badge size="sm" variant="verified">
                  命中率 98.4%
                </Badge>
              </div>
            </CardHeader>
            <CardContent style={padding === 'none' ? { padding: 16 } : undefined}>
              <span className="u-muted">
                静态 CSS 分包与字体切片均已开启 Immutable 长效指纹缓存，回源带宽较上周期下降 61%。
              </span>
            </CardContent>
            <CardFooter className="u-between">
              <span className="vl-mono u-muted" style={{ fontSize: 12 }}>
                TTL: 31536000s
              </span>
              <Button size="xs" variant="secondary" onClick={() => toast.info('已触发边缘预热')}>
                刷新预热
              </Button>
            </CardFooter>
          </Card>
        </Demo>
      </DocSection>

      <DocSection
        title="可交互悬停卡片（interactive）"
        description="开启 interactive 后在桌面悬停时呈现物理弹簧微浮起，适合工作区入口或场景模板列表。"
      >
        <Demo layout="block">
          <div className="u-grid-2">
            {[
              { title: '高密运维控制台模板', tag: 'compact · 36px', desc: '预设源码冷灰主题与紧凑表格间距' },
              { title: '长文数字刊物模板', tag: 'comfortable · 42px', desc: '预设印刷米纸主题与衬线大标题' },
            ].map((item) => (
              <Card
                key={item.title}
                interactive
                tabIndex={0}
                role="button"
                className="vl-focusable"
                onClick={() => toast.success(`已预览模板：${item.title}`)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    toast.success(`已预览模板：${item.title}`)
                  }
                }}
              >
                <CardContent className="u-stack-sm">
                  <div className="u-between">
                    <strong>{item.title}</strong>
                    <Badge size="sm" variant="code">
                      {item.tag}
                    </Badge>
                  </div>
                  <span className="u-muted">{item.desc}</span>
                </CardContent>
              </Card>
            ))}
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API 参考">
        <PropsTable
          title="CardProps（CardHeader / CardContent / CardFooter 继承 HTMLAttributes<HTMLDivElement> 并支持 ref）"
          extendsNote="继承 React.HTMLAttributes<HTMLDivElement>，支持 ref 转发"
          rows={CARD_PROPS}
        />
        <A11yNotes
          items={[
            <>当整张卡片承担点击动作时，建议搭配 <code>interactive tabIndex=&#123;0&#125; role=&quot;button&quot; className=&quot;vl-focusable&quot;</code> 并同时处理 <code>Enter</code> / <code>Space</code> 键盘激活，或将卡片内主标题渲染为语义化链接。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

const ROW_PROPS: PropRow[] = [
  {
    name: 'label',
    type: 'React.ReactNode',
    required: true,
    description: '设置行左侧主标题。',
  },
  {
    name: 'description',
    type: 'React.ReactNode',
    description: '主标题下方的辅助说明文字。',
  },
  {
    name: 'leading',
    type: 'React.ReactNode',
    description: '行首图标、Avatar 或状态圆点槽位。',
  },
  {
    name: 'control',
    type: 'React.ReactNode',
    description: '行尾操作控件槽位（常放 Switch、Select、Button 或 Badge）。',
  },
  {
    name: 'onClick',
    type: 'React.MouseEventHandler<HTMLDivElement>',
    description: '传入后整行自动获得悬停高亮与键盘可点击焦点支持。',
  },
]

export function GroupDocPage() {
  const [autoLock, setAutoLock] = useState(true)
  const [channel, setChannel] = useState('stable')

  return (
    <DocPage
      title="Group & Row 设置分组"
      subtitle="Group · Row"
      lead="经典桌面偏好设置风格的圆角分组列表。自动管理相邻行之间的 1px 内缩发丝线与首尾圆角裁切，行内边距随全局双密度（--vl-row-pad）平滑伸缩。"
      importCode="import { Group, Row } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/group.css"
    >
      <DocSection
        title="组合设置面板实测"
        description="支持混合放置前置图标、双行描述、下拉框、开关以及整行点击动作。"
      >
        <Demo
          layout="block"
          code={`<Group>
  <Row
    leading={<PaletteIcon size={16} />}
    label="更新订阅通道"
    description="决定自动拉取正式版还是每日预构建包"
    control={<Select size="sm" value={channel} onValueChange={setChannel} options={...} />}
  />
  <Row
    label="闲置 15 分钟自动锁定私钥会话"
    control={<Switch checked={autoLock} onCheckedChange={setAutoLock} aria-label="自动锁定签名会话" />}
    onClick={() => setAutoLock((v) => !v)}
  />
</Group>`}
        >
          <div style={{ maxWidth: 'min(100%, 560px)' }}>
            <Group>
              <Row
                leading={<PaletteIcon size={16} />}
                label="构建工具链订阅通道"
                description="切换后将在下一次守护进程重启时拉取对应二进制包"
                control={
                  <div style={{ width: 150 }}>
                    <Select
                      size="sm"
                      value={channel}
                      onValueChange={setChannel}
                      options={[
                        { value: 'stable', label: 'Stable 稳定通道' },
                        { value: 'rc', label: 'RC 候选通道' },
                      ]}
                    />
                  </div>
                }
              />
              <Row
                label="闲置 15 分钟自动锁定签名会话"
                description="锁定后重新执行本地 S3 推送需再次验证硬件密钥"
                control={
                  <Switch
                    checked={autoLock}
                    onCheckedChange={setAutoLock}
                    aria-label="自动锁定签名会话"
                  />
                }
                onClick={() => setAutoLock((v) => !v)}
              />
              <Row
                label="清理本地构建增量缓存"
                description="当前已占用 384 MB 磁盘空间"
                control={
                  <Button
                    size="xs"
                    variant="outline"
                    onClick={() => toast.success('已释放 384 MB 增量缓存')}
                  >
                    立即清理
                  </Button>
                }
              />
            </Group>
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API 参考">
        <PropsTable
          title="RowProps（Group 继承 React.HTMLAttributes<HTMLDivElement> 并支持 ref）"
          extendsNote="继承 React.HTMLAttributes<HTMLDivElement>，支持 ref 转发"
          rows={ROW_PROPS}
        />
        <A11yNotes
          items={[
            <>当向 <code>Row</code> 传入 <code>onClick</code> 时自动赋予 <code>role=&quot;button&quot; tabIndex=0</code>，同时在点击与键盘 <code>Enter</code> / <code>Space</code> 下自动识别并隔离 <code>control</code> 槽位内的嵌套交互控件（按钮、开关、选择器），避免双重触发。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

const DESC_LIST_PROPS: PropRow[] = [
  {
    name: 'items',
    type: 'readonly DescriptionItem[]',
    required: true,
    description: '键值元数据项数组，每项为 { label: ReactNode, value: ReactNode }。',
  },
  {
    name: 'columns',
    type: '1 | 2 | 3',
    default: '2',
    description: '桌面端网格列数（窄屏视口下自动响应式折行降级为单列）。',
  },
  {
    name: 'variant',
    type: "'bordered' | 'plain'",
    default: "'bordered'",
    description: '视觉样式：带 1px 单元格网格线的工程账票式（bordered）或无边框极简阅读式（plain）。',
  },
  {
    name: 'className',
    type: 'string',
    description: '外层 <dl> 元素附加类名。',
  },
]

export function DescriptionListDocPage() {
  const [columns, setColumns] = useState<1 | 2 | 3>(2)
  const [variant, setVariant] = useState<'bordered' | 'plain'>('bordered')

  return (
    <DocPage
      title="DescriptionList 描述列表"
      subtitle="DescriptionList"
      lead="基于原生语义化 <dl> / <dt> / <dd> 构建的键值元数据账票。非常适合展示构建签名摘要、订单审计凭证、服务器节点配置等结构化只读详情。"
      importCode="import { DescriptionList } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/description-list.css"
    >
      <DocSection
        title="列数与描边网格切换"
        description="bordered 变体拥有类似精密技术说明书的格线质感；plain 变体适合嵌入已带边框的 Card 或 Drawer 内。"
      >
        <Demo
          layout="block"
          controls={
            <div className="u-between" style={{ width: '100%' }}>
              <Segmented
                size="sm"
                aria-label="网格样式"
                value={variant}
                onChange={setVariant}
                options={[
                  { value: 'bordered', label: '网格线 bordered' },
                  { value: 'plain', label: '无框线 plain' },
                ]}
              />
              <Segmented
                size="sm"
                aria-label="列数"
                value={String(columns) as '1' | '2' | '3'}
                onChange={(v) => setColumns(Number(v) as 1 | 2 | 3)}
                options={[
                  { value: '1', label: '1 列' },
                  { value: '2', label: '2 列' },
                  { value: '3', label: '3 列' },
                ]}
              />
            </div>
          }
          code={`<DescriptionList
  columns={${columns}}
  variant="${variant}"
  items={[
    { label: '制品版本', value: <Badge variant="code">v0.1.0</Badge> },
    { label: '提交哈希', value: <code className="vl-mono">faf9138</code> },
    ...
  ]}
/>`}
        >
          <DescriptionList
            columns={columns}
            variant={variant}
            items={[
              { label: '包名与版本', value: <code className="vl-mono">vellen-ui@0.1.0</code> },
              { label: 'Git 提交指纹', value: <code className="vl-mono">faf9138 (clean)</code> },
              { label: '运行时依赖数', value: <Badge size="sm" variant="verified">0 Dependencies</Badge> },
              { label: 'CSS 层叠隔离', value: <code className="vl-mono">@layer components</code> },
              { label: '目标引擎', value: 'React >= 18 · ES2022 + CJS' },
              { label: '单测覆盖门禁', value: '20 套套件 · 全量断言通过' },
            ]}
          />
        </Demo>
      </DocSection>

      <DocSection title="API 参考">
        <PropsTable
          title="DescriptionListProps（DescriptionItem 为 { label, value }）"
          extendsNote="继承 React.HTMLAttributes<HTMLDListElement>，支持 ref 转发至 <dl>"
          rows={DESC_LIST_PROPS}
        />
        <A11yNotes
          items={[
            <>严格采用原生 <code>&lt;dl&gt;</code>、<code>&lt;dt&gt;</code> 与 <code>&lt;dd&gt;</code> 描述列表标签对，屏幕阅读器能精准关联每一组字段名与字段值。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

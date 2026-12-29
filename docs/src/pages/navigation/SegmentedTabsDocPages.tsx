import { useState } from 'react'
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CodeBlock,
  DescriptionList,
  Segmented,
  Tabs,
  toast,
} from 'vellen-ui'
import { A11yNotes, Demo, DocPage, DocSection, PropsTable, type PropRow } from '../../doc/DocKit'

const SEGMENTED_PROPS: PropRow[] = [
  {
    name: 'options',
    type: 'readonly SegmentedOption<T>[]',
    required: true,
    description: '分段项列表（每项含 value、label 与可选 disabled）。',
  },
  {
    name: 'value',
    type: 'T',
    description: '受控当前激活值。',
  },
  {
    name: 'defaultValue',
    type: 'T',
    description: '非受控初始激活值（默认选中首个可用项）。',
  },
  {
    name: 'onChange',
    type: '(value: T) => void',
    description: '切换分段时的回调。',
  },
  {
    name: 'size',
    type: "'sm' | 'md'",
    default: "'md'",
    description: '高度尺寸档位（32 / 40px）。',
  },
  {
    name: 'block',
    type: 'boolean',
    default: 'false',
    description: '是否等分撑满父容器整行宽度。',
  },
  {
    name: 'className',
    type: 'string',
    description: '外层容器附加类名。',
  },
  {
    name: 'aria-label',
    type: 'string',
    description: '分段组的无障碍名称。',
  },
]

export function SegmentedDocPage() {
  const [period, setPeriod] = useState<'day' | 'week' | 'month'>('week')
  const [layoutMode, setLayoutMode] = useState<'grid' | 'list' | 'board'>('grid')

  return (
    <DocPage
      title="Segmented 分段控制"
      lead="用于同层视图或时间周期切换的分段控制器，采用柔和无框浅灰底槽与亮白浮起滑块。"
    >
      <DocSection
        title="尺寸"
        description="提供 sm 与 md 两档高度，点击或使用左右方向键即可平滑移动白色滑块。"
      >
        <Demo
          code={`<Segmented
  size="sm"
  defaultValue="week"
  options={[{ value: 'day', label: '日' }, { value: 'week', label: '周' }, { value: 'month', label: '月' }]}
/>
<Segmented
  size="md"
  value={period}
  onChange={setPeriod}
  options={[{ value: 'day', label: '按日' }, { value: 'week', label: '按周' }, { value: 'month', label: '按月' }]}
/>`}
        >
          <Segmented
            aria-label="小号周期切换"
            size="sm"
            value={period}
            onChange={setPeriod}
            options={[
              { value: 'day', label: '按日 (sm)' },
              { value: 'week', label: '按周' },
              { value: 'month', label: '按月' },
            ]}
          />
          <Segmented
            aria-label="标准周期切换"
            size="md"
            value={period}
            onChange={setPeriod}
            options={[
              { value: 'day', label: '按日 (md)' },
              { value: 'week', label: '按周' },
              { value: 'month', label: '按月' },
            ]}
          />
        </Demo>
      </DocSection>

      <DocSection
        title="满宽与禁用"
        description="开启 block 后各分段自动等分撑满容器宽度，单个选项可通过 disabled 置灰。"
      >
        <Demo
          layout="col"
          code={`<Segmented
  block
  value={layoutMode}
  onChange={setLayoutMode}
  options={[
    { value: 'grid', label: '卡片视图' },
    { value: 'list', label: '列表视图' },
    { value: 'board', label: '看板视图' },
    { value: 'gantt', label: '甘特图（即将开放）', disabled: true },
  ]}
/>`}
        >
          <div style={{ width: '100%', maxWidth: 480 }}>
            <Segmented
              aria-label="视图布局"
              block
              value={layoutMode}
              onChange={(v) => setLayoutMode(v as 'grid' | 'list' | 'board')}
              options={[
                { value: 'grid', label: '卡片视图' },
                { value: 'list', label: '列表视图' },
                { value: 'board', label: '看板视图' },
                { value: 'gantt', label: '甘特图', disabled: true },
              ]}
            />
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="SegmentedProps<T>（SegmentedOption 为 { value, label, disabled? }）"
          extendsNote="继承 Omit<React.HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange'>，支持 ref 转发至 role='radiogroup' 容器 <div>"
          rows={SEGMENTED_PROPS}
        />
        <A11yNotes
          items={[
            <>容器声明 <code>role=&quot;radiogroup&quot;</code>，子项声明 <code>role=&quot;radio&quot;</code>，支持 <code>ArrowLeft</code> / <code>ArrowRight</code> / <code>Home</code> / <code>End</code> 循环切换并自动跳过禁用项。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

const TABS_PROPS: PropRow[] = [
  {
    name: 'items',
    type: 'readonly TabItem<T>[]',
    required: true,
    description: '标签页列表（含 value、label、可选面板 content 与 disabled）。',
  },
  {
    name: 'value',
    type: 'T',
    description: '受控当前激活标签 value。',
  },
  {
    name: 'defaultValue',
    type: 'T',
    description: '非受控初始激活标签 value。',
  },
  {
    name: 'onValueChange',
    type: '(value: T) => void',
    description: '切换标签页时的回调。',
  },
  {
    name: 'extra',
    type: 'React.ReactNode',
    description: '标签栏右侧附加操作区域（如操作按钮或统计文案）。',
  },
  {
    name: 'className / listClassName / panelClassName',
    type: 'string',
    description: '分别附加到根容器、顶部标签栏与下方内容面板的类名。',
  },
]

const TAB_ITEM_PROPS: PropRow[] = [
  { name: 'value', type: 'T (string)', required: true, description: '标签页唯一标识值。' },
  { name: 'label', type: 'React.ReactNode', required: true, description: '标签标题（支持内嵌计数徽标）。' },
  { name: 'content', type: 'React.ReactNode', description: '面板内容；若全部项均省略 content，则仅渲染顶部标签导航栏。' },
  { name: 'disabled', type: 'boolean', default: 'false', description: '禁用该标签页。' },
]

export function TabsDocPage() {
  const [activeTab, setActiveTab] = useState('info')

  return (
    <DocPage
      title="Tabs 标签页"
      lead="在同一区域内切换平行内容分组的底线式标签页，支持右侧附加操作区与纯标签栏模式。"
    >
      <DocSection
        title="基础与操作区"
        description="通过 extra 可在标签栏右侧放置按钮或状态徽标。"
      >
        <Demo
          layout="block"
          code={`<Tabs
  value={activeTab}
  onValueChange={setActiveTab}
  extra={<Button size="xs" variant="secondary">导出配置</Button>}
  items={[
    { value: 'info', label: '项目信息', content: ... },
    { value: 'exports', label: '样式入口', content: ... },
    { value: 'billing', label: '账单记录', disabled: true },
  ]}
/>`}
        >
          <Card>
            <CardHeader>
              <strong>vellen-ui 项目概览</strong>
            </CardHeader>
            <CardContent>
              <Tabs
                value={activeTab}
                onValueChange={setActiveTab}
                extra={
                  <Button
                    size="xs"
                    variant="secondary"
                    onClick={() => toast.success('已导出 package.json')}
                  >
                    导出配置
                  </Button>
                }
                items={[
                  {
                    value: 'info',
                    label: '基本信息',
                    content: (
                      <DescriptionList
                        columns={2}
                        items={[
                          { label: '主入口', value: <code className="vl-mono">dist/vellen-ui.js</code> },
                          { label: '类型声明', value: <code className="vl-mono">dist/index.d.ts</code> },
                          { label: '样式分层', value: <code className="vl-mono">@layer components</code> },
                          { label: 'Peer 依赖', value: 'react >= 18, react-dom >= 18' },
                        ]}
                      />
                    ),
                  },
                  {
                    value: 'exports',
                    label: (
                      <span className="u-row" style={{ gap: 6 }}>
                        <span>导出路径</span>
                        <Badge size="sm" variant="code">6</Badge>
                      </span>
                    ),
                    content: (
                      <CodeBlock
                        language="json"
                        code={`{
  ".": "./dist/vellen-ui.js",
  "./styles.css": "./dist/styles.css",
  "./themes.css": "./dist/themes.css",
  "./page.css": "./dist/page.css",
  "./tailwind.css": "./dist/tailwind.css",
  "./styles/*": "./dist/styles/*"
}`}
                      />
                    ),
                  },
                  {
                    value: 'archive',
                    label: '历史归档（暂无）',
                    disabled: true,
                  },
                ]}
              />
            </CardContent>
          </Card>
        </Demo>
      </DocSection>

      <DocSection
        title="纯标签栏"
        description="省略所有项的 content 字段时，仅渲染干净的顶部分栏导航条。"
      >
        <Demo
          layout="block"
          code={`<Tabs
  defaultValue="all"
  extra={<span className="u-muted">共 58 个组件</span>}
  items={[{ value: 'all', label: '全部' }, { value: 'forms', label: '表单' }, { value: 'overlays', label: '浮层' }]}
/>`}
        >
          <Tabs
            defaultValue="all"
            extra={<span className="u-muted">共 58 个组件</span>}
            items={[
              { value: 'all', label: '全部文档' },
              { value: 'forms', label: '表单控件' },
              { value: 'overlays', label: '弹出浮层' },
            ]}
          />
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="TabsProps<T>"
          extendsNote="继承 Omit<React.HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange'>，支持 ref 转发至根容器 <div>"
          rows={TABS_PROPS}
        />
        <PropsTable title="TabItem<T>" rows={TAB_ITEM_PROPS} />
        <A11yNotes
          items={[
            <>每个标签按钮与下方内容面板自动建立双向 <code>aria-controls</code> / <code>aria-labelledby</code> 关联，支持 <code>ArrowLeft</code> / <code>ArrowRight</code> / <code>Home</code> / <code>End</code> 键盘切换。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

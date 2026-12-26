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
  Switch,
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
    description: '非受控初始激活值（默认取首个非禁用项）。',
  },
  {
    name: 'onChange',
    type: '(value: T) => void',
    description: '切换激活分段时的回调。',
  },
  {
    name: 'size',
    type: "'sm' | 'md'",
    default: "'md'",
    description: '控件高度档位。',
  },
  {
    name: 'block',
    type: 'boolean',
    default: 'false',
    description: '是否等分撑满父容器 100% 宽度。',
  },
  {
    name: 'className',
    type: 'string',
    description: '外层容器附加类名。',
  },
  {
    name: 'aria-label',
    type: 'string',
    description: '分段组（role="radiogroup"）的无障碍名称。',
  },
]

export function SegmentedDocPage() {
  const [view, setView] = useState<'diff' | 'ast' | 'bundle'>('diff')
  const [size, setSize] = useState<'sm' | 'md'>('md')
  const [block, setBlock] = useState(false)

  return (
    <DocPage
      title="Segmented 分段控制"
      subtitle="Segmented"
      lead="紧凑同层视图或参数档位切换器。内部搭载与 SlidingTabs 同源的弹簧胶囊滑块，支持等宽撑满（block）与单项禁用。"
      importCode="import { Segmented } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/segmented.css"
    >
      <DocSection
        title="尺寸、通栏模式与禁用项"
        description="点击分段或聚焦后按左右方向键即可平滑驱动白色纸片指示块。"
      >
        <Demo
          layout="col"
          controls={
            <div className="u-between" style={{ width: '100%' }}>
              <Segmented
                size="sm"
                aria-label="尺寸选择"
                value={size}
                onChange={setSize}
                options={[
                  { value: 'sm', label: '小号 sm' },
                  { value: 'md', label: '标准 md' },
                ]}
              />
              <div className="u-row" style={{ gap: 8 }}>
                <span className="u-label">通栏等宽 (block)</span>
                <Switch size="sm" checked={block} onCheckedChange={setBlock} />
              </div>
            </div>
          }
          code={`<Segmented
  size="${size}"
  block={${block}}
  value={view}
  onChange={setView}
  options={[
    { value: 'diff', label: '补丁差异' },
    { value: 'ast', label: 'AST 语法树' },
    { value: 'bundle', label: '分包体积' },
    { value: 'flame', label: '火焰图 (采样中)', disabled: true },
  ]}
/>`}
        >
          <div style={{ maxWidth: block ? '100%' : 'min(100%, 520px)' }}>
            <Segmented
              aria-label="产物分析视角"
              size={size}
              block={block}
              value={view}
              onChange={(v) => setView(v as 'diff' | 'ast' | 'bundle')}
              options={[
                { value: 'diff', label: '补丁差异' },
                { value: 'ast', label: 'AST 语法树' },
                { value: 'bundle', label: '分包体积' },
                { value: 'flame', label: '火焰图 (未就绪)', disabled: true },
              ]}
            />
          </div>
          <Badge variant="code">当前视图：{view}</Badge>
        </Demo>
      </DocSection>

      <DocSection title="API 参考">
        <PropsTable
          title="SegmentedProps<T>（SegmentedOption 为 { value, label, disabled? }）"
          extendsNote="继承 Omit<React.HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange'>，支持 ref 转发至 role='radiogroup' 容器 <div>"
          rows={SEGMENTED_PROPS}
        />
        <A11yNotes
          items={[
            <>容器声明 <code>role=&quot;radiogroup&quot;</code>，子按钮声明 <code>role=&quot;radio&quot;</code> 与 <code>aria-checked</code>，并采用 Roving TabIndex：支持 <code>ArrowLeft</code> / <code>ArrowRight</code> / <code>Home</code> / <code>End</code> 循环切换并自动跳过禁用分段。</>,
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
    description: '标签页定义数组（含 value、label、可选面板 content 与 disabled）。',
  },
  {
    name: 'value',
    type: 'T',
    description: '受控激活标签页 value。',
  },
  {
    name: 'defaultValue',
    type: 'T',
    description: '非受控初始激活标签页 value。',
  },
  {
    name: 'onValueChange',
    type: '(value: T) => void',
    description: '标签页切换回调。',
  },
  {
    name: 'extra',
    type: 'React.ReactNode',
    description: '标签栏右侧附加操作槽位（适合放置刷新按钮、状态徽标或导出链接）。',
  },
  {
    name: 'className / listClassName / panelClassName',
    type: 'string',
    description: '分别作用于根容器、顶部 role="tablist" 导航栏与下方 role="tabpanel" 内容区的类名。',
  },
]

const TAB_ITEM_PROPS: PropRow[] = [
  { name: 'value', type: 'T (string)', required: true, description: '标签页唯一键值。' },
  { name: 'label', type: 'React.ReactNode', required: true, description: '标签标题（支持内嵌 Badge 计数）。' },
  { name: 'content', type: 'React.ReactNode', description: '关联面板内容；若全部项均省略 content，则仅渲染纯头部标签导航条。' },
  { name: 'disabled', type: 'boolean', default: 'false', description: '禁用该标签页。' },
]

export function TabsDocPage() {
  const [activeTab, setActiveTab] = useState('spec')

  return (
    <DocPage
      title="Tabs 标签页"
      subtitle="Tabs"
      lead="承载多维平行信息区块的底线式标签页容器。升级后内置标签栏右侧 extra 附加操作区，严格对齐 WAI-ARIA Tabs 关联 ID 与方向键焦点漫游契约。"
      importCode="import { Tabs } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/tabs.css"
    >
      <DocSection
        title="带右侧操作区（extra）的真实制品详情面板"
        description="在卡片或详情页头部通过 extra 放置上下文动作按钮，点击或按左右方向键切换子面板。"
      >
        <Demo
          layout="block"
          code={`<Tabs
  value={activeTab}
  onValueChange={setActiveTab}
  extra={<Button size="xs" variant="outline">下载清单 (.json)</Button>}
  items={[
    { value: 'spec', label: '产物元数据', content: ... },
    { value: 'exports', label: '导出入口 (6)', content: ... },
    { value: 'vuln', label: '依赖漏洞 (0)', disabled: true },
  ]}
/>`}
        >
          <Card>
            <CardHeader>
              <strong>vellen-ui@0.1.0 构建制品检视</strong>
            </CardHeader>
            <CardContent>
              <Tabs
                value={activeTab}
                onValueChange={setActiveTab}
                extra={
                  <div className="u-row" style={{ gap: 6 }}>
                    <Badge size="sm" variant="verified">
                      0 Runtime Deps
                    </Badge>
                    <Button
                      size="xs"
                      variant="outline"
                      onClick={() => toast.success('已导出 package-manifest.json')}
                    >
                      导出清单
                    </Button>
                  </div>
                }
                items={[
                  {
                    value: 'spec',
                    label: '产物规格',
                    content: (
                      <DescriptionList
                        columns={2}
                        items={[
                          { label: 'ESM 主包', value: <code className="vl-mono">dist/vellen-ui.js</code> },
                          { label: '类型声明', value: <code className="vl-mono">dist/index.d.ts</code> },
                          { label: 'CSS 层叠域', value: <code className="vl-mono">@layer components</code> },
                          { label: 'Peer 依赖', value: 'react >= 18, react-dom >= 18' },
                        ]}
                      />
                    ),
                  },
                  {
                    value: 'exports',
                    label: (
                      <span className="u-row" style={{ gap: 6 }}>
                        <span>exports 映射</span>
                        <Badge size="sm" variant="code">
                          6
                        </Badge>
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
                    value: 'vuln',
                    label: '第三方审计告警 (无第三方依赖)',
                    disabled: true,
                  },
                ]}
              />
            </CardContent>
          </Card>
        </Demo>
      </DocSection>

      <DocSection title="纯头部导航条模式（省略 content）">
        <Demo layout="block">
          <Tabs
            defaultValue="all"
            extra={<span className="u-muted">共 47 项组件</span>}
            items={[
              { value: 'all', label: '全部变更' },
              { value: 'tokens', label: '设计令牌' },
              { value: 'a11y', label: '无障碍回归' },
            ]}
          />
        </Demo>
      </DocSection>

      <DocSection title="API 参考">
        <PropsTable
          title="TabsProps<T>"
          extendsNote="继承 Omit<React.HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange'>，支持 ref 转发至根容器 <div>"
          rows={TABS_PROPS}
        />
        <PropsTable title="TabItem<T>" rows={TAB_ITEM_PROPS} />
        <A11yNotes
          items={[
            <>每个标签按钮自动生成唯一 ID 并与下方内容区建立双向 <code>aria-controls</code> / <code>aria-labelledby</code> 关联；仅当前激活标签 <code>tabIndex=0</code>，支持 <code>ArrowLeft</code> / <code>ArrowRight</code> / <code>Home</code> / <code>End</code> 键盘漫游。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

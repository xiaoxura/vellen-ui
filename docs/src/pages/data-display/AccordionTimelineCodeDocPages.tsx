import { useState } from 'react'
import {
  Accordion,
  Badge,
  CodeBlock,
  Segmented,
  Switch,
  Timeline,
} from 'vellen-ui'
import { A11yNotes, Demo, DocPage, DocSection, PropsTable, type PropRow } from '../../doc/DocKit'

const ACCORDION_PROPS: PropRow[] = [
  {
    name: 'items',
    type: 'readonly AccordionItem[]',
    required: true,
    description: '折叠面板条目数组（含 id、title、subtitle、content 与 disabled）。',
  },
  {
    name: 'multiple',
    type: 'boolean',
    default: 'false',
    description: '是否允许同时展开多项；为 false 时展开新项自动平滑收起其余项（手风琴互斥模式）。',
  },
  {
    name: 'openIds / defaultOpenIds',
    type: 'string[]',
    default: '[]',
    description: '受控或非受控当前已展开项的 id 列表。',
  },
  {
    name: 'onOpenIdsChange',
    type: '(next: string[]) => void',
    description: '展开/收起状态变更回调。',
  },
  {
    name: 'variant',
    type: "'bordered' | 'plain'",
    default: "'bordered'",
    description: '外框样式：带独立圆角卡片边框（bordered）或极简底边分隔线（plain）。',
  },
  {
    name: 'className',
    type: 'string',
    description: '根容器附加类名。',
  },
]

const ACCORDION_ITEM_PROPS: PropRow[] = [
  { name: 'id', type: 'string', required: true, description: '条目唯一标识。' },
  { name: 'title', type: 'React.ReactNode', required: true, description: '折叠头主标题。' },
  { name: 'subtitle', type: 'React.ReactNode', description: '折叠头右侧或副行补充说明。' },
  { name: 'content', type: 'React.ReactNode', required: true, description: '展开后呈现的面板内容。' },
  { name: 'disabled', type: 'boolean', default: 'false', description: '禁用该条目的展开切换。' },
]

export function AccordionDocPage() {
  const [multiple, setMultiple] = useState(false)
  const [variant, setVariant] = useState<'bordered' | 'plain'>('bordered')

  return (
    <DocPage
      title="Accordion 折叠面板"
      subtitle="Accordion"
      lead="基于现代 CSS grid-template-rows: 0fr → 1fr + --vl-spring-soft 临界阻尼弹簧实现的纯 CSS 高度过渡折叠面板，无需 JS 测量 scrollHeight，彻底杜绝展开瞬间的跳帧与重排抖动。"
      importCode="import { Accordion } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/accordion.css"
    >
      <DocSection
        title="单选互斥与多项并展模式"
        description="支持右侧副标题（subtitle）、单项禁用以及有框/无框两种排印形态。"
      >
        <Demo
          layout="block"
          controls={
            <div className="u-between" style={{ width: '100%' }}>
              <Segmented
                size="sm"
                aria-label="外框样式"
                value={variant}
                onChange={setVariant}
                options={[
                  { value: 'bordered', label: '有边框 bordered' },
                  { value: 'plain', label: '极简底线 plain' },
                ]}
              />
              <div className="u-row" style={{ gap: 8 }}>
                <span className="u-label">允许同时展开多项 (multiple)</span>
                <Switch size="sm" checked={multiple} onCheckedChange={setMultiple} />
              </div>
            </div>
          }
          code={`<Accordion
  variant="${variant}"
  multiple={${multiple}}
  defaultOpenIds={['layer']}
  items={[...]}
/>`}
        >
          <Accordion
            variant={variant}
            multiple={multiple}
            defaultOpenIds={['layer']}
            items={[
              {
                id: 'layer',
                title: '为什么所有组件 CSS 都必须放入 @layer components？',
                subtitle: 'CSS 层叠契约',
                content:
                  '当宿主项目引入 Tailwind CSS v4 时，其工具类位于 @layer utilities。根据原生 CSS Cascade Layers 规范，utilities 层无条件高于 components 层，因此无论组件内部选择器多复杂，宿主直接写 className="px-6 rounded-full" 都能零 !important 生效。',
              },
              {
                id: 's3',
                title: '为什么发版产物推荐从本地工作站直推 S3？',
                subtitle: '部署与发布纪律',
                content:
                  '跨境 GitHub Actions Runner 同步对象存储常受公网抖动拖累耗时数分钟；在本地完成预检构建与签名后通过脚本直推 S3，平均 4 秒即可完成版本上架与回滚点归档。',
              },
              {
                id: 'legacy',
                title: 'IE11 与旧版 Chromium 兼容包（已归档锁定）',
                subtitle: '只读锁定',
                disabled: true,
                content: '不再提供兼容支持。',
              },
            ]}
          />
        </Demo>
      </DocSection>

      <DocSection title="API 参考">
        <PropsTable
          title="AccordionProps"
          extendsNote="继承 React.HTMLAttributes<HTMLDivElement>，支持 ref 转发至根容器 <div>"
          rows={ACCORDION_PROPS}
        />
        <PropsTable title="AccordionItem" rows={ACCORDION_ITEM_PROPS} />
        <A11yNotes
          items={[
            <>每个折叠标题均为原生 <code>&lt;button type=&quot;button&quot;&gt;</code>，实时同步 <code>aria-expanded</code> 并通过 <code>aria-controls</code> 指向下方 <code>role=&quot;region&quot;</code> 内容容器。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

const TIMELINE_PROPS: PropRow[] = [
  {
    name: 'items',
    type: 'readonly TimelineItem[]',
    required: true,
    description: '按时间顺序排列的事件节点列表。',
  },
  {
    name: 'className',
    type: 'string',
    description: '外层 <ol> 容器附加类名。',
  },
]

const TIMELINE_ITEM_PROPS: PropRow[] = [
  { name: 'id', type: 'string', description: '可选稳定渲染 key。' },
  { name: 'title', type: 'React.ReactNode', required: true, description: '事件主标题。' },
  { name: 'time', type: 'React.ReactNode', description: '右侧或次行时间戳（自动应用等宽数字对齐）。' },
  { name: 'description', type: 'React.ReactNode', description: '事件详细审计记录或变更摘要。' },
  {
    name: 'tone',
    type: "'default' | 'accent' | 'verified' | 'warning' | 'danger'",
    default: "'default'",
    description: '左侧圆点语义色调（成功绿、进行蓝、预警黄、故障红、常规灰）。',
  },
]

export function TimelineDocPage() {
  return (
    <DocPage
      title="Timeline 时间轴"
      subtitle="Timeline"
      lead="以五色语义节点与 1px 纵向发丝线串联变更历史、发版审计流或故障复盘轨迹的时序组件。"
      importCode="import { Timeline } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/timeline.css"
    >
      <DocSection
        title="五种语义节点色调与审计轨迹"
        description="结合 Badge 与等宽哈希代码，直观还原一次线上灰度熔断与快速恢复的时间线。"
      >
        <Demo
          layout="block"
          code={`<Timeline
  items={[
    { tone: 'verified', time: '14:22:08', title: '全量切流恢复正常', description: '...' },
    { tone: 'warning', time: '14:19:40', title: '触发自动回滚预案', description: '...' },
    { tone: 'danger', time: '14:18:55', title: '边缘网关 P99 延迟突增告警', description: '...' },
    { tone: 'accent', time: '14:15:00', title: '推送候选包 v2.4.0-rc.1', description: '...' },
  ]}
/>`}
        >
          <div style={{ maxWidth: 'min(100%, 560px)' }}>
            <Timeline
              items={[
                {
                  id: 't4',
                  tone: 'verified',
                  time: '2026-12-26 14:22:08',
                  title: '全量流量恢复基线，P99 回落至 11.4ms',
                  description: '自动健康探针连续 12 次握手成功，告警单 #INC-409 已自动结单。',
                },
                {
                  id: 't3',
                  tone: 'warning',
                  time: '2026-12-26 14:19:40',
                  title: '执行零停机快照回切至 v2.3.9',
                  description: '由值班工程师 @chensy 确认回滚，边缘 CDN 指针刷新耗时 3.6 秒。',
                },
                {
                  id: 't2',
                  tone: 'danger',
                  time: '2026-12-26 14:18:55',
                  title: '亚太节点上游连接池耗尽预警',
                  description: '检测到灰度批次连接未按预期复用 Keep-Alive 通道。',
                },
                {
                  id: 't1',
                  tone: 'accent',
                  time: '2026-12-26 14:15:00',
                  title: (
                    <span className="u-row" style={{ gap: 8 }}>
                      <span>开始 5% 金丝雀发布</span>
                      <Badge size="sm" variant="code">
                        sha256:9f86d0
                      </Badge>
                    </span>
                  ),
                  description: '构建产物预检通过，开始向内测网关下发新路由表。',
                },
              ]}
            />
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API 参考">
        <PropsTable
          title="TimelineProps"
          extendsNote="继承 React.OlHTMLAttributes<HTMLOListElement>，支持 ref 转发至 <ol>"
          rows={TIMELINE_PROPS}
        />
        <PropsTable title="TimelineItem" rows={TIMELINE_ITEM_PROPS} />
        <A11yNotes
          items={[
            <>采用语义化有序列表 <code>&lt;ol className=&quot;vl-timeline&quot;&gt;</code> 渲染，左侧连接线与装饰圆点标记 <code>aria-hidden=&quot;true&quot;</code>。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

const CODE_BLOCK_PROPS: PropRow[] = [
  {
    name: 'code',
    type: 'string',
    required: true,
    description: '待展示的源代码文本（首尾多余换行会自动安全规整，复制时保留精确缩进）。',
  },
  {
    name: 'language',
    type: 'string',
    default: "'tsx'",
    description: '右上角展示的语言徽标（如 "tsx"、"css"、"yml"、"bash"）。',
  },
  {
    name: 'filename',
    type: 'string',
    description: '代码块顶栏左侧显示的文件路径或终端标题。',
  },
  {
    name: 'showLineNumbers',
    type: 'boolean',
    default: 'false',
    description: '是否在左侧渲染不可被鼠标拖选污染（user-select: none）的等宽行号列。',
  },
  {
    name: 'highlightLines',
    type: 'readonly number[]',
    description: '需要重点高亮标注的 1-indexed 行号数组（自动渲染左边缘强调色竖条与柔光底色）。',
  },
  {
    name: 'maxHeight',
    type: 'number | string',
    description: '代码区最大可视高度（如 240 或 "18rem"），超出后在代码块内部平滑滚动。',
  },
  {
    name: 'className',
    type: 'string',
    description: '外层容器附加类名。',
  },
]

const SAMPLE_CONFIG_YML = `server:
  listen: "127.0.0.1:8090"
  read_timeout_ms: 5000
storage:
  data_dir: "./data"
  auto_mkdir: true
ui:
  default_theme: "yinshua"
  default_density: "compact"`

export function CodeBlockDocPage() {
  const [showLines, setShowLines] = useState(true)
  const [highlight, setHighlight] = useState(true)

  return (
    <DocPage
      title="CodeBlock 代码块"
      subtitle="CodeBlock"
      lead="使用 --vl-font-code (Maple Mono NF CN) 与 --vl-code-bg 纸面代码底色打造的技术代码展示框。内置一键复制（带对勾变形反馈）、防误选行号列、关键行高亮（highlightLines）与限高滚动。"
      importCode="import { CodeBlock } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/code-block.css"
    >
      <DocSection
        title="行号、重点行高亮与一键复制"
        description="拖选复制代码块正文时，左侧行号列已设置 user-select: none，绝不会混入剪贴板。"
      >
        <Demo
          layout="block"
          controls={
            <div className="u-row" style={{ gap: 18 }}>
              <label className="u-row" style={{ gap: 6, cursor: 'pointer' }}>
                <span className="u-label">显示行号 (showLineNumbers)</span>
                <Switch size="sm" checked={showLines} onCheckedChange={setShowLines} />
              </label>
              <label className="u-row" style={{ gap: 6, cursor: 'pointer' }}>
                <span className="u-label">高亮第 7–9 行 (highlightLines)</span>
                <Switch size="sm" checked={highlight} onCheckedChange={setHighlight} />
              </label>
            </div>
          }
          code={`<CodeBlock
  filename="config.yml"
  language="yaml"
  showLineNumbers={${showLines}}
  highlightLines={${highlight ? '[7, 8, 9]' : 'undefined'}}
  code={SAMPLE_CONFIG_YML}
/>`}
        >
          <CodeBlock
            filename="config.yml"
            language="yaml"
            showLineNumbers={showLines}
            highlightLines={highlight ? [7, 8, 9] : undefined}
            code={SAMPLE_CONFIG_YML}
          />
        </Demo>
      </DocSection>

      <DocSection
        title="长日志限高滚动（maxHeight）"
        description="在弹窗或窄卡片内展示长构建日志时，设置 maxHeight={150} 即可约束版面高度。"
      >
        <Demo layout="block">
          <CodeBlock
            filename="build-styles.log"
            language="log"
            showLineNumbers
            maxHeight={150}
            highlightLines={[8]}
            code={`[1/8] Reading src/styles/tokens.css
[2/8] Reading src/styles/motion.css
[3/8] Reading src/styles/base.css
[4/8] Emitting dist/styles/base.css (2.9 KB gzip)
[5/8] Emitting 43 self-contained component bundles -> dist/styles/*.css
[6/8] Emitting dist/styles.css + themes.css + page.css + tailwind.css
[7/8] Auditing @layer components for !important violations... 0 found
[8/8] Build completed cleanly in 142ms`}
          />
        </Demo>
      </DocSection>

      <DocSection title="API 参考">
        <PropsTable
          title="CodeBlockProps"
          extendsNote="继承 React.HTMLAttributes<HTMLDivElement>，支持 ref 转发至外层 <div>"
          rows={CODE_BLOCK_PROPS}
        />
        <A11yNotes
          items={[
            <>右上角复制按钮为键盘可聚焦 <code>&lt;button type=&quot;button&quot;&gt;</code>，点击后按钮可视名称与 <code>data-copied=&quot;true&quot;</code> 状态即时切换为「已复制」并在 1.6 秒后自动复位为「复制」；开启行号时 <code>.vl-codeblock__ln</code> 标记 <code>aria-hidden=&quot;true&quot;</code> 且禁止拖选。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

import {
  Accordion,
  Badge,
  CodeBlock,
  Timeline,
} from 'vellen-ui'
import { A11yNotes, Demo, DocPage, DocSection, PropsTable, type PropRow } from '../../doc/DocKit'

const ACCORDION_PROPS: PropRow[] = [
  {
    name: 'items',
    type: 'readonly AccordionItem[]',
    required: true,
    description: '折叠条目数组（含 id、title、subtitle、content 与 disabled）。',
  },
  {
    name: 'multiple',
    type: 'boolean',
    default: 'false',
    description: '是否允许同时展开多项；默认 false 每次仅展开一项。',
  },
  {
    name: 'openIds / defaultOpenIds',
    type: 'string[]',
    default: '[]',
    description: '受控或非受控已展开项的 id 列表。',
  },
  {
    name: 'onOpenIdsChange',
    type: '(next: string[]) => void',
    description: '展开或收起变化时的回调。',
  },
  {
    name: 'variant',
    type: "'bordered' | 'plain'",
    default: "'bordered'",
    description: '外框样式：独立圆角白卡片（bordered）或仅保留极淡底部分隔线（plain）。',
  },
  {
    name: 'className',
    type: 'string',
    description: '根容器附加类名。',
  },
]

const ACCORDION_ITEM_PROPS: PropRow[] = [
  { name: 'id', type: 'string', required: true, description: '条目唯一标识。' },
  { name: 'title', type: 'React.ReactNode', required: true, description: '折叠头标题。' },
  { name: 'subtitle', type: 'React.ReactNode', description: '标题右侧补充副文本。' },
  { name: 'content', type: 'React.ReactNode', required: true, description: '展开后显示的正文内容。' },
  { name: 'disabled', type: 'boolean', default: 'false', description: '禁用该条目的展开切换。' },
]

const FAQ_ITEMS = [
  {
    id: 'tailwind',
    title: '可以和 Tailwind CSS 一起用吗？',
    subtitle: '样式兼容',
    content:
      '可以。全部组件样式都放在 @layer components 中且没有使用 !important，直接在组件上写 Tailwind 工具类即可无冲突覆盖间距、宽度与圆角。',
  },
  {
    id: 'theme',
    title: '自定义一套品牌主题需要配置多少个变量？',
    subtitle: '主题定制',
    content:
      '只需定义 --vl-accent、--vl-accent-fg、--vl-bg、--vl-surface、--vl-text、--vl-code-bg 六个基础颜色，其余柔和状态色与凹槽填充均会自动推演。',
  },
  {
    id: 'legacy',
    title: '旧版浏览器兼容补丁（已停止维护）',
    subtitle: '已归档',
    disabled: true,
    content: '仅面向支持原生 CSS @layer 与 color-mix() 的现代浏览器。',
  },
]

export function AccordionDocPage() {
  return (
    <DocPage
      title="Accordion 折叠面板"
      lead="点击标题平滑展开或收起内容的折叠面板，基于纯 CSS 网格高度过渡，展开过程顺滑无跳动。"
    >
      <DocSection
        title="有框样式"
        description="默认的圆角白卡片样式，单选互斥展开。"
      >
        <Demo
          layout="block"
          code={`<Accordion variant="bordered" defaultOpenIds={['tailwind']} items={FAQ_ITEMS} />`}
        >
          <Accordion variant="bordered" defaultOpenIds={['tailwind']} items={FAQ_ITEMS} />
        </Demo>
      </DocSection>

      <DocSection
        title="无框与多项展开"
        description="variant=&quot;plain&quot; 仅保留轻盈底部分隔线；开启 multiple 允许同时展开多条内容。"
      >
        <Demo
          layout="block"
          code={`<Accordion variant="plain" multiple defaultOpenIds={['tailwind', 'theme']} items={FAQ_ITEMS} />`}
        >
          <Accordion
            variant="plain"
            multiple
            defaultOpenIds={['tailwind', 'theme']}
            items={FAQ_ITEMS.slice(0, 2)}
          />
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="AccordionProps"
          extendsNote="继承 React.HTMLAttributes<HTMLDivElement>，支持 ref 转发至根容器 <div>"
          rows={ACCORDION_PROPS}
        />
        <PropsTable title="AccordionItem" rows={ACCORDION_ITEM_PROPS} />
        <A11yNotes
          items={[
            <>每个折叠标题均为原生 <code>&lt;button type=&quot;button&quot;&gt;</code>，实时维护 <code>aria-expanded</code> 并通过 <code>aria-controls</code> 关联下方内容区。</>,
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
    description: '按时间排列的事件节点列表。',
  },
  {
    name: 'className',
    type: 'string',
    description: '外层 <ol> 附加类名。',
  },
]

const TIMELINE_ITEM_PROPS: PropRow[] = [
  { name: 'id', type: 'string', description: '可选渲染 key。' },
  { name: 'title', type: 'React.ReactNode', required: true, description: '事件标题。' },
  { name: 'time', type: 'React.ReactNode', description: '时间文字（自动启用等宽数字对齐）。' },
  { name: 'description', type: 'React.ReactNode', description: '事件补充详情。' },
  {
    name: 'tone',
    type: "'default' | 'accent' | 'verified' | 'warning' | 'danger'",
    default: "'default'",
    description: '左侧圆点色调（常规灰、强调色、通过绿、提醒琥珀、警示红）。',
  },
]

export function TimelineDocPage() {
  return (
    <DocPage
      title="Timeline 时间轴"
      lead="按时间顺序串联版本动态、操作历史或进展节点的纵向时间轴。"
    >
      <DocSection
        title="色调与动态"
        description="提供五种圆点色调区分已完成、进行中、提醒与异常节点。"
      >
        <Demo
          layout="block"
          code={`<Timeline
  items={[
    { tone: 'verified', time: '16:20', title: '新版文档站正式上线', description: '...' },
    { tone: 'accent', time: '14:45', title: '完成首页微卡片排版校对', description: '...' },
    { tone: 'warning', time: '11:30', title: '调整浅色画布对比度', description: '...' },
    { tone: 'danger', time: '10:05', title: '修复窄屏顶栏折行问题', description: '...' },
    { tone: 'default', time: '09:00', title: '建立视觉升级分支', description: '...' },
  ]}
/>`}
        >
          <div style={{ maxWidth: 520, margin: '0 auto' }}>
            <Timeline
              items={[
                {
                  id: 't5',
                  tone: 'verified',
                  time: '2026-12-26 16:20',
                  title: '新版文档站已发布上线',
                  description: '全部组件单测与静态文档构建检查通过。',
                },
                {
                  id: 't4',
                  tone: 'accent',
                  time: '2026-12-26 14:45',
                  title: (
                    <span className="u-row" style={{ gap: 8 }}>
                      <span>更新首页四列微卡片瀑布流</span>
                      <Badge size="sm" variant="code">v0.4.2</Badge>
                    </span>
                  ),
                  description: '统一收敛为 16 张可直接交互的组件微卡片。',
                },
                {
                  id: 't3',
                  tone: 'warning',
                  time: '2026-12-26 11:30',
                  title: '校准 16 套主题次级文字对比度',
                  description: '调优暖纸与草稿主题下的说明字可读性。',
                },
                {
                  id: 't2',
                  tone: 'danger',
                  time: '2026-12-26 10:05',
                  title: '修复窄屏顶栏按钮折行',
                  description: '手机端自动收起直排彩色圆点，保持单行清爽。',
                },
                {
                  id: 't1',
                  tone: 'default',
                  time: '2026-12-26 09:00',
                  title: '创建视觉重塑分支',
                  description: '确立无框柔和填充与大圆角留白方案。',
                },
              ]}
            />
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="TimelineProps"
          extendsNote="继承 React.OlHTMLAttributes<HTMLOListElement>，支持 ref 转发至 <ol>"
          rows={TIMELINE_PROPS}
        />
        <PropsTable title="TimelineItem" rows={TIMELINE_ITEM_PROPS} />
        <A11yNotes
          items={[
            <>采用有序列表 <code>&lt;ol&gt;</code> 渲染，左侧线条与圆点标记 <code>aria-hidden=&quot;true&quot;</code>。</>,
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
    description: '待展示的代码字符串，复制时保留原始缩进。',
  },
  {
    name: 'language',
    type: 'string',
    default: "'tsx'",
    description: '右上角语言标签（如 "tsx"、"css"、"yaml"、"bash"）。',
  },
  {
    name: 'filename',
    type: 'string',
    description: '顶栏左侧显示的文件名或路径。',
  },
  {
    name: 'showLineNumbers',
    type: 'boolean',
    default: 'false',
    description: '是否在左侧显示不可被鼠标拖选混入的行号列。',
  },
  {
    name: 'highlightLines',
    type: 'readonly number[]',
    description: '需要重点高亮的行号数组（从 1 开始）。',
  },
  {
    name: 'maxHeight',
    type: 'number | string',
    description: '最大可视高度（如 160 或 "16rem"），超出后内部滚动。',
  },
  {
    name: 'className',
    type: 'string',
    description: '外层容器附加类名。',
  },
]

const SAMPLE_CONFIG_YML = `server:
  listen: "127.0.0.1:8090"
  timeout_ms: 5000
storage:
  data_dir: "./data"
ui:
  theme: "qingxing"
  density: "comfortable"`

export function CodeBlockDocPage() {
  return (
    <DocPage
      title="CodeBlock 代码块"
      lead="使用等宽字体展示代码片段，内置一键复制、防误选行号、重点行高亮与限高滚动。"
    >
      <DocSection
        title="行号与高亮"
        description="拖选代码正文时左侧行号不会被一并选中，传入 highlightLines 可标出重点行。"
      >
        <Demo
          layout="block"
          code={`<CodeBlock
  filename="config.yml"
  language="yaml"
  showLineNumbers
  highlightLines={[7, 8]}
  code={SAMPLE_CONFIG_YML}
/>`}
        >
          <CodeBlock
            filename="config.yml"
            language="yaml"
            showLineNumbers
            highlightLines={[7, 8]}
            code={SAMPLE_CONFIG_YML}
          />
        </Demo>
      </DocSection>

      <DocSection
        title="限高滚动"
        description="设置 maxHeight 可约束长日志或配置文件的占用高度。"
      >
        <Demo
          layout="block"
          code={`<CodeBlock filename="build.log" language="log" showLineNumbers maxHeight={150} code={logText} />`}
        >
          <CodeBlock
            filename="build.log"
            language="log"
            showLineNumbers
            maxHeight={150}
            highlightLines={[7]}
            code={`[1/7] 加载设计令牌 src/styles/tokens.css
[2/7] 加载弹簧曲线 src/styles/motion.css
[3/7] 输出基础样式 dist/styles/base.css
[4/7] 输出 43 份独立组件样式 dist/styles/*.css
[5/7] 输出全量样式 dist/styles.css 与 themes.css
[6/7] 检查 @layer components 零 !important 约束… 通过
[7/7] 构建完成，耗时 142ms`}
          />
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="CodeBlockProps"
          extendsNote="继承 React.HTMLAttributes<HTMLDivElement>，支持 ref 转发至外层 <div>"
          rows={CODE_BLOCK_PROPS}
        />
        <A11yNotes
          items={[
            <>右上角复制按钮点击后即时切换为「已复制」并在 1.6 秒后自动恢复；行号列带有 <code>aria-hidden=&quot;true&quot;</code> 且禁止拖选。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

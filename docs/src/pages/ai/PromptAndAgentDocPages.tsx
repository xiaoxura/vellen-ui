import { useEffect, useState } from 'react'
import {
  Badge,
  Button,
  PromptInput,
  Segmented,
  StreamingText,
  SuggestionChips,
  Tag,
  ToolCall,
  toast,
  type StreamingTextCursor,
} from 'vellen-ui'
import { SearchIcon, SparklesIcon, TerminalIcon } from '../../../../src/core/icons'
import { A11yNotes, Demo, DocPage, DocSection, PropsTable, type PropRow } from '../../doc/DocKit'

const PROMPT_INPUT_PROPS: PropRow[] = [
  { name: 'value', type: 'string', description: '受控输入文本。' },
  { name: 'defaultValue', type: 'string', default: "''", description: '非受控初始文本。' },
  { name: 'onValueChange', type: '(value: string) => void', description: '文本变化回调。' },
  { name: 'onSubmit', type: '(value: string) => void', description: '提交回调，接收去除首尾空白后的文本。' },
  { name: 'onStop', type: '() => void', description: '生成中点击停止按钮时触发。' },
  { name: 'loading', type: 'boolean', default: 'false', description: '是否处于生成中，开启后发送按钮切换为停止按钮。' },
  { name: 'disabled', type: 'boolean', default: 'false', description: '禁用整个输入区。' },
  { name: 'placeholder', type: 'string', default: "'输入你的问题或想法…'", description: '输入框占位文案。' },
  { name: 'submitOnEnter', type: 'boolean', default: 'true', description: '按 Enter 直接提交（Shift+Enter 换行，自动避开中文输入法选词）。' },
  { name: 'maxRows', type: 'number', default: '6', description: '自动增高的最大行数，超出后内部滚动。' },
  { name: 'maxLength', type: 'number', description: '字数上限；设置后在发送按钮旁显示当前计数。' },
  { name: 'header', type: 'React.ReactNode', description: '顶部插槽，适合放置附件标签或引用片段。' },
  { name: 'toolbar', type: 'React.ReactNode', description: '左下角工具区，适合放模型切换、联网搜索等开关。' },
  { name: 'sendLabel', type: 'string', default: "'发送'", description: '发送按钮的无障碍名称与提示。' },
  { name: 'stopLabel', type: 'string', default: "'停止生成'", description: '停止按钮的无障碍名称与提示。' },
  { name: 'textareaLabel', type: 'string', default: "'提示词输入'", description: '内部文本域的无障碍名称。' },
]

const TOOL_CALL_PROPS: PropRow[] = [
  { name: 'name', type: 'string', required: true, description: '工具名称或可读标题（如 web_search、查询订单）。' },
  { name: 'summary', type: 'React.ReactNode', description: '单行参数或结果摘要，超长自动省略。' },
  { name: 'status', type: "'pending' | 'running' | 'success' | 'error'", default: "'running'", description: '执行状态。' },
  { name: 'duration', type: 'number | string', description: '耗时；数字小于 1000 显示 ms，大于等于 1000 自动转秒。' },
  { name: 'icon', type: 'React.ReactNode', description: '自定义左侧小图标。' },
  { name: 'input', type: 'React.ReactNode', description: '展开后显示的输入参数，传字符串时自动以等宽代码块呈现。' },
  { name: 'output', type: 'React.ReactNode', description: '展开后显示的返回结果。' },
  { name: 'open', type: 'boolean', description: '受控展开状态。' },
  { name: 'defaultOpen', type: 'boolean', default: 'false', description: '非受控初始展开状态。' },
  { name: 'onOpenChange', type: '(open: boolean) => void', description: '展开状态变化回调。' },
]

const STREAMING_TEXT_PROPS: PropRow[] = [
  { name: 'text', type: 'string', required: true, description: '当前已接收的流式文本内容。' },
  { name: 'streaming', type: 'boolean', default: 'false', description: '是否仍在输出；开启时显示末尾光标并设置 aria-busy。' },
  { name: 'cursor', type: "'dot' | 'bar' | 'block' | 'none'", default: "'dot'", description: '流式光标样式：柔和圆点、细竖线、方块或隐藏。' },
  { name: 'preserveLines', type: 'boolean', default: 'true', description: '是否保留换行与连续空格（white-space: pre-wrap）。' },
]

const SUGGESTION_PROPS: PropRow[] = [
  { name: 'items', type: 'ReadonlyArray<SuggestionItem | string>', required: true, description: '建议列表，可直接传字符串数组，或传带 icon / description / prompt 的对象。' },
  { name: 'onSelect', type: '(prompt: string, item: SuggestionItem) => void', description: '点击建议时触发，返回解析后的提示词与标准条目对象。' },
  { name: 'layout', type: "'wrap' | 'scroll' | 'grid'", default: "'wrap'", description: '排列方式：自动换行胶囊、单行横向滚动或双列引导卡片。' },
  { name: 'size', type: "'sm' | 'md'", default: "'md'", description: '胶囊尺寸档位。' },
  { name: 'disabled', type: 'boolean', default: 'false', description: '整体禁用全部建议项。' },
]

export function PromptInputDocPage() {
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [webSearch, setWebSearch] = useState(true)
  const [attachments, setAttachments] = useState<string[]>(['design-tokens.css', '首页走查.png'])

  const handleSubmit = (val: string) => {
    setText('')
    setLoading(true)
    toast.info(`已发送：${val.slice(0, 20)}`)
    window.setTimeout(() => setLoading(false), 1800)
  }

  return (
    <DocPage
      title="PromptInput 提示词输入框"
      lead="面向 AI 对话与创作场景的自适应多行输入容器，内置附件槽、工具栏、IME 安全的回车提交与停止生成切换。"
    >
      <DocSection
        title="完整对话输入栏"
        description="支持按 Enter 直接发送、Shift+Enter 换行；发送后自动切为停止生成按钮。"
      >
        <Demo
          layout="block"
          code={`<PromptInput
  value={text}
  onValueChange={setText}
  onSubmit={handleSubmit}
  loading={loading}
  onStop={() => setLoading(false)}
  toolbar={<Tag size="sm" selected={webSearch} onSelect={() => setWebSearch((v) => !v)}>联网搜索</Tag>}
/>`}
        >
          <div style={{ maxWidth: 580, margin: '0 auto' }}>
            <PromptInput
              value={text}
              onValueChange={setText}
              onSubmit={handleSubmit}
              loading={loading}
              onStop={() => {
                setLoading(false)
                toast.warning('已停止生成')
              }}
              maxLength={400}
              header={
                attachments.length > 0 ? (
                  <>
                    {attachments.map((name) => (
                      <Tag
                        key={name}
                        size="sm"
                        onClose={() => setAttachments((prev) => prev.filter((item) => item !== name))}
                      >
                        {name}
                      </Tag>
                    ))}
                  </>
                ) : undefined
              }
              toolbar={
                <>
                  <Tag
                    size="sm"
                    selected={webSearch}
                    onSelect={() => setWebSearch((v) => !v)}
                  >
                    联网搜索
                  </Tag>
                  <Badge size="sm">深度思考</Badge>
                </>
              }
            />
          </div>
        </Demo>
      </DocSection>

      <DocSection title="禁用态">
        <Demo layout="block">
          <div style={{ maxWidth: 580, margin: '0 auto' }}>
            <PromptInput disabled defaultValue="当前会话已归档，仅支持只读浏览" />
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="PromptInputProps"
          extendsNote="继承 Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'onSubmit' | 'defaultValue'>，ref 转发至内部 <textarea>"
          rows={PROMPT_INPUT_PROPS}
        />
        <A11yNotes
          items={[
            <>中文或日文输入法正在组合选词（<code>isComposing</code>）时按 Enter 不会误触发提交。</>,
            <>发送与停止按钮均为原生 <code>&lt;button&gt;</code>，提供清晰的 <code>aria-label</code> 与焦点环。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

export function ToolCallDocPage() {
  return (
    <DocPage
      title="ToolCall 工具调用"
      lead="在 Agent 回复流中呈现外部工具、检索或代码执行的运行状态、耗时与可展开入参结果。"
    >
      <DocSection
        title="多状态执行链"
        description="支持等待、执行中、完成、失败四种状态；有入参或结果时点击整行展开详情。"
      >
        <Demo
          layout="block"
          code={`<ToolCall
  name="web_search"
  summary="vellen-ui 主题变量规范"
  status="success"
  duration={320}
  input='{"query": "vellen-ui tokens", "limit": 5}'
  output="命中 5 篇相关文档，已提取核心 6 个色彩变量。"
/>`}
        >
          <div className="u-stack" style={{ maxWidth: 560, margin: '0 auto' }}>
            <ToolCall
              name="web_search"
              icon={<SearchIcon size={14} />}
              summary="vellen-ui 语义令牌与深色模式"
              status="success"
              duration={320}
              defaultOpen
              input={'{\n  "query": "vellen-ui --vl-accent color-mix",\n  "limit": 5\n}'}
              output="命中 5 篇文档，确认所有派生色均通过 WCAG AA 4.5:1 校验。"
            />
            <ToolCall
              name="run_build"
              icon={<TerminalIcon size={14} />}
              summary="npm run typecheck && npm test"
              status="running"
              duration={1480}
              input="npm run typecheck && npm test"
            />
            <ToolCall
              name="fetch_weather"
              summary="上海 · 未来 24 小时"
              status="error"
              duration={2100}
              output="上游接口超时（504 Gateway Timeout），已准备自动降级。"
            />
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="ToolCallProps"
          extendsNote="继承 Omit<React.HTMLAttributes<HTMLDivElement>, 'title'>，ref 转发至外层 <div>"
          rows={TOOL_CALL_PROPS}
        />
        <A11yNotes
          items={[
            <>提供 <code>input</code>、<code>output</code> 或 <code>children</code> 时头部可交互展开，自动维护 <code>aria-expanded</code> 与 <code>aria-controls</code>。</>,
            <>状态图标附带中文 <code>aria-label</code>（等待执行 / 执行中 / 已完成 / 执行失败），不仅依赖颜色区分。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

const STREAM_SAMPLE =
  'vellen-ui 采用零第三方运行时依赖的纯 CSS 分层架构。只需要覆盖 6 个基础色彩变量，深浅模式、悬停反馈与无障碍对比度都会由浏览器自动派生。'

export function StreamingTextDocPage() {
  const [cursor, setCursor] = useState<StreamingTextCursor>('dot')
  const [len, setLen] = useState(STREAM_SAMPLE.length)
  const [streaming, setStreaming] = useState(true)

  useEffect(() => {
    if (!streaming) return
    if (len >= STREAM_SAMPLE.length) return
    const id = window.setInterval(() => {
      setLen((n) => {
        if (n + 2 >= STREAM_SAMPLE.length) {
          setStreaming(false)
          return STREAM_SAMPLE.length
        }
        return n + 2
      })
    }, 45)
    return () => window.clearInterval(id)
  }, [streaming, len])

  const replay = () => {
    setLen(4)
    setStreaming(true)
  }

  return (
    <DocPage
      title="StreamingText 流式文本"
      lead="零依赖呈现实时生成的回复文字与柔和光标，支持圆点、竖线、方块光标并在输出完成后自动收敛。"
    >
      <DocSection
        title="实时流式输出与光标样式"
        description="切换光标外观或点击「重播输出」，观察流式到达与收尾效果。"
      >
        <Demo
          layout="block"
          code={`<StreamingText text={reply} streaming={isStreaming} cursor="dot" />`}
        >
          <div className="u-stack" style={{ maxWidth: 560, margin: '0 auto' }}>
            <div className="u-between">
              <Segmented<StreamingTextCursor>
                size="sm"
                aria-label="光标样式"
                value={cursor}
                onChange={setCursor}
                options={[
                  { value: 'dot', label: '圆点' },
                  { value: 'bar', label: '竖线' },
                  { value: 'block', label: '方块' },
                  { value: 'none', label: '无' },
                ]}
              />
              <Button size="sm" variant="secondary" onClick={replay}>
                重播输出
              </Button>
            </div>
            <StreamingText
              text={STREAM_SAMPLE.slice(0, len)}
              streaming={streaming}
              cursor={cursor}
            />
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="StreamingTextProps"
          extendsNote="继承 React.HTMLAttributes<HTMLDivElement>，ref 转发至外层 <div>"
          rows={STREAMING_TEXT_PROPS}
        />
        <A11yNotes
          items={[
            <>流式输出时自动标记 <code>aria-busy=&quot;true&quot;</code> 与 <code>aria-live=&quot;polite&quot;</code>，屏幕阅读器会在停顿处礼貌播报新内容。</>,
            <>光标为装饰元素（<code>aria-hidden=&quot;true&quot;</code>），闪烁时长遵循 <code>var(--vl-ms)</code>。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

export function SuggestionChipsDocPage() {
  const [picked, setPicked] = useState('')

  return (
    <DocPage
      title="SuggestionChips 快捷建议"
      lead="在空会话或回复末尾提供一键点选的提示词胶囊或双列引导卡片，降低用户的起手输入成本。"
    >
      <DocSection
        title="胶囊换行"
        description="最适合放在回复下方作为追问建议，直接传字符串数组即可使用。"
      >
        <Demo
          layout="block"
          code={`<SuggestionChips
  items={['总结成三点要点', '改写得更口语一些', '补一段 React 示例', '检查无障碍属性']}
  onSelect={(prompt) => toast.info(prompt)}
/>`}
        >
          <div className="u-stack" style={{ maxWidth: 560, margin: '0 auto' }}>
            <SuggestionChips
              aria-label="追问建议"
              items={['总结成三点要点', '改写得更口语一些', '补一段 React 示例', '检查无障碍属性']}
              onSelect={(prompt) => {
                setPicked(prompt)
                toast.info(`已填入：${prompt}`)
              }}
            />
            {picked && <span className="u-muted">最近点击：{picked}</span>}
          </div>
        </Demo>
      </DocSection>

      <DocSection
        title="双列引导卡片"
        description="layout='grid' 搭配 description 与图标，适合新会话的空白欢迎页。"
      >
        <Demo layout="block">
          <div style={{ maxWidth: 580, margin: '0 auto' }}>
            <SuggestionChips
              aria-label="开始对话建议"
              layout="grid"
              items={[
                {
                  id: 'theme',
                  icon: <SparklesIcon size={15} />,
                  label: '帮我定制一套品牌主题',
                  description: '只覆盖 6 个基础变量，自动推导深浅色',
                  prompt: '请根据品牌色 #2563EB 生成一套浅色与深色主题变量',
                },
                {
                  id: 'review',
                  icon: <SearchIcon size={15} />,
                  label: '走查表单的无障碍细节',
                  description: '检查标签关联、键盘焦点与错误播报',
                },
                {
                  id: 'copy',
                  icon: <TerminalIcon size={15} />,
                  label: '精简按钮与空态文案',
                  description: '去掉生硬的工程术语，改为自然中文',
                },
                {
                  id: 'disabled',
                  label: '语音对话模式（即将上线）',
                  description: '当前暂不可用',
                  disabled: true,
                },
              ]}
              onSelect={(prompt) => toast.success(`已选择：${prompt}`)}
            />
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="SuggestionChipsProps"
          extendsNote="继承 Omit<React.HTMLAttributes<HTMLDivElement>, 'onSelect'>，ref 转发至外层 <div role='group'>"
          rows={SUGGESTION_PROPS}
        />
        <A11yNotes
          items={[
            <>容器带 <code>role=&quot;group&quot;</code>，每条建议都是原生 <code>&lt;button type=&quot;button&quot;&gt;</code>，支持 Tab 遍历与 Enter / Space 触发。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

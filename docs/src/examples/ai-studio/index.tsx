import { useEffect, useRef, useState } from 'react'
import {
  Badge,
  Button,
  CodeBlock,
  Image,
  ImageGeneration,
  ProgressRing,
  PromptInput,
  SlidingNav,
  SplitPane,
  StreamingText,
  SuggestionChips,
  Tabs,
  Tag,
  Thinking,
  ToolCall,
  Tree,
  toast,
} from 'vellen-ui'
import { ImageSparkIcon, SearchIcon, SparklesIcon, TerminalIcon } from '../../../../src/core/icons'
import { PlusIcon } from '../../home/showcaseArt'
import {
  AI_DEMO_STUDIO_ART,
  AI_GARDEN_ART,
  AI_POSTER_LAMP_ART,
  ARTIFACT_TREE,
  FILE_SNIPPETS,
  INITIAL_THREADS,
  STARTER_PROMPTS,
  type StudioMessage,
  type StudioThread,
} from './data'

export function AiStudioApp() {
  const [threads, setThreads] = useState<StudioThread[]>(INITIAL_THREADS)
  const [activeThreadId, setActiveThreadId] = useState<string>('th-design')
  const [draft, setDraft] = useState('')
  const [deepThink, setDeepThink] = useState(true)
  const [imageMode, setImageMode] = useState(false)
  const [running, setRunning] = useState(false)
  const [selectedFile, setSelectedFile] = useState('f-tokens')
  const [showInspector, setShowInspector] = useState(true)
  const timersRef = useRef<number[]>([])
  const scrollRef = useRef<HTMLDivElement | null>(null)

  const clearRunTimers = () => {
    for (const id of timersRef.current) window.clearTimeout(id)
    timersRef.current = []
  }

  useEffect(() => () => clearRunTimers(), [])

  const activeThread = threads.find((t) => t.id === activeThreadId) ?? threads[0]

  const patchMessage = (
    threadId: string,
    msgId: string,
    updater: (msg: StudioMessage) => StudioMessage,
  ) => {
    setThreads((prev) =>
      prev.map((th) =>
        th.id !== threadId
          ? th
          : { ...th, messages: th.messages.map((m) => (m.id === msgId ? updater(m) : m)) },
      ),
    )
  }

  const stopGeneration = () => {
    clearRunTimers()
    setRunning(false)
    setThreads((prev) =>
      prev.map((th) =>
        th.id !== activeThread.id
          ? th
          : {
              ...th,
              messages: th.messages.map((m) =>
                m.streaming
                  ? {
                      ...m,
                      streaming: false,
                      thinking:
                        m.thinking?.status === 'thinking'
                          ? { ...m.thinking, status: 'error' }
                          : m.thinking,
                      image:
                        m.image?.status === 'generating'
                          ? { ...m.image, status: 'error', stage: '已手动中止生成' }
                          : m.image,
                    }
                  : m,
              ),
            },
      ),
    )
    toast.warning('已停止本次生成')
  }

  const sendPrompt = (rawPrompt: string) => {
    const prompt = rawPrompt.trim()
    if (!prompt || running) return

    clearRunTimers()
    setDraft('')
    setRunning(true)

    const threadId = activeThread.id
    const wantsImage = imageMode || /画|生成.*图|插画|封面|海报|配图/.test(prompt)
    const pickedArt = /绿植|盆栽/.test(prompt)
      ? AI_GARDEN_ART
      : /台灯|暖光/.test(prompt)
        ? AI_POSTER_LAMP_ART
        : AI_DEMO_STUDIO_ART

    const userMsg: StudioMessage = { id: `u-${Date.now()}`, role: 'user', text: prompt }
    const assistantId = `a-${Date.now() + 1}`
    const initialAssistant: StudioMessage = {
      id: assistantId,
      role: 'assistant',
      text: '',
      streaming: true,
      thinking: deepThink
        ? {
            status: 'thinking',
            duration: '0.8s',
            steps: ['解析意图与上下文约束…'],
            body: wantsImage
              ? '先确定画面主体、光照方向和低饱和配色，再调用文生图管线渐进渲染。'
              : '检索当前组件库令牌、交互约定与无障碍实现细节。',
          }
        : undefined,
      tools: [
        {
          id: `tc-${Date.now()}`,
          name: wantsImage ? 'image_generate' : 'docs_search',
          summary: prompt.slice(0, 26),
          status: 'running',
          duration: 0,
          input: JSON.stringify({ prompt, mode: wantsImage ? 'image' : 'text' }, null, 2),
          output: '等待返回…',
        },
      ],
      image: wantsImage
        ? {
            status: 'generating',
            src: pickedArt,
            prompt,
            stage: '构图与光影铺陈…',
            progress: 18,
          }
        : undefined,
    }

    setThreads((prev) =>
      prev.map((th) =>
        th.id !== threadId
          ? th
          : {
              ...th,
              title: th.messages.length === 0 ? prompt.slice(0, 12) : th.title,
              tag: wantsImage ? '生图' : '对话',
              messages: [...th.messages, userMsg, initialAssistant],
            },
      ),
    )

    const schedule = (ms: number, fn: () => void) => {
      timersRef.current.push(window.setTimeout(fn, ms))
    }

    schedule(60, () => {
      if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    })

    // Stage 1: Thinking progress + image 48%
    schedule(650, () => {
      patchMessage(threadId, assistantId, (m) => ({
        ...m,
        thinking: m.thinking
          ? {
              ...m.thinking,
              duration: '1.6s',
              steps: [...m.thinking.steps, wantsImage ? '细化画面材质与柔和投影…' : '核对组件 API 与无障碍状态…'],
            }
          : undefined,
        image: m.image ? { ...m.image, progress: 52, stage: '细化质感与色彩层次…' } : undefined,
      }))
    })

    // Stage 2: Thinking done + ToolCall success + image 84%
    schedule(1350, () => {
      patchMessage(threadId, assistantId, (m) => ({
        ...m,
        thinking: m.thinking ? { ...m.thinking, status: 'done', duration: 2.3 } : undefined,
        tools: m.tools?.map((tc) => ({
          ...tc,
          status: 'success',
          duration: wantsImage ? 1420 : 310,
          output: wantsImage ? '已输出 640×480 成图，应用柔和显影过渡。' : '命中 4 篇核心设计文档与单测约束。',
        })),
        image: m.image ? { ...m.image, progress: 86, stage: '最后锐化与色彩微调…' } : undefined,
      }))
    })

    // Stage 3: Stream text response + reveal image
    const finalReply = wantsImage
      ? `已根据「${prompt}」完成插画渲染。画面采用低饱和漫反射光影，成图已自动加入右侧作品画廊，点击图片即可放大预览。`
      : `针对「${prompt}」整理了三点核心要点：\n1. 色彩层仅需覆盖 6 个 --vl-* 基础变量，其余悬停、柔底和 AA 文本色自动派生。\n2. Table、SlidingNav 与全部下拉菜单共用平滑跟随背板，减弱动效环境下自动静止。\n3. 所有浮层均接入 overlayStack，支持嵌套 Esc 逐层关闭与焦点回收。`

    const chunks = 12
    for (let i = 1; i <= chunks; i += 1) {
      schedule(1450 + i * 75, () => {
        const sliceEnd = Math.ceil((finalReply.length * i) / chunks)
        const isLast = i === chunks
        patchMessage(threadId, assistantId, (m) => ({
          ...m,
          text: finalReply.slice(0, sliceEnd),
          streaming: !isLast,
          image: m.image && isLast ? { ...m.image, status: 'ready', progress: 100, stage: '已完成' } : m.image,
          suggestions: isLast
            ? wantsImage
              ? ['再换一种配色重绘', '导出为 16:9 宽屏']
              : ['生成配套的插画主视觉', '给出最小接入代码']
            : undefined,
        }))
        if (isLast) setRunning(false)
      })
    }
  }

  const galleryImages = threads.flatMap((th) =>
    th.messages
      .filter((m) => m.image && m.image.status === 'ready')
      .map((m) => ({ id: m.id, src: m.image!.src, prompt: m.image!.prompt })),
  )

  const handleNewThread = () => {
    if (running) stopGeneration()
    const id = `th-${Date.now()}`
    setThreads((prev) => [{ id, title: '新会话', tag: '空白', messages: [] }, ...prev])
    setActiveThreadId(id)
  }

  const chatPane = (
    <div className="ai-chat">
      <div className="ai-messages" ref={scrollRef}>
        {activeThread.messages.length === 0 ? (
          <div className="ai-welcome">
            <span className="ai-welcome__icon" aria-hidden="true">
              <SparklesIcon size={22} />
            </span>
            <h2 className="ai-welcome__title">今天想一起创作什么？</h2>
            <p className="ai-welcome__desc">
              点选下方任一建议，或直接输入提示词，实时体验思考过程、工具调用、流式文本与文生图显影。
            </p>
            <SuggestionChips
              layout="grid"
              aria-label="推荐起手提示词"
              items={STARTER_PROMPTS.map((item) => ({
                ...item,
                icon: item.id === 's1' || item.id === 's3' ? <ImageSparkIcon size={15} /> : <SparklesIcon size={15} />,
              }))}
              onSelect={(prompt) => sendPrompt(prompt)}
            />
          </div>
        ) : (
          activeThread.messages.map((msg) =>
            msg.role === 'user' ? (
              <div key={msg.id} className="ai-msg ai-msg--user">
                <div className="ai-bubble">{msg.text}</div>
              </div>
            ) : (
              <div key={msg.id} className="ai-msg ai-msg--assistant">
                {msg.thinking && (
                  <Thinking
                    status={msg.thinking.status}
                    duration={msg.thinking.duration}
                    defaultOpen={msg.thinking.status === 'thinking'}
                    steps={msg.thinking.steps}
                  >
                    {msg.thinking.body}
                  </Thinking>
                )}

                {msg.tools && msg.tools.length > 0 && (
                  <div className="ai-tools">
                    {msg.tools.map((tc) => (
                      <ToolCall
                        key={tc.id}
                        name={tc.name}
                        icon={tc.name.includes('image') ? <ImageSparkIcon size={14} /> : <SearchIcon size={14} />}
                        summary={tc.summary}
                        status={tc.status}
                        duration={tc.duration || undefined}
                        input={tc.input}
                        output={tc.output}
                      />
                    ))}
                  </div>
                )}

                {msg.text && (
                  <StreamingText text={msg.text} streaming={Boolean(msg.streaming)} cursor="dot" />
                )}

                {msg.image && (
                  <div className="ai-imggen-wrap">
                    {msg.image.status === 'ready' ? (
                      <Image
                        src={msg.image.src}
                        alt={msg.image.prompt}
                        aspectRatio="4 / 3"
                        preview
                        caption={msg.image.prompt}
                      />
                    ) : (
                      <ImageGeneration
                        status={msg.image.status}
                        src={msg.image.src}
                        aspectRatio="4 / 3"
                        progress={msg.image.progress}
                        stage={msg.image.stage}
                        prompt={msg.image.prompt}
                        onRetry={() => sendPrompt(msg.image!.prompt)}
                      />
                    )}
                  </div>
                )}

                {msg.suggestions && msg.suggestions.length > 0 && !running && (
                  <SuggestionChips
                    size="sm"
                    aria-label="追问建议"
                    items={msg.suggestions}
                    onSelect={(p) => sendPrompt(p)}
                  />
                )}
              </div>
            ),
          )
        )}
      </div>

      <div className="ai-composer">
        <PromptInput
          value={draft}
          onValueChange={setDraft}
          onSubmit={sendPrompt}
          loading={running}
          onStop={stopGeneration}
          placeholder={imageMode ? '描述你想生成的画面、光线与构图…' : '输入问题，或试着说「画一张清晨绿植封面」…'}
          toolbar={
            <>
              <Tag size="sm" selected={deepThink} onSelect={() => setDeepThink((v) => !v)}>
                深度思考
              </Tag>
              <Tag size="sm" selected={imageMode} onSelect={() => setImageMode((v) => !v)}>
                文生图
              </Tag>
            </>
          }
        />
      </div>
    </div>
  )

  const inspectorPane = (
    <div className="ai-inspector">
      <Tabs
        defaultValue="gallery"
        aria-label="右侧预览面板"
        items={[
          {
            value: 'gallery',
            label: `作品画廊 (${galleryImages.length})`,
            content: (
              <div className="ai-gallery">
                {galleryImages.map((img) => (
                  <div key={img.id} className="ai-gallery__card">
                    <Image
                      src={img.src}
                      alt={img.prompt}
                      aspectRatio="4 / 3"
                      preview
                      caption={img.prompt}
                    />
                    <span className="ai-gallery__cap">{img.prompt}</span>
                  </div>
                ))}
              </div>
            ),
          },
          {
            value: 'files',
            label: '产物文件',
            content: (
              <div className="ai-files">
                <Tree
                  aria-label="工程产物树"
                  nodes={ARTIFACT_TREE}
                  defaultExpandedIds={['dir-tokens', 'dir-ai']}
                  selectedId={selectedFile}
                  onSelect={(id) => {
                    if (FILE_SNIPPETS[id]) setSelectedFile(id)
                  }}
                />
                <CodeBlock
                  language="tsx"
                  filename={selectedFile.replace(/^f-/, '')}
                  code={FILE_SNIPPETS[selectedFile] ?? '// 选择左侧文件查看片段'}
                />
              </div>
            ),
          },
        ]}
      />
    </div>
  )

  return (
    <div className="app-shell ai-shell">
      <aside className="app-sidebar">
        <div className="app-brand">
          <span className="app-brand__mark" aria-hidden="true">
            <SparklesIcon size={15} />
          </span>
          <span>灵感工坊</span>
        </div>

        <Button
          variant="primary"
          size="sm"
          block
          leading={<PlusIcon size={14} />}
          onClick={handleNewThread}
        >
          新建对话
        </Button>

        <SlidingNav className="app-nav" pillVariant="raised" aria-label="会话列表">
          <div className="app-nav__label">近期会话</div>
          {threads.map((th) => (
            <button
              key={th.id}
              type="button"
              className="app-nav__item vl-focusable"
              aria-current={th.id === activeThread.id ? 'page' : undefined}
              onClick={() => setActiveThreadId(th.id)}
            >
              <TerminalIcon size={15} />
              <span className="ai-nav-title">{th.title}</span>
              <span className="app-nav__count">{th.tag}</span>
            </button>
          ))}
        </SlidingNav>

        <div className="ai-quota">
          <ProgressRing value={78} size={52} strokeWidth={6} label="本月算力额度" />
          <div className="ai-quota__meta">
            <div className="ai-quota__title">本月算力额度</div>
            <div className="app-muted">已用 78% · 重置还剩 2 天</div>
          </div>
        </div>
      </aside>

      <div className="app-main">
        <header className="app-topbar">
          <div>
            <h1 className="app-topbar__title">{activeThread.title}</h1>
            <p className="app-topbar__sub">
              集成 Thinking · ToolCall · ImageGeneration · PromptInput · StreamingText · Tree · SplitPane
            </p>
          </div>
          <div className="u-row" style={{ gap: 8 }}>
            <Badge size="sm" variant={running ? 'accent' : 'verified'}>
              {running ? '生成中' : '就绪'}
            </Badge>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setShowInspector((v) => !v)}
            >
              {showInspector ? '隐藏右侧画廊' : '展开右侧画廊'}
            </Button>
          </div>
        </header>

        <div className="ai-workspace">
          {showInspector ? (
            <SplitPane
              className="ai-split"
              defaultSize={63}
              minSize={42}
              maxSize={78}
              first={chatPane}
              second={inspectorPane}
            />
          ) : (
            chatPane
          )}
        </div>
      </div>
    </div>
  )
}

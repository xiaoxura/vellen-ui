import { useEffect, useState } from 'react'
import { Button, ImageGeneration, Segmented, Thinking, toast, type ImageGenerationStatus } from 'vellen-ui'
import { A11yNotes, Demo, DocPage, DocSection, PropsTable, type PropRow } from '../../doc/DocKit'

/** Built-in SVG data URI so ImageGeneration demos work offline with zero external assets. */
export const AI_DEMO_STUDIO_ART = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#E7EEF9"/>
      <stop offset="55%" stop-color="#F6ECE8"/>
      <stop offset="100%" stop-color="#EDE5DC"/>
    </linearGradient>
    <linearGradient id="sun" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FFD9A8" stop-opacity="0.85"/>
      <stop offset="100%" stop-color="#F5A9B8" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="table" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#E2D5C5"/>
      <stop offset="100%" stop-color="#CCB9A3"/>
    </linearGradient>
  </defs>
  <rect width="640" height="480" fill="url(#sky)"/>
  <circle cx="490" cy="110" r="165" fill="url(#sun)"/>
  <path d="M0 320 Q180 288 360 310 T640 296 L640 480 L0 480 Z" fill="url(#table)"/>
  <ellipse cx="290" cy="366" rx="135" ry="20" fill="#8C735B" opacity="0.22"/>
  <path d="M214 205 h144 v108 c0 36-28 58-72 58 s-72-22-72-58 Z" fill="#3B6EE8"/>
  <path d="M358 232 c40 0 44 68 0 72" fill="none" stroke="#2952BA" stroke-width="18" stroke-linecap="round"/>
  <ellipse cx="286" cy="205" rx="72" ry="15" fill="#2952BA"/>
  <ellipse cx="286" cy="206" rx="60" ry="10" fill="#5A3923"/>
  <rect x="242" y="252" width="88" height="36" rx="10" fill="#F8F9FC" opacity="0.92"/>
  <rect x="256" y="264" width="46" height="6" rx="3" fill="#2952BA" opacity="0.72"/>
  <rect x="256" y="275" width="28" height="4.5" rx="2.25" fill="#2952BA" opacity="0.4"/>
  <path d="M262 176 c-10-16 12-26 0-44 M290 170 c-10-16 12-26 0-44 M318 176 c-10-16 12-26 0-44" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" opacity="0.75"/>
  <circle cx="468" cy="336" r="46" fill="#3FA56E" opacity="0.88"/>
  <circle cx="502" cy="312" r="34" fill="#63C08C" opacity="0.85"/>
  <path d="M446 346 h74 l-10 54 h-54 Z" fill="#D59A6A"/>
</svg>`,
)}`

const THINKING_PROPS: PropRow[] = [
  {
    name: 'status',
    type: "'thinking' | 'done' | 'error'",
    default: "'done'",
    description: '推理状态：思考中带标题扫光与脉冲图标，完成后安静收起。',
  },
  {
    name: 'title',
    type: 'React.ReactNode',
    description: '顶部标题，未传时随 status 自动显示「思考中… / 已深度思考 / 思考已中断」。',
  },
  {
    name: 'duration',
    type: 'number | string',
    description: '耗时标签；传数字自动按秒格式化（如 4.2 显示为 4.2s）。',
  },
  {
    name: 'steps',
    type: 'ReadonlyArray<React.ReactNode>',
    description: '可选的结构化思考步骤列表，展示在折叠正文中。',
  },
  {
    name: 'open',
    type: 'boolean',
    description: '受控展开状态。',
  },
  {
    name: 'defaultOpen',
    type: 'boolean',
    default: 'false',
    description: '非受控初始展开状态。',
  },
  {
    name: 'onOpenChange',
    type: '(open: boolean) => void',
    description: '展开或收起推理过程时的回调。',
  },
  {
    name: 'variant',
    type: "'card' | 'subtle'",
    default: "'card'",
    description: '外观风格：细描边卡片（card）或轻量行内折叠条（subtle）。',
  },
  {
    name: 'icon',
    type: 'React.ReactNode',
    description: '自定义左侧图标，替代默认状态图标。',
  },
]

const IMAGE_GEN_PROPS: PropRow[] = [
  {
    name: 'status',
    type: "'idle' | 'generating' | 'ready' | 'error'",
    default: "'generating'",
    description: '生成阶段：等待中、弥散光晕生成中、去模糊显影完成、失败重试。',
  },
  {
    name: 'src',
    type: 'string',
    description: '成图地址；生成中若传入预览图地址，会在光晕下方以模糊底图呈现。',
  },
  {
    name: 'alt',
    type: 'string',
    default: "'生成的图片'",
    description: '成图的无障碍替代文本。',
  },
  {
    name: 'aspectRatio',
    type: 'string | number',
    default: "'4 / 3'",
    description: '画幅比例（如 1 / 1、4 / 3、16 / 9）。',
  },
  {
    name: 'progress',
    type: 'number',
    description: '0–100 的明确生成进度；不传时显示平滑的不定进度滑条。',
  },
  {
    name: 'stage',
    type: 'React.ReactNode',
    description: '阶段提示文案（如「构图与色彩铺陈…」「细化光影材质…」）。',
  },
  {
    name: 'prompt',
    type: 'string',
    description: '可选的底部毛玻璃提示词摘录。',
  },
  {
    name: 'errorMessage',
    type: 'React.ReactNode',
    default: "'图片生成失败，请重试'",
    description: 'error 状态下的错误说明。',
  },
  {
    name: 'retryLabel',
    type: 'string',
    default: "'重新生成'",
    description: 'error 状态重试按钮文字。',
  },
  {
    name: 'onRetry',
    type: '() => void',
    description: '点击重试按钮时的回调；不传时不渲染重试按钮。',
  },
  {
    name: 'actions',
    type: 'React.ReactNode',
    description: '成图后悬停在右上角的浮层操作区（如下载、放大、复制）。',
  },
]

export function ThinkingDocPage() {
  const [liveStatus, setLiveStatus] = useState<'thinking' | 'done'>('thinking')
  const [liveOpen, setLiveOpen] = useState(true)

  return (
    <DocPage
      title="Thinking 思考过程"
      lead="呈现模型的流式推理状态与可折叠思维链。思考中标题带柔和扫光，完成后自动退回安静胶囊。"
    >
      <DocSection
        title="流式思考与完成切换"
        description="点击按钮模拟思考完成；展开正文会以细竖线安静收纳推理内容与步骤。"
      >
        <Demo
          layout="block"
          code={`<Thinking
  status="thinking"
  duration={3.8}
  defaultOpen
  steps={['拆解浅色与深色对比度要求', '检索 16 套主题的语义令牌']}
>
  优先复用 --vl-accent 混合出的柔和底色，避免引入硬编码色值。
</Thinking>`}
        >
          <div className="u-stack" style={{ maxWidth: 540, margin: '0 auto' }}>
            <div className="u-row" style={{ gap: 8 }}>
              <Segmented<'thinking' | 'done'>
                size="sm"
                aria-label="思考状态切换"
                value={liveStatus}
                onChange={(v) => {
                  setLiveStatus(v)
                  setLiveOpen(v === 'thinking')
                }}
                options={[
                  { value: 'thinking', label: '思考中' },
                  { value: 'done', label: '已完成' },
                ]}
              />
            </div>
            <Thinking
              status={liveStatus}
              duration={liveStatus === 'thinking' ? '3.8s' : 4.2}
              open={liveOpen}
              onOpenChange={setLiveOpen}
              steps={
                liveStatus === 'thinking'
                  ? ['拆解浅色与深色对比度要求', '正在推导 16 套主题下的光晕透明度…']
                  : ['拆解浅色与深色对比度要求', '已校对 16 套主题下的光晕透明度', '生成最终组件方案']
              }
            >
              优先用 color-mix() 从 --vl-accent 与 --vl-card 自动派生柔和层次，在深色模式下同步压低扫光亮度，确保不刺眼。
            </Thinking>
          </div>
        </Demo>
      </DocSection>

      <DocSection
        title="轻量行内变体与中断态"
        description="variant='subtle' 适合直接放在对话气泡顶部，不额外增加卡片层级。"
      >
        <Demo layout="block">
          <div className="u-stack" style={{ maxWidth: 540, margin: '0 auto' }}>
            <Thinking variant="subtle" status="done" duration={2.6}>
              已比对近 30 天订单波动，异常主要集中在周二晚间促销活动。
            </Thinking>
            <Thinking variant="card" status="error" title="推理已中止" duration={1.4}>
              请求在等待上游上下文时被用户手动取消。
            </Thinking>
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="ThinkingProps"
          extendsNote="继承 Omit<React.HTMLAttributes<HTMLDivElement>, 'title'>，ref 转发至外层 <div>"
          rows={THINKING_PROPS}
        />
        <A11yNotes
          items={[
            <>存在折叠正文或步骤时，头部渲染为原生 <code>&lt;button&gt;</code>，通过 <code>aria-expanded</code> 与 <code>aria-controls</code> 关联内容区。</>,
            <>开启减弱动效（<code>prefers-reduced-motion: reduce</code> 或 <code>data-motion=&quot;reduced&quot;</code>）时，扫光与脉冲动画自动停止。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

const STAGES = [
  '理解提示词与构图…',
  '铺陈清晨光影与色调…',
  '细化陶瓷釉面与纹理…',
  '最后锐化与色彩微调…',
] as const

export function ImageGenerationDocPage() {
  const [status, setStatus] = useState<ImageGenerationStatus>('generating')
  const [progress, setProgress] = useState(58)

  useEffect(() => {
    if (status !== 'generating') return
    const timer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 96) {
          setStatus('ready')
          return 100
        }
        return prev + 6
      })
    }, 450)
    return () => window.clearInterval(timer)
  }, [status])

  const startDemo = () => {
    setProgress(12)
    setStatus('generating')
  }

  const stageText = STAGES[Math.min(STAGES.length - 1, Math.floor((progress / 100) * STAGES.length))]

  return (
    <DocPage
      title="ImageGeneration 图片生成过渡"
      lead="为文生图与图像编辑提供安静的弥散光晕加载态，成图时以去模糊显影自然过渡，并内置空态与失败重试。"
    >
      <DocSection
        title="完整生命周期演示"
        description="点击「模拟生成」体验弥散光晕、模糊预览推进与成图显影，也可直接切换各个状态。"
      >
        <Demo
          layout="block"
          code={`<ImageGeneration
  status="generating"
  progress={58}
  stage="铺陈清晨光影与色调…"
  prompt="清晨窗边的手工蓝色陶瓷杯与绿植，柔和自然光"
/>`}
        >
          <div className="u-stack" style={{ maxWidth: 460, margin: '0 auto' }}>
            <div className="u-between">
              <Segmented<ImageGenerationStatus>
                size="sm"
                aria-label="图片生成状态"
                value={status}
                onChange={(next) => {
                  if (next === 'generating') setProgress(42)
                  setStatus(next)
                }}
                options={[
                  { value: 'idle', label: '等待' },
                  { value: 'generating', label: '生成中' },
                  { value: 'ready', label: '成图' },
                  { value: 'error', label: '失败' },
                ]}
              />
              <Button size="sm" variant="secondary" onClick={startDemo}>
                模拟生成
              </Button>
            </div>

            <ImageGeneration
              status={status}
              src={progress > 40 || status === 'ready' ? AI_DEMO_STUDIO_ART : undefined}
              alt="清晨窗边的手工陶瓷杯与绿植"
              progress={status === 'generating' ? progress : undefined}
              stage={status === 'generating' ? stageText : '输入提示词开始创作'}
              prompt="清晨窗边的手工蓝色陶瓷杯与绿植，柔和自然光"
              onRetry={startDemo}
              actions={
                <>
                  <Button size="xs" variant="ghost" onClick={() => toast.success('已保存图片')}>
                    保存
                  </Button>
                  <Button size="xs" variant="secondary" onClick={startDemo}>
                    重绘
                  </Button>
                </>
              }
            />
          </div>
        </Demo>
      </DocSection>

      <DocSection
        title="多画幅并排"
        description="通过 aspectRatio 适配方形头像、竖版海报或宽屏封面；不传 progress 时自动切换为不定进度滑条。"
      >
        <Demo layout="block">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 210px), 1fr))',
              gap: 14,
              alignItems: 'start',
            }}
          >
            <ImageGeneration
              status="generating"
              aspectRatio="1 / 1"
              stage="构图中…"
              prompt="极简纸艺建筑模型 · 1:1"
            />
            <ImageGeneration
              status="ready"
              aspectRatio="1 / 1"
              src={AI_DEMO_STUDIO_ART}
              alt="成图预览"
              prompt="清晨陶瓷杯 · 已完成"
            />
            <ImageGeneration
              status="error"
              aspectRatio="1 / 1"
              errorMessage="内容安全审查未通过"
              onRetry={() => toast.info('已重新提交生成请求')}
            />
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="ImageGenerationProps"
          extendsNote="继承 Omit<React.HTMLAttributes<HTMLDivElement>, 'title'>，ref 转发至外层画框 <div>"
          rows={IMAGE_GEN_PROPS}
        />
        <A11yNotes
          items={[
            <>生成阶段自动标记 <code>aria-busy=&quot;true&quot;</code> 并输出 <code>role=&quot;status&quot;</code> 与 <code>role=&quot;progressbar&quot;</code>。</>,
            <>失败状态以 <code>role=&quot;alert&quot;</code> 播报错误信息，重试按钮支持键盘聚焦激活。</>,
            <>光晕漂移、扫光与去模糊动画均乘以 <code>var(--vl-ms)</code>，减弱动效环境下自动静止。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

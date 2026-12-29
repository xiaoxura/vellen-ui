import type { ImageGenerationStatus, ThinkingStatus, ToolCallStatus, TreeNode } from 'vellen-ui'
import { AI_DEMO_STUDIO_ART } from '../../pages/ai/ThinkingAndImageDocPages'
export { AI_DEMO_STUDIO_ART }

/** Second offline SVG artwork so the image-generation gallery has varied scenes. */
export const AI_POSTER_LAMP_ART = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#F7EFE5"/>
      <stop offset="55%" stop-color="#EFE6F6"/>
      <stop offset="100%" stop-color="#E4ECF8"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="46%" r="42%">
      <stop offset="0%" stop-color="#FFD98E" stop-opacity="0.72"/>
      <stop offset="100%" stop-color="#FFD98E" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="640" height="480" fill="url(#bg)"/>
  <circle cx="320" cy="230" r="210" fill="url(#glow)"/>
  <rect x="0" y="344" width="640" height="136" fill="#DDD2C4"/>
  <ellipse cx="320" cy="364" rx="115" ry="16" fill="#7D6C5A" opacity="0.22"/>
  <path d="M236 144 h168 l42 108 H194 Z" fill="#E39B4F"/>
  <ellipse cx="320" cy="252" rx="126" ry="15" fill="#FFE6AC" opacity="0.9"/>
  <rect x="309" y="252" width="22" height="100" rx="11" fill="#3B3D47"/>
  <rect x="242" y="342" width="156" height="22" rx="11" fill="#2A2C34"/>
  <rect x="118" y="302" width="96" height="54" rx="12" fill="#FFFFFF" opacity="0.88"/>
  <rect x="134" y="318" width="46" height="6" rx="3" fill="#4F7CFF" opacity="0.7"/>
  <rect x="134" y="330" width="62" height="5" rx="2.5" fill="#9AA0AE" opacity="0.5"/>
</svg>`,
)}`

export const AI_GARDEN_ART = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480">
  <defs>
    <linearGradient id="gbg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#E7F3EE"/>
      <stop offset="100%" stop-color="#F2ECE4"/>
    </linearGradient>
  </defs>
  <rect width="640" height="480" fill="url(#gbg)"/>
  <circle cx="480" cy="112" r="78" fill="#FBE5B7" opacity="0.82"/>
  <path d="M0 326 Q200 292 400 322 T640 308 L640 480 L0 480 Z" fill="#D4E3D9"/>
  <path d="M320 314 C236 290 198 206 218 148 C288 158 326 226 320 314 Z" fill="#2F9E68"/>
  <path d="M320 314 C394 282 434 198 408 134 C344 158 312 228 320 314 Z" fill="#59BF89"/>
  <path d="M254 314 h132 l-20 98 h-92 Z" fill="#D18857"/>
  <rect x="242" y="302" width="156" height="22" rx="11" fill="#BA7244"/>
</svg>`,
)}`

export interface StudioToolRecord {
  id: string
  name: string
  summary: string
  status: ToolCallStatus
  duration: number
  input: string
  output: string
}

export interface StudioImageRecord {
  status: ImageGenerationStatus
  src: string
  prompt: string
  stage: string
  progress?: number
}

export interface StudioMessage {
  id: string
  role: 'user' | 'assistant'
  text: string
  streaming?: boolean
  thinking?: {
    status: ThinkingStatus
    duration: number | string
    steps: string[]
    body: string
  }
  tools?: StudioToolRecord[]
  image?: StudioImageRecord
  suggestions?: string[]
}

export interface StudioThread {
  id: string
  title: string
  tag: string
  messages: StudioMessage[]
}

export const INITIAL_THREADS: StudioThread[] = [
  {
    id: 'th-design',
    title: '视觉系统与生图探索',
    tag: '综合',
    messages: [
      {
        id: 'm1',
        role: 'user',
        text: '帮我梳理一套浅深双模式的柔和胶囊组件规范，并生成一张清晨窗边陶瓷杯的主视觉配图。',
      },
      {
        id: 'm2',
        role: 'assistant',
        thinking: {
          status: 'done',
          duration: 3.4,
          steps: [
            '核对 6 个基础语义令牌在浅色与深色下的对比度',
            '将单行控件圆角统一收口到 --vl-radius-field 胶囊规范',
            '构造清晨柔和自然光构图并启动文生图任务',
          ],
          body: '为了保证浅深切换不刺眼，底色层次用 color-mix() 自动推导，插画与弥散光晕同步压低饱和度。',
        },
        tools: [
          {
            id: 'tc-1',
            name: 'token_audit',
            summary: '校验 16 套主题 WCAG AA 对比度',
            status: 'success',
            duration: 240,
            input: '{"themes": 16, "targetContrast": 4.5}',
            output: '全部 16 套主题通过校验，最小对比度 4.72:1。',
          },
          {
            id: 'tc-2',
            name: 'image_generate',
            summary: '清晨窗边的手工蓝色陶瓷杯 · 4:3',
            status: 'success',
            duration: 1820,
            input: '{"prompt": "清晨窗边的手工蓝色陶瓷杯与绿植，柔和自然光", "aspectRatio": "4:3"}',
            output: '成图已渲染完成（640×480），支持点击放大预览。',
          },
        ],
        text: '已完成视觉规范校准与配图生成：\n1. 单行控件默认采用胶囊形（--vl-radius-field），卡片保持 22px 超椭圆与 1px 发丝线。\n2. 列表、表格与导航均启用平滑跟随背板，减弱动效模式下自动静止。\n3. 下方为生成的清晨陶瓷杯主视觉，点击右上角或图片可直接放大检视。',
        image: {
          status: 'ready',
          src: AI_DEMO_STUDIO_ART,
          prompt: '清晨窗边的手工蓝色陶瓷杯与绿植，柔和自然光',
          stage: '已完成',
        },
        suggestions: ['再画一张暖光台灯封面', '列出核心 CSS 变量清单', '检查深色模式对比度'],
      },
    ],
  },
  {
    id: 'th-poster',
    title: '桌搭海报视觉生图',
    tag: '生图',
    messages: [
      {
        id: 'p1',
        role: 'user',
        text: '生成一张燕麦色台灯在书桌上的静物插画，色调温和克制。',
      },
      {
        id: 'p2',
        role: 'assistant',
        thinking: {
          status: 'done',
          duration: 2.1,
          steps: ['设定燕麦暖黄与低饱和紫灰渐变背景', '控制桌面投影柔和度'],
          body: '弱化高对比描边，突出漫反射台灯的温暖光晕。',
        },
        text: '已生成「燕麦色漫反射台灯」静物插画，适合作为商店首页或阅读室封面：',
        image: {
          status: 'ready',
          src: AI_POSTER_LAMP_ART,
          prompt: '书桌上的燕麦色漫反射台灯与留白卡片，柔和暖光',
          stage: '已完成',
        },
        suggestions: ['换成清晨绿植盆栽场景', '调整为 16:9 宽屏构图'],
      },
    ],
  },
  {
    id: 'th-new',
    title: '新会话',
    tag: '空白',
    messages: [],
  },
]

export const ARTIFACT_TREE: TreeNode[] = [
  {
    id: 'dir-tokens',
    label: 'styles',
    children: [
      { id: 'f-tokens', label: 'tokens.css', badge: '219 行' },
      { id: 'f-motion', label: 'motion.css', badge: '185 行' },
      { id: 'f-base', label: 'base.css', badge: '148 行' },
    ],
  },
  {
    id: 'dir-ai',
    label: 'ai-components',
    children: [
      { id: 'f-thinking', label: 'Thinking.tsx', badge: '流式' },
      { id: 'f-imggen', label: 'ImageGeneration.tsx', badge: '显影' },
      { id: 'f-prompt', label: 'PromptInput.tsx', badge: 'IME' },
      { id: 'f-tool', label: 'ToolCall.tsx', badge: '链路' },
    ],
  },
]

export const FILE_SNIPPETS: Record<string, string> = {
  'f-tokens': `:root {\n  --vl-accent: #2563EB;\n  --vl-radius-field: var(--vl-radius-pill);\n  --vl-hairline: color-mix(in srgb, var(--vl-text) 7.5%, transparent);\n}`,
  'f-motion': `--vl-spring-bouncy: linear(0, .018, .069, ... 1.097, ... 1);\n--vl-spring-bouncy-dur: calc(520ms * var(--vl-ms));`,
  'f-base': `.vl-mh-list::before {\n  transform: translate3d(var(--vl-mh-x), var(--vl-mh-y), 0);\n  transition: transform calc(140ms * var(--vl-ms)) var(--vl-ease-out);\n}`,
  'f-thinking': `<Thinking status="thinking" duration={3.4} steps={['检索令牌', '验证对比度']} />`,
  'f-imggen': `<ImageGeneration status="generating" progress={68} stage="细化陶瓷釉面…" />`,
  'f-prompt': `<PromptInput loading={busy} onSubmit={send} onStop={abort} />`,
  'f-tool': `<ToolCall name="token_audit" status="success" duration={240} />`,
}

export const STARTER_PROMPTS = [
  {
    id: 's1',
    label: '生成一张绿植静物封面图',
    description: '完整演示：思考 → 生图工具 → 渐进弥散显影',
    prompt: '请为我生成一张清晨绿植盆栽的插画封面',
  },
  {
    id: 's2',
    label: '总结 vellen-ui 核心设计规范',
    description: '完整演示：思考过程 → 检索工具 → 流式输出',
    prompt: '请总结 vellen-ui 的色彩派生、胶囊几何与动效设计规范',
  },
  {
    id: 's3',
    label: '画一张书桌台灯暖光插画',
    description: '切换为暖色静物主题并支持灯箱放大查看',
    prompt: '请画一张书桌上的燕麦色台灯暖光插画',
  },
  {
    id: 's4',
    label: '检查表格与导航的动效细节',
    description: '列出滑动背板与无障碍焦点保护要点',
    prompt: '请检查 Table 与 SlidingNav 的滑动背板和无障碍细节',
  },
] as const

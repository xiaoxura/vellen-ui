import { useState } from 'react'
import {
  Badge,
  Card,
  CardContent,
  HotkeyInput,
  Image,
  Kbd,
  SplitPane,
  Tree,
  toast,
  type TreeNode,
} from 'vellen-ui'
import { ImageSparkIcon, SearchIcon, SparklesIcon, TerminalIcon } from '../../../../src/core/icons'
import { A11yNotes, Demo, DocPage, DocSection, PropsTable, type PropRow } from '../../doc/DocKit'
import { AI_DEMO_STUDIO_ART } from '../ai/ThinkingAndImageDocPages'
import { AI_GARDEN_ART, AI_POSTER_LAMP_ART } from '../../examples/ai-studio/data'

const TREE_PROPS: PropRow[] = [
  { name: 'nodes', type: 'ReadonlyArray<TreeNode>', required: true, description: '层级树节点数组（含 id、label、icon、badge、disabled、children）。' },
  { name: 'selectedId', type: 'string', description: '受控当前选中节点 ID。' },
  { name: 'defaultSelectedId', type: 'string', description: '非受控初始选中节点 ID。' },
  { name: 'onSelect', type: '(id: string, node: TreeNode) => void', description: '点击或按回车选中节点时的回调。' },
  { name: 'expandedIds', type: 'ReadonlyArray<string>', description: '受控展开的分支 ID 列表。' },
  { name: 'defaultExpandedIds', type: 'ReadonlyArray<string>', description: '非受控初始展开的分支 ID 列表。' },
  { name: 'onExpandedChange', type: '(ids: string[]) => void', description: '展开或折叠分支时的回调。' },
]

const SPLIT_PANE_PROPS: PropRow[] = [
  { name: 'direction', type: "'horizontal' | 'vertical'", default: "'horizontal'", description: '分栏方向：左右水平或上下垂直。' },
  { name: 'size', type: 'number', description: '受控主栏占比（0–100）。' },
  { name: 'defaultSize', type: 'number', default: '50', description: '非受控初始主栏占比（%）。' },
  { name: 'minSize', type: 'number', default: '20', description: '主栏最小占比（%）。' },
  { name: 'maxSize', type: 'number', default: '80', description: '主栏最大占比（%）。' },
  { name: 'onSizeChange', type: '(size: number) => void', description: '拖拽、键盘或双击重置比例时的回调。' },
  { name: 'first', type: 'React.ReactNode', required: true, description: '左侧（或上方）主面板内容。' },
  { name: 'second', type: 'React.ReactNode', required: true, description: '右侧（或下方）副面板内容。' },
  { name: 'handleLabel', type: 'string', default: "'调整分栏比例'", description: '分隔手柄的无障碍名称。' },
]

const KBD_PROPS: PropRow[] = [
  { name: 'keys', type: 'ReadonlyArray<string>', description: '按键符号数组（如 ["⌘", "K"]），自动并排渲染为独立键帽。' },
  { name: 'size', type: "'sm' | 'md'", default: "'md'", description: '键帽尺寸档位。' },
]

const HOTKEY_INPUT_PROPS: PropRow[] = [
  { name: 'value', type: 'string', description: '受控快捷键字符串（如 "Mod+K"、"Shift+Alt+P"）。' },
  { name: 'defaultValue', type: 'string', default: "''", description: '非受控初始快捷键字符串。' },
  { name: 'onValueChange', type: '(value: string) => void', description: '录制新组合键或清空后的回调。' },
  { name: 'placeholder', type: 'string', default: "'点击录制快捷键'", description: '未绑定快捷键时的占位文案。' },
  { name: 'recordingText', type: 'string', default: "'请按下组合键…'", description: '录制监听状态下的提示文案。' },
  { name: 'clearable', type: 'boolean', default: 'true', description: '录制中按 Backspace / Delete 是否清空快捷键。' },
  { name: 'disabled', type: 'boolean', default: 'false', description: '禁用快捷键录制。' },
]

const IMAGE_PROPS: PropRow[] = [
  { name: 'src', type: 'string', required: true, description: '图片地址。' },
  { name: 'alt', type: 'string', required: true, description: '图片无障碍替代文本。' },
  { name: 'aspectRatio', type: 'string | number', description: '容器画幅比例（如 "4 / 3"、"1 / 1"）。' },
  { name: 'preview', type: 'boolean', default: 'false', description: '是否开启点击全屏灯箱放大预览。' },
  { name: 'caption', type: 'React.ReactNode', description: '灯箱底部展示的说明文字（默认取 alt）。' },
  { name: 'fallback', type: 'React.ReactNode', description: '图片加载失败时的自定义兜底内容。' },
  { name: 'closeLabel', type: 'string', default: "'关闭预览'", description: '灯箱关闭按钮的无障碍名称。' },
  { name: 'frameClassName', type: 'string', description: '附加到外层图片相框容器的类名。' },
]

const DEMO_TREE_NODES: TreeNode[] = [
  {
    id: 'src',
    label: 'src',
    icon: <TerminalIcon size={14} />,
    badge: '3',
    children: [
      { id: 'tokens', label: 'tokens.css', icon: <SparklesIcon size={14} />, badge: '219 行' },
      { id: 'motion', label: 'motion.css', icon: <SparklesIcon size={14} />, badge: '185 行' },
      { id: 'locked', label: 'generated.d.ts（只读）', disabled: true },
    ],
  },
  {
    id: 'docs',
    label: 'docs',
    icon: <SearchIcon size={14} />,
    badge: '2',
    children: [
      { id: 'home', label: 'Home.tsx' },
      { id: 'ai', label: 'AiStudioApp.tsx', icon: <ImageSparkIcon size={14} /> },
    ],
  },
  { id: 'pkg', label: 'package.json', badge: 'v0.1' },
]

export function TreeDocPage() {
  const [selected, setSelected] = useState('tokens')

  return (
    <DocPage
      title="Tree 树形目录"
      lead="层级文件树与大纲目录组件，自带平滑悬停跟随背板与完整 WAI-ARIA 方向键导航。"
    >
      <DocSection
        title="文件树与键盘导航"
        description="点击目录展开或折叠，聚焦后可使用 ↑ / ↓ 移动、→ 展开、← 收起或跳回父节点。"
      >
        <Demo
          code={`<Tree
  aria-label="项目文件"
  nodes={nodes}
  defaultExpandedIds={['src']}
  selectedId={selected}
  onSelect={(id) => setSelected(id)}
/>`}
        >
          <Card style={{ width: 'min(340px, 100%)' }}>
            <CardContent style={{ padding: 12 }}>
              <Tree
                aria-label="项目文件树"
                nodes={DEMO_TREE_NODES}
                defaultExpandedIds={['src', 'docs']}
                selectedId={selected}
                onSelect={(id) => setSelected(id)}
              />
            </CardContent>
          </Card>
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="TreeProps"
          extendsNote="继承 Omit<React.HTMLAttributes<HTMLDivElement>, 'onSelect'>，ref 转发至 <div role='tree'>"
          rows={TREE_PROPS}
        />
        <A11yNotes
          items={[
            <>节点输出 <code>role=&quot;treeitem&quot;</code>、<code>aria-level</code>、<code>aria-expanded</code> 与 <code>aria-selected</code>。</>,
            <>支持单 Tab 焦点停留（roving tabindex）及 <code>↑ ↓ ← → Home End Enter</code> 全键盘操作。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

export function SplitPaneDocPage() {
  const [ratio, setRatio] = useState(44)

  return (
    <DocPage
      title="SplitPane 拖拽分栏"
      lead="可拖动调整比例的双栏容器，适合编辑器、AI 对话与右侧预览画布并排工作，支持双击重置与方向键微调。"
    >
      <DocSection
        title="水平分栏"
        description="拖拽中间细手柄即可缩放比例，双击手柄回到默认 44%，聚焦后可用 ← / → 键微调。"
      >
        <Demo
          layout="block"
          code={`<SplitPane
  defaultSize={44}
  minSize={24}
  maxSize={76}
  first={<div>主栏</div>}
  second={<div>预览栏</div>}
/>`}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="u-between">
              <span className="u-muted">当前左侧占比</span>
              <Badge size="sm" variant="code">{ratio.toFixed(0)}%</Badge>
            </div>
            <div
              style={{
                height: 220,
                borderRadius: 'var(--vl-radius-card)',
                border: '1px solid var(--vl-hairline)',
                backgroundColor: 'var(--vl-card)',
                overflow: 'hidden',
              }}
            >
              <SplitPane
                size={ratio}
                defaultSize={44}
                minSize={24}
                maxSize={76}
                onSizeChange={setRatio}
                first={
                  <div style={{ padding: 18 }}>
                    <strong style={{ fontSize: 14 }}>代码编辑区</strong>
                    <p className="u-muted" style={{ marginTop: 6 }}>
                      拖动中间手柄或按方向键调节宽度，最小保留 24%。
                    </p>
                  </div>
                }
                second={
                  <div style={{ padding: 18, backgroundColor: 'var(--vl-bg)', height: '100%' }}>
                    <strong style={{ fontSize: 14 }}>实时预览画布</strong>
                    <p className="u-muted" style={{ marginTop: 6 }}>
                      右侧自动占满剩余空间，双击手柄可快速复位。
                    </p>
                  </div>
                }
              />
            </div>
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="SplitPaneProps"
          extendsNote="继承 Omit<React.HTMLAttributes<HTMLDivElement>, 'children'>，ref 转发至外层 <div>"
          rows={SPLIT_PANE_PROPS}
        />
        <A11yNotes
          items={[
            <>分隔条声明 <code>role=&quot;separator&quot;</code> 与 <code>aria-valuenow / aria-valuemin / aria-valuemax</code>，聚焦后支持 <code>← → ↑ ↓ Home End</code>（按住 Shift 步长加大）。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

export function HotkeyDocPage() {
  const [cmdKey, setCmdKey] = useState('Mod+K')
  const [genKey, setGenKey] = useState('Mod+Shift+G')

  return (
    <DocPage
      title="Hotkey & Kbd 快捷键"
      lead="用于展示键帽组合（Kbd）以及让用户点击录制自定义快捷键（HotkeyInput）。"
    >
      <DocSection title="键帽展示" description="支持传入符号数组自动拼装独立键帽。">
        <Demo
          code={`<Kbd keys={['⌘', 'K']} />
<Kbd keys={['⇧', '⌥', 'P']} />
<Kbd size="sm">Esc</Kbd>`}
        >
          <Kbd keys={['⌘', 'K']} />
          <Kbd keys={['⇧', '⌥', 'P']} />
          <Kbd keys={['Ctrl', 'Enter']} />
          <Kbd size="sm">Esc</Kbd>
        </Demo>
      </DocSection>

      <DocSection
        title="录制快捷键"
        description="点一下按钮进入监听，直接按下新组合键完成绑定；按 Esc 取消，按 Backspace 清空。"
      >
        <Demo
          layout="block"
          code={`<HotkeyInput value={shortcut} onValueChange={setShortcut} aria-label="打开命令面板" />`}
        >
          <div className="u-stack" style={{ maxWidth: 420, margin: '0 auto' }}>
            <div className="u-between">
              <span style={{ fontSize: 13.5, fontWeight: 500 }}>打开命令面板</span>
              <div style={{ width: 220 }}>
                <HotkeyInput
                  aria-label="打开命令面板快捷键"
                  value={cmdKey}
                  onValueChange={(next) => {
                    setCmdKey(next)
                    toast.info(next ? `已绑定 ${next}` : '已清除快捷键')
                  }}
                />
              </div>
            </div>
            <div className="u-between">
              <span style={{ fontSize: 13.5, fontWeight: 500 }}>快速生成图片</span>
              <div style={{ width: 220 }}>
                <HotkeyInput
                  aria-label="快速生成图片快捷键"
                  value={genKey}
                  onValueChange={setGenKey}
                />
              </div>
            </div>
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="KbdProps"
          extendsNote="继承 React.HTMLAttributes<HTMLElement>，ref 转发至 <kbd> 或键帽容器 <span>"
          rows={KBD_PROPS}
        />
        <PropsTable
          title="HotkeyInputProps"
          extendsNote="继承 Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'value' | 'defaultValue' | 'onChange'>，ref 转发至 <button>"
          rows={HOTKEY_INPUT_PROPS}
        />
        <A11yNotes
          items={[
            <>录制按钮通过 <code>aria-pressed</code> 暴露监听状态；按 <code>Esc</code> 随时退出录制不丢失原绑定。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

export function ImageDocPage() {
  return (
    <DocPage
      title="Image 图片与灯箱预览"
      lead="带画幅控制、加载失败兜底与点击全屏灯箱缩放的图片组件，接入全局 overlayStack 统一管理 Esc 关闭。"
    >
      <DocSection
        title="画廊与灯箱放大"
        description="开启 preview 后点击任意图片即可在全屏灯箱中放大查看，按 Esc 或点击遮罩关闭。"
      >
        <Demo
          layout="block"
          code={`<Image src={url} alt="清晨陶瓷杯" aspectRatio="4 / 3" preview caption="清晨自然光拍摄" />`}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))',
              gap: 14,
            }}
          >
            <Image
              src={AI_DEMO_STUDIO_ART}
              alt="清晨陶瓷杯"
              aspectRatio="4 / 3"
              preview
              caption="清晨窗边的手工陶瓷杯"
            />
            <Image
              src={AI_POSTER_LAMP_ART}
              alt="燕麦色台灯"
              aspectRatio="4 / 3"
              preview
              caption="漫反射暖光桌面台灯"
            />
            <Image
              src={AI_GARDEN_ART}
              alt="绿植盆栽"
              aspectRatio="4 / 3"
              preview
              caption="阳台的琴叶榕盆栽"
            />
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="ImageProps"
          extendsNote="继承 Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src'>，ref 转发至内部 <img>"
          rows={IMAGE_PROPS}
        />
        <A11yNotes
          items={[
            <>灯箱预览通过 <code>role=&quot;dialog&quot;</code> 与 <code>aria-modal=&quot;true&quot;</code> 锁定焦点，并接入 <code>overlayStack</code> 响应 Esc 关闭与滚动锁。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

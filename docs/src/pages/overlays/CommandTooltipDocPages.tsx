import { useState } from 'react'
import {
  Button,
  CommandPalette,
  Tooltip,
  useVellen,
  type CommandItem,
  toast,
} from 'vellen-ui'
import { CopyIcon, PaletteIcon, SearchIcon, UploadCloudIcon } from '../../../../src/core/icons'
import { A11yNotes, Demo, DocPage, DocSection, PropsTable, type PropRow } from '../../doc/DocKit'

const COMMAND_PALETTE_PROPS: PropRow[] = [
  { name: 'open', type: 'boolean', required: true, description: '受控打开状态。' },
  { name: 'onClose', type: '() => void', required: true, description: '关闭面板回调。' },
  { name: 'commands', type: 'readonly CommandItem[]', required: true, description: '命令列表，支持同时匹配标题、副标题、分组与隐藏关键词。' },
  { name: 'placeholder', type: 'string', default: "'输入命令或搜索页面…'", description: '搜索框占位文字。' },
  { name: 'emptyText', type: 'string', default: "'没有找到匹配的命令'", description: '无匹配结果时的提示文案。' },
  { name: 'className', type: 'string', description: '面板外框附加类名。' },
  { name: 'aria-label', type: 'string', default: "'命令面板'", description: '对话框容器的无障碍名称。' },
]

const COMMAND_ITEM_PROPS: PropRow[] = [
  { name: 'id', type: 'string', required: true, description: '命令唯一标识。' },
  { name: 'label', type: 'string', required: true, description: '命令标题。' },
  {
    name: 'onSelect',
    type: '() => void',
    required: true,
    description: '回车或点击执行命令的回调（触发时先调用 onClose 关闭面板，再执行 onSelect）。',
  },
  { name: 'subtitle', type: 'string', description: '辅助说明文字。' },
  { name: 'group', type: 'string', description: '分组标题（如「常用操作」「外观」）。' },
  { name: 'keywords', type: 'string', description: '不直接显示但参与搜索匹配的拼音或英文关键词。' },
  { name: 'shortcut', type: 'string', description: '右侧快捷键提示（如 "⌘K"）。' },
  { name: 'icon', type: 'React.ReactNode', description: '左侧图标。' },
  { name: 'disabled', type: 'boolean', default: 'false', description: '禁用该命令。' },
]

export function CommandPaletteDocPage() {
  const { toggleColorMode, density, setDensity } = useVellen()
  const [open, setOpen] = useState(false)

  const demoCommands: CommandItem[] = [
    {
      id: 'cmd-upload',
      group: '常用操作',
      label: '上传本地附件',
      subtitle: '支持图片与 PDF 文档',
      keywords: 'upload file attachment',
      shortcut: '⌘U',
      icon: <UploadCloudIcon size={15} />,
      onSelect: () => toast.success('已打开文件上传向导'),
    },
    {
      id: 'cmd-theme',
      group: '外观设置',
      label: '切换浅色 / 深色模式',
      subtitle: '圆形扩散换肤动画',
      keywords: 'dark light theme mode',
      shortcut: '⌘J',
      icon: <PaletteIcon size={15} />,
      onSelect: toggleColorMode,
    },
    {
      id: 'cmd-density',
      group: '外观设置',
      label: density === 'compact' ? '切换为舒展尺寸 (40px)' : '切换为紧凑尺寸 (36px)',
      keywords: 'compact comfortable density',
      onSelect: () => setDensity(density === 'compact' ? 'comfortable' : 'compact'),
    },
    {
      id: 'cmd-locked',
      group: '常用操作',
      label: '清空历史归档（无权限）',
      disabled: true,
      onSelect: () => {},
    },
  ]

  return (
    <DocPage
      title="CommandPalette 命令面板"
      lead="全键盘驱动的全局搜索与快捷命令面板（本站顶栏搜索按钮与 ⌘K 即由该组件驱动），打开即聚焦输入框并自动按分组聚合结果。"
    >
      <DocSection
        title="基础用法"
        description="点击按钮打开独立演示面板，可输入 dark、upload 或 density 测试英文别名匹配。"
      >
        <Demo
          code={`<CommandPalette
  open={open}
  onClose={() => setOpen(false)}
  commands={commands}
  placeholder="搜索命令或页面…"
/>`}
        >
          <Button
            variant="secondary"
            leading={<SearchIcon size={14} />}
            onClick={() => setOpen(true)}
          >
            打开示例命令面板
          </Button>
          <span className="u-muted">
            按快捷键 <code>⌘K</code> / <code>Ctrl+K</code> 可随时唤起整站搜索
          </span>
        </Demo>

        <CommandPalette
          open={open}
          onClose={() => setOpen(false)}
          commands={demoCommands}
          placeholder="输入 upload / dark / density 试试…"
        />
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="CommandPaletteProps"
          extendsNote="继承 React.HTMLAttributes<HTMLDivElement>，支持 ref 转发至命令面板 <div>"
          rows={COMMAND_PALETTE_PROPS}
        />
        <PropsTable title="CommandItem" rows={COMMAND_ITEM_PROPS} />
        <A11yNotes
          items={[
            <>接入 <code>overlayStack</code> 焦点陷阱与 <code>Escape</code> 关闭；输入框与候选列表通过 <code>role=&quot;combobox&quot;</code> 与 <code>aria-activedescendant</code> 联动，方向键自动跳过禁用项。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

const TOOLTIP_PROPS: PropRow[] = [
  { name: 'content', type: 'React.ReactNode', required: true, description: '提示主文字（传空串、null 或 false 时不渲染提示框）。' },
  { name: 'subLabel', type: 'React.ReactNode', description: '次行快捷键或补充说明（如 "⌘C · 复制链接"）。' },
  { name: 'shortcut', type: 'string', description: '显示在主文字右侧的轻量快捷键角标（如 "⌘K"）。' },
  { name: 'side / placement', type: "'top' | 'bottom' | 'left' | 'right'", default: "'top'", description: '首选弹出方向，贴近视口边缘时自动反向翻转。' },
  { name: 'sideOffset', type: 'number', default: '10', description: '提示框与触发元素边缘的像素间距。' },
  { name: 'delay', type: 'number', default: '100', description: '首次悬停延迟毫秒数；唤醒后 400ms 内划过相邻按钮将 0ms 无闪烁弹簧滑动切换。' },
  { name: 'disabled', type: 'boolean', default: 'false', description: '禁用提示。' },
  { name: 'children', type: 'React.ReactElement', required: true, description: '单个触发子元素，自动合并 ref 并注入 aria-describedby。' },
  { name: 'className', type: 'string', description: '提示框附加类名。' },
]

export function TooltipDocPage() {
  return (
    <DocPage
      title="Tooltip 浮层提示"
      lead="悬停或键盘聚焦时显示的轻量文字提示。相邻按钮间连续划过时支持零延迟瞬时切换，且在触屏设备上不会点击粘连。"
    >
      <DocSection
        title="工具栏连贯提示"
        description="鼠标移入第一枚图标出现提示后，左右扫过整排图标即可体验无延迟连贯切换。"
      >
        <Demo
          code={`<Tooltip content="复制链接" subLabel="⌘C">
  <Button size="icon" variant="ghost" aria-label="复制链接"><CopyIcon size={15} /></Button>
</Tooltip>`}
        >
          <div
            className="u-row"
            style={{
              gap: 6,
              padding: 6,
              borderRadius: 'var(--vl-radius-card)',
              border: '1px solid var(--vl-border)',
              backgroundColor: 'var(--vl-card)',
            }}
          >
            <Tooltip content="搜索内容" subLabel="⌘K">
              <Button size="icon" variant="ghost" aria-label="搜索内容">
                <SearchIcon size={15} />
              </Button>
            </Tooltip>
            <Tooltip content="复制分享链接" subLabel="⌘C">
              <Button
                size="icon"
                variant="ghost"
                aria-label="复制分享链接"
                onClick={() => toast.success('链接已复制')}
              >
                <CopyIcon size={15} />
              </Button>
            </Tooltip>
            <Tooltip content="更换主题色" subLabel="16 套配色">
              <Button size="icon" variant="ghost" aria-label="更换主题色">
                <PaletteIcon size={15} />
              </Button>
            </Tooltip>
            <Tooltip content="上传文件" subLabel="⌘U">
              <Button size="icon" variant="ghost" aria-label="上传文件">
                <UploadCloudIcon size={15} />
              </Button>
            </Tooltip>
          </div>
        </Demo>
      </DocSection>

      <DocSection
        title="方向"
        description="支持上、下、左、右四个弹出方位，遇到屏幕边界时自动翻转。"
      >
        <Demo
          code={`<Tooltip side="top" content="上方提示"><Button variant="secondary">上方</Button></Tooltip>
<Tooltip side="bottom" content="下方提示"><Button variant="secondary">下方</Button></Tooltip>
<Tooltip side="left" content="左侧提示"><Button variant="secondary">左侧</Button></Tooltip>
<Tooltip side="right" content="右侧提示"><Button variant="secondary">右侧</Button></Tooltip>`}
        >
          <Tooltip side="top" content="上方提示 (top)">
            <Button size="sm" variant="secondary">上方 top</Button>
          </Tooltip>
          <Tooltip side="bottom" content="下方提示 (bottom)">
            <Button size="sm" variant="secondary">下方 bottom</Button>
          </Tooltip>
          <Tooltip side="left" content="左侧提示 (left)">
            <Button size="sm" variant="secondary">左侧 left</Button>
          </Tooltip>
          <Tooltip side="right" content="右侧提示 (right)">
            <Button size="sm" variant="secondary">右侧 right</Button>
          </Tooltip>
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="TooltipProps"
          extendsNote="继承 Omit<React.HTMLAttributes<HTMLDivElement>, 'content' | 'children'>，支持 ref 转发至 Portal 提示框 <div>"
          rows={TOOLTIP_PROPS}
        />
        <A11yNotes
          items={[
            <>显示时自动为触发元素注入 <code>aria-describedby</code> 关联 <code>role=&quot;tooltip&quot;</code>；键盘 <code>Tab</code> 聚焦时立即显示，并接入 <code>overlayStack</code> 支持按 <code>Escape</code> 单独收起。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

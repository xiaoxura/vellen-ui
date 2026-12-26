import { useState } from 'react'
import {
  Badge,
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
  { name: 'open', type: 'boolean', required: true, description: '受控开启状态。' },
  { name: 'onClose', type: '() => void', required: true, description: '关闭面板回调。' },
  { name: 'commands', type: 'readonly CommandItem[]', required: true, description: '命令项全集；支持按 label、subtitle、group 与隐藏 keywords 实时多字段检索。' },
  { name: 'placeholder', type: 'string', default: "'输入命令或搜索页面…'", description: '顶部搜索框占位提示。' },
  { name: 'emptyText', type: 'string', default: "'没有找到匹配的命令'", description: '无匹配结果时的空态文案。' },
  { name: 'className', type: 'string', description: '面板外框附加类名。' },
  { name: 'aria-label', type: 'string', default: "'命令面板'", description: '模态背景 role="dialog" 容器的无障碍名称。' },
]

const COMMAND_ITEM_PROPS: PropRow[] = [
  { name: 'id', type: 'string', required: true, description: '命令唯一标识。' },
  { name: 'label', type: 'string', required: true, description: '命令主标题。' },
  {
    name: 'onSelect',
    type: '() => void',
    required: true,
    description: '回车或点击执行该命令的回调（触发时先调用 onClose 关闭面板，再执行 item.onSelect，便于在回调中安全打开新弹窗或切换路由）。',
  },
  { name: 'subtitle', type: 'string', description: '紧跟主标题或次行的辅助副说明。' },
  { name: 'group', type: 'string', description: '分组标题（如 "外观操作"、"表单组件"）。' },
  { name: 'keywords', type: 'string', description: '不直接渲染但参与搜索匹配的拼音、英文别名或路由关键词。' },
  { name: 'shortcut', type: 'string', description: '右侧等宽快捷键角标（如 "⌘D"）。' },
  { name: 'icon', type: 'React.ReactNode', description: '左侧命令图标。' },
  { name: 'disabled', type: 'boolean', default: 'false', description: '禁用该命令。' },
]

export function CommandPaletteDocPage() {
  const { toggleColorMode, density, setDensity } = useVellen()
  const [open, setOpen] = useState(false)

  const demoCommands: CommandItem[] = [
    {
      id: 'cmd-s3',
      group: '构建与发布',
      label: '推送构建包至本地 S3 正式桶',
      subtitle: 'scripts/push-s3.sh --env=prod',
      keywords: 'deploy release upload s3',
      shortcut: '⌘⇧P',
      icon: <UploadCloudIcon size={15} />,
      onSelect: () => toast.success('已触发本地 S3 发布脚本'),
    },
    {
      id: 'cmd-theme',
      group: '工作台外观',
      label: '切换日间 / 夜间纸墨主题',
      subtitle: 'View Transition 圆形扩散过渡',
      keywords: 'dark light theme mode',
      shortcut: '⌘J',
      icon: <PaletteIcon size={15} />,
      onSelect: toggleColorMode,
    },
    {
      id: 'cmd-density',
      group: '工作台外观',
      label: density === 'compact' ? '切换为舒展阅读密度 (42px)' : '切换为高密工程密度 (36px)',
      keywords: 'compact comfortable density',
      onSelect: () => setDensity(density === 'compact' ? 'comfortable' : 'compact'),
    },
    {
      id: 'cmd-locked',
      group: '构建与发布',
      label: '强制清空线上 CDN 边缘缓存（需双人审批）',
      disabled: true,
      onSelect: () => {},
    },
  ]

  return (
    <DocPage
      title="CommandPalette 命令面板"
      subtitle="CommandPalette"
      lead="全键盘驱动的 Spotlight 风格全局命令与路由调度中枢（本站右上角 ⌘K 搜索即由该组件原样驱动）。打开即聚焦搜索框，自动按 group 聚合结果并滚动跟随高亮项。"
      importCode="import { CommandPalette, type CommandItem } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/command-palette.css"
    >
      <DocSection
        title="多字段模糊检索与分组调度"
        description="打开下方独立命令面板，输入『s3』、『dark』或『density』测试隐藏 keywords 别名检索。"
      >
        <Demo
          code={`<CommandPalette
  open={open}
  onClose={() => setOpen(false)}
  commands={commands}
  placeholder="输入命令、英文别名或环境操作…"
/>`}
        >
          <Button
            variant="secondary"
            leading={<SearchIcon size={14} />}
            onClick={() => setOpen(true)}
          >
            唤起示例命令面板
          </Button>
          <span className="u-muted">
            （提示：按全局快捷键 <code>⌘K</code> / <code>Ctrl+K</code> 会打开整站 50 页导航命令框）
          </span>
        </Demo>

        <CommandPalette
          open={open}
          onClose={() => setOpen(false)}
          commands={demoCommands}
          placeholder="输入 s3 / dark / density 检索演示命令…"
        />
      </DocSection>

      <DocSection title="API 参考">
        <PropsTable
          title="CommandPaletteProps"
          extendsNote="继承 React.HTMLAttributes<HTMLDivElement>，支持 ref 转发至命令面板 <div>"
          rows={COMMAND_PALETTE_PROPS}
        />
        <PropsTable title="CommandItem" rows={COMMAND_ITEM_PROPS} />
        <A11yNotes
          items={[
            <>完全接入 <code>overlayStack</code> 焦点陷阱与栈顶 <code>Escape</code> 关闭；搜索框与下方结果列表通过 <code>role=&quot;combobox&quot;</code> + <code>role=&quot;listbox&quot;</code> + <code>aria-activedescendant</code> 联动，<code>ArrowUp</code> / <code>ArrowDown</code> 自动滚动可视区并跳过禁用命令。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

const TOOLTIP_PROPS: PropRow[] = [
  { name: 'content', type: 'React.ReactNode', required: true, description: '提示主文案（为空串、null 或 false 时自动旁路不渲染浮层）。' },
  { name: 'subLabel', type: 'React.ReactNode', description: '主文案下方的次级灰字或快捷键补充行（如 "⌘B · 切换侧边栏"）。' },
  { name: 'side / placement', type: "'top' | 'bottom' | 'left' | 'right'", default: "'top'", description: '首选弹出方位（placement 为兼容别名；贴近屏幕边界时自动反向翻转）。' },
  { name: 'sideOffset', type: 'number', default: '10', description: '浮层与触发元素边缘的像素间距。' },
  { name: 'delay', type: 'number', default: '100', description: '首次悬停唤醒延迟（ms）；一旦唤醒，350ms Warm-group 窗口内划过相邻按钮将 0ms 瞬时切换！' },
  { name: 'disabled', type: 'boolean', default: 'false', description: '禁用提示浮层。' },
  { name: 'children', type: 'React.ReactElement', required: true, description: '单个触发子元素（自动合并 ref 并注入 aria-describedby）。' },
  { name: 'className', type: 'string', description: 'Portal 提示框附加类名。' },
]

export function TooltipDocPage() {
  return (
    <DocPage
      title="Tooltip 浮层提示"
      subtitle="Tooltip"
      lead="具备桌面原生软件级『350ms Warm-group 热组瞬切』手感的轻量工具提示。首次悬停微延迟 100ms 防误触；随后指针在相邻图标工具栏间横移时 0ms 无延迟瞬切，且在触屏设备上自动忽略 pointerType='touch' 绝不粘连。"
      importCode="import { Tooltip } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/tooltip.css"
    >
      <DocSection
        title="工具栏 350ms 热组瞬切与 subLabel 快捷键副行"
        description="将鼠标移入下方第一枚图标等待提示出现后，迅速左右横移扫过整排工具栏，体验零延迟平滑瞬切。"
      >
        <Demo
          code={`<Tooltip content="复制制品摘要" subLabel="⌘C · SHA-256">
  <Button size="icon" variant="outline" aria-label="复制制品摘要"><CopyIcon size={14} /></Button>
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
            <Tooltip content="全文检索组件与令牌" subLabel="⌘K">
              <Button size="icon" variant="ghost" aria-label="全文检索">
                <SearchIcon size={15} />
              </Button>
            </Tooltip>
            <Tooltip content="复制构建指纹" subLabel="⌘C · SHA-256">
              <Button
                size="icon"
                variant="ghost"
                aria-label="复制构建指纹"
                onClick={() => toast.success('已复制构建指纹')}
              >
                <CopyIcon size={15} />
              </Button>
            </Tooltip>
            <Tooltip content="切换纸墨主题面板" subLabel="16 套内置预设">
              <Button size="icon" variant="ghost" aria-label="纸墨主题">
                <PaletteIcon size={15} />
              </Button>
            </Tooltip>
            <Tooltip content="直推本地 S3 存储桶" subLabel="⌘⇧P · 零流水线等待">
              <Button size="icon" variant="ghost" aria-label="直推 S3">
                <UploadCloudIcon size={15} />
              </Button>
            </Tooltip>
          </div>
        </Demo>
      </DocSection>

      <DocSection title="四个首选方位与视口防溢出翻转">
        <Demo>
          <Tooltip side="top" content="上方弹出 (top)">
            <Button size="sm" variant="secondary">Top</Button>
          </Tooltip>
          <Tooltip side="bottom" content="下方弹出 (bottom)">
            <Button size="sm" variant="secondary">Bottom</Button>
          </Tooltip>
          <Tooltip side="left" content="左侧弹出 (left)">
            <Button size="sm" variant="secondary">Left</Button>
          </Tooltip>
          <Tooltip side="right" content="右侧弹出 (right)">
            <Button size="sm" variant="secondary">Right</Button>
          </Tooltip>
          <Badge variant="outline">键盘 Tab 聚焦同样即时显示</Badge>
        </Demo>
      </DocSection>

      <DocSection title="API 参考">
        <PropsTable
          title="TooltipProps"
          extendsNote="继承 Omit<React.HTMLAttributes<HTMLDivElement>, 'content' | 'children'>，支持 ref 转发至 Portal 提示框 <div>"
          rows={TOOLTIP_PROPS}
        />
        <A11yNotes
          items={[
            <>弹出时自动向触发元素注入 <code>aria-describedby</code> 指向 <code>role=&quot;tooltip&quot;</code> 节点；键盘 <code>:focus-visible</code> 聚焦时跳过延迟立即展示。</>,
            <>统一接入全局 <code>overlayStack</code>（<code>useOverlayEscape</code>）：在 <code>Dialog</code> 或 <code>Drawer</code> 内悬停唤醒 <code>Tooltip</code> 时，首次按 <code>Escape</code> 严格仅收起栈顶提示框，绝不误关外层模态框。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

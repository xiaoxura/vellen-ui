import { useState } from 'react'
import {
  Badge,
  Button,
  ContextMenu,
  DropdownMenu,
  type DropdownMenuEntry,
  toast,
} from 'vellen-ui'
import { CheckIcon, CopyIcon, PaletteIcon, UploadCloudIcon } from '../../../../src/core/icons'
import { A11yNotes, Demo, DocPage, DocSection, PropsTable, type PropRow } from '../../doc/DocKit'

const DROPDOWN_PROPS: PropRow[] = [
  { name: 'trigger', type: 'React.ReactElement', required: true, description: '触发菜单展开的按钮元素。' },
  { name: 'items', type: 'readonly DropdownMenuEntry[]', required: true, description: '菜单项数组，支持动作项（item）、分组标题（label）与分隔线（separator）。' },
  { name: 'align', type: "'start' | 'end'", default: "'start'", description: '菜单与触发按钮的水平对齐边。' },
  { name: 'menuClassName', type: 'string', description: '附加到下拉面板的自定义类名。' },
  { name: 'aria-label', type: 'string', default: "'菜单'", description: '菜单容器的无障碍名称。' },
]

const MENU_ENTRY_PROPS: PropRow[] = [
  { name: 'kind', type: "'item' | 'separator' | 'label'", default: "'item'", description: '条目类型。' },
  { name: 'id', type: 'string', required: true, description: '动作项唯一 id（separator 与 label 可选）。' },
  { name: 'label', type: 'React.ReactNode', required: true, description: '菜单项或分组标题文字（separator 无此字段）。' },
  { name: 'onSelect', type: '() => void', required: true, description: '点击或按回车选中时的回调（先关闭菜单再触发回调，仅 item）。' },
  { name: 'icon', type: 'React.ReactNode', description: '前置图标（仅 item）。' },
  { name: 'shortcut', type: 'string', description: '右侧快捷键提示，如 "⌘C"（仅 item）。' },
  { name: 'danger', type: 'boolean', default: 'false', description: '危险操作红色警示样式（仅 item）。' },
  { name: 'disabled', type: 'boolean', default: 'false', description: '禁用该菜单项，键盘上下移动自动跳过（仅 item）。' },
]

export function DropdownMenuDocPage() {
  const buildMenuItems = (): DropdownMenuEntry[] => [
    { kind: 'label', label: '文档操作' },
    {
      id: 'copy-link',
      label: '复制分享链接',
      icon: <CopyIcon size={14} />,
      shortcut: '⌘C',
      onSelect: () => toast.success('已复制分享链接'),
    },
    {
      id: 'export',
      label: '导出离线文件',
      icon: <UploadCloudIcon size={14} />,
      shortcut: '⌘E',
      onSelect: () => toast.info('正在准备导出文件'),
    },
    {
      id: 'lock',
      label: '锁定编辑权限（已锁定）',
      disabled: true,
      onSelect: () => {},
    },
    { kind: 'separator' },
    {
      id: 'trash',
      label: '移至回收站',
      danger: true,
      shortcut: '⌫',
      onSelect: () => toast.warning('已移至回收站'),
    },
  ]

  return (
    <DocPage
      title="DropdownMenu 下拉菜单"
      lead="点击按钮展开的操作菜单，支持分组标题、图标、快捷键提示、禁用项与危险红色警示项。"
    >
      <DocSection
        title="分组与对齐"
        description="点击按钮或聚焦后按向下方向键展开菜单，贴近屏幕底部时会自动向上翻转。"
      >
        <Demo
          code={`<DropdownMenu
  align="start"
  trigger={<Button variant="secondary">更多操作 ▾</Button>}
  items={[
    { kind: 'label', label: '文档操作' },
    { id: 'copy', label: '复制分享链接', shortcut: '⌘C', onSelect: ... },
    { kind: 'separator' },
    { id: 'trash', label: '移至回收站', danger: true, onSelect: ... },
  ]}
/>`}
        >
          <DropdownMenu
            trigger={<Button variant="secondary">左对齐菜单 (start) ▾</Button>}
            items={buildMenuItems()}
          />

          <DropdownMenu
            align="end"
            trigger={<Button variant="outline">右对齐菜单 (end) ▾</Button>}
            items={buildMenuItems()}
          />
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="DropdownMenuProps"
          extendsNote="继承 React.HTMLAttributes<HTMLDivElement>，支持 ref 转发至 Portal 菜单面板 <div>"
          rows={DROPDOWN_PROPS}
        />
        <PropsTable title="DropdownMenuEntry (Item | Separator | Label)" rows={MENU_ENTRY_PROPS} />
        <A11yNotes
          items={[
            <>遵循 WAI-ARIA <code>role=&quot;menu&quot;</code> 规范，支持方向键循环移动，按 <code>Enter</code> 先关闭菜单并归还焦点，再执行回调。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

const CONTEXT_MENU_PROPS: PropRow[] = [
  { name: 'items', type: 'readonly DropdownMenuEntry[]', required: true, description: '菜单项数组，与 DropdownMenu 共用相同的数据结构。' },
  { name: 'children', type: 'React.ReactNode', required: true, description: '监听鼠标右键或键盘 Shift+F10 的目标区域。' },
  { name: 'className', type: 'string', description: '外层触发容器附加类名。' },
  { name: 'menuClassName', type: 'string', description: '右键菜单面板附加类名。' },
  { name: 'aria-label', type: 'string', default: "'右键菜单'", description: '菜单容器的无障碍名称。' },
]

export function ContextMenuDocPage() {
  const [status, setStatus] = useState<'draft' | 'approved' | 'revision'>('draft')

  const contextItems: DropdownMenuEntry[] = [
    { kind: 'label', label: '段落审阅' },
    {
      id: 'approve',
      label: '标记为「已定稿」',
      icon: <CheckIcon size={14} />,
      shortcut: '⌘1',
      onSelect: () => {
        setStatus('approved')
        toast.success('已标记为已定稿')
      },
    },
    {
      id: 'theme-check',
      label: '检查配色对比度',
      icon: <PaletteIcon size={14} />,
      onSelect: () => toast.info('对比度检测通过 (WCAG AA)'),
    },
    { kind: 'separator' },
    {
      id: 'revision',
      label: '标记为需修改',
      danger: true,
      onSelect: () => {
        setStatus('revision')
        toast.warning('已标记为需修改')
      },
    },
  ]

  return (
    <DocPage
      title="ContextMenu 右键菜单"
      lead="跟随鼠标右键位置弹出的上下文菜单，同时支持键盘聚焦后按 Shift+F10 在目标元素中心唤起。"
    >
      <DocSection
        title="基础用法"
        description="在下方卡片区域单击鼠标右键（或 Tab 聚焦后按 Shift+F10），贴近屏幕边缘时会自动向内收敛。"
      >
        <Demo
          layout="block"
          code={`<ContextMenu items={contextItems}>
  <div tabIndex={0} className="vl-focusable">
    在此区域点击鼠标右键（或聚焦后按 Shift+F10）打开菜单…
  </div>
</ContextMenu>`}
        >
          <ContextMenu items={contextItems}>
            <div
              tabIndex={0}
              className="vl-focusable"
              style={{
                maxWidth: 520,
                margin: '0 auto',
                padding: '28px 24px',
                borderRadius: 'var(--vl-radius-card)',
                border: '1px dashed var(--vl-border-strong)',
                backgroundColor: 'var(--vl-card)',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                cursor: 'context-menu',
              }}
            >
              <div className="u-between">
                <strong>在此卡片内点击鼠标右键</strong>
                <Badge
                  size="sm"
                  variant={
                    status === 'approved'
                      ? 'verified'
                      : status === 'revision'
                        ? 'danger'
                        : 'default'
                  }
                >
                  {status === 'approved' ? '已定稿' : status === 'revision' ? '需修改' : '草稿待审'}
                </Badge>
              </div>
              <span className="u-muted">
                支持右键快捷切换段落审阅状态；纯键盘用户聚焦此区域后按 ContextMenu 键或 Shift+F10 同样可在卡片中心唤起菜单。
              </span>
            </div>
          </ContextMenu>
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="ContextMenuProps"
          extendsNote="继承 React.HTMLAttributes<HTMLDivElement>，支持 ref 转发至触发包裹容器 <div>"
          rows={CONTEXT_MENU_PROPS}
        />
        <A11yNotes
          items={[
            <>目标区域设置 <code>tabIndex=&#123;0&#125;</code> 后支持键盘 <code>ContextMenu</code> 键与 <code>Shift + F10</code> 在元素中心弹出菜单，并接入 <code>overlayStack</code> 支持 <code>Escape</code> 关闭。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

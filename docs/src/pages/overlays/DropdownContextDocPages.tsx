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
  { name: 'items', type: 'readonly DropdownMenuEntry[]', required: true, description: '菜单条目列表：支持可点击动作项（item）、分组小标题（label）与水平分隔线（separator）。' },
  { name: 'align', type: "'start' | 'end'", default: "'start'", description: '菜单与触发按钮的水平对齐边。' },
  { name: 'menuClassName', type: 'string', description: '附加到 Portal 菜单浮层的自定义类名。' },
  { name: 'aria-label', type: 'string', default: "'菜单'", description: '菜单 role="menu" 容器的无障碍名称。' },
]

const MENU_ENTRY_PROPS: PropRow[] = [
  { name: 'kind', type: "'item' | 'separator' | 'label'", default: "'item'", description: '条目类型判别字段。' },
  { name: 'id', type: 'string', required: true, description: '动作项唯一 id（separator 与 label 可选）。' },
  { name: 'label', type: 'React.ReactNode', required: true, description: '菜单项或分组头显示文案（separator 无此字段）。' },
  { name: 'onSelect', type: '() => void', required: true, description: '点击或高亮后按 Enter 选中动作项时的回调（先关闭菜单再触发 onSelect，仅 item）。' },
  { name: 'icon', type: 'React.ReactNode', description: '前置图标槽位（仅 item）。' },
  { name: 'shortcut', type: 'string', description: '右侧等宽快捷键提示，如 "⌘C"、"⇧⌫"（仅 item）。' },
  { name: 'danger', type: 'boolean', default: 'false', description: '高危破坏性动作红色警示样式（仅 item）。' },
  { name: 'disabled', type: 'boolean', default: 'false', description: '禁用该菜单项，键盘上下导航自动跳过（仅 item）。' },
]

export function DropdownMenuDocPage() {
  const buildMenuItems = (): DropdownMenuEntry[] => [
    { kind: 'label', label: '构建制品操作' },
    {
      id: 'copy-sha',
      label: '复制 SHA-256 指纹',
      icon: <CopyIcon size={14} />,
      shortcut: '⌘C',
      onSelect: () => toast.success('已复制 SHA-256 指纹'),
    },
    {
      id: 'push-s3',
      label: '本地直推 S3 正式桶',
      icon: <UploadCloudIcon size={14} />,
      shortcut: '⌘⇧P',
      onSelect: () => toast.info('已启动本地 S3 同步任务'),
    },
    {
      id: 're-sign',
      label: '重新加签（已锁定封版）',
      disabled: true,
      onSelect: () => {},
    },
    { kind: 'separator' },
    {
      id: 'revoke',
      label: '吊销此候选版本',
      danger: true,
      shortcut: '⌫',
      onSelect: () => toast.warning('已将版本标记为吊销状态'),
    },
  ]

  return (
    <DocPage
      title="DropdownMenu 下拉菜单"
      subtitle="DropdownMenu"
      lead="挂载于 Portal 并接入 overlayStack 的结构化动作菜单。支持分组标题、图标、等宽快捷键标注、禁用项跳过、高危红色警示项以及视口底部自动向上翻转。"
      importCode="import { DropdownMenu, type DropdownMenuEntry } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/dropdown-menu.css"
    >
      <DocSection
        title="分组、快捷键与危险动作隔离"
        description="点击按钮或聚焦后按 ArrowDown 直接展开并高亮第一项可用动作。"
      >
        <Demo
          code={`<DropdownMenu
  align="start"
  trigger={<Button variant="secondary">版本操作 ▾</Button>}
  items={[
    { kind: 'label', label: '构建制品操作' },
    { id: 'copy', label: '复制 SHA-256 指纹', shortcut: '⌘C', onSelect: ... },
    { kind: 'separator' },
    { id: 'revoke', label: '吊销此候选版本', danger: true, onSelect: ... },
  ]}
/>`}
        >
          <DropdownMenu
            trigger={<Button variant="secondary">制品操作菜单 (align=&quot;start&quot;) ▾</Button>}
            items={buildMenuItems()}
          />

          <DropdownMenu
            align="end"
            trigger={<Button variant="outline">右边缘对齐菜单 (align=&quot;end&quot;) ▾</Button>}
            items={buildMenuItems()}
          />
        </Demo>
      </DocSection>

      <DocSection title="API 参考">
        <PropsTable
          title="DropdownMenuProps"
          extendsNote="继承 React.HTMLAttributes<HTMLDivElement>，支持 ref 转发至 Portal 菜单面板 <div>"
          rows={DROPDOWN_PROPS}
        />
        <PropsTable title="DropdownMenuEntry (Item | Separator | Label)" rows={MENU_ENTRY_PROPS} />
        <A11yNotes
          items={[
            <>面板遵循 WAI-ARIA <code>role=&quot;menu&quot;</code> 与 <code>role=&quot;menuitem&quot;</code> 规范：支持 <code>ArrowDown</code> / <code>ArrowUp</code> / <code>Home</code> / <code>End</code> 循环焦点漫游，<code>Enter</code>（或鼠标点击）先关闭菜单并自动归还焦点至触发按钮，再执行目标动作。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

const CONTEXT_MENU_PROPS: PropRow[] = [
  { name: 'items', type: 'readonly DropdownMenuEntry[]', required: true, description: '与 DropdownMenu 100% 同构的菜单条目定义（复用分组、分隔线、快捷键与危险态）。' },
  { name: 'children', type: 'React.ReactNode', required: true, description: '监听鼠标右键（onContextMenu）或键盘 Shift+F10 的目标画布区域。' },
  { name: 'className', type: 'string', description: '触发包裹容器自定义类名。' },
  { name: 'menuClassName', type: 'string', description: 'Portal 右键菜单浮层自定义类名。' },
  { name: 'aria-label', type: 'string', default: "'右键菜单'", description: '菜单无障碍名称。' },
]

export function ContextMenuDocPage() {
  const [proofState, setProofState] = useState<'draft' | 'verified' | 'flagged'>('draft')

  const contextItems: DropdownMenuEntry[] = [
    { kind: 'label', label: '校样段落批注动作' },
    {
      id: 'mark-ok',
      label: '标记为「一校通过」',
      icon: <CheckIcon size={14} />,
      shortcut: '⌘1',
      onSelect: () => {
        setProofState('verified')
        toast.success('段落已标记为一校通过')
      },
    },
    {
      id: 'apply-serif',
      label: '核验字体栈对比度',
      icon: <PaletteIcon size={14} />,
      onSelect: () => toast.info('当前对比度 14.8:1 (WCAG AAA)'),
    },
    { kind: 'separator' },
    {
      id: 'flag',
      label: '退回作者重写',
      danger: true,
      onSelect: () => {
        setProofState('flagged')
        toast.warning('已标记为需退回修订')
      },
    },
  ]

  return (
    <DocPage
      title="ContextMenu 右键菜单"
      subtitle="ContextMenu"
      lead="在指针坐标原地唤醒的桌面级上下文菜单。与 DropdownMenu 完全共享 DropdownMenuEntry 数据结构，按需引入 styles/context-menu.css 时已自动打包底层菜单样式，并自动执行视口右下边缘碰撞回退。"
      importCode="import { ContextMenu } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/context-menu.css"
    >
      <DocSection
        title="手稿画布右键审校实测"
        description="在下方纸面校样区单击鼠标右键（或 Tab 聚焦后按 ContextMenu / Shift+F10），体验跟随坐标或目标元素中心弹出的上下文操作。"
      >
        <Demo
          layout="block"
          code={`<ContextMenu items={contextItems}>
  <div tabIndex={0} className="vl-focusable proof-zone">
    在此区域点击鼠标右键（或聚焦后按 Shift+F10）唤起校样审阅菜单…
  </div>
</ContextMenu>`}
        >
          <ContextMenu items={contextItems}>
            <div
              tabIndex={0}
              className="vl-focusable"
              style={{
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
                <span className="vl-serif" style={{ fontSize: 18, fontWeight: 600 }}>
                  § 2.4 色彩对比度与纸面微阴影校准（在此区域点击鼠标右键）
                </span>
                <Badge
                  size="sm"
                  variant={
                    proofState === 'verified'
                      ? 'verified'
                      : proofState === 'flagged'
                        ? 'danger'
                        : 'outline'
                  }
                >
                  {proofState === 'verified'
                    ? '一校通过'
                    : proofState === 'flagged'
                      ? '需退回修订'
                      : '待审校草稿'}
                </Badge>
              </div>
              <span className="u-muted">
                右键点击本段落任意位置可快速更改审校状态或执行对比度核查；在贴近屏幕右侧与底边右键时，菜单会自动向视口内收敛防裁切。
              </span>
            </div>
          </ContextMenu>
        </Demo>
      </DocSection>

      <DocSection title="API 参考">
        <PropsTable
          title="ContextMenuProps"
          extendsNote="继承 React.HTMLAttributes<HTMLDivElement>，支持 ref 转发至触发包裹容器 <div>"
          rows={CONTEXT_MENU_PROPS}
        />
        <A11yNotes
          items={[
            <>除了标准鼠标右键按指针坐标弹出，为目标区域设置 <code>tabIndex=&#123;0&#125;</code> 聚焦后按键盘上下文菜单键（<code>ContextMenu</code> 键、<code>Shift + F10</code> 或无指针坐标的键盘 <code>contextmenu</code> 事件）会自动取目标元素 <code>getBoundingClientRect()</code> 中心坐标并经视口边界夹紧后弹出，支持 <code>ArrowDown</code> / <code>ArrowUp</code> 与 <code>Enter</code> 执行动作；接入 <code>overlayStack</code> 支持 <code>Escape</code> 关闭。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

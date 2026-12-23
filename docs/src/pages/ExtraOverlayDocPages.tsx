import { useState } from 'react'
import {
  Accordion,
  Badge,
  Button,
  CommandPalette,
  Drawer,
  DropdownMenu,
  Group,
  Input,
  toast,
  useVellen,
} from 'vellen-ui'
import { A11yNotes, Demo, DocPage, DocSection, PropsTable } from '../doc/DocKit'

export function AccordionDocPage() {
  const [openIds, setOpenIds] = useState<string[]>(['tokens'])

  return (
    <DocPage
      title="Accordion 折叠面板"
      subtitle="Accordion"
      lead="基于 CSS Grid 0fr → 1fr 的柔和弹簧折叠面板，高度自适应零硬编码，支持单开/多开、受控状态、单项禁用以及嵌入 Group 的 plain 变体。"
    >
      <DocSection
        title="单开手风琴与受控展开"
        description="默认同一时刻只展开一项（multiple={false}）；可通过 openIds + onOpenIdsChange 交由外部状态控制。"
      >
        <Demo
          layout="col"
          code={`<Accordion
  openIds={openIds}
  onOpenIdsChange={setOpenIds}
  items={[
    { id: 'tokens', title: '如何定制不同项目的主题？', subtitle: 'Design Tokens', content: '覆写 6 个 --vl-* 基础色即可。' },
    { id: 'tailwind', title: '是否兼容 Tailwind CSS v4？', subtitle: '@layer components', content: '样式全部封装在 @layer components 内。' },
    { id: 'disabled', title: '维护中项（禁用）', content: '不会展开', disabled: true },
  ]}
/>`}
        >
          <div className="u-row">
            <Button size="xs" variant="outline" onClick={() => setOpenIds(['tokens'])}>
              展开第 1 项
            </Button>
            <Button size="xs" variant="outline" onClick={() => setOpenIds([])}>
              全部收起
            </Button>
          </div>
          <Accordion
            openIds={openIds}
            onOpenIdsChange={setOpenIds}
            items={[
              {
                id: 'tokens',
                title: '如何定制不同项目的主题？',
                subtitle: 'Design Tokens',
                content: '只需覆写 6 个核心基础色变量（--vl-accent / bg / text / surface 等），次级边框与悬停态均由 color-mix() 自动派生。',
              },
              {
                id: 'tailwind',
                title: '是否兼容 Tailwind CSS v4？',
                subtitle: '@layer components',
                content: '所有组件样式封装在 @layer components 内，宿主页面的 Tailwind utility 类优先级天然更高，零权重冲突。',
              },
              {
                id: 'motion',
                title: '如何关闭或减弱动效？',
                subtitle: 'Accessibility',
                content: '自动响应系统 prefers-reduced-motion: reduce，也可在 VellenProvider 中显式设置 defaultMotion="reduced"。',
              },
              {
                id: 'disabled',
                title: '归档说明（已禁用）',
                subtitle: 'Disabled',
                content: '该项已禁用。',
                disabled: true,
              },
            ]}
          />
        </Demo>
      </DocSection>

      <DocSection
        title="多开模式与 Group 嵌入（plain 变体）"
        description="设置 variant='plain' 去除外框与圆角，直接嵌入 Group 卡片内部作为可展开设置项。"
      >
        <Demo
          layout="block"
          code={`<Group>
  <Accordion
    variant="plain"
    multiple
    defaultOpenIds={['p1']}
    items={[
      { id: 'p1', title: '高级网络配置', content: '自定义代理超时与重试退避策略。' },
      { id: 'p2', title: '审计日志保留策略', content: '默认保留 90 天本地加密日志。' },
    ]}
  />
</Group>`}
        >
          <Group>
            <Accordion
              variant="plain"
              multiple
              defaultOpenIds={['p1']}
              items={[
                { id: 'p1', title: '高级网络配置', content: '自定义代理超时（默认 15s）与指数退避重试策略。' },
                { id: 'p2', title: '审计日志保留策略', content: '默认保留 90 天本地加密日志，支持导出 JSONL。' },
              ]}
            />
          </Group>
        </Demo>
      </DocSection>

      <PropsTable
        rows={[
          { name: 'items', type: 'readonly AccordionItem[]', description: '条目列表，含 id / title / subtitle? / content / disabled?' },
          { name: 'multiple', type: 'boolean', default: 'false', description: '是否允许同时展开多个条目' },
          { name: 'defaultOpenIds / openIds', type: 'string[]', default: '[]', description: '非受控初始展开 id 或受控展开 id 数组' },
          { name: 'onOpenIdsChange', type: '(next: string[]) => void', description: '展开项列表变化回调' },
          { name: 'variant', type: "'bordered' | 'plain'", default: "'bordered'", description: '带外框卡片或无边框嵌入模式' },
        ]}
      />
      <A11yNotes
        items={[
          '每个标题按钮设置 aria-expanded 与 aria-controls，关联对应 role="region" 面板的 id 与 aria-labelledby。',
          '聚焦态使用 inset 内嵌焦点环，在 overflow: hidden 的卡片边缘处同样完整显示。',
        ]}
      />
    </DocPage>
  )
}

export function DrawerDocPage() {
  const [rightOpen, setRightOpen] = useState(false)
  const [leftOpen, setLeftOpen] = useState(false)

  return (
    <DocPage
      title="Drawer 抽屉"
      subtitle="Drawer"
      lead="从左右边缘平滑滑入的侧边浮层面板，完整接入 overlayStack（ESC 栈、焦点陷阱与引用计数滚动锁），适合详情编辑与移动端导航。"
    >
      <DocSection
        title="右侧详情抽屉与左侧导航抽屉"
        description="支持 side='left' | 'right' 与 sm / md / lg / xl 四档宽度，顶部与底部固定、中间内容区自动独立滚动。"
      >
        <Demo
          code={`<Drawer
  open={open}
  onClose={() => setOpen(false)}
  side="right"
  size="md"
  title="工作区配置详情"
  footer={
    <>
      <Button variant="ghost" onClick={() => setOpen(false)}>取消</Button>
      <Button onClick={handleSave}>保存更改</Button>
    </>
  }
>
  <Input defaultValue="production-eu-west" />
</Drawer>`}
        >
          <Button onClick={() => setRightOpen(true)}>打开右侧抽屉（MD）</Button>
          <Button variant="secondary" onClick={() => setLeftOpen(true)}>打开左侧抽屉（SM）</Button>
        </Demo>
      </DocSection>

      <PropsTable
        rows={[
          { name: 'open / onClose', type: 'boolean · () => void', description: '受控开关状态与关闭回调' },
          { name: 'side', type: "'left' | 'right'", default: "'right'", description: '滑出方向' },
          { name: 'size', type: "'sm' | 'md' | 'lg' | 'xl'", default: "'md'", description: '抽屉最大宽度（320 / 440 / 580 / 720px）' },
          { name: 'title / description', type: 'React.ReactNode', description: '抽屉标题与副标题' },
          { name: 'headerActions / footer', type: 'React.ReactNode', description: '头部右侧附加按钮与底部固定操作栏' },
          { name: 'hideHeader', type: 'boolean', default: 'false', description: '隐藏默认头部，完全自定义内部结构' },
          { name: 'preventClose', type: 'boolean', default: 'false', description: '处理中禁止点击遮罩或按 ESC 关闭' },
        ]}
      />
      <A11yNotes
        items={[
          '通过 role="dialog" + aria-modal="true" 声明模态浮层，Tab 键在抽屉内循环聚焦，关闭后自动归还焦点给触发按钮。',
          '与 Dialog / Select / DatePicker 共用 overlayStack，在抽屉中打开下拉菜单时按 Escape 只关闭下拉菜单。',
        ]}
      />

      <Drawer
        open={rightOpen}
        onClose={() => setRightOpen(false)}
        title="工作区配置详情"
        description="抽屉与 Dialog 共享全局 overlayStack，支持嵌套打开而不串闭。"
        footer={
          <>
            <Button variant="ghost" onClick={() => setRightOpen(false)}>取消</Button>
            <Button
              onClick={() => {
                setRightOpen(false)
                toast.success('已保存抽屉配置')
              }}
            >
              保存更改
            </Button>
          </>
        }
      >
        <div className="u-stack">
          <div className="u-stack-sm">
            <label className="u-label" htmlFor="drw-name">配置名称</label>
            <Input id="drw-name" autoFocus defaultValue="production-eu-west" />
          </div>
          <p className="u-muted" style={{ margin: 0 }}>
            按下 Tab 键测试焦点循环，按下 Escape 键关闭抽屉并将焦点还原至触发按钮。
          </p>
        </div>
      </Drawer>

      <Drawer
        open={leftOpen}
        onClose={() => setLeftOpen(false)}
        side="left"
        size="sm"
        title="快捷导航"
      >
        <p className="u-muted" style={{ margin: 0 }}>左侧抽屉常用于移动端侧栏目录或二级筛选条件面板。</p>
      </Drawer>
    </DocPage>
  )
}

export function DropdownMenuDocPage() {
  return (
    <DocPage
      title="DropdownMenu 下拉菜单"
      subtitle="DropdownMenu"
      lead="Portal 渲染与自动防溢出翻转的操作菜单，支持分组标题、分隔线、快捷键标注、危险操作着色与完整键盘菜单导航。"
    >
      <DocSection
        title="分组、快捷键与对齐方式"
        description="通过 items 的 kind 字段自由混排普通菜单项、分组标题（label）与分隔线（separator）；支持 start / end 水平对齐并在触底时自动向上翻转。"
      >
        <Demo
          code={`<DropdownMenu
  trigger={<Button variant="secondary">更多操作</Button>}
  items={[
    { kind: 'label', label: '条目操作' },
    { id: 'edit', label: '重命名', shortcut: 'F2', onSelect: () => {} },
    { id: 'copy', label: '复制链接', shortcut: '⌘C', onSelect: () => {} },
    { kind: 'separator' },
    { id: 'del', label: '删除项目', shortcut: '⌫', danger: true, onSelect: () => {} },
  ]}
/>`}
        >
          <DropdownMenu
            trigger={<Button variant="secondary">左对齐菜单</Button>}
            items={[
              { kind: 'label', label: '条目操作' },
              { id: 'edit', label: '重命名', shortcut: 'F2', onSelect: () => toast.info('触发重命名') },
              { id: 'copy', label: '复制链接', shortcut: '⌘C', onSelect: () => toast.success('已复制链接') },
              { id: 'archive', label: '归档（禁用示例）', disabled: true, onSelect: () => {} },
              { kind: 'separator' },
              { id: 'delete', label: '删除项目', shortcut: '⌫', danger: true, onSelect: () => toast.error('已触发删除确认') },
            ]}
          />
          <DropdownMenu
            align="end"
            trigger={<Button variant="outline">右对齐导出菜单</Button>}
            items={[
              { id: 'csv', label: '导出 CSV 表格', shortcut: '⇧E', onSelect: () => toast.success('正在导出 CSV') },
              { id: 'json', label: '导出 JSON 配置', onSelect: () => toast.success('正在导出 JSON') },
            ]}
          />
        </Demo>
      </DocSection>

      <PropsTable
        rows={[
          { name: 'trigger', type: 'ReactElement', description: '触发按钮元素，自动注入 aria-haspopup 与 aria-expanded' },
          { name: 'items', type: 'readonly DropdownMenuEntry[]', description: '支持 item / label / separator 三种条目类型' },
          { name: 'align', type: "'start' | 'end'", default: "'start'", description: '菜单相对触发器的水平对齐边' },
          { name: 'menuClassName', type: 'string', description: '附加到 Portal 菜单容器的类名' },
          { name: 'aria-label', type: 'string', description: '菜单列表无障碍名称' },
        ]}
      />
      <A11yNotes
        items={[
          '触发器支持 ArrowDown / ArrowUp 直接展开，菜单内支持 ↑ / ↓ / Home / End / Enter / Space / Escape。',
          '自动跳过 disabled 项与分隔线，并在选择或按 Escape 关闭后将焦点精确归还触发按钮。',
        ]}
      />
    </DocPage>
  )
}

export function CommandPaletteDocPage() {
  const [open, setOpen] = useState(false)
  const { toggleColorMode, setDensity } = useVellen()

  return (
    <DocPage
      title="CommandPalette 命令面板"
      subtitle="CommandPalette"
      lead="桌面级 ⌘K 全局命令检索面板（本文档站顶部的 ⌘K 搜索即由本组件驱动）。支持自动按 group 分组、多关键词模糊检索、快捷键展示与纯键盘操作。"
    >
      <DocSection
        title="命令分组与即时过滤"
        description="commands 可附带 subtitle、keywords（不显示但参与搜索匹配）与 shortcut；打开时自动聚焦搜索框并接入 overlayStack。"
      >
        <Demo
          code={`<CommandPalette
  open={open}
  onClose={() => setOpen(false)}
  placeholder="搜索命令、主题或操作…"
  commands={[
    {
      id: 'mode',
      label: '切换浅色 / 深色模式',
      subtitle: '触发圆形扩散 View Transition',
      group: '外观偏好',
      keywords: 'dark light theme 夜间',
      shortcut: 'T',
      onSelect: toggleColorMode,
    },
  ]}
/>`}
        >
          <Button onClick={() => setOpen(true)}>打开命令面板</Button>
          <Badge variant="code">也可直接按 ⌘K 唤起全站面板</Badge>
        </Demo>
      </DocSection>

      <PropsTable
        rows={[
          { name: 'open / onClose', type: 'boolean · () => void', description: '控制面板显示与关闭' },
          { name: 'commands', type: 'readonly CommandItem[]', description: '命令列表，含 id / label / subtitle? / group? / keywords? / shortcut? / icon? / disabled? / onSelect' },
          { name: 'placeholder', type: 'string', default: "'输入命令或关键词…'", description: '搜索输入框占位提示' },
          { name: 'emptyText', type: 'React.ReactNode', default: "'没有匹配的命令'", description: '无匹配结果时的提示内容' },
        ]}
      />
      <A11yNotes
        items={[
          '输入框与结果列表采用 combobox / listbox 语义，支持 ↑ / ↓ 移动高亮项并自动 scrollIntoView，Enter 立即执行并关闭面板。',
          '接入 overlayStack 的 ESC 栈与引用计数滚动锁，关闭后焦点自动还原。',
        ]}
      />

      <CommandPalette
        open={open}
        onClose={() => setOpen(false)}
        commands={[
          {
            id: 'mode',
            label: '切换浅色 / 深色模式',
            subtitle: '触发圆形扩散 View Transition',
            group: '外观偏好',
            keywords: 'dark light theme 夜间 浅色',
            shortcut: 'T',
            onSelect: toggleColorMode,
          },
          {
            id: 'compact',
            label: '切换为紧凑密度（Compact）',
            group: '外观偏好',
            keywords: 'density compact 紧凑',
            onSelect: () => {
              setDensity('compact')
              toast.info('已切换至紧凑密度')
            },
          },
          {
            id: 'comfortable',
            label: '切换为舒展密度（Comfortable）',
            group: '外观偏好',
            keywords: 'density comfortable 舒展',
            onSelect: () => {
              setDensity('comfortable')
              toast.info('已切换至舒展密度')
            },
          },
          {
            id: 'toast',
            label: '发送一条测试通知',
            group: '演示动作',
            keywords: 'toast notify 通知',
            onSelect: () => toast.success('来自 CommandPalette 的通知'),
          },
        ]}
      />
    </DocPage>
  )
}

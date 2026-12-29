import { useState } from 'react'
import {
  Badge,
  Card,
  CardContent,
  NavGroup,
  NavItem,
  SlidingNav,
  SlidingTabs,
  Switch,
  ThemeToggle,
  VELLEN_THEMES,
  useVellen,
  type SlidingTabsPillVariant,
} from 'vellen-ui'
import { InboxIcon, PaletteIcon, SearchIcon, SparklesIcon, TerminalIcon } from '../../../../src/core/icons'
import { A11yNotes, Demo, DocPage, DocSection, PropsTable, type PropRow } from '../../doc/DocKit'

const SLIDING_NAV_PROPS: PropRow[] = [
  {
    name: 'activeSelector',
    type: 'string',
    default: '\'[aria-current="page"]\'',
    description: '用于定位当前激活导航项的 CSS 选择器，自动监听节点位置与尺寸变化。',
  },
  {
    name: 'pillClassName',
    type: 'string',
    description: '附加到底层滑动背景块的自定义类名。',
  },
  {
    name: 'pillVariant',
    type: "'fill' | 'raised' | 'soft'",
    default: "'fill'",
    description: '激活滑块样式：柔和灰底（fill）、带细描边高光的白底浮起块（raised）或浅强调色（soft）。',
  },
  {
    name: 'hoverIndicator',
    type: 'boolean',
    default: 'true',
    description: '悬停条目时在底层平滑跟随一道轻柔高亮背板（触屏自动禁用）。',
  },
  {
    name: 'collapsed',
    type: 'boolean',
    default: 'false',
    description: '将内部的 NavGroup / NavItem 折叠为紧凑图标导航轨。',
  },
]

const NAV_GROUP_PROPS: PropRow[] = [
  {
    name: 'label',
    type: 'React.ReactNode',
    description: '分组小标题；父级 SlidingNav 折叠时自动收束为一条细分隔线。',
  },
]

const NAV_ITEM_PROPS: PropRow[] = [
  { name: 'icon', type: 'React.ReactNode', description: '前置图标（建议 16–18px）。' },
  { name: 'badge', type: 'React.ReactNode', description: '右侧计数或徽标；折叠模式下自动转为右上角强调色圆点。' },
  { name: 'active', type: 'boolean', default: 'false', description: '是否为当前激活项（自动输出 aria-current="page"）。' },
  { name: 'sub', type: 'boolean', default: 'false', description: '次级缩进子项样式。' },
  { name: 'href', type: 'string', description: '传入链接地址时渲染为 <a>，否则渲染为 <button>。' },
  { name: 'target', type: 'string', description: '链接打开目标（仅配合 href）。' },
  { name: 'rel', type: 'string', description: '链接关系属性（仅配合 href）。' },
  { name: 'disabled', type: 'boolean', default: 'false', description: '禁用导航项，不响应点击与悬停跟随。' },
]

const SLIDING_TABS_PROPS: PropRow[] = [
  {
    name: 'pillVariant',
    type: "'surface' | 'accent' | 'soft'",
    default: "'surface'",
    description: '滑块背景样式：亮白浮起块（surface）、品牌强调色（accent）或柔和浅色块（soft）。',
  },
  {
    name: 'activeSelector',
    type: 'string',
    default: '\'[aria-selected="true"], [data-active="true"]\'',
    description: '用于定位当前激活标签项的 CSS 选择器。',
  },
  {
    name: 'pillClassName',
    type: 'string',
    description: '附加到滑动胶囊背景层的自定义类名。',
  },
]

const TAB_ITEMS = [
  { id: 'overview', label: '概览' },
  { id: 'members', label: '成员 (12)' },
  { id: 'activity', label: '动态' },
  { id: 'settings', label: '设置' },
] as const

function VariantTabsRow({ variant, label }: { variant: SlidingTabsPillVariant; label: string }) {
  const [activeId, setActiveId] = useState<string>('overview')
  return (
    <div className="u-row" style={{ gap: 14 }}>
      <span className="u-label" style={{ minWidth: 72 }}>{label}</span>
      <SlidingTabs
        pillVariant={variant}
        role="tablist"
        aria-label={label}
        style={{
          display: 'inline-flex',
          padding: 4,
          gap: 4,
          borderRadius: 'var(--vl-radius-control)',
          backgroundColor: variant === 'surface' ? 'var(--vl-fill)' : 'var(--vl-card)',
          border: variant === 'surface' ? 0 : '1px solid var(--vl-border)',
        }}
      >
        {TAB_ITEMS.map((item) => {
          const active = activeId === item.id
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              className="vl-focusable"
              onClick={() => setActiveId(item.id)}
              style={{
                position: 'relative',
                zIndex: 1,
                border: 0,
                background: 'transparent',
                padding: '6px 14px',
                borderRadius: 'var(--vl-radius-sm)',
                fontFamily: 'var(--vl-font-ui)',
                fontSize: 13,
                fontWeight: active ? 600 : 500,
                cursor: 'pointer',
                color:
                  active && variant === 'accent'
                    ? 'var(--vl-accent-fg)'
                    : active && variant === 'soft'
                      ? 'var(--vl-accent-text)'
                      : active
                        ? 'var(--vl-text)'
                        : 'var(--vl-text-muted)',
              }}
            >
              {item.label}
            </button>
          )
        })}
      </SlidingTabs>
    </div>
  )
}

export function SlidingNavDocPage() {
  const [navId, setNavId] = useState('inbox')
  const [collapsed, setCollapsed] = useState(false)

  return (
    <DocPage
      title="SlidingNav 滑块导航"
      lead="弹簧激活滑块 + 丝滑悬停跟随的导航容器，既可以直接包裹任意链接/按钮，也提供开箱即用的 NavGroup、NavItem 与折叠图标轨。"
    >
      <DocSection
        title="胶囊变体"
        description="SlidingTabs 提供 surface、soft、accent 三种底块样式，子节点只需标记 aria-selected=&quot;true&quot; 即可自动定位。"
      >
        <Demo
          layout="col"
          code={`<SlidingTabs pillVariant="surface" role="tablist">
  {items.map((it) => (
    <button key={it.id} role="tab" aria-selected={active === it.id} onClick={() => setActive(it.id)}>
      {it.label}
    </button>
  ))}
</SlidingTabs>`}
        >
          <div className="u-stack" style={{ alignItems: 'flex-start' }}>
            <VariantTabsRow variant="surface" label="surface" />
            <VariantTabsRow variant="soft" label="soft" />
            <VariantTabsRow variant="accent" label="accent" />
          </div>
        </Demo>
      </DocSection>

      <DocSection
        title="纵向侧栏与折叠图标轨"
        description="搭配 NavGroup 与 NavItem 构建侧栏菜单：鼠标划过时底色平滑跟随，点击时白底浮起滑块弹簧就位，开启折叠后自动收成图标轨。"
      >
        <Demo
          code={`<SlidingNav pillVariant="raised" collapsed={collapsed} aria-label="侧边菜单">
  <NavGroup label="工作区">
    <NavItem icon={<InboxIcon size={16} />} badge={<Badge size="sm" variant="accent">12</Badge>} active={active === 'inbox'} onClick={() => setActive('inbox')}>收件箱</NavItem>
    <NavItem icon={<SparklesIcon size={16} />} active={active === 'drafts'} onClick={() => setActive('drafts')}>草稿</NavItem>
    <NavItem sub active={active === 'shared'} onClick={() => setActive('shared')}>与我共享</NavItem>
  </NavGroup>
  <NavGroup label="设置">
    <NavItem icon={<PaletteIcon size={16} />} active={active === 'theme'} onClick={() => setActive('theme')}>外观主题</NavItem>
    <NavItem icon={<TerminalIcon size={16} />} disabled>审计日志（停用）</NavItem>
  </NavGroup>
</SlidingNav>`}
        >
          <div className="u-stack" style={{ alignItems: 'center', width: '100%' }}>
            <label className="u-row" style={{ gap: 8, cursor: 'pointer', fontSize: 13.5 }}>
              <Switch checked={collapsed} onCheckedChange={setCollapsed} aria-label="折叠成图标" />
              <span>折叠成图标</span>
            </label>
            <Card
              variant="surface"
              style={{
                width: collapsed ? 'auto' : 'min(264px, 100%)',
                backgroundColor: 'color-mix(in srgb, var(--vl-text) 2.4%, var(--vl-bg))',
              }}
            >
              <CardContent style={{ padding: 12 }}>
                <SlidingNav
                  pillVariant="raised"
                  collapsed={collapsed}
                  aria-label="侧边菜单示例"
                >
                  <NavGroup label="工作区">
                    <NavItem
                      icon={<InboxIcon size={16} />}
                      badge={<Badge size="sm" variant="accent">12</Badge>}
                      active={navId === 'inbox'}
                      onClick={() => setNavId('inbox')}
                    >
                      收件箱
                    </NavItem>
                    <NavItem
                      icon={<SparklesIcon size={16} />}
                      active={navId === 'drafts'}
                      onClick={() => setNavId('drafts')}
                    >
                      草稿箱
                    </NavItem>
                    {!collapsed && (
                      <NavItem sub active={navId === 'shared'} onClick={() => setNavId('shared')}>
                        与我共享
                      </NavItem>
                    )}
                    {!collapsed && (
                      <NavItem sub active={navId === 'mine'} onClick={() => setNavId('mine')}>
                        我创建的
                      </NavItem>
                    )}
                    <NavItem
                      icon={<SearchIcon size={16} />}
                      active={navId === 'search'}
                      onClick={() => setNavId('search')}
                    >
                      全局检索
                    </NavItem>
                  </NavGroup>
                  <NavGroup label="管理">
                    <NavItem
                      icon={<PaletteIcon size={16} />}
                      active={navId === 'theme'}
                      onClick={() => setNavId('theme')}
                    >
                      外观主题
                    </NavItem>
                    <NavItem icon={<TerminalIcon size={16} />} disabled>
                      审计日志
                    </NavItem>
                  </NavGroup>
                </SlidingNav>
              </CardContent>
            </Card>
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="SlidingNavProps"
          extendsNote="继承 React.ComponentPropsWithoutRef<'nav'>，ref 转发至 <nav>"
          rows={SLIDING_NAV_PROPS}
        />
        <PropsTable
          title="NavGroupProps"
          extendsNote="继承 React.HTMLAttributes<HTMLDivElement>，ref 转发至 <div role='group'>"
          rows={NAV_GROUP_PROPS}
        />
        <PropsTable
          title="NavItemProps"
          extendsNote="继承 React.HTMLAttributes<HTMLElement>，ref 转发至 <a> 或 <button>"
          rows={NAV_ITEM_PROPS}
        />
        <PropsTable
          title="SlidingTabsProps"
          extendsNote="继承 React.ComponentPropsWithoutRef<'div'>，ref 转发至 <div>"
          rows={SLIDING_TABS_PROPS}
        />
        <A11yNotes
          items={[
            <>滑块与悬停背板均标记 <code>aria-hidden=&quot;true&quot;</code> 且不拦截指针事件，不影响链接或按钮的键盘焦点顺序。</>,
            <>首次渲染时激活滑块直接就位不播放飞入动画；悬停背板首次进入原地淡入，在条目间移动时平滑滑动，触屏设备自动关闭。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

const THEME_TOGGLE_PROPS: PropRow[] = [
  {
    name: 'lightLabel',
    type: 'string',
    default: "'切换至浅色模式'",
    description: '深色模式下按钮的 aria-label 与悬停提示文字。',
  },
  {
    name: 'darkLabel',
    type: 'string',
    default: "'切换至深色模式'",
    description: '浅色模式下按钮的 aria-label 与悬停提示文字。',
  },
]

export function ThemeToggleDocPage() {
  const { theme, colorMode, setTheme } = useVellen()
  const pairedThemes = VELLEN_THEMES.filter((t) =>
    ['qingxing', 'yinshua', 'lindi', 'wuye', 'wenji', 'tanye'].includes(t.id),
  )

  return (
    <DocPage
      title="ThemeToggle 主题切换"
      lead="无边框圆形日夜切换按钮。点击时以鼠标坐标为圆心向外平滑扩散换肤，并自动记住最近使用的浅色与深色主题配对。"
    >
      <DocSection
        title="基础用法"
        description="分别点击左右两侧的切换按钮，观察新主题从不同点击起点向外扩散的过渡效果。"
      >
        <Demo code={`<ThemeToggle lightLabel="切换为浅色" darkLabel="切换为深色" />`}>
          <div className="u-between" style={{ width: '100%', maxWidth: 480 }}>
            <div className="u-row">
              <ThemeToggle />
              <span className="u-label">
                当前：<code className="vl-mono">{theme}</code>（{colorMode === 'light' ? '浅色' : '深色'}）
              </span>
            </div>
            <div className="u-row">
              <span className="u-muted">右侧起点：</span>
              <ThemeToggle lightLabel="切换为浅色" darkLabel="切换为深色" />
            </div>
          </div>
        </Demo>
      </DocSection>

      <DocSection
        title="浅暗配对"
        description="先点击下方任意浅色或深色色卡，再用 ThemeToggle 在这组配对主题间往返切换。"
      >
        <Demo layout="block">
          <div className="theme-grid">
            {pairedThemes.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={theme === item.id}
                className="theme-option vl-focusable"
                onClick={() => setTheme(item.id)}
              >
                <span className="theme-swatch" style={{ backgroundColor: item.swatches.bg }}>
                  <span
                    className="theme-swatch__dot"
                    style={{ backgroundColor: item.swatches.accent }}
                  />
                </span>
                <span>
                  <div style={{ fontWeight: 600 }}>{item.name}</div>
                  <div className="u-muted" style={{ fontSize: 11 }}>
                    {item.colorMode === 'light' ? '浅色' : '深色'} · {item.id}
                  </div>
                </span>
              </button>
            ))}
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="ThemeToggleProps"
          extendsNote="继承 React.ButtonHTMLAttributes<HTMLButtonElement>，ref 转发至 <button>"
          rows={THEME_TOGGLE_PROPS}
        />
        <A11yNotes
          items={[
            <>当系统开启「减弱动态效果」、设置 <code>themeTransition=&#123;false&#125;</code> 或浏览器不支持 View Transition 时，会自动降级为即时无闪烁切换。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

import { useState } from 'react'
import {
  Badge,
  Card,
  CardContent,
  SlidingNav,
  SlidingTabs,
  ThemeToggle,
  VELLEN_THEMES,
  useVellen,
  type SlidingTabsPillVariant,
} from 'vellen-ui'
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

  return (
    <DocPage
      title="SlidingNav 滑块导航"
      lead="不绑定任何路由框架的滑块跟随容器，自动追踪当前激活子项的位置与尺寸，以柔和弹簧驱动底块平滑移动。"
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
        title="纵向导航"
        description="SlidingNav 同时支持水平顶栏与纵向侧边菜单，点击下方条目观察滑块的纵向跟随。"
      >
        <Demo
          code={`<SlidingNav aria-label="侧边菜单">
  <button aria-current={active === 'inbox' ? 'page' : undefined} onClick={...}>收件箱</button>
  <button aria-current={active === 'starred' ? 'page' : undefined} onClick={...}>星标文档</button>
</SlidingNav>`}
        >
          <Card style={{ width: 280, maxWidth: '100%' }}>
            <CardContent>
              <SlidingNav
                className="u-stack-sm"
                style={{ gap: 4, '--vl-nav-pill-bg': 'var(--vl-fill)' } as React.CSSProperties}
                aria-label="侧边菜单示例"
              >
                {[
                  { id: 'inbox', label: '收件箱', count: '4' },
                  { id: 'starred', label: '星标文档', count: '12' },
                  { id: 'shared', label: '与我共享' },
                  { id: 'trash', label: '回收站' },
                ].map((item) => {
                  const active = navId === item.id
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-current={active ? 'page' : undefined}
                      className="vl-focusable"
                      onClick={() => setNavId(item.id)}
                      style={{
                        position: 'relative',
                        zIndex: 1,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        width: '100%',
                        height: 36,
                        padding: '0 12px',
                        border: 0,
                        borderRadius: 'var(--vl-radius-sm)',
                        background: 'transparent',
                        fontFamily: 'var(--vl-font-ui)',
                        fontSize: 13.5,
                        fontWeight: active ? 600 : 500,
                        color: active ? 'var(--vl-text)' : 'var(--vl-text-muted)',
                        cursor: 'pointer',
                      }}
                    >
                      <span>{item.label}</span>
                      {item.count && (
                        <Badge size="sm" variant="code">
                          {item.count}
                        </Badge>
                      )}
                    </button>
                  )
                })}
              </SlidingNav>
            </CardContent>
          </Card>
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="SlidingNavProps"
          extendsNote="继承 React.ComponentPropsWithoutRef<'nav'>，ref 转发至 <nav>"
          rows={SLIDING_NAV_PROPS}
        />
        <PropsTable
          title="SlidingTabsProps"
          extendsNote="继承 React.ComponentPropsWithoutRef<'div'>，ref 转发至 <div>"
          rows={SLIDING_TABS_PROPS}
        />
        <A11yNotes
          items={[
            <>底块指示层固定带有 <code>aria-hidden=&quot;true&quot;</code> 且不拦截鼠标事件，不影响子链接或按钮的键盘焦点顺序。</>,
            <>首次渲染时直接就位不播放飞入动画，仅在后续切换激活项时触发弹簧位移。</>,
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

import { useState } from 'react'
import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  Segmented,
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
    description: '用于定位当前激活导航项的 CSS 选择器；MutationObserver 与 ResizeObserver 会实时追踪该元素的盒模型几何变化。',
  },
  {
    name: 'pillClassName',
    type: 'string',
    description: '附加到底层滑动药丸指示层（.vl-sliding-nav__pill）的自定义类名。',
  },
]

const SLIDING_TABS_PROPS: PropRow[] = [
  {
    name: 'pillVariant',
    type: "'surface' | 'accent' | 'soft'",
    default: "'surface'",
    description: '滑动胶囊视觉风格：纸面浮块（surface）、高对比主强调色（accent）或柔化强调底（soft）。',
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

export function SlidingNavDocPage() {
  const [navId, setNavId] = useState('releases')
  const [tabId, setTabId] = useState('overview')
  const [pillVariant, setPillVariant] = useState<SlidingTabsPillVariant>('surface')

  return (
    <DocPage
      title="SlidingNav 滑块导航"
      subtitle="SlidingNav · SlidingTabs"
      lead="不捆绑任何路由框架（React Router / TanStack Router / 原生锚点皆可放入）的几何追踪滑块容器。基于 ResizeObserver + MutationObserver 自动测量当前激活子节点的坐标与宽高，用 --vl-spring 物理弹簧驱动底块平滑穿梭。"
      importCode="import { SlidingNav, SlidingTabs } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/sliding-nav.css"
    >
      <DocSection
        title="SlidingTabs 三种药丸底块变体"
        description="任意子按钮只需设置 aria-selected='true' 或 data-active='true'，胶囊底块即自动飞入对应几何边界。"
      >
        <Demo
          layout="col"
          controls={
            <div className="u-between" style={{ width: '100%' }}>
              <span className="u-label">切换胶囊视觉变体（pillVariant）</span>
              <Segmented
                size="sm"
                aria-label="胶囊变体"
                value={pillVariant}
                onChange={setPillVariant}
                options={[
                  { value: 'surface', label: 'surface' },
                  { value: 'soft', label: 'soft' },
                  { value: 'accent', label: 'accent' },
                ]}
              />
            </div>
          }
          code={`<SlidingTabs pillVariant="${pillVariant}" role="tablist">
  {items.map((it) => (
    <button
      key={it.id}
      role="tab"
      aria-selected={active === it.id}
      onClick={() => setActive(it.id)}
    >
      {it.label}
    </button>
  ))}
</SlidingTabs>`}
        >
          <div>
            <SlidingTabs
              pillVariant={pillVariant}
              role="tablist"
              aria-label="流水线视图"
              style={{
                display: 'inline-flex',
                padding: 4,
                gap: 4,
                borderRadius: 'var(--vl-radius-card)',
                border: '1px solid var(--vl-border)',
                backgroundColor: 'var(--vl-surface)',
              }}
            >
              {[
                { id: 'overview', label: '构建概览' },
                { id: 'artifacts', label: '签名构件 (14)' },
                { id: 'timings', label: '阶段耗时剖析' },
                { id: 'audit', label: '合规证明' },
              ].map((item) => {
                const active = tabId === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className="vl-focusable"
                    onClick={() => setTabId(item.id)}
                    style={{
                      position: 'relative',
                      zIndex: 1,
                      border: 0,
                      background: 'transparent',
                      padding: '6px 12px',
                      borderRadius: 'var(--vl-radius-control)',
                      fontFamily: 'var(--vl-font-ui)',
                      fontSize: 13,
                      fontWeight: active ? 600 : 500,
                      cursor: 'pointer',
                      color:
                        active && pillVariant === 'accent'
                          ? 'var(--vl-accent-fg)'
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
        </Demo>
      </DocSection>

      <DocSection
        title="SlidingNav 纵向侧边栏与横向主导航"
        description="本站顶部导航栏与左侧 50 页文档目录均直接由 SlidingNav 驱动：不仅支持水平移动，也天然支持跨分组二维纵向滑行。"
      >
        <Demo
          layout="block"
          code={`<SlidingNav aria-label="控制台侧栏">
  <a aria-current={active === 'releases' ? 'page' : undefined} onClick={...}>发版队列</a>
  <a aria-current={active === 'runners' ? 'page' : undefined} onClick={...}>编译节点</a>
</SlidingNav>`}
        >
          <Card style={{ maxWidth: 'min(100%, 320px)' }}>
            <CardHeader>
              <strong>二维纵向导航滑块实测</strong>
            </CardHeader>
            <CardContent>
              <SlidingNav className="u-stack-sm" style={{ gap: 3 }} aria-label="侧栏演示">
                {[
                  { id: 'releases', label: '版本发布队列', count: '4' },
                  { id: 'runners', label: '自托管构建节点', count: '12' },
                  { id: 'sbom', label: 'SBOM 依赖物料单', count: '0 deps' },
                  { id: 'webhooks', label: '通知回调日志' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-current={navId === item.id ? 'page' : undefined}
                    className="ex-nav-btn vl-focusable"
                    onClick={() => setNavId(item.id)}
                  >
                    <span>{item.label}</span>
                    {item.count && (
                      <Badge size="sm" variant="code">
                        {item.count}
                      </Badge>
                    )}
                  </button>
                ))}
              </SlidingNav>
            </CardContent>
          </Card>
        </Demo>
      </DocSection>

      <DocSection title="API 参考">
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
            <>底块指示层固定标记 <code>aria-hidden=&quot;true&quot;</code> 且 <code>pointer-events: none</code>，完全不干扰子链接或按钮的原生焦点顺序与屏幕阅读器树。</>,
            <>首次挂载定位时自动跳过入场过渡（瞬时就位不飞入），仅在用户后续切换激活项时触发物理弹簧位移。</>,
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
    description: '当前处于深色模式时按钮的 aria-label 与 title 提示。',
  },
  {
    name: 'darkLabel',
    type: 'string',
    default: "'切换至深色模式'",
    description: '当前处于浅色模式时按钮的 aria-label 与 title 提示。',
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
      subtitle="ThemeToggle"
      lead="内置太阳/新月图标旋转切换与 View Transition API 指针坐标圆形扩散动画的日夜模式开关。VellenProvider 会分别记忆用户最近一次选用的浅色主题与暗色主题，点击按钮即可在两者间成对往返。"
      importCode="import { ThemeToggle, useVellen } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/sliding-nav.css"
    >
      <DocSection
        title="指针坐标圆形揭幕实测"
        description="点击下方不同位置的 ThemeToggle 或色卡：新主题快照会精确以你的鼠标点击坐标为圆心向外平滑扩散覆盖全屏。"
      >
        <Demo
          code={`<ThemeToggle lightLabel="切回白昼纸面" darkLabel="切入夜间暗室" />`}
        >
          <div className="u-between" style={{ width: '100%' }}>
            <div className="u-row">
              <ThemeToggle />
              <span className="u-label">
                当前激活：<code className="vl-mono">{theme}</code> ({colorMode})
              </span>
            </div>
            <div className="u-row">
              <span className="u-muted">右侧远端点击起点对比：</span>
              <ThemeToggle lightLabel="切回白昼纸面" darkLabel="切入夜间暗室" />
            </div>
          </div>
        </Demo>
      </DocSection>

      <DocSection
        title="浅暗主题成对记忆机制"
        description="先选定任意一款心仪的浅色纸张（如『印刷』）和一款夜间主题（如『文集』），随后点击 ThemeToggle 即可在这组专属日夜配对间无缝切换。"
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
                    {item.colorMode === 'light' ? '浅色纸面' : '夜间暗室'} · {item.id}
                  </div>
                </span>
              </button>
            ))}
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API 参考">
        <PropsTable
          title="ThemeToggleProps"
          extendsNote="继承 React.ButtonHTMLAttributes<HTMLButtonElement>，ref 转发至 <button>"
          rows={THEME_TOGGLE_PROPS}
        />
        <A11yNotes
          items={[
            <>当操作系统启用 <code>prefers-reduced-motion: reduce</code>、<code>VellenProvider</code> 设置 <code>themeTransition=&#123;false&#125;</code> 或浏览器不支持 <code>document.startViewTransition</code> 时，自动优雅降级为瞬时无闪烁换色。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

import { useState } from 'react'
import {
  Badge,
  Button,
  Segmented,
  SlidingNav,
  SlidingTabs,
  Tabs,
  ThemeToggle,
  useVellen,
  type SlidingTabsPillVariant,
} from 'vellen-ui'
import { A11yNotes, Demo, DocPage, DocSection, PropsTable } from '../doc/DocKit'

export function SlidingNavDocPage() {
  const [sideActive, setSideActive] = useState('overview')
  const [tabActive, setTabActive] = useState('all')
  const [pillVariant, setPillVariant] = useState<SlidingTabsPillVariant>('surface')
  const { theme, colorMode } = useVellen()

  const navItems = [
    { id: 'overview', label: '总览仪表盘' },
    { id: 'tokens', label: '语义设计令牌' },
    { id: 'motion', label: '物理弹簧动效' },
    { id: 'security', label: '密钥与权限' },
  ]

  const tabItems = [
    { id: 'all', label: '全部任务' },
    { id: 'running', label: '运行中' },
    { id: 'done', label: '已完成' },
    { id: 'archived', label: '已归档' },
  ]

  return (
    <DocPage
      title="SlidingNav · SlidingTabs · ThemeToggle"
      subtitle="Navigation & Theme Motion"
      lead="零依赖物理弹簧指示器与 View Transition 圆形扩散换肤组件。首帧同步测量零闪烁，后续切换全程 GPU 合成滑行，并在 CSS Transform 缩放容器内自动补偿坐标。"
    >
      <DocSection
        title="SlidingNav 侧边 / 顶栏滑块导航"
        description="默认自动追踪容器内带 [aria-current='page'] 的链接或按钮，同时监听 ResizeObserver、MutationObserver 与字体加载事件，窗口缩放或动态文案更新时自动重新对齐。"
      >
        <Demo
          code={`<SlidingNav
  style={{ display: 'flex', flexDirection: 'column', gap: 2, width: 220 }}
  aria-label="示例侧边栏"
>
  {items.map((item) => (
    <button
      key={item.id}
      type="button"
      className="ex-nav-btn"
      aria-current={active === item.id ? 'page' : undefined}
      onClick={() => setActive(item.id)}
    >
      {item.label}
    </button>
  ))}
</SlidingNav>`}
        >
          <SlidingNav
            style={{ display: 'flex', flexDirection: 'column', gap: 2, width: 228 }}
            aria-label="示例侧边栏"
          >
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className="ex-nav-btn"
                aria-current={sideActive === item.id ? 'page' : undefined}
                onClick={() => setSideActive(item.id)}
              >
                {item.label}
              </button>
            ))}
          </SlidingNav>
          <div className="u-stack-sm">
            <span className="u-label">当前激活项</span>
            <Badge variant="accent">{navItems.find((i) => i.id === sideActive)?.label}</Badge>
            <span className="u-muted">点击左侧导航项观察柔和强调底色滑块追踪效果。</span>
          </div>
        </Demo>
      </DocSection>

      <DocSection
        title="SlidingTabs 三种滑块视觉变体"
        description="相比 SlidingNav 的通用导航追踪，SlidingTabs 默认匹配 [aria-selected='true'] 或 [data-active='true']，并提供 surface（纸面卡片）、accent（高对比主色）、soft（柔和主色）三种胶囊外观。"
      >
        <Demo
          layout="col"
          code={`<SlidingTabs pillVariant={pillVariant} role="tablist" style={{ display: 'inline-flex', gap: 2, padding: 3, background: 'var(--vl-surface)', borderRadius: 10 }}>
  {tabs.map((t) => (
    <button
      key={t.id}
      type="button"
      role="tab"
      aria-selected={active === t.id}
      onClick={() => setActive(t.id)}
    >
      {t.label}
    </button>
  ))}
</SlidingTabs>`}
        >
          <div className="u-row">
            <span className="u-muted">胶囊外观：</span>
            <Segmented<SlidingTabsPillVariant>
              size="sm"
              value={pillVariant}
              onChange={setPillVariant}
              options={[
                { value: 'surface', label: 'surface' },
                { value: 'accent', label: 'accent' },
                { value: 'soft', label: 'soft' },
              ]}
            />
          </div>
          <SlidingTabs
            pillVariant={pillVariant}
            role="tablist"
            style={{
              display: 'inline-flex',
              gap: 2,
              padding: 3,
              backgroundColor: 'var(--vl-surface)',
              border: '1px solid var(--vl-border)',
              borderRadius: 'var(--vl-radius-card)',
            }}
          >
            {tabItems.map((t) => {
              const selected = tabActive === t.id
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setTabActive(t.id)}
                  style={{
                    height: 30,
                    padding: '0 12px',
                    border: 0,
                    background: 'transparent',
                    borderRadius: 7,
                    fontSize: 13,
                    fontWeight: selected ? 600 : 500,
                    cursor: 'pointer',
                    color:
                      selected && pillVariant === 'accent'
                        ? 'var(--vl-accent-fg)'
                        : selected
                          ? 'var(--vl-text)'
                          : 'var(--vl-text-muted)',
                  }}
                >
                  {t.label}
                </button>
              )
            })}
          </SlidingTabs>
        </Demo>
      </DocSection>

      <DocSection
        title="ThemeToggle 圆形扩散日夜间切换"
        description="内部调用 useVellen().toggleColorMode(event)，以鼠标点击位置为圆心触发 480ms 圆形 View Transition 揭幕；在减少动效模式或不支持 View Transition 的浏览器中静默瞬间切换。"
      >
        <Demo
          code={`<ThemeToggle lightLabel="切到浅色" darkLabel="切到深色" />`}
        >
          <ThemeToggle />
          <Badge variant="code">
            {theme} · {colorMode === 'dark' ? '深色' : '浅色'}
          </Badge>
          <span className="u-muted">点击左侧图标体验指针位置圆形扩散切换</span>
        </Demo>
      </DocSection>

      <PropsTable
        title="SlidingNav & SlidingTabs 属性"
        rows={[
          { name: 'activeSelector', type: 'string', default: "'[aria-current=\"page\"]' / '[aria-selected=\"true\"], [data-active=\"true\"]'", description: '定位当前激活子项的 CSS 选择器' },
          { name: 'pillVariant', type: "'surface' | 'accent' | 'soft'", default: "'surface'", description: '仅 SlidingTabs：滑块胶囊底色风格' },
          { name: 'pillClassName', type: 'string', description: '追加到滑块元素上的自定义类名' },
          { name: 'lightLabel / darkLabel', type: 'string', default: "'切换到浅色主题' / '切换到深色主题'", description: '仅 ThemeToggle：按钮无障碍 aria-label 与 title 提示' },
        ]}
      />
      <A11yNotes
        items={[
          '滑块元素本身标记 aria-hidden="true"，不干扰屏幕阅读器对导航项的朗读顺序。',
          'ThemeToggle 渲染原生 <button type="button">，随明暗状态自动更新 aria-label。',
        ]}
      />
    </DocPage>
  )
}

export function SegmentedDocPage() {
  const [range, setRange] = useState<'day' | 'week' | 'month'>('week')
  const [env, setEnv] = useState('prod')

  return (
    <DocPage
      title="Segmented 分段控制"
      subtitle="Segmented"
      lead="用于在 2–5 个互斥视图或筛选模式之间即时切换。内置物理弹簧胶囊指示器、撑满容器模式、单项禁用与完整放射键盘操作。"
    >
      <DocSection
        title="基础尺寸与受控状态"
        description="提供 sm / md 两档尺寸，默认包裹内容宽度；使用泛型可获得完整的字面量值类型推导。"
      >
        <Demo
          layout="col"
          code={`const [range, setRange] = useState<'day' | 'week' | 'month'>('week')

<Segmented
  size="sm"
  value={range}
  onChange={setRange}
  options={[
    { value: 'day', label: '近 7 天' },
    { value: 'week', label: '近 30 天' },
    { value: 'month', label: '本季度' },
  ]}
/>`}
        >
          <div className="u-row">
            <Segmented
              size="sm"
              value={range}
              onChange={setRange}
              aria-label="小号时间范围"
              options={[
                { value: 'day', label: '近 7 天' },
                { value: 'week', label: '近 30 天' },
                { value: 'month', label: '本季度' },
              ]}
            />
            <Badge variant="code">{range}</Badge>
          </div>
          <div>
            <Segmented
              size="md"
              value={range}
              onChange={setRange}
              aria-label="中号时间范围"
              options={[
                { value: 'day', label: '近 7 天' },
                { value: 'week', label: '近 30 天' },
                { value: 'month', label: '本季度' },
              ]}
            />
          </div>
        </Demo>
      </DocSection>

      <DocSection
        title="撑满宽度与单项禁用"
        description="设置 block 让所有选项均分容器宽度；禁用项会自动被方向键跳过。"
      >
        <Demo
          layout="block"
          code={`<Segmented
  block
  value={env}
  onChange={setEnv}
  options={[
    { value: 'dev', label: '开发环境' },
    { value: 'staging', label: '预发布环境' },
    { value: 'prod', label: '生产环境' },
    { value: 'legacy', label: '旧版集群', disabled: true },
  ]}
/>`}
        >
          <Segmented
            block
            value={env}
            onChange={setEnv}
            aria-label="目标环境"
            options={[
              { value: 'dev', label: '开发环境' },
              { value: 'staging', label: '预发布环境' },
              { value: 'prod', label: '生产环境' },
              { value: 'legacy', label: '旧版集群', disabled: true },
            ]}
          />
        </Demo>
      </DocSection>

      <PropsTable
        rows={[
          { name: 'options', type: 'ReadonlyArray<SegmentedOption<T>>', description: '选项数组，含 value / label / disabled' },
          { name: 'value / defaultValue', type: 'T', description: '受控或非受控当前值' },
          { name: 'onChange', type: '(value: T) => void', description: '选中值变化回调' },
          { name: 'size', type: "'sm' | 'md'", default: "'md'", description: '控件高度档位' },
          { name: 'block', type: 'boolean', default: 'false', description: '撑满父容器并均分每项宽度' },
          { name: 'aria-label', type: 'string', description: 'radiogroup 无障碍标签' },
        ]}
      />
      <A11yNotes
        items={[
          '遵循 WAI-ARIA radiogroup 模式：容器使用 role="radiogroup"，子项使用 role="radio" 与 aria-checked。',
          '键盘聚焦时采用内嵌焦点环，防止被外层轨道圆角裁切；支持 ← / → / Home / End 循环切换并自动跳过禁用项。',
        ]}
      />
    </DocPage>
  )
}

export function TabsDocPage() {
  const [tab, setTab] = useState('overview')

  return (
    <DocPage
      title="Tabs 标签页"
      subtitle="Tabs"
      lead="带物理弹簧底部指示条的内容分区组件。严格遵循 WAI-ARIA Tabs 交互模式，支持受控/非受控模式、单项禁用与无内容纯标签栏用法。"
    >
      <DocSection
        title="基础用法与禁用项"
        description="传入 items 的 content 字段即可自动渲染关联的 tabpanel；如仅作为筛选导航条使用，可省略 content。"
      >
        <Demo
          layout="block"
          code={`<Tabs
  value={tab}
  onValueChange={setTab}
  items={[
    { value: 'overview', label: '概览', content: <p>概览内容…</p> },
    { value: 'tokens', label: '设计令牌', content: <p>令牌说明…</p> },
    { value: 'api', label: '接口定义', content: <p>类型导出…</p> },
    { value: 'deprecated', label: '历史归档', disabled: true },
  ]}
/>`}
        >
          <Tabs
            value={tab}
            onValueChange={setTab}
            items={[
              {
                value: 'overview',
                label: '概览',
                content: (
                  <p className="u-muted" style={{ margin: 0 }}>
                    当前选中的是「概览」面板。尝试用键盘 Tab 聚焦标签栏后按左右方向键切换。
                  </p>
                ),
              },
              {
                value: 'tokens',
                label: '设计令牌',
                content: (
                  <p className="u-muted" style={{ margin: 0 }}>
                    底部指示条颜色绑定 --vl-accent，切换主题或暗色模式时自动同步更新。
                  </p>
                ),
              },
              {
                value: 'api',
                label: '接口定义',
                content: (
                  <div className="u-row">
                    <span className="u-muted">程序化切回：</span>
                    <Button size="xs" variant="outline" onClick={() => setTab('overview')}>
                      回到概览
                    </Button>
                  </div>
                ),
              },
              {
                value: 'deprecated',
                label: '历史归档（禁用）',
                disabled: true,
              },
            ]}
          />
        </Demo>
      </DocSection>

      <PropsTable
        rows={[
          { name: 'items', type: 'ReadonlyArray<TabItem<T>>', description: '标签定义，每项含 value / label / content? / disabled?' },
          { name: 'value / defaultValue', type: 'T', description: '受控或非受控当前激活标签值' },
          { name: 'onValueChange', type: '(value: T) => void', description: '标签切换回调' },
          { name: 'listClassName', type: 'string', description: '标签头容器自定义类名' },
          { name: 'panelClassName', type: 'string', description: '内容面板容器自定义类名' },
        ]}
      />
      <A11yNotes
        items={[
          '实现了完整 Roving TabIndex（激活项 tabIndex=0，其余 tabIndex=-1），避免 Tab 键逐个穿过大量标签。',
          '支持 ArrowLeft / ArrowRight / Home / End 在可用标签之间移动焦点并同步激活对应面板，通过 aria-controls / aria-labelledby 双向关联。',
        ]}
      />
    </DocPage>
  )
}

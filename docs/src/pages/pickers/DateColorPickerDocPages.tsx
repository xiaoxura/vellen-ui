import { useState } from 'react'
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  ColorPicker,
  DEFAULT_COLOR_PRESETS,
  DatePicker,
  Field,
  Segmented,
  type DatePickerMode,
  type DatePickerSize,
} from 'vellen-ui'
import { A11yNotes, Demo, DocPage, DocSection, PropsTable, type PropRow } from '../../doc/DocKit'

const DATE_PICKER_PROPS: PropRow[] = [
  {
    name: 'value',
    type: 'string',
    required: true,
    description: '受控值字符串：date 模式为 "YYYY-MM-DD"，month 模式为 "YYYY-MM"，time 模式为 "HH:mm"，未选为空串 ""。',
  },
  {
    name: 'onChange',
    type: '(value: string) => void',
    required: true,
    description: '日期/月份/时间点选或一键清空时的回调。',
  },
  {
    name: 'mode',
    type: "'date' | 'month' | 'time'",
    default: "'date'",
    description: '选择器模式：完整月历网格（date）、12 月份面板（month）或双列时分滚轮（time）。',
  },
  {
    name: 'min',
    type: 'string',
    description: '最小可选边界（格式与 mode 一致，如 "2026-12-01"），早于该范围的日期自动置灰禁选。',
  },
  {
    name: 'max',
    type: 'string',
    description: '最大可选边界（如 "2026-12-31"），晚于该范围的日期自动禁选。',
  },
  {
    name: 'size',
    type: "'xs' | 'sm' | 'md'",
    default: "'md'",
    description: '触发器高度尺寸档位。',
  },
  {
    name: 'clearable',
    type: 'boolean',
    default: 'true',
    description: '非空时是否允许一键清空回空串 ""。',
  },
  {
    name: 'error',
    type: 'boolean | string',
    description: '表单校验失败红框，并向触发按钮注入 aria-invalid="true"。',
  },
  {
    name: 'placeholder',
    type: 'string',
    description: '自定义空值占位文案（默认随 mode 自动显示 "选择日期" / "选择月份" / "选择时间"）。',
  },
  {
    name: 'disabled',
    type: 'boolean',
    default: 'false',
    description: '禁用触发器。',
  },
  {
    name: 'id',
    type: 'string',
    description: '关联 <Field htmlFor> 的触发器 DOM id。',
  },
  {
    name: 'title',
    type: 'string',
    description: '触发器按钮原生悬停提示文本。',
  },
  {
    name: 'className / popoverClassName',
    type: 'string',
    description: '分别附加到触发器按钮与 Portal 日历浮层的自定义类名。',
  },
  {
    name: 'aria-label / aria-labelledby',
    type: 'string',
    description: '触发器按钮的无障碍标签或关联标题 ID。',
  },
  {
    name: 'data-testid',
    type: 'string',
    description: '自动化测试定位标识。',
  },
]

export function DatePickerDocPage() {
  const [mode, setMode] = useState<DatePickerMode>('date')
  const [size, setSize] = useState<DatePickerSize>('md')
  const [dateVal, setDateVal] = useState('2026-12-26')
  const [monthVal, setMonthVal] = useState('2026-12')
  const [timeVal, setTimeVal] = useState('14:30')

  const activeValue = mode === 'date' ? dateVal : mode === 'month' ? monthVal : timeVal
  const handleActiveChange =
    mode === 'date' ? setDateVal : mode === 'month' ? setMonthVal : setTimeVal

  return (
    <DocPage
      title="DatePicker 日期时间"
      subtitle="DatePicker"
      lead="零日期库依赖（纯原生 Date 数学计算，零 dayjs / date-fns 体积开销）的三合一时间选择器。单一组件同时覆盖月历日期（date）、账单月份（month）与精确时分（time），所有数值采用 tabular-nums 等宽排版。"
      importCode="import { DatePicker } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/date-picker.css"
    >
      <DocSection
        title="日期 / 月份 / 时间三态模式切换"
        description="打开月历面板后，可使用键盘上下左右方向键在日期网格中顺滑漫游（甚至跨月自动翻页）。"
      >
        <Demo
          controls={
            <div className="u-between" style={{ width: '100%' }}>
              <Segmented
                size="sm"
                aria-label="DatePicker 模式"
                value={mode}
                onChange={setMode}
                options={[
                  { value: 'date', label: '日期 date' },
                  { value: 'month', label: '月份 month' },
                  { value: 'time', label: '时间 time' },
                ]}
              />
              <Segmented
                size="sm"
                aria-label="DatePicker 尺寸"
                value={size}
                onChange={setSize}
                options={[
                  { value: 'xs', label: 'xs' },
                  { value: 'sm', label: 'sm' },
                  { value: 'md', label: 'md' },
                ]}
              />
            </div>
          }
          code={`<DatePicker
  mode="${mode}"
  size="${size}"
  value="${activeValue}"
  onChange={setValue}
/>`}
        >
          <div style={{ width: 220, maxWidth: '100%' }}>
            <DatePicker
              mode={mode}
              size={size}
              value={activeValue}
              onChange={handleActiveChange}
            />
          </div>
          <Badge variant="code">ISO 值：{activeValue || '(空)'}</Badge>
        </Demo>
      </DocSection>

      <DocSection
        title="真实业务组合：带起止范围锁定的封网发布排期"
        description="通过 min 与 max 自动约束结束日期不得早于起始日期，搭配 time 模式精确设定变更窗口。"
      >
        <Demo layout="block">
          <Card style={{ maxWidth: 'min(100%, 560px)' }}>
            <CardHeader>
              <strong>年末核心库升级维护窗口</strong>
            </CardHeader>
            <CardContent className="u-grid-2">
              <Field label="变更执行日期 (限定 12 月内)" htmlFor="dp-rel-date">
                <DatePicker
                  id="dp-rel-date"
                  value={dateVal}
                  onChange={setDateVal}
                  min="2026-12-01"
                  max="2026-12-31"
                />
              </Field>
              <Field label="切流起始时刻" htmlFor="dp-rel-time">
                <DatePicker
                  id="dp-rel-time"
                  mode="time"
                  value={timeVal}
                  onChange={setTimeVal}
                />
              </Field>
            </CardContent>
          </Card>
        </Demo>
      </DocSection>

      <DocSection title="校验报错与禁用边界">
        <Demo layout="block">
          <div className="u-grid-2">
            <Field label="排期冲突报错 (error)" error="所选日期处于法定封网冻结期，请改选工作日">
              <DatePicker value="2026-12-31" onChange={() => {}} error />
            </Field>
            <Field label="归档账期只读 (disabled)">
              <DatePicker mode="month" value="2026-11" onChange={() => {}} disabled />
            </Field>
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API 参考">
        <PropsTable
          title="DatePickerProps"
          extendsNote="继承 Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'value' | 'defaultValue' | 'onChange' | 'type'>，支持 ref 转发至触发器 <button>"
          rows={DATE_PICKER_PROPS}
        />
        <A11yNotes
          items={[
            <>月历网格支持完整键盘方向键漫游：<code>ArrowLeft</code> / <code>ArrowRight</code> 前后移动 1 天，<code>ArrowUp</code> / <code>ArrowDown</code> 前后移动 7 天（同星期列），<code>PageUp</code> / <code>PageDown</code> 翻月，<code>Home</code> / <code>End</code> 跳至月初/月末，<code>Enter</code> 选定并归还焦点。</>,
            <>浮层接入全局 <code>overlayStack</code>，在模态弹窗内打开日历后按 <code>Escape</code> 仅收起日历面板。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

const COLOR_PICKER_PROPS: PropRow[] = [
  {
    name: 'value',
    type: 'string',
    required: true,
    description: '当前选中颜色的十六进制 HEX 字符串（如 "#0169CC"）。',
  },
  {
    name: 'onChange',
    type: '(hex: string) => void',
    required: true,
    description: '点选色板、键入有效 6 位 HEX 或系统取色器吸取颜色时的实时回调（统一标准化为大写 #RRGGBB）。',
  },
  {
    name: 'presets',
    type: 'readonly string[]',
    default: 'DEFAULT_COLOR_PRESETS',
    description: '自定义预设色卡矩阵（默认内置 24 款经过纸墨对比度调校的色彩预设）。',
  },
  {
    name: 'size',
    type: "'sm' | 'md'",
    default: "'md'",
    description: '色块触发按钮尺寸档位。',
  },
  {
    name: 'disabled',
    type: 'boolean',
    default: 'false',
    description: '禁用触发器。',
  },
  {
    name: 'id',
    type: 'string',
    description: '关联 <Field htmlFor> 的触发器 DOM id。',
  },
  {
    name: 'title',
    type: 'string',
    description: '触发器按钮原生悬停提示文本。',
  },
  {
    name: 'className',
    type: 'string',
    description: '触发器按钮自定义类名。',
  },
  {
    name: 'aria-label / aria-labelledby',
    type: 'string',
    default: "aria-label: '选择颜色'",
    description: '触发器无障碍名称或关联标签 ID。',
  },
  {
    name: 'data-testid',
    type: 'string',
    description: '自动化测试定位标识。',
  },
]

const EDITORIAL_SWATCHES = [
  '#0169CC',
  '#1F6E58',
  '#2B5B84',
  '#B45309',
  '#B8522E',
  '#C83E2B',
  '#3B5BDB',
  '#0E7490',
  '#6D28D9',
  '#18181B',
] as const

export function ColorPickerDocPage() {
  const [brandColor, setBrandColor] = useState('#1F6E58')
  const [badgeColor, setBadgeColor] = useState('#B8522E')

  return (
    <DocPage
      title="ColorPicker 颜色选择"
      subtitle="ColorPicker"
      lead="轻巧精准的纸墨调色器浮层。集成预设色阶矩阵、6 位 HEX 等宽手动校验输入以及底层系统原生拾色吸管，专为多项目品牌换肤、标签着色与图表配色打造。"
      importCode="import { ColorPicker, DEFAULT_COLOR_PRESETS } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/color-picker.css"
    >
      <DocSection
        title="预设色板、HEX 输入与吸管拾色"
        description="点击色块展开面板，既可一键切换预设色卡，也可直接粘贴 #RRGGBB 色值或唤起系统调色盘。"
      >
        <Demo
          code={`<ColorPicker value={brandColor} onChange={setBrandColor} />
<ColorPicker size="sm" presets={EDITORIAL_SWATCHES} value={badgeColor} onChange={setBadgeColor} />`}
        >
          <div className="u-row" style={{ gap: 20 }}>
            <div className="u-row" style={{ gap: 10 }}>
              <ColorPicker value={brandColor} onChange={setBrandColor} aria-label="主强调色" />
              <div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>默认 24 色调色盘 (md)</div>
                <code className="vl-mono u-muted">{brandColor}</code>
              </div>
            </div>

            <div className="u-row" style={{ gap: 10 }}>
              <ColorPicker
                size="sm"
                presets={EDITORIAL_SWATCHES}
                value={badgeColor}
                onChange={setBadgeColor}
                aria-label="出版点缀色"
              />
              <div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>自定义色板 (sm)</div>
                <code className="vl-mono u-muted">{badgeColor}</code>
              </div>
            </div>
          </div>
        </Demo>
      </DocSection>

      <DocSection
        title="真实业务组合：局部子树令牌预览卡"
        description="将 ColorPicker 的输出直接绑定至局部容器的 CSS 变量 --vl-accent，即可在页面局部实现零冲突品牌色沙盒。"
      >
        <Demo layout="block">
          <div
            style={
              {
                '--vl-accent': brandColor,
                '--vl-accent-soft': `color-mix(in srgb, ${brandColor} 12%, var(--vl-bg))`,
                '--vl-accent-border': `color-mix(in srgb, ${brandColor} 32%, var(--vl-bg))`,
                maxWidth: 'min(100%, 500px)',
              } as React.CSSProperties
            }
          >
            <Card>
              <CardHeader>
                <div className="u-between">
                  <strong>局部品牌色实时派生沙盒</strong>
                  <div className="u-row" style={{ gap: 8 }}>
                    <span className="u-muted">修改强调色：</span>
                    <ColorPicker size="sm" value={brandColor} onChange={setBrandColor} />
                  </div>
                </div>
              </CardHeader>
              <CardContent className="u-row">
                <Button size="sm" variant="primary">
                  主强调按钮
                </Button>
                <Button size="sm" variant="subtle">
                  柔化派生按钮
                </Button>
                <Badge variant="accent">{brandColor}</Badge>
              </CardContent>
            </Card>
          </div>
        </Demo>
      </DocSection>

      <DocSection title="禁用态与预设常量">
        <Demo>
          <ColorPicker disabled value="#0169CC" onChange={() => {}} aria-label="禁用取色器" />
          <span className="u-muted">
            内置 <code>DEFAULT_COLOR_PRESETS</code> 共 {DEFAULT_COLOR_PRESETS.length} 个校准色值
          </span>
        </Demo>
      </DocSection>

      <DocSection title="API 参考">
        <PropsTable
          title="ColorPickerProps"
          extendsNote="继承 Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'value' | 'defaultValue' | 'onChange' | 'type'>，支持 ref 转发至触发器 <button>"
          rows={COLOR_PICKER_PROPS}
        />
        <A11yNotes
          items={[
            <>预设色卡每个按钮均标注对应 HEX <code>aria-label</code> 与当前选中态 <code>aria-pressed</code>；浮层接入全局 <code>overlayStack</code> 支持栈顶 <code>Escape</code> 关闭。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

import type React from 'react'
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
  useVellen,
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
    description: '选择或清空时的变更回调。',
  },
  {
    name: 'mode',
    type: "'date' | 'month' | 'time'",
    default: "'date'",
    description: '选择模式：月历日期（date）、月份面板（month）或时分列表（time）。',
  },
  {
    name: 'min',
    type: 'string',
    description: '最小可选值（格式与 mode 一致，如 "2026-12-01"），早于该范围的项自动禁选。',
  },
  {
    name: 'max',
    type: 'string',
    description: '最大可选值（如 "2026-12-31"），晚于该范围的项自动禁选。',
  },
  {
    name: 'size',
    type: "'xs' | 'sm' | 'md'",
    default: "'md'",
    description: '触发器高度档位（28 / 32 / 40px）。',
  },
  {
    name: 'clearable',
    type: 'boolean',
    default: 'true',
    description: '非空时是否显示清空按钮。',
  },
  {
    name: 'error',
    type: 'boolean | string',
    description: '错误高亮状态，自动添加 aria-invalid="true"。',
  },
  {
    name: 'placeholder',
    type: 'string',
    description: '自定义空值占位文字。',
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
    description: '关联 <Field htmlFor> 的触发器 id。',
  },
  {
    name: 'title',
    type: 'string',
    description: '触发按钮原生悬停提示文本。',
  },
  {
    name: 'className / popoverClassName',
    type: 'string',
    description: '分别附加到触发按钮与弹出面板的自定义类名。',
  },
  {
    name: 'aria-label / aria-labelledby',
    type: 'string',
    description: '触发按钮的无障碍名称或关联标题 ID。',
  },
  {
    name: 'data-testid',
    type: 'string',
    description: '测试定位标识。',
  },
]

export function DatePickerDocPage() {
  const [dateVal, setDateVal] = useState('2026-12-26')
  const [monthVal, setMonthVal] = useState('2026-12')
  const [timeVal, setTimeVal] = useState('14:30')

  return (
    <DocPage
      title="DatePicker 日期时间"
      lead="零日期库依赖的日期与时间选择器，同一组件支持日期月历、月份与时分三种模式。"
    >
      <DocSection
        title="模式"
        description="并排展示日期、月份与时间三种面板模式，数字统一采用等宽排版。"
      >
        <Demo
          code={`<DatePicker mode="date" value={dateVal} onChange={setDateVal} />
<DatePicker mode="month" value={monthVal} onChange={setMonthVal} />
<DatePicker mode="time" value={timeVal} onChange={setTimeVal} />`}
        >
          <div style={{ width: 200 }}>
            <Field label="选择日期 (date)" htmlFor="dp-date">
              <DatePicker id="dp-date" mode="date" value={dateVal} onChange={setDateVal} />
            </Field>
          </div>
          <div style={{ width: 180 }}>
            <Field label="选择月份 (month)" htmlFor="dp-month">
              <DatePicker id="dp-month" mode="month" value={monthVal} onChange={setMonthVal} />
            </Field>
          </div>
          <div style={{ width: 160 }}>
            <Field label="选择时间 (time)" htmlFor="dp-time">
              <DatePicker id="dp-time" mode="time" value={timeVal} onChange={setTimeVal} />
            </Field>
          </div>
        </Demo>
      </DocSection>

      <DocSection
        title="尺寸"
        description="提供 xs、sm、md 三档触发器高度。"
      >
        <Demo
          code={`<DatePicker size="xs" value={dateVal} onChange={setDateVal} />
<DatePicker size="sm" value={dateVal} onChange={setDateVal} />
<DatePicker size="md" value={dateVal} onChange={setDateVal} />`}
        >
          <div style={{ width: 185 }}>
            <DatePicker size="xs" value={dateVal} onChange={setDateVal} aria-label="小号日期选择" />
          </div>
          <div style={{ width: 195 }}>
            <DatePicker size="sm" value={dateVal} onChange={setDateVal} aria-label="紧凑日期选择" />
          </div>
          <div style={{ width: 205 }}>
            <DatePicker size="md" value={dateVal} onChange={setDateVal} aria-label="标准日期选择" />
          </div>
        </Demo>
      </DocSection>

      <DocSection
        title="范围限制"
        description="通过 min 与 max 限定可选起止区间，超出范围的日期会自动置灰。"
      >
        <Demo
          layout="block"
          code={`<DatePicker value={dateVal} onChange={setDateVal} min="2026-12-01" max="2026-12-31" />`}
        >
          <div style={{ maxWidth: 360, margin: '0 auto' }}>
            <Field label="活动日期（限定 2026 年 12 月内）" htmlFor="dp-range">
              <DatePicker
                id="dp-range"
                value={dateVal}
                onChange={setDateVal}
                min="2026-12-01"
                max="2026-12-31"
              />
            </Field>
          </div>
        </Demo>
      </DocSection>

      <DocSection title="错误与禁用">
        <Demo layout="block">
          <div className="u-grid-2">
            <Field label="日期不可用" error="所选日期已约满，请换一天">
              <DatePicker value="2026-12-31" onChange={() => {}} error />
            </Field>
            <Field label="禁用状态">
              <DatePicker mode="month" value="2026-11" onChange={() => {}} disabled />
            </Field>
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="DatePickerProps"
          extendsNote="继承 Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'value' | 'defaultValue' | 'onChange' | 'type'>，支持 ref 转发至触发器 <button>"
          rows={DATE_PICKER_PROPS}
        />
        <A11yNotes
          items={[
            <>月历面板支持键盘方向键逐日或跨周移动，<code>PageUp</code> / <code>PageDown</code> 翻月，<code>Home</code> / <code>End</code> 跳至月初月末，<code>Enter</code> 确认选择。</>,
            <>浮层接入 <code>overlayStack</code>，在弹窗内打开日历后按 <code>Escape</code> 仅收起日历面板。</>,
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
    description: '当前颜色的十六进制 HEX 字符串（如 "#2563EB"）。',
  },
  {
    name: 'onChange',
    type: '(hex: string) => void',
    required: true,
    description: '点选预设色、输入 6 位 HEX 或使用系统吸管取色时的回调（统一转为大写 #RRGGBB）。',
  },
  {
    name: 'presets',
    type: 'readonly string[]',
    default: 'DEFAULT_COLOR_PRESETS',
    description: '预设色卡数组（默认内置 24 款协调色值）。',
  },
  {
    name: 'size',
    type: "'sm' | 'md'",
    default: "'md'",
    description: '触发器尺寸档位（32 / 40px）。',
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
    description: '关联 <Field htmlFor> 的触发器 id。',
  },
  {
    name: 'title',
    type: 'string',
    description: '触发按钮原生悬停提示文本。',
  },
  {
    name: 'className',
    type: 'string',
    description: '触发按钮附加类名。',
  },
  {
    name: 'aria-label / aria-labelledby',
    type: 'string',
    default: "aria-label: '选择颜色'",
    description: '无障碍名称或关联标签 ID。',
  },
  {
    name: 'data-testid',
    type: 'string',
    description: '测试定位标识。',
  },
]

const CUSTOM_SWATCHES = [
  '#2563EB',
  '#1F6E58',
  '#2B5B84',
  '#B45309',
  '#B8522E',
  '#C83E2B',
  '#4F46E5',
  '#0E7490',
  '#7C3AED',
  '#18181B',
] as const

function hexLuminance(hex: string): number {
  const clean = /^#[0-9a-fA-F]{6}$/.test(hex) ? hex : '#1F6E58'
  const toLinear = (offset: number) => {
    const c = Number.parseInt(clean.slice(offset, offset + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * toLinear(1) + 0.7152 * toLinear(3) + 0.0722 * toLinear(5)
}

function buildLocalAccentVars(hex: string, isDark: boolean): React.CSSProperties {
  const lum = hexLuminance(hex)
  const whiteContrast = 1.05 / (lum + 0.05)
  const darkContrast = (lum + 0.05) / (0.0085 + 0.05)
  const useLightFg = whiteContrast >= darkContrast
  const accentFg = useLightFg ? '#FFFFFF' : '#090D14'
  const lightTextMix = lum > 0.38 ? '32%' : lum > 0.22 ? '50%' : '76%'
  const darkTextMix = lum < 0.06 ? '28%' : lum < 0.2 ? '54%' : '82%'

  return {
    '--vl-accent': hex,
    '--vl-accent-fg': accentFg,
    '--vl-accent-soft': `color-mix(in srgb, ${hex} ${isDark ? '16%' : '10%'}, var(--vl-bg))`,
    '--vl-accent-soft-hover': `color-mix(in srgb, ${hex} ${isDark ? '22%' : '15%'}, var(--vl-bg))`,
    '--vl-accent-text': isDark
      ? `color-mix(in srgb, ${hex} ${darkTextMix}, #FFFFFF)`
      : `color-mix(in srgb, ${hex} ${lightTextMix}, var(--vl-text))`,
    '--vl-accent-border': `color-mix(in srgb, ${hex} ${isDark ? '34%' : '26%'}, var(--vl-bg))`,
    '--vl-accent-hover': `color-mix(in srgb, ${hex} 90%, ${useLightFg ? '#000000' : '#FFFFFF'})`,
    maxWidth: 460,
    margin: '0 auto',
  } as React.CSSProperties
}

export function ColorPickerDocPage() {
  const { colorMode } = useVellen()
  const [brandColor, setBrandColor] = useState('#1F6E58')
  const [tagColor, setTagColor] = useState('#B8522E')

  return (
    <DocPage
      title="ColorPicker 颜色选择"
      lead="轻巧的弹出式取色器，集成了预设色板点选、6 位 HEX 输入与系统原生吸管拾色。"
    >
      <DocSection
        title="基础与尺寸"
        description="点击色块展开取色面板，支持默认 24 色预设或传入自定义色板。"
      >
        <Demo
          code={`<ColorPicker value={brandColor} onChange={setBrandColor} />
<ColorPicker size="sm" presets={CUSTOM_SWATCHES} value={tagColor} onChange={setTagColor} />`}
        >
          <div className="u-row" style={{ gap: 24 }}>
            <div className="u-row" style={{ gap: 10 }}>
              <ColorPicker value={brandColor} onChange={setBrandColor} aria-label="主题色" />
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 600 }}>标准尺寸 (md)</div>
                <code className="vl-mono u-muted">{brandColor}</code>
              </div>
            </div>

            <div className="u-row" style={{ gap: 10 }}>
              <ColorPicker
                size="sm"
                presets={CUSTOM_SWATCHES}
                value={tagColor}
                onChange={setTagColor}
                aria-label="标签色"
              />
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 600 }}>自定义色板 (sm)</div>
                <code className="vl-mono u-muted">{tagColor}</code>
              </div>
            </div>
          </div>
        </Demo>
      </DocSection>

      <DocSection
        title="局部换肤"
        description="将选中颜色赋给局部容器的 --vl-accent 变量，即可实时预览品牌色派生效果。"
      >
        <Demo layout="block">
          <div style={buildLocalAccentVars(brandColor, colorMode === 'dark')}>
            <Card>
              <CardHeader>
                <div className="u-between">
                  <strong>局部品牌色预览</strong>
                  <ColorPicker size="sm" value={brandColor} onChange={setBrandColor} aria-label="修改品牌色" />
                </div>
              </CardHeader>
              <CardContent className="u-row">
                <Button size="sm" variant="accent">
                  品牌强调按钮
                </Button>
                <Button size="sm" variant="subtle">
                  柔和填充按钮
                </Button>
                <Badge variant="accent">{brandColor}</Badge>
              </CardContent>
            </Card>
          </div>
        </Demo>
      </DocSection>

      <DocSection title="禁用">
        <Demo>
          <ColorPicker disabled value="#2563EB" onChange={() => {}} aria-label="禁用取色器" />
          <span className="u-muted">
            内置 <code>DEFAULT_COLOR_PRESETS</code> 共 {DEFAULT_COLOR_PRESETS.length} 款预设色值
          </span>
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="ColorPickerProps"
          extendsNote="继承 Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'value' | 'defaultValue' | 'onChange' | 'type'>，支持 ref 转发至触发器 <button>"
          rows={COLOR_PICKER_PROPS}
        />
        <A11yNotes
          items={[
            <>每个预设色块均标注对应 HEX <code>aria-label</code> 与 <code>aria-pressed</code>；面板接入 <code>overlayStack</code> 支持 <code>Escape</code> 关闭。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

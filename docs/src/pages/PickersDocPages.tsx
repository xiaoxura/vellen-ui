import { useState } from 'react'
import {
  Badge,
  Button,
  ColorPicker,
  DatePicker,
  Pagination,
  Slider,
  Tooltip,
} from 'vellen-ui'
import { A11yNotes, Demo, DocPage, DocSection, PropsTable } from '../doc/DocKit'

export function DatePickerDocPage() {
  const [date, setDate] = useState('2026-12-23')
  const [boundedDate, setBoundedDate] = useState('2026-12-15')
  const [month, setMonth] = useState('2026-12')
  const [time, setTime] = useState('09:30')

  return (
    <DocPage
      title="DatePicker 日期与时间"
      subtitle="DatePicker"
      lead="支持 date / month / time 三种模式，内置周一首列 6×7 稳定日历网格、点击标题快切年月、宽松时间输入解析（如 9:5 / 0930）与防溢出 Portal 定位。"
    >
      <DocSection title="日期、月份与时间三种模式">
        <Demo
          code={`<DatePicker value={date} onChange={setDate} />
<DatePicker mode="month" value={month} onChange={setMonth} />
<DatePicker mode="time" value={time} onChange={setTime} />`}
        >
          <div style={{ width: 170 }}>
            <DatePicker aria-label="选择日期" value={date} onChange={setDate} />
          </div>
          <div style={{ width: 150 }}>
            <DatePicker aria-label="选择月份" mode="month" value={month} onChange={setMonth} />
          </div>
          <div style={{ width: 140 }}>
            <DatePicker aria-label="选择时间" mode="time" value={time} onChange={setTime} />
          </div>
        </Demo>
      </DocSection>

      <DocSection title="范围限制（min / max）与不可清空" description="超出范围的日期自动置灰禁用。">
        <Demo
          code={`<DatePicker value={boundedDate} onChange={setBoundedDate} min="2026-12-05" max="2026-12-25" clearable={false} />`}
        >
          <div style={{ width: 170 }}>
            <DatePicker
              aria-label="受限日期"
              value={boundedDate}
              onChange={setBoundedDate}
              min="2026-12-05"
              max="2026-12-25"
              clearable={false}
            />
          </div>
          <Badge variant="code">范围：12-05 ~ 12-25</Badge>
        </Demo>
      </DocSection>

      <PropsTable
        rows={[
          { name: 'mode', type: "'date' | 'month' | 'time'", default: "'date'", description: '选择器模式' },
          { name: 'value / onChange', type: 'string / (v: string) => void', description: 'YYYY-MM-DD / YYYY-MM / HH:MM' },
          { name: 'min / max', type: 'string', description: '可选范围边界（date / month 模式生效）' },
          { name: 'size', type: "'xs' | 'sm' | 'md'", default: "'md'", description: '触发器尺寸' },
          { name: 'clearable', type: 'boolean', default: 'true', description: '是否显示一键清空按钮' },
        ]}
      />
      <A11yNotes
        items={[
          '接入全局 overlayStack，弹窗内按 Escape 仅关闭日期浮层，绝不误关外层 Dialog。',
          '时间模式打开时自动将当前选中时/分滚入视野居中，并支持直接键入 "9:5" / "0930" / "23：45" 自动规范化。',
        ]}
      />
    </DocPage>
  )
}

export function ColorPickerDocPage() {
  const [hex, setHex] = useState('#0169CC')
  const [brand, setBrand] = useState('#1F6E58')

  return (
    <DocPage
      title="ColorPicker 颜色选择器"
      subtitle="ColorPicker"
      lead="内置 24 色纸面/强调色预设、感知亮度自适应深浅对勾、HEX 实时输入校验与原生系统取色器降级入口。"
    >
      <DocSection title="色板、HEX 输入与自定义预设">
        <Demo
          code={`<ColorPicker value={hex} onChange={setHex} />
<ColorPicker size="sm" value={brand} onChange={setBrand} presets={['#0169CC', '#1F6E58', '#B8522E', '#6D28D9']} />`}
        >
          <ColorPicker value={hex} onChange={setHex} aria-label="默认取色器" />
          <Badge variant="code">{hex}</Badge>
          <ColorPicker
            size="sm"
            value={brand}
            onChange={setBrand}
            presets={['#0169CC', '#1F6E58', '#B8522E', '#6D28D9', '#C83E2B', '#18181B', '#FFFFFF', '#0D1117']}
            aria-label="自定义预设取色器"
          />
          <Badge variant="code">{brand}</Badge>
          <ColorPicker disabled value="#475569" onChange={() => {}} aria-label="禁用取色器" />
        </Demo>
      </DocSection>

      <PropsTable
        rows={[
          { name: 'value', type: 'string', description: '当前 HEX 色值（兼容 3 位或 6 位）' },
          { name: 'onChange', type: '(hex: string) => void', description: '颜色变化回调（统一规范为大写 6 位 HEX）' },
          { name: 'presets', type: 'readonly string[]', default: 'DEFAULT_COLOR_PRESETS', description: '自定义预设色板' },
          { name: 'size', type: "'sm' | 'md'", default: "'md'", description: '色块触发器尺寸' },
          { name: 'disabled', type: 'boolean', default: 'false', description: '禁用状态' },
        ]}
      />
      <A11yNotes
        items={[
          '通过感知亮度自动计算选中色块上的对勾颜色（浅色用黑勾、深色用白勾）。',
          '接入 overlayStack，按 Escape 关闭取色浮层并将焦点还原至色块触发器。',
        ]}
      />
    </DocPage>
  )
}

export function SliderDocPage() {
  const [val, setVal] = useState(48)
  const [fontSize, setFontSize] = useState(14)

  return (
    <DocPage
      title="Slider 滑块"
      subtitle="Slider"
      lead="带柔化强调色光晕与精致描边圆点的范围滑块；指针拖动时关闭位置延迟实现 1:1 零滞后跟手，点击跳跃与键盘步进保留平滑过渡。"
    >
      <DocSection title="连续与步进调节">
        <Demo
          layout="col"
          code={`<Slider value={val} onChange={setVal} min={0} max={100} />
<Slider value={fontSize} onChange={setFontSize} min={12} max={20} step={1} />`}
        >
          <div className="u-row" style={{ flexWrap: 'nowrap', gap: 14, width: '100%' }}>
            <span className="u-label" style={{ width: 72, flexShrink: 0 }}>不透明度</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <Slider aria-label="不透明度" value={val} onChange={setVal} />
            </div>
            <Badge variant="code">{val}%</Badge>
          </div>
          <div className="u-row" style={{ flexWrap: 'nowrap', gap: 14, width: '100%' }}>
            <span className="u-label" style={{ width: 72, flexShrink: 0 }}>字号大小</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <Slider aria-label="字号大小" min={12} max={20} step={1} value={fontSize} onChange={setFontSize} />
            </div>
            <Badge variant="code">{fontSize}px</Badge>
          </div>
          <div className="u-row" style={{ flexWrap: 'nowrap', gap: 14, width: '100%' }}>
            <span className="u-label" style={{ width: 72, flexShrink: 0 }}>禁用态</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <Slider aria-label="禁用滑块" value={35} disabled />
            </div>
            <Badge variant="default">35%</Badge>
          </div>
        </Demo>
      </DocSection>

      <PropsTable
        rows={[
          { name: 'value / defaultValue', type: 'number', default: 'min', description: '受控 / 非受控数值' },
          { name: 'onChange', type: '(value: number) => void', description: '数值变化回调' },
          { name: 'min / max / step', type: 'number', default: '0 / 100 / 1', description: '最小值、最大值与步进精度' },
          { name: 'disabled', type: 'boolean', default: 'false', description: '禁用交互' },
        ]}
      />
      <A11yNotes
        items={[
          '底层使用原生透明 <input type="range">，完整支持 ArrowLeft/Right/Up/Down、Home/End 与触屏拖拽。',
        ]}
      />
    </DocPage>
  )
}

export function PaginationDocPage() {
  const [page, setPage] = useState(4)
  const [pageSize, setPageSize] = useState(20)
  const [compactPage, setCompactPage] = useState(2)

  return (
    <DocPage
      title="Pagination 分页导航"
      subtitle="Pagination"
      lead="7 槽位智能省略页码、每页条数 Select 下拉、快速跳页表单与窄屏自动折叠指示器。"
    >
      <DocSection title="完整模式（含条数切换与跳页）">
        <Demo
          layout="block"
          code={`<Pagination
  page={page}
  pageSize={pageSize}
  total={248}
  onPageChange={setPage}
  onPageSizeChange={(n) => { setPageSize(n); setPage(1) }}
/>`}
        >
          <Pagination
            page={page}
            pageSize={pageSize}
            total={248}
            onPageChange={setPage}
            onPageSizeChange={(n) => {
              setPageSize(n)
              setPage(1)
            }}
          />
        </Demo>
      </DocSection>

      <DocSection title="紧凑模式（compact=true）" description="适合卡片内部或嵌入抽屉表格底部。">
        <Demo layout="block" code={`<Pagination compact page={compactPage} pageSize={10} total={85} onPageChange={setCompactPage} />`}>
          <Pagination compact page={compactPage} pageSize={10} total={85} onPageChange={setCompactPage} />
        </Demo>
      </DocSection>

      <PropsTable
        rows={[
          { name: 'page', type: 'number', description: '当前页码（1-indexed）' },
          { name: 'pageSize', type: 'number', description: '每页条数' },
          { name: 'total', type: 'number', description: '总条数（<= 0 时自动隐藏）' },
          { name: 'onPageChange', type: '(nextPage: number) => void', description: '页码变化回调' },
          { name: 'onPageSizeChange', type: '(nextSize: number) => void', description: '传入后显示每页条数下拉' },
          { name: 'compact', type: 'boolean', default: 'false', description: '紧凑内边距并隐藏跳页输入框' },
        ]}
      />
      <A11yNotes
        items={[
          '外层为 <nav aria-label="分页导航">，当前激活页码带 aria-current="page"。',
          '跳页输入框仅允许数字并在回车或失焦时自动截断至 [1, totalPages]。',
        ]}
      />
    </DocPage>
  )
}

export function TooltipDocPage() {
  return (
    <DocPage
      title="Tooltip 浮层提示"
      subtitle="Tooltip"
      lead="Portal 渲染至 document.body（永不被 overflow 容器裁切），支持四方向自动防溢出翻转、副标签 subLabel、Escape 关闭与 350ms Warm-group 连续滑过 0ms 瞬切。"
    >
      <DocSection
        title="四方向与 Warm-group 连续滑过"
        description="从左向右快速滑过下面四个按钮：首次悬浮 100ms 弹簧弹入，350ms 温热窗口内移至相邻按钮立即 0ms 瞬切。"
      >
        <Demo
          code={`<Tooltip side="top" content="保存草稿" subLabel="⌘S">
  <Button variant="secondary">Top</Button>
</Tooltip>`}
        >
          <Tooltip side="top" content="顶部提示" subLabel="⌘S">
            <Button size="sm" variant="secondary">Top</Button>
          </Tooltip>
          <Tooltip side="bottom" content="底部提示" subLabel="⌘B">
            <Button size="sm" variant="secondary">Bottom</Button>
          </Tooltip>
          <Tooltip side="left" content="左侧提示" subLabel="⌘L">
            <Button size="sm" variant="secondary">Left</Button>
          </Tooltip>
          <Tooltip side="right" content="右侧提示" subLabel="导航栏分组">
            <Button size="sm" variant="secondary">Right</Button>
          </Tooltip>
        </Demo>
      </DocSection>

      <PropsTable
        rows={[
          { name: 'content', type: 'ReactNode', description: '主提示文案（为空时自动不渲染）' },
          { name: 'subLabel', type: 'ReactNode', description: '第二行轻量副标签（如快捷键或所属分组）' },
          { name: 'side / placement', type: "'top' | 'bottom' | 'left' | 'right'", default: "'top'", description: '期望方向，靠近视口边缘时自动翻转' },
          { name: 'sideOffset', type: 'number', default: '10', description: '与触发元素的像素间距' },
          { name: 'delay', type: 'number', default: '100', description: '首次悬浮延迟（ms）' },
          { name: 'disabled', type: 'boolean', default: 'false', description: '禁用提示（例如菜单展开时）' },
        ]}
      />
      <A11yNotes
        items={[
          '触发元素仅在 :focus-visible（键盘 Tab 聚焦）时立即弹出，点击后不残留。',
          '符合 WCAG 1.4.13，打开状态下按 Escape 可立即关闭提示。',
        ]}
      />
    </DocPage>
  )
}

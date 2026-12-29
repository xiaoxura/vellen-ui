import type React from 'react'
import { useState } from 'react'
import {
  Badge,
  Button,
  Input,
  Segmented,
  SidestepSlider,
  type SidestepLetterMotion,
} from 'vellen-ui'
import { A11yNotes, Demo, DocPage, DocSection, PropsTable, type PropRow } from '../../doc/DocKit'

const SIDESTEP_SLIDER_PROPS: PropRow[] = [
  { name: 'label', type: 'string', default: "''", description: '滑块轨道左侧显示的内联标签文字；手柄经过时会自动逐字让位。' },
  { name: 'unit', type: 'string', default: "''", description: '追加在数值末尾的单位（如 "%"、"px"、"°"、" ms"）。' },
  { name: 'formatValue', type: '(value: number) => string', description: '自定义数值格式化函数，覆盖默认小数位与 unit 拼接。' },
  { name: 'value', type: 'number', description: '受控当前数值。' },
  { name: 'defaultValue', type: 'number', default: 'min (0)', description: '非受控初始数值；未传 resetValue 时也作为双击复位目标。' },
  { name: 'min', type: 'number', default: '0', description: '最小值。' },
  { name: 'max', type: 'number', default: '100', description: '最大值。' },
  { name: 'step', type: 'number', default: '1', description: '步长（支持整数与小数）。' },
  { name: 'resetValue', type: 'number', description: '双击滑块时平滑复位到的目标值，默认取 defaultValue。' },
  { name: 'resetOnDoubleClick', type: 'boolean', default: 'true', description: '是否允许双击轨道平滑复位到初始值。' },
  { name: 'onChange', type: '(value: number) => void', description: '拖动、点击、方向键或键入数字时的实时回调。' },
  { name: 'onValueCommit', type: '(value: number) => void', description: '拖动松手、键盘调节或双击复位确认后触发的提交回调。' },
  { name: 'letterMotion', type: "'slide' | 'hop' | 'roll'", default: "'slide'", description: '字母让位编排方式：平滑滑移（slide）、弧线跃过（hop）或翻滚越过（roll）。' },
  { name: 'ripple', type: 'number', default: '11', description: '相邻字符让位动画的波纹错峰延迟（单位 ms）。' },
  { name: 'speed', type: 'number', default: '100', description: '弹簧运动速率百分比（100 为标准速率，有效区间 10–400）。' },
  { name: 'height', type: 'number', default: '56', description: '滑块轨道高度（px）。' },
  { name: 'roundness', type: 'number', default: '50', description: '圆角程度百分比（0 为直角矩形，100 为完整胶囊圆角）。' },
  { name: 'textSize', type: 'number', default: '16', description: '内联标签与数值字号（px，上限自动约束在轨道高度的 56%）。' },
  { name: 'fontWeight', type: 'number', default: '550', description: '内联标签与数值字重。' },
  { name: 'gap', type: 'number', default: '12', description: '手柄与文字之间的最小避让间距（px）。' },
  { name: 'handleWidth', type: 'number', default: '4', description: '竖向握柄条厚度（px）。' },
  { name: 'showStops', type: "boolean | 'auto'", default: "'auto'", description: '底部离散步长刻度点显示策略；auto 在步距 ≥ 36px 时自动显示并启用磁吸阻力。' },
  { name: 'allowNumericInput', type: 'boolean', default: 'true', description: '聚焦后是否支持直接键入数字平滑跳转至目标数值。' },
  { name: 'disabled', type: 'boolean', default: 'false', description: '禁用指针拖动与键盘调节。' },
  { name: 'name', type: 'string', description: '原生表单字段名，设置后会同步渲染隐藏 <input>。' },
  { name: 'data-testid', type: 'string', description: '测试定位标识。' },
]

interface WorkbenchSwatch {
  id: string
  name: string
  fill?: string
  onFill?: string
  preview: string
}

const WORKBENCH_SWATCHES: readonly WorkbenchSwatch[] = [
  { id: 'theme', name: '主题色', preview: 'var(--vl-accent)' },
  { id: 'blue', name: '海蓝', fill: '#2563EB', onFill: '#FFFFFF', preview: '#2563EB' },
  { id: 'green', name: '森绿', fill: '#15803D', onFill: '#FFFFFF', preview: '#15803D' },
  { id: 'red', name: '朱红', fill: '#DC2626', onFill: '#FFFFFF', preview: '#DC2626' },
  { id: 'yellow', name: '琥珀', fill: '#EAB308', onFill: '#14151A', preview: '#EAB308' },
  { id: 'ink', name: '墨黑', fill: 'var(--vl-ink)', onFill: 'var(--vl-ink-fg)', preview: 'var(--vl-ink)' },
]

const UNIT_OPTIONS = [
  { value: '%', label: '%' },
  { value: 'px', label: 'px' },
  { value: '°', label: '°' },
  { value: '', label: '无' },
] as const

const MOTION_OPTIONS: Array<{ value: SidestepLetterMotion; label: string }> = [
  { value: 'slide', label: 'Slide' },
  { value: 'hop', label: 'Hop' },
  { value: 'roll', label: 'Roll' },
]

const STEP_OPTIONS = [
  { value: '1', label: '1' },
  { value: '5', label: '5' },
  { value: '10', label: '10' },
  { value: '25', label: '25' },
] as const

function SidestepWorkbench() {
  const [heroVal, setHeroVal] = useState(60)
  const [heroLabel, setHeroLabel] = useState('Brightness')
  const [height, setHeight] = useState(80)
  const [roundness, setRoundness] = useState(46)
  const [textSize, setTextSize] = useState(24)
  const [gap, setGap] = useState(16)
  const [handleWidth, setHandleWidth] = useState(4)
  const [fontWeight, setFontWeight] = useState(550)
  const [speed, setSpeed] = useState(100)
  const [ripple, setRipple] = useState(11)
  const [unit, setUnit] = useState('%')
  const [letterMotion, setLetterMotion] = useState<SidestepLetterMotion>('slide')
  const [stepStr, setStepStr] = useState('1')
  const [swatchId, setSwatchId] = useState('theme')

  const activeSwatch =
    WORKBENCH_SWATCHES.find((s) => s.id === swatchId) ?? WORKBENCH_SWATCHES[0]
  const stepNum = Number(stepStr)

  const heroStyle: React.CSSProperties | undefined = activeSwatch.fill
    ? ({
        '--vl-sidestep-fill': activeSwatch.fill,
        '--vl-sidestep-on-fill': activeSwatch.onFill,
      } as React.CSSProperties)
    : undefined

  const handleShuffle = () => {
    const rand = (lo: number, hi: number) => Math.floor(Math.random() * (hi - lo + 1)) + lo
    const nextH = rand(56, 108)
    const rRoll = Math.random()
    const nextR = rRoll < 0.2 ? 0 : rRoll < 0.45 ? 100 : rand(20, 75)
    const nextMotion = MOTION_OPTIONS[rand(0, MOTION_OPTIONS.length - 1)].value
    const nextSwatch = WORKBENCH_SWATCHES[rand(1, WORKBENCH_SWATCHES.length - 1)].id
    setHeight(nextH)
    setRoundness(nextR)
    setHandleWidth(rand(2, 10))
    setGap(rand(8, 26))
    setTextSize(rand(16, Math.min(32, Math.floor(nextH * 0.42))))
    setFontWeight(rand(35, 80) * 10)
    setSpeed(rand(12, 30) * 5)
    setRipple(rand(3, 24))
    setLetterMotion(nextMotion)
    setSwatchId(nextSwatch)
  }

  const handleReset = () => {
    setHeroVal(60)
    setHeroLabel('Brightness')
    setHeight(80)
    setRoundness(46)
    setTextSize(24)
    setGap(16)
    setHandleWidth(4)
    setFontWeight(550)
    setSpeed(100)
    setRipple(11)
    setUnit('%')
    setLetterMotion('slide')
    setStepStr('1')
    setSwatchId('theme')
  }

  return (
    <div className="u-stack" style={{ gap: 18 }}>
      <div className="u-stack" style={{ gap: 10 }}>
        <div style={{ minHeight: 112, display: 'flex', alignItems: 'center' }}>
          <SidestepSlider
            label={heroLabel}
            unit={unit}
            min={0}
            max={100}
            step={stepNum}
            value={heroVal}
            defaultValue={60}
            resetValue={60}
            onChange={setHeroVal}
            height={height}
            roundness={roundness}
            textSize={textSize}
            fontWeight={fontWeight}
            gap={gap}
            handleWidth={handleWidth}
            speed={speed}
            ripple={ripple}
            letterMotion={letterMotion}
            style={heroStyle}
          />
        </div>

        <div className="u-between" style={{ flexWrap: 'wrap', gap: 10 }}>
          <span className="u-muted" style={{ fontSize: 12.5 }}>
            拖动手柄穿过文字体验逐字让位；双击滑块平滑复位，聚焦后可直接键入数字。
          </span>
          <div className="u-row" style={{ gap: 6 }}>
            {WORKBENCH_SWATCHES.map((sw) => (
              <button
                key={sw.id}
                type="button"
                className="vl-focusable"
                aria-label={`切换填充色：${sw.name}`}
                aria-pressed={swatchId === sw.id}
                title={sw.name}
                onClick={() => setSwatchId(sw.id)}
                style={{
                  width: 22,
                  height: 22,
                  padding: 0,
                  borderRadius: '9999px',
                  border:
                    swatchId === sw.id
                      ? '2px solid var(--vl-text)'
                      : '1px solid var(--vl-border-strong)',
                  backgroundColor: sw.preview,
                  cursor: 'pointer',
                  boxShadow: swatchId === sw.id ? 'inset 0 0 0 2px var(--vl-bg)' : undefined,
                }}
              />
            ))}
            <Button size="xs" variant="secondary" onClick={handleShuffle}>
              随机组合
            </Button>
            <Button size="xs" variant="ghost" onClick={handleReset}>
              恢复默认
            </Button>
          </div>
        </div>
      </div>

      <div className="u-grid-2" style={{ gap: 12 }}>
        <div className="u-stack-sm">
          <span className="u-label">形态 · Shape</span>
          <SidestepSlider
            label="高度 Height"
            unit="px"
            min={44}
            max={112}
            value={height}
            resetValue={80}
            onChange={setHeight}
            height={42}
            textSize={13}
            gap={10}
          />
          <SidestepSlider
            label="圆角 Roundness"
            unit="%"
            min={0}
            max={100}
            value={roundness}
            resetValue={46}
            onChange={setRoundness}
            height={42}
            textSize={13}
            gap={10}
          />
          <SidestepSlider
            label="避让间距 Gap"
            unit="px"
            min={6}
            max={28}
            value={gap}
            resetValue={16}
            onChange={setGap}
            height={42}
            textSize={13}
            gap={10}
          />
          <SidestepSlider
            label="握柄厚度 Handle"
            unit="px"
            min={2}
            max={10}
            value={handleWidth}
            resetValue={4}
            onChange={setHandleWidth}
            height={42}
            textSize={13}
            gap={10}
          />
        </div>

        <div className="u-stack-sm">
          <span className="u-label">文字与动效 · Words &amp; Motion</span>
          <SidestepSlider
            label="字号 Text size"
            unit="px"
            min={12}
            max={34}
            value={textSize}
            resetValue={24}
            onChange={setTextSize}
            height={42}
            textSize={13}
            gap={10}
          />
          <SidestepSlider
            label="字重 Weight"
            min={350}
            max={800}
            step={10}
            value={fontWeight}
            resetValue={550}
            onChange={setFontWeight}
            height={42}
            textSize={13}
            gap={10}
          />
          <SidestepSlider
            label="弹簧速率 Speed"
            unit="%"
            min={40}
            max={200}
            step={5}
            value={speed}
            resetValue={100}
            onChange={setSpeed}
            height={42}
            textSize={13}
            gap={10}
          />
          <SidestepSlider
            label="波纹延迟 Ripple"
            unit=" ms"
            min={0}
            max={30}
            value={ripple}
            resetValue={11}
            onChange={setRipple}
            height={42}
            textSize={13}
            gap={10}
          />
        </div>
      </div>

      <div className="u-grid-2" style={{ gap: 12 }}>
        <div className="u-stack-sm">
          <span className="u-label">标签文字</span>
          <Input
            size="sm"
            value={heroLabel}
            onChange={(e) => setHeroLabel(e.target.value)}
            placeholder="输入内联标签文字…"
            aria-label="自定义滑块标签文字"
          />
        </div>

        <div className="u-stack-sm">
          <span className="u-label">字母让位方式</span>
          <Segmented<SidestepLetterMotion>
            size="sm"
            aria-label="字母让位动效模式"
            value={letterMotion}
            onChange={setLetterMotion}
            options={MOTION_OPTIONS}
          />
        </div>

        <div className="u-stack-sm">
          <span className="u-label">数值单位</span>
          <Segmented
            size="sm"
            aria-label="数值单位"
            value={unit}
            onChange={setUnit}
            options={[...UNIT_OPTIONS]}
          />
        </div>

        <div className="u-stack-sm">
          <span className="u-label">步长（10 / 25 自动显示刻度点）</span>
          <Segmented
            size="sm"
            aria-label="步长档位"
            value={stepStr}
            onChange={setStepStr}
            options={[...STEP_OPTIONS]}
          />
        </div>
      </div>
    </div>
  )
}

export function SidestepSliderDocPage() {
  const [slideVal, setSlideVal] = useState(62)
  const [hopVal, setHopVal] = useState(44)
  const [rollVal, setRollVal] = useState(76)
  const [discreteVal, setDiscreteVal] = useState(50)
  const [rateVal, setRateVal] = useState(1.5)

  return (
    <DocPage
      title="SidestepSlider 让位滑块"
      lead="带内联标签与数值的实体触觉滑块。手柄扫过文字时，字符按波纹错峰逐字让位，并伴随双色裁切、手柄下潜拉伸与两端橡胶弹性。"
    >
      <DocSection
        title="三种字母让位编排"
        description="分别拖动三条滑块至左右两端，对比 Slide（平滑滑移）、Hop（弧线跃过）与 Roll（翻滚越过）的手感差异。"
      >
        <Demo
          layout="block"
          code={`<SidestepSlider label="屏幕亮度" unit="%" letterMotion="slide" value={slideVal} onChange={setSlideVal} />
<SidestepSlider label="环境光强" unit="%" letterMotion="hop" value={hopVal} onChange={setHopVal} />
<SidestepSlider label="色彩饱和" unit="%" letterMotion="roll" value={rollVal} onChange={setRollVal} />`}
        >
          <div className="u-stack" style={{ maxWidth: 520, margin: '0 auto', gap: 14 }}>
            <SidestepSlider
              label="屏幕亮度"
              unit="%"
              letterMotion="slide"
              value={slideVal}
              defaultValue={62}
              onChange={setSlideVal}
            />
            <SidestepSlider
              label="环境光强"
              unit="%"
              letterMotion="hop"
              value={hopVal}
              defaultValue={44}
              onChange={setHopVal}
            />
            <SidestepSlider
              label="色彩饱和"
              unit="%"
              letterMotion="roll"
              value={rollVal}
              defaultValue={76}
              onChange={setRollVal}
            />
          </div>
        </Demo>
      </DocSection>

      <DocSection
        title="参数调校工作台"
        description="用一组紧凑的让位滑块实时调校主滑块的尺寸、圆角、排版、波纹延迟、步长刻度与填充色。"
      >
        <Demo layout="block">
          <div style={{ maxWidth: 640, margin: '0 auto' }}>
            <SidestepWorkbench />
          </div>
        </Demo>
      </DocSection>

      <DocSection
        title="离散刻度、自定义格式与禁用"
        description="步距较宽时自动呈现底部圆点刻度并开启磁吸手感；支持小数步长、自定义 formatValue 与禁用态。"
      >
        <Demo
          layout="block"
          code={`<SidestepSlider label="缩放档位" unit="%" min={0} max={100} step={25} value={discreteVal} onChange={setDiscreteVal} />
<SidestepSlider label="播放倍速" min={0.5} max={3} step={0.25} value={rateVal} onChange={setRateVal} formatValue={(v) => \`\${v.toFixed(2)}×\`} />
<SidestepSlider label="已锁定输出" unit="%" defaultValue={65} disabled />`}
        >
          <div className="u-stack" style={{ maxWidth: 520, margin: '0 auto', gap: 14 }}>
            <div className="u-row" style={{ gap: 8 }}>
              <Badge size="sm" variant="accent">当前缩放 {discreteVal}%</Badge>
              <Badge size="sm">倍速 {rateVal.toFixed(2)}×</Badge>
            </div>
            <SidestepSlider
              label="缩放档位"
              unit="%"
              min={0}
              max={100}
              step={25}
              value={discreteVal}
              defaultValue={50}
              onChange={setDiscreteVal}
            />
            <SidestepSlider
              label="播放倍速"
              min={0.5}
              max={3}
              step={0.25}
              value={rateVal}
              defaultValue={1.5}
              onChange={setRateVal}
              formatValue={(v) => `${v.toFixed(2)}×`}
            />
            <SidestepSlider
              label="已锁定输出"
              unit="%"
              defaultValue={65}
              disabled
            />
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="SidestepSliderProps"
          extendsNote="继承 Omit<React.HTMLAttributes<HTMLDivElement>, 'value' | 'defaultValue' | 'onChange'>，支持 ref 转发至根容器 <div role='slider'>"
          rows={SIDESTEP_SLIDER_PROPS}
        />
        <A11yNotes
          items={[
            <>根容器自带 <code>role=&quot;slider&quot;</code>、<code>tabIndex=0</code> 与完整 <code>aria-valuemin / aria-valuemax / aria-valuenow / aria-valuetext</code>；仅在键盘聚焦时绘制柔和外环，鼠标点击不产生多余焦点框。</>,
            <>支持 <code>ArrowLeft / ArrowRight / ArrowUp / ArrowDown</code> 单步调节（按住 <code>Shift</code> 或使用 <code>PageUp / PageDown</code> 为 10 倍步长）、<code>Home / End</code> 跳至极值、拖动中按 <code>Escape</code> 撤销本次拖动。</>,
            <>聚焦后可直接键入数字（0.9 秒连续输入窗口）平滑跳转至精确值；双击滑块可平滑复位至 <code>resetValue</code>。</>,
            <>遵循系统 <code>prefers-reduced-motion: reduce</code> 与 <code>data-vl-motion=&quot;reduced&quot;</code>，减弱动态模式下自动关闭弹性拉伸、翻滚与弹簧过渡并即时落位。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

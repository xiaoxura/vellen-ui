import { useState } from 'react'
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  Field,
  NumberInput,
  PinInput,
  Segmented,
  Switch,
  type PinInputSize,
  toast,
} from 'vellen-ui'
import { A11yNotes, Demo, DocPage, DocSection, PropsTable, type PropRow } from '../../doc/DocKit'

const NUMBER_INPUT_PROPS: PropRow[] = [
  {
    name: 'value',
    type: 'number',
    description: '受控数值。',
  },
  {
    name: 'defaultValue',
    type: 'number',
    default: '0',
    description: '非受控初始数值。',
  },
  {
    name: 'onChange',
    type: '(value: number) => void',
    description: '数值变更回调（失焦或步进时自动裁剪至 [min, max] 区间）。',
  },
  {
    name: 'min',
    type: 'number',
    description: '允许的最小边界值；抵达下限时自动禁用减号步进按钮。',
  },
  {
    name: 'max',
    type: 'number',
    description: '允许的最大边界值；抵达上限时自动禁用加号步进按钮。',
  },
  {
    name: 'step',
    type: 'number',
    default: '1',
    description: '点击加减按钮或按键盘 ArrowUp / ArrowDown 时的单步增减量（支持小数如 0.05）。',
  },
  {
    name: 'precision',
    type: 'number',
    description: '固定小数位数格式化（如 precision={2} 时自动消除浮点误差并格式化为 "12.50"）。',
  },
  {
    name: 'prefix',
    type: 'React.ReactNode',
    description: '数值框内前置符号或货币标识（如 "¥"、"$"）。',
  },
  {
    name: 'suffix',
    type: 'React.ReactNode',
    description: '数值框内后置工程单位（如 "ms"、"%"、"GB"、"req/s"）。',
  },
  {
    name: 'size',
    type: "'sm' | 'md'",
    default: "'md'",
    description: '步进器高度尺寸档位。',
  },
  {
    name: 'placeholder',
    type: 'string',
    description: '输入框占位文本。',
  },
  {
    name: 'error',
    type: 'boolean | string',
    description: '校验失败视觉红框并注入 aria-invalid="true"。',
  },
  {
    name: 'disabled',
    type: 'boolean',
    default: 'false',
    description: '禁用输入与两侧步进按钮。',
  },
  {
    name: 'id',
    type: 'string',
    description: '关联 <Field htmlFor> 的原生 input id。',
  },
  {
    name: 'className',
    type: 'string',
    description: '外层步进器容器附加类名。',
  },
  {
    name: 'aria-label',
    type: 'string',
    default: "'数值输入'",
    description: '未配合可视 Field label 时的无障碍名称。',
  },
]

export function NumberInputDocPage() {
  const [qps, setQps] = useState(1200)
  const [ratio, setRatio] = useState(0.85)
  const [budget, setBudget] = useState(248.5)

  return (
    <DocPage
      title="NumberInput 数值步进"
      subtitle="NumberInput"
      lead="带嵌入式前后缀单位、固定小数精度（precision）与严密边界裁剪的工程数值步进控件。默认应用 tabular-nums 等宽数字排版，步进增减时数值绝不左右跳动。"
      importCode="import { NumberInput } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/number-input.css"
    >
      <DocSection
        title="前后缀单位与固定小数精度"
        description="无需在组件外部拼接单位文本：直接通过 prefix / suffix 与 precision 表达物理量纲与货币金额。"
      >
        <Demo
          code={`<NumberInput value={qps} onChange={setQps} min={100} max={5000} step={100} suffix="req/s" />
<NumberInput value={ratio} onChange={setRatio} min={0} max={1} step={0.05} precision={2} />
<NumberInput value={budget} onChange={setBudget} min={0} step={10} precision={2} prefix="¥" />`}
        >
          <div className="u-grid-2" style={{ width: '100%' }}>
            <Field label="单节点限流阈值" htmlFor="num-qps" hint="100–5000">
              <NumberInput
                id="num-qps"
                value={qps}
                onChange={setQps}
                min={100}
                max={5000}
                step={100}
                suffix="req/s"
              />
            </Field>
            <Field label="灰度采样率 (precision=2)" htmlFor="num-ratio" hint="步长 0.05">
              <NumberInput
                id="num-ratio"
                value={ratio}
                onChange={setRatio}
                min={0}
                max={1}
                step={0.05}
                precision={2}
              />
            </Field>
            <Field label="月度算力配额上限" htmlFor="num-budget">
              <NumberInput
                id="num-budget"
                value={budget}
                onChange={setBudget}
                min={0}
                step={10}
                precision={2}
                prefix="¥"
                suffix="/ 月"
              />
            </Field>
            <Field label="小尺寸紧凑步进 (size='sm')" htmlFor="num-sm">
              <NumberInput id="num-sm" size="sm" defaultValue={4} min={1} max={16} suffix="核" />
            </Field>
          </div>
        </Demo>
      </DocSection>

      <DocSection
        title="边界极值锁定与错误校验态"
        description="当数值抵达 min 或 max 时对应侧按钮自动禁用；失焦输入非法文本时自动回退至最近一次有效值。"
      >
        <Demo layout="block">
          <div className="u-grid-2">
            <Field label="已达下限 (min=1)" description="减号按钮自动置灰不可点">
              <NumberInput defaultValue={1} min={1} max={10} suffix="副本" />
            </Field>
            <Field label="超出集群剩余内存 (error)" error="当前宿主机仅剩余 12 GB 可分配内存">
              <NumberInput defaultValue={32} min={1} max={64} suffix="GB" error />
            </Field>
            <Field label="禁用态 (disabled)">
              <NumberInput defaultValue={443} disabled suffix="Port" />
            </Field>
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API 参考">
        <PropsTable
          title="NumberInputProps"
          extendsNote="继承 Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'defaultValue' | 'onChange' | 'size' | 'prefix' | 'type' | 'min' | 'max' | 'step'>，支持 ref 转发至底层 <input>"
          rows={NUMBER_INPUT_PROPS}
        />
        <A11yNotes
          items={[
            <>输入框聚焦时支持键盘 <code>ArrowUp</code> / <code>ArrowDown</code> 按 <code>step</code> 步进增减，失焦或按 <code>Enter</code> 自动格式化精度并裁剪极值。</>,
            <>底层携带 <code>role=&quot;spinbutton&quot;</code> 以及实时同步的 <code>aria-valuenow</code>、<code>aria-valuemin</code>、<code>aria-valuemax</code>。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

const PIN_INPUT_PROPS: PropRow[] = [
  {
    name: 'length',
    type: 'number',
    default: '6',
    description: '独立字符格数量。',
  },
  {
    name: 'value',
    type: 'string',
    description: '受控输入字符串。',
  },
  {
    name: 'defaultValue',
    type: 'string',
    default: "''",
    description: '非受控初始字符串。',
  },
  {
    name: 'onChange',
    type: '(value: string) => void',
    description: '任意一格输入、退格或粘贴时的变更回调。',
  },
  {
    name: 'onComplete',
    type: '(value: string) => void',
    description: '所有字符格均被填满时立即触发的完成回调（适合自动发起二次校验）。',
  },
  {
    name: 'alphanumeric',
    type: 'boolean',
    default: 'false',
    description: '允许输入英文字母与数字（适合邀请码、设备配对码）；默认 false 仅接收纯数字 0–9。',
  },
  {
    name: 'mask',
    type: 'boolean',
    default: 'false',
    description: '启用密码圆点掩码模式（适合支付 PIN 或硬件解锁码）。',
  },
  {
    name: 'size',
    type: "'sm' | 'md' | 'lg'",
    default: "'md'",
    description: '字符格尺寸档位。',
  },
  {
    name: 'error',
    type: 'boolean | string',
    description: '校验失败红框状态，并为每个格子注入 aria-invalid="true"。',
  },
  {
    name: 'disabled',
    type: 'boolean',
    default: 'false',
    description: '整组禁用。',
  },
  {
    name: 'className',
    type: 'string',
    description: '外层容器自定义类名。',
  },
  {
    name: 'aria-label',
    type: 'string',
    default: "'验证码输入'",
    description: '验证码分组（role="group"）的无障碍名称。',
  },
]

export function PinInputDocPage() {
  const [size, setSize] = useState<PinInputSize>('md')
  const [mask, setMask] = useState(false)
  const [otp, setOtp] = useState('84')
  const [inviteCode, setInviteCode] = useState('VL26K9')
  const [wrongPin, setWrongPin] = useState('0042')

  return (
    <DocPage
      title="PinInput 验证码输入"
      subtitle="PinInput"
      lead="分格一次性动态口令（TOTP / 短信验证码）与字母数字激活码输入组件。内置剪贴板整串智能粘贴分发、逐格自动推进、退格回跳及三档几何尺寸。"
      importCode="import { PinInput } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/pin-input.css"
    >
      <DocSection
        title="交互概览与整串粘贴"
        description="支持在任意一格直接 Ctrl/Cmd + V 粘贴完整 6 位验证码，填满最后一格时自动触发 onComplete。"
      >
        <Demo
          layout="col"
          controls={
            <div className="u-between" style={{ width: '100%' }}>
              <Segmented
                size="sm"
                aria-label="PinInput 尺寸"
                value={size}
                onChange={setSize}
                options={[
                  { value: 'sm', label: 'sm' },
                  { value: 'md', label: 'md' },
                  { value: 'lg', label: 'lg' },
                ]}
              />
              <div className="u-row" style={{ gap: 8 }}>
                <span className="u-label">圆点掩码 (mask)</span>
                <Switch size="sm" checked={mask} onCheckedChange={setMask} />
              </div>
            </div>
          }
          code={`<PinInput
  length={6}
  size="${size}"
  mask={${mask}}
  value={otp}
  onChange={setOtp}
  onComplete={(code) => toast.success(\`口令已提交：\${code}\`)}
/>`}
        >
          <div className="u-row" style={{ gap: 16 }}>
            <PinInput
              length={6}
              size={size}
              mask={mask}
              value={otp}
              onChange={setOtp}
              onComplete={(code) => toast.success(`TOTP 动态口令校验通过：${code}`)}
            />
            <Button
              size="xs"
              variant="outline"
              onClick={() => {
                setOtp('592041')
                toast.info('已模拟填充 6 位动态口令 592041')
              }}
            >
              模拟自动填入
            </Button>
            <Button size="xs" variant="ghost" onClick={() => setOtp('')}>
              清空
            </Button>
          </div>
        </Demo>
      </DocSection>

      <DocSection
        title="字母数字激活码模式（alphanumeric）"
        description="开启 alphanumeric 后允许输入 A–Z 与 0–9，非常契合企业私有化部署授权码、设备配对短码或内测邀请码场景。"
      >
        <Demo
          layout="block"
          code={`<PinInput length={6} alphanumeric value={inviteCode} onChange={(v) => setInviteCode(v.toUpperCase())} />`}
        >
          <Card style={{ maxWidth: 'min(100%, 460px)' }}>
            <CardHeader>
              <div className="u-between">
                <strong>边缘网关配对短码</strong>
                <Badge variant="accent">Alphanumeric</Badge>
              </div>
            </CardHeader>
            <CardContent className="u-stack">
              <span className="u-muted">请输入设备屏幕上显示的 6 位字母与数字组合配对码：</span>
              <PinInput
                length={6}
                alphanumeric
                value={inviteCode}
                onChange={(v) => setInviteCode(v.toUpperCase())}
                aria-label="设备配对码"
              />
            </CardContent>
          </Card>
        </Demo>
      </DocSection>

      <DocSection
        title="校验错误与禁用边界"
        description="口令过期或错误时通过 error 高亮全部字符格并配合 Field 给出明确恢复指引。"
      >
        <Demo layout="col">
          <div className="u-grid-2">
            <Field label="口令校验失败 (error)" error="动态验证码已过期，请查看验证器最新 6 位数字">
              <PinInput
                length={4}
                error
                value={wrongPin}
                onChange={setWrongPin}
                aria-label="4 位安全 PIN"
              />
            </Field>
            <Field label="锁定冷却态 (disabled)" description="连续输错 5 次，30 秒后解除锁定">
              <PinInput length={4} disabled defaultValue="19" aria-label="锁定验证码" />
            </Field>
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API 参考">
        <PropsTable
          title="PinInputProps"
          extendsNote="继承 Omit<React.HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange'>，支持 ref 转发至分组容器 <div>"
          rows={PIN_INPUT_PROPS}
        />
        <A11yNotes
          items={[
            <>纯数字模式下自动设置 <code>inputMode=&quot;numeric&quot;</code>（移动端自动唤起纯净数字键盘），开启 <code>alphanumeric</code> 时切换为 <code>inputMode=&quot;text&quot;</code>；首格内置 <code>autoComplete=&quot;one-time-code&quot;</code> 支持系统短信验证码一键填入。</>,
            <>支持 <code>ArrowLeft</code> / <code>ArrowRight</code> 在格子间自由移动光标，<code>Backspace</code> 在当前格为空时自动回退并清除上一格。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

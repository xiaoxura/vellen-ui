import { useState } from 'react'
import {
  Button,
  Field,
  NumberInput,
  PinInput,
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
    description: '数值变化回调，失焦或步进时自动约束在 [min, max] 范围内。',
  },
  {
    name: 'min',
    type: 'number',
    description: '最小值，到达下限时减号按钮自动禁用。',
  },
  {
    name: 'max',
    type: 'number',
    description: '最大值，到达上限时加号按钮自动禁用。',
  },
  {
    name: 'step',
    type: 'number',
    default: '1',
    description: '点击加减或按上下方向键时的步长（支持小数，如 0.05）。',
  },
  {
    name: 'precision',
    type: 'number',
    description: '固定保留的小数位数（如 precision={2} 时格式化为 "12.50"）。',
  },
  {
    name: 'prefix',
    type: 'React.ReactNode',
    description: '前置符号（如 "¥"、"$"）。',
  },
  {
    name: 'suffix',
    type: 'React.ReactNode',
    description: '后置单位（如 "人"、"%"、"GB"）。',
  },
  {
    name: 'size',
    type: "'sm' | 'md'",
    default: "'md'",
    description: '尺寸档位（32 / 40px）。',
  },
  {
    name: 'placeholder',
    type: 'string',
    description: '占位提示文字。',
  },
  {
    name: 'error',
    type: 'boolean | string',
    description: '错误高亮状态，自动添加 aria-invalid="true"。',
  },
  {
    name: 'disabled',
    type: 'boolean',
    default: 'false',
    description: '禁用输入与加减按钮。',
  },
  {
    name: 'id',
    type: 'string',
    description: '关联 <Field htmlFor> 的输入框 id。',
  },
  {
    name: 'className',
    type: 'string',
    description: '外层容器附加类名。',
  },
  {
    name: 'aria-label',
    type: 'string',
    default: "'数值输入'",
    description: '未搭配可视标签时的无障碍名称。',
  },
]

export function NumberInputDocPage() {
  const [seats, setSeats] = useState(12)
  const [discount, setDiscount] = useState(0.85)
  const [budget, setBudget] = useState(240)

  return (
    <DocPage
      title="NumberInput 数值步进"
      lead="一体式无边框数值步进器，支持前后缀单位、固定小数位数与上下限约束。默认启用等宽数字，加减时宽度平稳不跳动。"
    >
      <DocSection
        title="单位与精度"
        description="通过 prefix、suffix 与 precision 直接表达金额、比例和数量单位。"
      >
        <Demo
          layout="block"
          code={`<NumberInput value={seats} onChange={setSeats} min={1} max={100} suffix="人" />
<NumberInput value={discount} onChange={setDiscount} min={0} max={1} step={0.05} precision={2} />
<NumberInput value={budget} onChange={setBudget} min={0} step={10} precision={2} prefix="¥" />`}
        >
          <div className="u-grid-2">
            <Field label="成员席位" htmlFor="num-seats" hint="1–100">
              <NumberInput
                id="num-seats"
                value={seats}
                onChange={setSeats}
                min={1}
                max={100}
                suffix="人"
              />
            </Field>
            <Field label="折扣系数" htmlFor="num-ratio" hint="步长 0.05">
              <NumberInput
                id="num-ratio"
                value={discount}
                onChange={setDiscount}
                min={0}
                max={1}
                step={0.05}
                precision={2}
              />
            </Field>
            <Field label="每月预算" htmlFor="num-budget">
              <NumberInput
                id="num-budget"
                value={budget}
                onChange={setBudget}
                min={0}
                step={10}
                precision={2}
                prefix="¥"
              />
            </Field>
            <Field label="紧凑尺寸 (sm)" htmlFor="num-sm">
              <NumberInput id="num-sm" size="sm" defaultValue={3} min={1} max={10} suffix="份" />
            </Field>
          </div>
        </Demo>
      </DocSection>

      <DocSection
        title="边界与禁用"
        description="抵达最小或最大值时对应侧按钮自动置灰；输入非法字符失焦后会自动恢复为最近一次有效数值。"
      >
        <Demo layout="block">
          <div className="u-grid-2">
            <Field label="已达下限 (min=1)" description="减号按钮自动禁用">
              <NumberInput defaultValue={1} min={1} max={10} suffix="件" />
            </Field>
            <Field label="超出可用空间" error="当前仅剩 12 GB 可用容量">
              <NumberInput defaultValue={32} min={1} max={64} suffix="GB" error />
            </Field>
            <Field label="禁用态">
              <NumberInput defaultValue={30} disabled suffix="天" />
            </Field>
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="NumberInputProps"
          extendsNote="继承 Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'defaultValue' | 'onChange' | 'size' | 'prefix' | 'type' | 'min' | 'max' | 'step'>，支持 ref 转发至底层 <input>"
          rows={NUMBER_INPUT_PROPS}
        />
        <A11yNotes
          items={[
            <>聚焦时支持键盘 <code>ArrowUp</code> / <code>ArrowDown</code> 步进调节，失焦或按 <code>Enter</code> 自动格式化小数并约束上下限。</>,
            <>底层携带 <code>role=&quot;spinbutton&quot;</code>，实时同步 <code>aria-valuenow</code>、<code>aria-valuemin</code> 与 <code>aria-valuemax</code>。</>,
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
    description: '输入框格子数量。',
  },
  {
    name: 'value',
    type: 'string',
    description: '受控输入值。',
  },
  {
    name: 'defaultValue',
    type: 'string',
    default: "''",
    description: '非受控初始值。',
  },
  {
    name: 'onChange',
    type: '(value: string) => void',
    description: '输入、退格或粘贴时的变更回调。',
  },
  {
    name: 'onComplete',
    type: '(value: string) => void',
    description: '填满全部格子时触发的完成回调。',
  },
  {
    name: 'alphanumeric',
    type: 'boolean',
    default: 'false',
    description: '是否允许输入英文字母与数字；默认 false 仅接收数字 0–9。',
  },
  {
    name: 'mask',
    type: 'boolean',
    default: 'false',
    description: '开启圆点掩码显示，适合支付密码或安全口令。',
  },
  {
    name: 'size',
    type: "'sm' | 'md' | 'lg'",
    default: "'md'",
    description: '格子尺寸档位。',
  },
  {
    name: 'error',
    type: 'boolean | string',
    description: '错误高亮状态，为每个格子添加 aria-invalid="true"。',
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
    description: '外层容器附加类名。',
  },
  {
    name: 'aria-label',
    type: 'string',
    default: "'验证码输入'",
    description: '分组容器的无障碍名称。',
  },
]

export function PinInputDocPage() {
  const [otp, setOtp] = useState('58')
  const [inviteCode, setInviteCode] = useState('VL26K9')
  const [wrongPin, setWrongPin] = useState('0042')

  return (
    <DocPage
      title="PinInput 验证码输入"
      lead="分格验证码与邀请码输入框。支持整串粘贴自动拆分、逐格自动后移与退格回跳。"
    >
      <DocSection
        title="基础用法"
        description="支持在任意一格直接粘贴完整 6 位验证码，填满最后一格时自动触发 onComplete。"
      >
        <Demo
          code={`<PinInput
  length={6}
  value={otp}
  onChange={setOtp}
  onComplete={(code) => toast.success(\`验证码已提交：\${code}\`)}
/>`}
        >
          <PinInput
            length={6}
            value={otp}
            onChange={setOtp}
            onComplete={(code) => toast.success(`验证码校验通过：${code}`)}
          />
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              setOtp('592041')
              toast.info('已填入验证码 592041')
            }}
          >
            填入示例
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setOtp('')}>
            清空
          </Button>
        </Demo>
      </DocSection>

      <DocSection
        title="尺寸"
        description="并排对比 sm、md、lg 三档字符格尺寸。"
      >
        <Demo
          layout="col"
          code={`<PinInput size="sm" length={4} defaultValue="12" />
<PinInput size="md" length={4} defaultValue="34" />
<PinInput size="lg" length={4} defaultValue="56" />`}
        >
          <PinInput size="sm" length={4} defaultValue="12" aria-label="小号验证码" />
          <PinInput size="md" length={4} defaultValue="34" aria-label="标准验证码" />
          <PinInput size="lg" length={4} defaultValue="56" aria-label="大号验证码" />
        </Demo>
      </DocSection>

      <DocSection
        title="掩码与字母模式"
        description="mask 适合私密 PIN 码；alphanumeric 允许输入字母与数字，适合邀请码或设备配对码。"
      >
        <Demo
          code={`<PinInput length={4} mask defaultValue="8291" />
<PinInput length={6} alphanumeric value={inviteCode} onChange={(v) => setInviteCode(v.toUpperCase())} />`}
        >
          <Field label="圆点掩码 (mask)">
            <PinInput length={4} mask defaultValue="8291" aria-label="安全口令" />
          </Field>
          <Field label="字母数字邀请码 (alphanumeric)">
            <PinInput
              length={6}
              alphanumeric
              value={inviteCode}
              onChange={(v) => setInviteCode(v.toUpperCase())}
              aria-label="邀请码"
            />
          </Field>
        </Demo>
      </DocSection>

      <DocSection
        title="错误与禁用"
        description="验证码过期或输错时高亮提示，连续输错可配合 disabled 临时锁定。"
      >
        <Demo>
          <Field label="验证码已过期" error="请重新获取最新验证码">
            <PinInput
              length={4}
              error
              value={wrongPin}
              onChange={setWrongPin}
              aria-label="错误验证码"
            />
          </Field>
          <Field label="锁定状态" description="30 秒后可重新输入">
            <PinInput length={4} disabled defaultValue="19" aria-label="禁用验证码" />
          </Field>
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="PinInputProps"
          extendsNote="继承 Omit<React.HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange'>，支持 ref 转发至分组容器 <div>"
          rows={PIN_INPUT_PROPS}
        />
        <A11yNotes
          items={[
            <>纯数字模式自动启用 <code>inputMode=&quot;numeric&quot;</code> 唤起手机数字键盘，首格带有 <code>autoComplete=&quot;one-time-code&quot;</code> 支持短信验证码自动填入。</>,
            <>支持 <code>ArrowLeft</code> / <code>ArrowRight</code> 切换焦点格，<code>Backspace</code> 在空置格自动回退删除上一格。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

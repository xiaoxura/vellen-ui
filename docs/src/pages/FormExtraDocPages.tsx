import { useState } from 'react'
import {
  Badge,
  Combobox,
  Field,
  FileDrop,
  Input,
  NumberInput,
  PinInput,
  SecretInput,
  Tag,
  toast,
} from 'vellen-ui'
import { A11yNotes, Demo, DocPage, DocSection, PropsTable } from '../doc/DocKit'

export function FieldDocPage() {
  return (
    <DocPage
      title="Field 表单项"
      subtitle="Field"
      lead="统一表单标签、必填标记、右上角提示、辅助说明与错误告警的排版间距，消除各项目手写表单布局的差异。"
    >
      <DocSection title="标准、提示、密钥与错误态组合">
        <Demo
          layout="col"
          code={`<Field label="工作区名称" htmlFor="f-name" required hint="最多 32 字" description="创建后仍可在设置中修改">
  <Input id="f-name" placeholder="输入名称" />
</Field>
<Field label="Webhook Secret" htmlFor="f-sec" hint="防自动填充">
  <SecretInput id="f-sec" defaultValue="whsec_9a8b7c6d" />
</Field>
<Field label="回调地址" htmlFor="f-url" error="必须使用 https:// 协议">
  <Input id="f-url" defaultValue="http://example.com" error />
</Field>`}
        >
          <Field label="工作区名称" htmlFor="f-name" required hint="最多 32 字" description="用于标识工作区，创建后可随时修改。">
            <Input id="f-name" placeholder="输入项目名称" />
          </Field>
          <Field label="Webhook Secret" htmlFor="f-sec" hint="支持一键查看">
            <SecretInput id="f-sec" defaultValue="whsec_9a8b7c6d" />
          </Field>
          <Field label="回调域名" htmlFor="f-url" error="请输入合法的 https:// 地址">
            <Input id="f-url" defaultValue="http://invalid" error />
          </Field>
        </Demo>
      </DocSection>

      <PropsTable
        rows={[
          { name: 'label', type: 'ReactNode', description: '字段标签文案' },
          { name: 'htmlFor', type: 'string', description: '关联内部表单控件的 id，点击标签自动聚焦' },
          { name: 'required', type: 'boolean', default: 'false', description: '显示红色必填星号 *' },
          { name: 'hint', type: 'ReactNode', description: '标签行右侧的轻量提示（如字数限制、可选标识）' },
          { name: 'description', type: 'ReactNode', description: '控件下方的辅助说明（无 error 时显示）' },
          { name: 'error', type: 'ReactNode', description: '校验错误信息（优先于 description 展示，带 role="alert"）' },
        ]}
      />
      <A11yNotes
        items={[
          '传入 htmlFor 后点击标签可直接聚焦目标输入框。',
          'error 文案带 role="alert"，校验失败时读屏会即时播报。',
        ]}
      />
    </DocPage>
  )
}

export function ComboboxDocPage() {
  const [single, setSingle] = useState<string | string[]>('ts')
  const [multi, setMulti] = useState<string | string[]>(['react', 'vite'])

  const opts = [
    { value: 'react', label: 'React 19' },
    { value: 'ts', label: 'TypeScript 5.8' },
    { value: 'vite', label: 'Vite 6' },
    { value: 'css', label: 'CSS Variables' },
    { value: 'vitest', label: 'Vitest' },
    { value: 'legacy', label: 'Webpack 4（已弃用）', disabled: true },
  ]

  return (
    <DocPage
      title="Combobox 搜索选择"
      subtitle="Combobox"
      lead="支持关键词实时过滤的单选与多选标签下拉框，独立 CSS 分包，支持 Backspace 快捷删标签与 Portal 防溢出定位。"
    >
      <DocSection title="单选与多选标签模式">
        <Demo
          layout="col"
          code={`<Combobox options={opts} value={single} onValueChange={setSingle} />
<Combobox multiple options={opts} value={multi} onValueChange={setMulti} />`}
        >
          <Field label="单选搜索" description="支持输入关键词或英文 value 过滤">
            <div style={{ maxWidth: 340 }}>
              <Combobox options={opts} value={single} onValueChange={setSingle} aria-label="单选框架" />
            </div>
          </Field>
          <Field label="多选标签（输入为空时按 Backspace 删除最后一个标签）">
            <div style={{ maxWidth: 420 }}>
              <Combobox multiple options={opts} value={multi} onValueChange={setMulti} aria-label="多选技术栈" />
            </div>
          </Field>
        </Demo>
      </DocSection>

      <PropsTable
        rows={[
          { name: 'options', type: 'ComboboxOption[]', description: '选项列表 { value, label, disabled? }' },
          { name: 'multiple', type: 'boolean', default: 'false', description: '是否启用多选标签模式' },
          { name: 'value / defaultValue', type: 'string | string[]', description: '当前选中值（单选为 string，多选为 string[]）' },
          { name: 'onValueChange', type: '(val: string | string[]) => void', description: '选中变化回调' },
          { name: 'emptyText', type: 'string', default: "'无匹配选项'", description: '无搜索结果时的提示' },
        ]}
      />
      <A11yNotes
        items={[
          '支持 ArrowUp / ArrowDown 跳过禁用项高亮、Enter 选中/取消选中、Escape 关闭列表。',
          '多选模式下搜索词为空时按 Backspace 可快捷移除最后一个标签。',
        ]}
      />
    </DocPage>
  )
}

export function NumberPinDocPage() {
  const [count, setCount] = useState(4)
  const [pin, setPin] = useState('')
  const [maskedPin, setMaskedPin] = useState('1234')

  return (
    <DocPage
      title="NumberInput & PinInput"
      subtitle="NumberInput · PinInput"
      lead="精确范围步进数字输入，以及支持自动跳格、直接覆写已有格子、退格回退和整串粘贴的 OTP 验证码输入。"
    >
      <DocSection title="NumberInput 数字步进器" description="支持 ± 按钮、键盘 ↑/↓ 步进、小数 step 精度修正以及失焦/回车范围截断。">
        <Demo
          code={`<NumberInput value={count} onChange={setCount} min={1} max={16} />
<NumberInput size="sm" defaultValue={0.5} step={0.1} min={0} max={1} />`}
        >
          <NumberInput value={count} onChange={setCount} min={1} max={16} aria-label="并发数" />
          <NumberInput size="sm" defaultValue={0.5} step={0.1} min={0} max={1} aria-label="温度" />
          <NumberInput disabled defaultValue={10} aria-label="禁用数值" />
          <Badge variant="code">当前：{count}</Badge>
        </Demo>
      </DocSection>

      <DocSection title="PinInput 验证码 / TOTP 输入" description="支持直接覆盖已填格子、方向键移动以及一次性粘贴 6 位数字。">
        <Demo
          layout="col"
          code={`<PinInput length={6} value={pin} onChange={setPin} onComplete={(code) => toast.success(code)} />
<PinInput length={4} mask value={maskedPin} onChange={setMaskedPin} />`}
        >
          <Field label="6 位动态口令">
            <PinInput
              length={6}
              value={pin}
              onChange={setPin}
              onComplete={(code) => toast.success(`验证码已填满：${code}`)}
            />
          </Field>
          <Field label="4 位掩码 PIN（mask=true）">
            <PinInput length={4} mask value={maskedPin} onChange={setMaskedPin} />
          </Field>
        </Demo>
      </DocSection>

      <PropsTable
        title="NumberInput & PinInput Props"
        rows={[
          { name: 'min / max / step', type: 'number', default: 'step=1', description: 'NumberInput 数值上下界与步进增量' },
          { name: 'size', type: "'sm' | 'md'", default: "'md'", description: 'NumberInput 高度档位' },
          { name: 'length', type: 'number', default: '6', description: 'PinInput 格子数量' },
          { name: 'mask', type: 'boolean', default: 'false', description: 'PinInput 是否以密码圆点隐藏字符' },
          { name: 'onComplete', type: '(value: string) => void', description: 'PinInput 全部格填满时自动触发' },
        ]}
      />
      <A11yNotes
        items={[
          'NumberInput 带有 role="spinbutton"、aria-valuenow/min/max，步进按钮设 tabIndex={-1} 避免打断 Tab 表单流。',
          'PinInput 每个格子均有独立的 aria-label（第 N 位）并支持 ArrowLeft / ArrowRight / Backspace 与全选覆写。',
        ]}
      />
    </DocPage>
  )
}

export function FileDropTagDocPage() {
  const [tags, setTags] = useState(['Design Tokens', 'Zero Deps', 'Spring Motion', 'Accessible'])
  const [selected, setSelected] = useState<string[]>(['Design Tokens'])

  const toggleSelect = (name: string) => {
    setSelected((prev) => (prev.includes(name) ? prev.filter((i) => i !== name) : [...prev, name]))
  }

  return (
    <DocPage
      title="FileDrop & Tag"
      subtitle="FileDrop · Tag"
      lead="拖拽文件上传区域与支持选中态、关闭移除和语义色的轻量标签胶囊。"
    >
      <DocSection title="Tag 可选、可关闭与语义色">
        <Demo
          code={`<Tag selected onSelect={toggle} onClose={remove}>Design Tokens</Tag>
<Tag tone="verified">已校验</Tag>
<Tag tone="warning">待复核</Tag>
<Tag tone="danger">高风险</Tag>`}
        >
          {tags.map((t) => (
            <Tag
              key={t}
              selected={selected.includes(t)}
              onSelect={() => toggleSelect(t)}
              onClose={() => setTags((prev) => prev.filter((x) => x !== t))}
            >
              {t}
            </Tag>
          ))}
          <Tag tone="verified">已校验</Tag>
          <Tag tone="warning">待复核</Tag>
          <Tag tone="danger">高风险</Tag>
        </Demo>
      </DocSection>

      <DocSection title="FileDrop 文件拖拽上传">
        <Demo layout="block" code={`<FileDrop accept=".json,.css,.png" hint="支持拖拽或点击选择文件" />`}>
          <FileDrop
            hint="支持点击选择或直接将文件拖入虚线框内，自动展示文件名与大小并支持单项移除"
            onFilesChange={(files) => toast.info(`当前队列共 ${files.length} 个文件`)}
          />
        </Demo>
      </DocSection>

      <PropsTable
        rows={[
          { name: 'tone', type: "'default' | 'accent' | 'verified' | 'warning' | 'danger'", default: "'default'", description: 'Tag 语义色调' },
          { name: 'selected / onSelect', type: 'boolean / () => void', description: 'Tag 交互选中态与点击回调' },
          { name: 'onClose', type: '() => void', description: '传入后显示右侧关闭按钮' },
          { name: 'accept / multiple', type: 'string / boolean', default: 'multiple=true', description: 'FileDrop 文件类型与多选控制' },
          { name: 'files / onFilesChange', type: 'File[] / (files: File[]) => void', description: 'FileDrop 受控文件列表与变更回调' },
        ]}
      />
      <A11yNotes
        items={[
          'FileDrop 区域支持 Tab 聚焦后按 Enter / Space 打开系统文件选择框。',
          'Tag 在传入 onSelect 时自动添加 role="button"、tabIndex={0} 与 aria-pressed。',
        ]}
      />
    </DocPage>
  )
}

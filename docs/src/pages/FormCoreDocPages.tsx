import { useState } from 'react'
import {
  Badge,
  Button,
  Checkbox,
  Field,
  Input,
  RadioGroup,
  SecretInput,
  Select,
  Switch,
  Textarea,
  toast,
  type ButtonStatus,
} from 'vellen-ui'
import { CheckIcon, SearchIcon } from '../../../src/core/icons'
import { A11yNotes, Demo, DocPage, DocSection, PropsTable } from '../doc/DocKit'

export function ButtonDocPage() {
  const [status, setStatus] = useState<ButtonStatus>('idle')
  const [errStatus, setErrStatus] = useState<ButtonStatus>('idle')

  const triggerSuccess = () => {
    setStatus('loading')
    window.setTimeout(() => {
      setStatus('success')
      window.setTimeout(() => setStatus('idle'), 1500)
    }, 800)
  }

  const triggerError = () => {
    setErrStatus('loading')
    window.setTimeout(() => {
      setErrStatus('error')
      window.setTimeout(() => setErrStatus('idle'), 1400)
    }, 700)
  }

  return (
    <DocPage
      title="Button 按钮"
      subtitle="Button"
      lead="触发即时操作的核心控件。支持 6 种语义变体、5 档尺寸、前置/后置图标、href 链接渲染、物理按压回弹以及不引起宽度抖动的等宽状态形变动画。"
    >
      <DocSection
        title="语义变体"
        description="一个视觉区域内通常只放一个 primary 主按钮；secondary 适合常规次级操作；subtle 适合低侵入强调；danger 用于删除等不可逆操作。"
      >
        <Demo
          code={`<Button variant="primary">主要操作</Button>
<Button variant="secondary">次要按钮</Button>
<Button variant="outline">描边按钮</Button>
<Button variant="subtle">柔和强调</Button>
<Button variant="ghost">幽灵按钮</Button>
<Button variant="danger">危险操作</Button>`}
        >
          <Button variant="primary">主要操作</Button>
          <Button variant="secondary">次要按钮</Button>
          <Button variant="outline">描边按钮</Button>
          <Button variant="subtle">柔和强调</Button>
          <Button variant="ghost">幽灵按钮</Button>
          <Button variant="danger">危险操作</Button>
        </Demo>
      </DocSection>

      <DocSection
        title="尺寸、图标与链接"
        description="高度通过 --vl-h-xs/sm/md/lg 令牌控制，自动随 compact / comfortable 密度档位切换；传 href 后自动渲染为语义化 <a> 元素。"
      >
        <Demo
          code={`<Button size="xs" variant="secondary">XS</Button>
<Button size="sm" variant="secondary">SM</Button>
<Button size="md" variant="secondary">MD</Button>
<Button size="lg" variant="secondary">LG</Button>
<Button size="icon" variant="outline" aria-label="搜索"><SearchIcon /></Button>
<Button leading={<CheckIcon size={14} />}>带前置图标</Button>
<Button variant="outline" href="#/components">链接按钮</Button>
<Button disabled>禁用态</Button>`}
        >
          <Button size="xs" variant="secondary">XS</Button>
          <Button size="sm" variant="secondary">SM</Button>
          <Button size="md" variant="secondary">MD</Button>
          <Button size="lg" variant="secondary">LG</Button>
          <Button size="icon" variant="outline" aria-label="搜索">
            <SearchIcon size={14} />
          </Button>
          <Button leading={<CheckIcon size={14} />}>带前置图标</Button>
          <Button variant="outline" href="#/components">链接按钮</Button>
          <Button disabled>禁用态</Button>
        </Demo>
      </DocSection>

      <DocSection
        title="过程态形变动画（loading / success / error）"
        description="状态变化时原文字上滑让位，加载器、描边对勾或失败叉号原地切入，按钮宽度零抖动。"
      >
        <Demo
          code={`<Button status={status} onClick={handleSave}>保存更改</Button>
<Button variant="danger" status={errStatus} onClick={handleError}>触发失败抖动</Button>`}
        >
          <Button status={status} onClick={triggerSuccess}>
            点击测试：加载 → 成功
          </Button>
          <Button variant="danger" status={errStatus} onClick={triggerError}>
            点击测试：加载 → 失败轻抖
          </Button>
        </Demo>
      </DocSection>

      <PropsTable
        rows={[
          { name: 'variant', type: "'primary' | 'secondary' | 'outline' | 'ghost' | 'subtle' | 'danger'", default: "'primary'", description: '按钮视觉层级' },
          { name: 'size', type: "'xs' | 'sm' | 'md' | 'lg' | 'icon'", default: "'md'", description: '尺寸档位，跟随 --vl-h-* 密度令牌' },
          { name: 'loading', type: 'boolean', default: 'false', description: '加载态简写，等价于 status="loading"' },
          { name: 'status', type: "'idle' | 'loading' | 'success' | 'error'", default: "'idle'", description: '显式过程态形变；loading 期间禁用点击' },
          { name: 'statusText', type: 'string', description: '状态覆盖层图标旁附加的可选短文案' },
          { name: 'leading / trailing', type: 'ReactNode', description: '文字前/后置图标槽位' },
          { name: 'block', type: 'boolean', default: 'false', description: '宽度撑满父容器' },
          { name: 'href', type: 'string', description: '传入后渲染为 <a> 链接，支持 target 与 rel' },
        ]}
      />
      <A11yNotes
        items={[
          'loading 状态自动设置 disabled 与 aria-busy="true"，防止重复提交。',
          '纯图标按钮（size="icon"）必须提供 aria-label 以保证读屏可识别。',
          '默认挂载 .vl-focusable，仅在键盘导航（:focus-visible）时显示焦点环。',
        ]}
      />
    </DocPage>
  )
}

export function InputDocPage() {
  const [secret, setSecret] = useState('vl_live_9f8e7d6c5b4a3210')
  const [visible, setVisible] = useState(false)

  return (
    <DocPage
      title="Input & SecretInput"
      subtitle="Input · Textarea · SecretInput"
      lead="标准单行输入、多行文本域与专用于 API Key / 凭据配置的防自动填充密钥输入框。"
    >
      <DocSection title="三档尺寸与错误态">
        <Demo
          layout="col"
          code={`<Input size="sm" placeholder="小号输入 (sm)" />
<Input size="md" placeholder="默认输入 (md)" />
<Input size="lg" placeholder="大号输入 (lg)" />
<Input defaultValue="invalid-domain" error />
<Input disabled defaultValue="禁用态内容" />`}
        >
          <Input size="sm" placeholder="小号输入 (sm)" />
          <Input size="md" placeholder="默认输入 (md)" />
          <Input size="lg" placeholder="大号输入 (lg)" />
          <Input defaultValue="invalid-domain" error />
          <Input disabled defaultValue="禁用态内容" />
        </Demo>
      </DocSection>

      <DocSection
        title="SecretInput（屏蔽浏览器与密码管理器误填）"
        description="支持 -webkit-text-security 的浏览器在掩码态使用 type='text' + 圆点掩码，彻底杜绝管理员账密误填进配置表单；不支持时自动降级为 type='password' + autoComplete='new-password'。"
      >
        <Demo
          layout="col"
          code={`<SecretInput value={secret} onChange={(e) => setSecret(e.target.value)} />
<SecretInput visible={visible} onVisibleChange={setVisible} defaultValue="受控显隐示例" />`}
        >
          <Field label="受控密钥" htmlFor="doc-sec-1" hint={visible ? '当前明文' : '当前掩码'}>
            <SecretInput
              id="doc-sec-1"
              value={secret}
              onChange={(e) => setSecret(e.target.value)}
              visible={visible}
              onVisibleChange={setVisible}
            />
          </Field>
          <Textarea placeholder="多行备注说明，支持垂直拖拽调整高度…" />
        </Demo>
      </DocSection>

      <PropsTable
        rows={[
          { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Input 高度档位' },
          { name: 'error', type: 'boolean | string', description: '高亮危险边框并自动设置 aria-invalid="true"' },
          { name: 'showToggle', type: 'boolean', default: 'true', description: 'SecretInput 是否显示右侧明/密文切换按钮' },
          { name: 'visible / onVisibleChange', type: 'boolean / (v: boolean) => void', description: 'SecretInput 受控显隐状态' },
        ]}
      />
      <A11yNotes
        items={[
          'SecretInput 自动附加 data-1p-ignore / data-lpignore / data-bwignore 与 autoComplete="off"（仅用于凭据配置，登录页请使用原生 password input）。',
          '显隐按钮自带 aria-pressed 与中文 aria-label，可自定义 showLabel / hideLabel。',
        ]}
      />
    </DocPage>
  )
}

export function SelectDocPage() {
  const [region, setRegion] = useState('sg')
  const [sizeVal, setSizeVal] = useState('20')

  return (
    <DocPage
      title="Select 下拉选择"
      subtitle="Select"
      lead="同时兼容 options 数据数组与原生 <option>/<optgroup> JSX 写法的自定义下拉选择器，内置全键盘导航、首字检索与防溢出自动翻转 Portal 定位。"
    >
      <DocSection title="分组选项与三档尺寸">
        <Demo
          code={`<Select value={region} onValueChange={setRegion} aria-label="部署区域">
  <optgroup label="亚太节点">
    <option value="sg">新加坡 (ap-southeast-1)</option>
    <option value="jp">东京 (ap-northeast-1)</option>
  </optgroup>
  <optgroup label="自托管">
    <option value="local">本地边缘集群</option>
    <option value="legacy" disabled>旧版节点（已下线）</option>
  </optgroup>
</Select>`}
        >
          <div style={{ width: 220 }}>
            <Select
              value={region}
              onValueChange={(v) => {
                setRegion(v)
                toast.info(`已选择：${v}`)
              }}
              aria-label="部署区域"
            >
              <optgroup label="亚太节点">
                <option value="sg">新加坡 (ap-southeast-1)</option>
                <option value="jp">东京 (ap-northeast-1)</option>
              </optgroup>
              <optgroup label="自托管">
                <option value="local">本地边缘集群</option>
                <option value="legacy" disabled>旧版节点（已下线）</option>
              </optgroup>
            </Select>
          </div>
          <div style={{ width: 120 }}>
            <Select
              size="xs"
              aria-label="每页条数"
              value={sizeVal}
              onValueChange={setSizeVal}
              options={[
                { value: '10', label: '10 条/页' },
                { value: '20', label: '20 条/页' },
                { value: '50', label: '50 条/页' },
              ]}
            />
          </div>
          <div style={{ width: 150 }}>
            <Select size="sm" disabled placeholder="禁用状态" options={[]} />
          </div>
        </Demo>
      </DocSection>

      <PropsTable
        rows={[
          { name: 'value / defaultValue', type: 'string | number', description: '受控 / 非受控当前值（自动规范化为字符串）' },
          { name: 'onValueChange / onChange', type: '(val: string) => void', description: '变更回调，同时兼容类原生 event.target.value' },
          { name: 'options', type: 'SelectOptionEntry[]', description: '支持扁平项与分组 { label, options } 数组' },
          { name: 'size', type: "'xs' | 'sm' | 'md'", default: "'md'", description: '触发器尺寸' },
          { name: 'placeholder', type: 'string', default: "'请选择'", description: '未选中时的占位文案' },
        ]}
      />
      <A11yNotes
        items={[
          '完整遵循 WAI-ARIA Combobox + Listbox 模式（aria-expanded、aria-controls、aria-activedescendant）。',
          '支持 ArrowUp / ArrowDown / Home / End / Enter / Space / Escape 及连续键入首字检索，自动跳过 disabled 项。',
          '注册到 overlayStack，嵌套在 Dialog 内按 Escape 仅关闭菜单本身。',
        ]}
      />
    </DocPage>
  )
}

export function SwitchDocPage() {
  const [enabled, setEnabled] = useState(true)
  return (
    <DocPage
      title="Switch 开关"
      subtitle="Switch"
      lead="按压时滑块横向弹性拉伸，释放后以物理弹簧滑行至目标位，适合即刻生效的布尔配置。"
    >
      <DocSection title="三档尺寸与禁用态">
        <Demo
          code={`<Switch size="sm" defaultChecked aria-label="小号" />
<Switch checked={enabled} onCheckedChange={setEnabled} aria-label="中号" />
<Switch size="lg" defaultChecked aria-label="大号" />
<Switch disabled defaultChecked aria-label="禁用已开" />`}
        >
          <Switch size="sm" defaultChecked aria-label="小号开关" />
          <Switch checked={enabled} onCheckedChange={setEnabled} aria-label="中号开关" />
          <Badge variant={enabled ? 'verified' : 'default'}>{enabled ? '已开启' : '已关闭'}</Badge>
          <Switch size="lg" defaultChecked aria-label="大号开关" />
          <Switch disabled defaultChecked aria-label="禁用已开" />
          <Switch disabled aria-label="禁用已关" />
        </Demo>
      </DocSection>

      <PropsTable
        rows={[
          { name: 'checked / defaultChecked', type: 'boolean', default: 'false', description: '受控 / 非受控开关状态' },
          { name: 'onCheckedChange', type: '(checked: boolean) => void', description: '状态切换回调' },
          { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: '34×20 / 40×24 / 48×28 胶囊尺寸' },
          { name: 'disabled', type: 'boolean', default: 'false', description: '禁用交互' },
        ]}
      />
      <A11yNotes
        items={[
          '使用原生 button + role="switch" + aria-checked，支持 Space 与 Enter 键切换。',
          '单独使用时请传入 aria-label，或在 Row 中与可见标签配合使用。',
        ]}
      />
    </DocPage>
  )
}

export function SelectionDocPage() {
  const [checked, setChecked] = useState(true)
  const [mode, setMode] = useState('compact')

  return (
    <DocPage
      title="Checkbox & RadioGroup"
      subtitle="Checkbox · RadioGroup"
      lead="1.5px 清晰描边与弹性选中反馈的复选框和单选组，支持辅助说明文字与横/纵向排列。"
    >
      <DocSection title="Checkbox 复选框">
        <Demo
          layout="col"
          code={`<Checkbox checked={checked} onCheckedChange={setChecked} label="自动保存草稿" description="停止输入 2 秒后写入本地存储" />
<Checkbox disabled defaultChecked label="禁用已选状态" />`}
        >
          <Checkbox
            checked={checked}
            onCheckedChange={setChecked}
            label="自动保存草稿"
            description="停止输入 2 秒后写入本地存储"
          />
          <Checkbox label="开启严格类型校验" />
          <Checkbox disabled defaultChecked label="禁用已选状态" />
        </Demo>
      </DocSection>

      <DocSection title="RadioGroup 单选组（纵向与横向）">
        <Demo
          layout="col"
          code={`<RadioGroup value={mode} onValueChange={setMode} options={[
  { value: 'compact', label: '紧凑模式', description: '适合信息密度高的后台与工作台' },
  { value: 'comfortable', label: '舒展模式', description: '适合阅读与触控交互' },
]} />`}
        >
          <RadioGroup
            aria-label="密度模式"
            value={mode}
            onValueChange={setMode}
            options={[
              { value: 'compact', label: '紧凑模式', description: '适合信息密度高的后台与工作台' },
              { value: 'comfortable', label: '舒展模式', description: '适合阅读与触控交互' },
              { value: 'legacy', label: '旧版模式（禁用）', disabled: true },
            ]}
          />
          <RadioGroup
            orientation="row"
            aria-label="导出格式"
            defaultValue="json"
            options={[
              { value: 'json', label: 'JSON' },
              { value: 'csv', label: 'CSV' },
              { value: 'md', label: 'Markdown' },
            ]}
          />
        </Demo>
      </DocSection>

      <PropsTable
        title="Checkbox & RadioGroup Props"
        rows={[
          { name: 'label / description', type: 'ReactNode', description: '选项主文案与次级辅助说明' },
          { name: 'onCheckedChange', type: '(checked: boolean) => void', description: 'Checkbox 选中变更回调' },
          { name: 'options', type: 'RadioOption[]', description: 'RadioGroup 选项列表（支持单项 disabled）' },
          { name: 'orientation', type: "'column' | 'row'", default: "'column'", description: 'RadioGroup 排列方向' },
        ]}
      />
      <A11yNotes
        items={[
          '底层保持原生 <input type="checkbox"> 与 <input type="radio">，完整保留表单提交、Space 切换与方向键分组切换。',
        ]}
      />
    </DocPage>
  )
}

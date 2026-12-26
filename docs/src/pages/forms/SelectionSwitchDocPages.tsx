import { useState } from 'react'
import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  Checkbox,
  Group,
  RadioGroup,
  Row,
  Switch,
} from 'vellen-ui'
import { A11yNotes, Demo, DocPage, DocSection, PropsTable, type PropRow } from '../../doc/DocKit'

const CHECKBOX_PROPS: PropRow[] = [
  {
    name: 'checked',
    type: 'boolean',
    description: '受控勾选状态。',
  },
  {
    name: 'defaultChecked',
    type: 'boolean',
    description: '非受控初始勾选状态。',
  },
  {
    name: 'indeterminate',
    type: 'boolean',
    default: 'false',
    description: '半选状态，自动同步 input.indeterminate 与 aria-checked="mixed"。',
  },
  {
    name: 'onCheckedChange',
    type: '(checked: boolean) => void',
    description: '布尔值勾选变更回调。',
  },
  {
    name: 'onChange',
    type: 'React.ChangeEventHandler<HTMLInputElement>',
    description: '原生 Change 事件回调。',
  },
  {
    name: 'label',
    type: 'React.ReactNode',
    description: '右侧主文字标签。',
  },
  {
    name: 'description',
    type: 'React.ReactNode',
    description: '标签下方的补充说明文字。',
  },
  {
    name: 'disabled',
    type: 'boolean',
    default: 'false',
    description: '禁用勾选。',
  },
]

const NOTIFY_ITEMS = [
  { id: 'comment', label: '评论与提及', desc: '有人在文档中 @ 你或回复评论时通知' },
  { id: 'weekly', label: '每周进度摘要', desc: '每周一上午发送上周项目动态汇总' },
  { id: 'security', label: '账号安全提醒', desc: '新设备登录或修改密码时即时提醒' },
]

export function CheckboxDocPage() {
  const [selected, setSelected] = useState<string[]>(['comment', 'security'])

  const allChecked = selected.length === NOTIFY_ITEMS.length
  const isIndeterminate = selected.length > 0 && !allChecked

  const toggleAll = () => {
    setSelected(allChecked ? [] : NOTIFY_ITEMS.map((s) => s.id))
  }

  const toggleOne = (id: string, next: boolean) => {
    setSelected((prev) => (next ? [...prev, id] : prev.filter((k) => k !== id)))
  }

  return (
    <DocPage
      title="Checkbox 复选框"
      lead="用于多项勾选或开启独立选项，支持全选半选状态与双行补充说明。"
    >
      <DocSection
        title="基础用法"
        description="并排展示未选、已选与半选三种基本状态。"
      >
        <Demo
          code={`<Checkbox label="记住登录状态" />
<Checkbox defaultChecked label="接收产品更新" />
<Checkbox indeterminate label="部分已选" />`}
        >
          <Checkbox label="记住登录状态" />
          <Checkbox defaultChecked label="接收产品更新" />
          <Checkbox indeterminate label="部分已选" />
        </Demo>
      </DocSection>

      <DocSection
        title="全选与半选"
        description="勾选或取消子项时，顶部总开关会自动在全选与半选短横线之间切换。"
      >
        <Demo
          layout="block"
          code={`<Checkbox
  checked={allChecked}
  indeterminate={isIndeterminate}
  onCheckedChange={toggleAll}
  label="开启全部消息通知"
/>`}
        >
          <Card style={{ maxWidth: 480, margin: '0 auto' }}>
            <CardHeader>
              <div className="u-between">
                <Checkbox
                  checked={allChecked}
                  indeterminate={isIndeterminate}
                  onCheckedChange={toggleAll}
                  label={<strong>开启全部消息通知</strong>}
                />
                <Badge variant="code">
                  {selected.length} / {NOTIFY_ITEMS.length}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="u-stack">
              {NOTIFY_ITEMS.map((item) => (
                <Checkbox
                  key={item.id}
                  checked={selected.includes(item.id)}
                  onCheckedChange={(next) => toggleOne(item.id, next)}
                  label={item.label}
                  description={item.desc}
                />
              ))}
            </CardContent>
          </Card>
        </Demo>
      </DocSection>

      <DocSection title="禁用">
        <Demo>
          <Checkbox disabled label="未勾选禁用" />
          <Checkbox disabled defaultChecked label="已勾选禁用" />
          <Checkbox disabled indeterminate label="半选禁用" />
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="CheckboxProps"
          extendsNote="继承 Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange'>，ref 转发至底层 <input>"
          rows={CHECKBOX_PROPS}
        />
        <A11yNotes
          items={[
            <>由语义化 <code>&lt;label&gt;</code> 包裹原生 <code>&lt;input type=&quot;checkbox&quot;&gt;</code>，点击补充说明文字也可勾选，支持键盘 <code>Space</code> 切换。</>,
            <>开启 <code>indeterminate</code> 时同步设置 DOM <code>indeterminate</code> 属性与 <code>aria-checked=&quot;mixed&quot;</code>。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

const RADIO_GROUP_PROPS: PropRow[] = [
  {
    name: 'options',
    type: 'readonly RadioOption<T>[]',
    required: true,
    description: '单选项列表，每项支持 value、label、description 与 disabled。',
  },
  {
    name: 'value',
    type: 'T',
    description: '受控当前选中值。',
  },
  {
    name: 'defaultValue',
    type: 'T',
    description: '非受控默认选中值（未传时默认选中首个可用项）。',
  },
  {
    name: 'onValueChange',
    type: '(value: T) => void',
    description: '选中项切换回调。',
  },
  {
    name: 'variant',
    type: "'default' | 'card'",
    default: "'default'",
    description: '外观样式：常规圆点单选（default）或带边框高亮的卡片单选（card）。',
  },
  {
    name: 'orientation',
    type: "'column' | 'row'",
    default: "'column'",
    description: '排列方向：纵向堆叠（column）或横向并排（row）。',
  },
  {
    name: 'disabled',
    type: 'boolean',
    default: 'false',
    description: '整组禁用。',
  },
  {
    name: 'name',
    type: 'string',
    description: '原生单选组 name（省略时自动生成唯一名称）。',
  },
  {
    name: 'className',
    type: 'string',
    description: '外层容器附加类名。',
  },
  {
    name: 'aria-label / aria-labelledby',
    type: 'string',
    description: '单选组的无障碍名称。',
  },
]

const RADIO_OPTION_PROPS: PropRow[] = [
  { name: 'value', type: 'T (string)', required: true, description: '选项唯一值。' },
  { name: 'label', type: 'React.ReactNode', required: true, description: '选项标题（支持嵌入徽标等节点）。' },
  { name: 'description', type: 'React.ReactNode', description: '选项补充说明。' },
  { name: 'disabled', type: 'boolean', default: 'false', description: '单独禁用该选项。' },
]

export function RadioGroupDocPage() {
  const [cycle, setCycle] = useState('yearly')
  const [plan, setPlan] = useState('pro')

  return (
    <DocPage
      title="RadioGroup 单选组"
      lead="在一组互斥选项中做出唯一选择，提供常规圆点与卡片两种样式。"
    >
      <DocSection
        title="常规与横向排列"
        description="默认纵向排列，设置 orientation=&quot;row&quot; 可改为水平并排。"
      >
        <Demo
          layout="col"
          code={`<RadioGroup
  orientation="row"
  value={cycle}
  onValueChange={setCycle}
  options={[
    { value: 'monthly', label: '按月订阅' },
    { value: 'yearly', label: '按年订阅（省 20%）' },
    { value: 'lifetime', label: '买断授权', disabled: true },
  ]}
/>`}
        >
          <RadioGroup
            aria-label="计费周期"
            orientation="row"
            value={cycle}
            onValueChange={setCycle}
            options={[
              { value: 'monthly', label: '按月订阅' },
              { value: 'yearly', label: '按年订阅（省 20%）' },
              { value: 'lifetime', label: '买断授权（已停售）', disabled: true },
            ]}
          />
        </Demo>
      </DocSection>

      <DocSection
        title="卡片样式"
        description="variant=&quot;card&quot; 适合需要对比详细说明的套餐、权限或方案选择。"
      >
        <Demo
          layout="block"
          code={`<RadioGroup
  variant="card"
  value={plan}
  onValueChange={setPlan}
  options={[
    { value: 'starter', label: '个人版', description: '最多 3 个项目，支持全部基础功能' },
    { value: 'pro', label: '团队版', description: '不限项目数量，支持多人实时协作与历史版本' },
  ]}
/>`}
        >
          <div style={{ maxWidth: 480, margin: '0 auto' }}>
            <RadioGroup
              aria-label="选择方案"
              variant="card"
              value={plan}
              onValueChange={setPlan}
              options={[
                {
                  value: 'starter',
                  label: '个人版 · 免费',
                  description: '最多创建 3 个工作空间，包含云端自动同步',
                },
                {
                  value: 'pro',
                  label: (
                    <span className="u-row" style={{ gap: 8 }}>
                      <span>团队版 · ¥49 / 月</span>
                      <Badge size="sm" variant="accent">推荐</Badge>
                    </span>
                  ),
                  description: '不限项目数量，支持成员权限分组与 90 天版本回溯',
                },
                {
                  value: 'enterprise',
                  label: '私有部署版（需联系顾问）',
                  description: '支持企业单点登录与独立数据存储',
                  disabled: true,
                },
              ]}
            />
          </div>
        </Demo>
      </DocSection>

      <DocSection title="禁用">
        <Demo layout="block">
          <div style={{ maxWidth: 440, margin: '0 auto' }}>
            <RadioGroup
              aria-label="已锁定可见范围"
              variant="card"
              disabled
              defaultValue="private"
              options={[
                { value: 'private', label: '仅团队成员可见', description: '归档项目不可更改公开权限' },
                { value: 'public', label: '互联网公开可读', description: '允许通过链接直接访问' },
              ]}
            />
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="RadioGroupProps<T>"
          extendsNote="继承 Omit<React.HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange'>，支持 ref 转发至 role='radiogroup' 容器 <div>"
          rows={RADIO_GROUP_PROPS}
        />
        <PropsTable title="RadioOption<T>" rows={RADIO_OPTION_PROPS} />
        <A11yNotes
          items={[
            <>基于原生 <code>&lt;input type=&quot;radio&quot;&gt;</code> 实现：<code>Tab</code> 聚焦当前选中项，方向键循环切换并自动跳过禁用项。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

const SWITCH_PROPS: PropRow[] = [
  {
    name: 'checked',
    type: 'boolean',
    description: '受控开启状态。',
  },
  {
    name: 'defaultChecked',
    type: 'boolean',
    default: 'false',
    description: '非受控初始开启状态。',
  },
  {
    name: 'onCheckedChange',
    type: '(checked: boolean) => void',
    description: '开关状态变化回调。',
  },
  {
    name: 'size',
    type: "'sm' | 'md' | 'lg'",
    default: "'md'",
    description: '滑块尺寸档位。',
  },
  {
    name: 'disabled',
    type: 'boolean',
    default: 'false',
    description: '禁用开关。',
  },
]

export function SwitchDocPage() {
  const [pushNotify, setPushNotify] = useState(true)
  const [autoSave, setAutoSave] = useState(true)
  const [sound, setSound] = useState(false)

  return (
    <DocPage
      title="Switch 开关"
      lead="立即生效的二元状态拨杆，滑块采用柔和物理弹簧过渡。"
    >
      <DocSection
        title="尺寸"
        description="提供 sm、md、lg 三档规格，直接并排对比开启与关闭外观。"
      >
        <Demo
          code={`<Switch size="sm" defaultChecked aria-label="小号开关" />
<Switch size="md" defaultChecked aria-label="标准开关" />
<Switch size="lg" defaultChecked aria-label="大号开关" />`}
        >
          <Switch size="sm" aria-label="小号关闭" />
          <Switch size="sm" defaultChecked aria-label="小号开启" />
          <Switch size="md" aria-label="标准关闭" />
          <Switch size="md" defaultChecked aria-label="标准开启" />
          <Switch size="lg" aria-label="大号关闭" />
          <Switch size="lg" defaultChecked aria-label="大号开启" />
        </Demo>
      </DocSection>

      <DocSection
        title="设置列表"
        description="搭配 Group 与 Row 组合偏好设置面板，点击整行即可切换。"
      >
        <Demo
          layout="block"
          code={`<Group>
  <Row
    label="桌面消息推送"
    description="收到新消息时在屏幕右上角弹出提醒"
    control={<Switch checked={pushNotify} onCheckedChange={setPushNotify} />}
    onClick={() => setPushNotify((v) => !v)}
  />
</Group>`}
        >
          <div style={{ maxWidth: 480, margin: '0 auto' }}>
            <Group>
              <Row
                label="桌面消息推送"
                description="收到新评论或提醒时在右上角弹出通知"
                control={<Switch checked={pushNotify} onCheckedChange={setPushNotify} aria-label="桌面消息推送" />}
                onClick={() => setPushNotify((v) => !v)}
              />
              <Row
                label="自动保存草稿"
                description="编辑内容停止输入 2 秒后自动同步至云端"
                control={<Switch checked={autoSave} onCheckedChange={setAutoSave} aria-label="自动保存草稿" />}
                onClick={() => setAutoSave((v) => !v)}
              />
              <Row
                label="提示音效"
                description="任务完成时播放轻柔提示音"
                control={<Switch checked={sound} onCheckedChange={setSound} aria-label="提示音效" />}
                onClick={() => setSound((v) => !v)}
              />
            </Group>
          </div>
        </Demo>
      </DocSection>

      <DocSection title="禁用">
        <Demo>
          <Switch disabled aria-label="关闭态禁用" />
          <Switch disabled defaultChecked aria-label="开启态禁用" />
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="SwitchProps"
          extendsNote="继承 Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'>，ref 转发至 <button role='switch'>"
          rows={SWITCH_PROPS}
        />
        <A11yNotes
          items={[
            <>采用 <code>&lt;button type=&quot;button&quot; role=&quot;switch&quot;&gt;</code> 并实时更新 <code>aria-checked</code>，支持 <code>Space</code> 与 <code>Enter</code> 切换；单独使用时请传入 <code>aria-label</code>。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

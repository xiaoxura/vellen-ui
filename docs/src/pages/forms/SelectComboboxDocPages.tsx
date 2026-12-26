import { useState } from 'react'
import {
  Badge,
  Combobox,
  Field,
  Select,
  type ComboboxOption,
  type SelectOptionEntry,
} from 'vellen-ui'
import { PaletteIcon } from '../../../../src/core/icons'
import { A11yNotes, Demo, DocPage, DocSection, PropsTable, type PropRow } from '../../doc/DocKit'

const REGION_OPTIONS: readonly SelectOptionEntry[] = [
  {
    label: '国内节点',
    options: [
      { value: 'shanghai', label: '中国华东（上海）', description: '低延迟主区域' },
      { value: 'beijing', label: '中国华北（北京）', description: '异地备份区域' },
    ],
  },
  {
    label: '海外节点',
    options: [
      { value: 'singapore', label: '亚太地区（新加坡）', description: '东南亚加速接入' },
      { value: 'frankfurt', label: '欧洲中部（法兰克福）', description: '维护升级中', disabled: true },
    ],
  },
]

const SELECT_PROPS: PropRow[] = [
  {
    name: 'options',
    type: 'readonly (SelectOptionItem | SelectOptionGroup)[]',
    description: '选项或分组数组；也支持直接包裹原生 <option> 与 <optgroup> 子节点。',
  },
  {
    name: 'value',
    type: 'string | number | readonly string[]',
    description: '受控当前选中值。',
  },
  {
    name: 'defaultValue',
    type: 'string | number',
    description: '非受控初始选中值。',
  },
  {
    name: 'onValueChange',
    type: '(value: string) => void',
    description: '选中值变化回调，清空时回传空字符串 ""。',
  },
  {
    name: 'onChange',
    type: '(event: SelectChangeEvent) => void',
    description: '兼容原生表单库的合成变更事件回调。',
  },
  {
    name: 'placeholder',
    type: 'string',
    default: "'请选择'",
    description: '未选择时的占位文字。',
  },
  {
    name: 'size',
    type: "'xs' | 'sm' | 'md'",
    default: "'md'",
    description: '触发器高度档位（28 / 32 / 40px）。',
  },
  {
    name: 'leading',
    type: 'React.ReactNode',
    description: '触发按钮左侧前置图标或色点。',
  },
  {
    name: 'clearable',
    type: 'boolean',
    default: 'false',
    description: '有选中值时显示清空按钮。',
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
    description: '禁用选择器。',
  },
  {
    name: 'children',
    type: 'React.ReactNode',
    description: '支持直接书写原生 <option> 与 <optgroup> 作为数据源。',
  },
  {
    name: 'id',
    type: 'string',
    description: '关联 <Field htmlFor> 点击标题聚焦触发器。',
  },
  {
    name: 'name',
    type: 'string',
    default: "''",
    description: '表单字段名；非空时自动同步渲染同名 <input type="hidden"> 以支持原生 FormData 提交。',
  },
  {
    name: 'title',
    type: 'string',
    description: '触发按钮原生悬停提示文本。',
  },
  {
    name: 'className / menuClassName',
    type: 'string',
    description: '分别附加到触发按钮与下拉面板的自定义类名。',
  },
  {
    name: 'aria-label / aria-labelledby / aria-describedby',
    type: 'string',
    description: '无障碍名称与关联说明元素 ID。',
  },
  {
    name: 'data-testid',
    type: 'string',
    description: '测试定位标识。',
  },
]

const SELECT_OPTION_PROPS: PropRow[] = [
  { name: 'value', type: 'string', required: true, description: '选项唯一值。' },
  { name: 'label', type: 'string', required: true, description: '选项显示标题，同时支持键盘首字母快速定位。' },
  { name: 'description', type: 'React.ReactNode', description: '选项下方的补充说明。' },
  { name: 'disabled', type: 'boolean', default: 'false', description: '禁用该选项，键盘导航会自动跳过。' },
]

export function SelectDocPage() {
  const [region, setRegion] = useState('shanghai')
  const [timezone, setTimezone] = useState('utc+8')
  const [license, setLicense] = useState('mit')

  return (
    <DocPage
      title="Select 下拉选择"
      lead="从候选列表中选择一项。默认采用柔和无框填充，支持选项分组、双行说明、一键清空与原生 <option> 写法。"
    >
      <DocSection
        title="分组与说明"
        description="下拉菜单通过 Portal 挂载，贴近屏幕底边时会自动向上翻转展开。"
      >
        <Demo
          code={`<Select
  clearable
  leading={<PaletteIcon size={14} />}
  value={region}
  onValueChange={setRegion}
  options={REGION_OPTIONS}
/>`}
        >
          <div style={{ width: 320, maxWidth: '100%' }}>
            <Field label="服务地区" htmlFor="sel-region">
              <Select
                id="sel-region"
                clearable
                leading={<PaletteIcon size={14} />}
                value={region}
                onValueChange={setRegion}
                placeholder="请选择地区…"
                options={REGION_OPTIONS}
              />
            </Field>
          </div>
        </Demo>
      </DocSection>

      <DocSection
        title="尺寸"
        description="提供 xs、sm、md 三档高度，适配表头筛选、工具栏与常规表单。"
      >
        <Demo
          code={`<Select size="xs" defaultValue="utc+8" options={...} />
<Select size="sm" defaultValue="utc+8" options={...} />
<Select size="md" defaultValue="utc+8" options={...} />`}
        >
          {(['xs', 'sm', 'md'] as const).map((sz) => (
            <div key={sz} style={{ width: 200, maxWidth: '100%' }}>
              <Select
                size={sz}
                value={timezone}
                onValueChange={setTimezone}
                aria-label={`${sz} 尺寸时区选择`}
                options={[
                  { value: 'utc+8', label: `北京时间 (${sz})` },
                  { value: 'utc+9', label: `东京时间 (${sz})` },
                  { value: 'utc+0', label: `伦敦时间 (${sz})` },
                ]}
              />
            </div>
          ))}
        </Demo>
      </DocSection>

      <DocSection
        title="原生选项"
        description="迁移旧表单时无需改写数据结构，可直接包裹 <optgroup> 与 <option>。"
      >
        <Demo
          code={`<Select value={license} onValueChange={setLicense}>
  <optgroup label="宽松协议">
    <option value="mit">MIT License</option>
    <option value="apache-2">Apache License 2.0</option>
  </optgroup>
  <optgroup label="著佐权协议">
    <option value="gpl-3">GNU GPL v3.0</option>
  </optgroup>
</Select>`}
        >
          <div style={{ width: 260, maxWidth: '100%' }}>
            <Select value={license} onValueChange={setLicense} aria-label="开源协议">
              <optgroup label="宽松协议">
                <option value="mit">MIT License</option>
                <option value="apache-2">Apache License 2.0</option>
              </optgroup>
              <optgroup label="著佐权协议">
                <option value="gpl-3">GNU GPL v3.0</option>
              </optgroup>
            </Select>
          </div>
          <Badge variant="code">当前：{license.toUpperCase()}</Badge>
        </Demo>
      </DocSection>

      <DocSection title="错误与禁用">
        <Demo layout="block">
          <div className="u-grid-2">
            <Field label="必选项未选" error="请选择一项默认语言">
              <Select error placeholder="尚未选择语言" options={REGION_OPTIONS} />
            </Field>
            <Field label="禁用状态">
              <Select disabled value="shanghai" options={REGION_OPTIONS} />
            </Field>
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="SelectProps"
          extendsNote="继承 Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'value' | 'defaultValue' | 'onChange' | 'type'>，支持 ref 转发至触发器 <button>"
          rows={SELECT_PROPS}
        />
        <PropsTable title="SelectOptionItem（SelectOptionGroup 为 { label, disabled?, options }）" rows={SELECT_OPTION_PROPS} />
        <A11yNotes
          items={[
            <>遵循 WAI-ARIA Listbox 模式，支持 <code>ArrowUp</code> / <code>ArrowDown</code> / <code>Home</code> / <code>End</code> 移动、首字母快速定位与 <code>Enter</code> 确认。</>,
            <>浮层接入 <code>overlayStack</code>，在弹窗内展开下拉框时按 <code>Escape</code> 仅收起菜单。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

const TOPIC_OPTIONS: readonly ComboboxOption[] = [
  { value: 'design', label: '视觉设计', group: '设计', description: '色彩、圆角与排版规范' },
  { value: 'tokens', label: '设计令牌', group: '设计', description: '6 色调色板与自动派生' },
  { value: 'react', label: 'React 组件', group: '研发', description: '无障碍交互与受控状态' },
  { value: 'testing', label: '单元测试', group: '研发', description: 'Vitest 与键盘交互测试' },
  { value: 'docs', label: '使用文档', group: '内容', description: '示例舞台与属性说明' },
  { value: 'archive', label: '旧版归档', group: '内容', description: '历史版本只读记录', disabled: true },
]

const COMBOBOX_PROPS: PropRow[] = [
  {
    name: 'options',
    type: 'readonly ComboboxOption[]',
    required: true,
    description: '候选项列表，支持按 group 分组、双行说明与单项禁用。',
  },
  {
    name: 'value',
    type: 'string | string[]',
    description: '受控选中值（单选为 string，多选为 string[]）。',
  },
  {
    name: 'defaultValue',
    type: 'string | string[]',
    description: '非受控默认选中值。',
  },
  {
    name: 'onValueChange',
    type: '(value: string | string[]) => void',
    description: '选中项变化或清空时的回调。',
  },
  {
    name: 'multiple',
    type: 'boolean',
    default: 'false',
    description: '开启多选模式，已选项以可移除标签展示，支持退格键删除末项。',
  },
  {
    name: 'maxTagCount',
    type: 'number',
    description: '多选模式下最多展开显示的标签数，超出部分折叠为 "+N"。',
  },
  {
    name: 'clearable',
    type: 'boolean',
    default: 'false',
    description: '有选中项时显示一键清空按钮。',
  },
  {
    name: 'size',
    type: "'sm' | 'md'",
    default: "'md'",
    description: '尺寸档位（32 / 40px）。',
  },
  {
    name: 'error',
    type: 'boolean | string',
    description: '错误高亮状态，自动添加 aria-invalid="true"。',
  },
  {
    name: 'id',
    type: 'string',
    description: '绑定至内部搜索输入框，配合 <Field htmlFor> 点击标题即可聚焦。',
  },
  {
    name: 'placeholder',
    type: 'string',
    default: "'搜索并选择…'",
    description: '未选择时的搜索占位文字。',
  },
  {
    name: 'emptyText',
    type: 'string',
    default: "'无匹配选项'",
    description: '搜索无匹配结果时的提示文案。',
  },
  {
    name: 'disabled',
    type: 'boolean',
    default: 'false',
    description: '禁用组件交互。',
  },
  {
    name: 'className',
    type: 'string',
    description: '外层容器附加类名。',
  },
  {
    name: 'aria-label',
    type: 'string',
    default: "'可搜索选择框'",
    description: '内部搜索框的无障碍名称。',
  },
  {
    name: 'aria-labelledby',
    type: 'string',
    description: '关联外部标题元素的 ID。',
  },
]

const COMBOBOX_OPTION_PROPS: PropRow[] = [
  { name: 'value', type: 'string', required: true, description: '选项唯一标识值。' },
  { name: 'label', type: 'string', required: true, description: '选项标题，参与关键词搜索。' },
  { name: 'description', type: 'string', description: '选项补充说明，同样参与关键词匹配。' },
  { name: 'group', type: 'string', description: '分组名称，相同分组的选项会自动归并展示。' },
  { name: 'disabled', type: 'boolean', default: 'false', description: '禁用该候选项。' },
]

export function ComboboxDocPage() {
  const [owner, setOwner] = useState('lin')
  const [tags, setTags] = useState<string[]>(['design', 'react', 'docs'])
  const [compactTags, setCompactTags] = useState<string[]>(['design', 'tokens', 'react', 'testing'])

  return (
    <DocPage
      title="Combobox 搜索选择"
      lead="带关键词过滤的下拉选择框，可同时匹配标题与补充说明，支持单选、多选标签与超量折叠。"
    >
      <DocSection
        title="单选搜索"
        description="输入姓名或职责关键词即可即时筛选候选项。"
      >
        <Demo
          code={`<Combobox
  clearable
  value={owner}
  onValueChange={(v) => setOwner(v as string)}
  options={members}
/>`}
        >
          <div style={{ width: 340, maxWidth: '100%' }}>
            <Field label="项目负责人" htmlFor="cb-owner">
              <Combobox
                id="cb-owner"
                clearable
                value={owner}
                onValueChange={(v) => setOwner(v as string)}
                options={[
                  { value: 'lin', label: '林知微', description: '产品设计与交互体验' },
                  { value: 'zhou', label: '周明轩', description: '前端组件与无障碍测试' },
                  { value: 'chen', label: '陈思远', description: '文档站与主题配色' },
                ]}
              />
            </Field>
          </div>
        </Demo>
      </DocSection>

      <DocSection
        title="多选与折叠"
        description="开启 multiple 展示已选标签；设置 maxTagCount 可将超出数量的标签收敛为 +N，保持单行整洁。"
      >
        <Demo
          layout="block"
          code={`<Combobox multiple clearable options={TOPIC_OPTIONS} value={tags} onValueChange={...} />
<Combobox multiple clearable maxTagCount={2} options={TOPIC_OPTIONS} value={compactTags} onValueChange={...} />`}
        >
          <div className="u-grid-2">
            <Field label="多选平铺标签" htmlFor="cb-multi">
              <Combobox
                id="cb-multi"
                multiple
                clearable
                options={TOPIC_OPTIONS}
                value={tags}
                onValueChange={(v) => setTags(v as string[])}
                placeholder="搜索标签…"
              />
            </Field>
            <Field label="超出 2 项自动折叠 (maxTagCount=2)" htmlFor="cb-fold">
              <Combobox
                id="cb-fold"
                multiple
                clearable
                maxTagCount={2}
                options={TOPIC_OPTIONS}
                value={compactTags}
                onValueChange={(v) => setCompactTags(v as string[])}
                placeholder="搜索标签…"
              />
            </Field>
          </div>
        </Demo>
      </DocSection>

      <DocSection title="错误与禁用">
        <Demo layout="block">
          <div className="u-grid-2">
            <Field label="至少选择一项分类" error="请至少绑定 1 个文档标签">
              <Combobox
                multiple
                error
                options={TOPIC_OPTIONS}
                defaultValue={[]}
                placeholder="请选择标签…"
              />
            </Field>
            <Field label="禁用状态">
              <Combobox
                multiple
                disabled
                options={TOPIC_OPTIONS}
                defaultValue={['design', 'react']}
              />
            </Field>
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="ComboboxProps"
          extendsNote="继承 Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'defaultValue' | 'onChange' | 'size' | 'type'>，支持 ref 转发至内部搜索 <input>"
          rows={COMBOBOX_PROPS}
        />
        <PropsTable title="ComboboxOption" rows={COMBOBOX_OPTION_PROPS} />
        <A11yNotes
          items={[
            <>内部输入框声明 <code>role=&quot;combobox&quot;</code>，联动 <code>aria-expanded</code>、<code>aria-controls</code> 与多选列表的 <code>aria-multiselectable</code>。</>,
            <>支持 <code>ArrowDown</code> / <code>ArrowUp</code> 选择、<code>Enter</code> 切换勾选，搜索词为空时按 <code>Backspace</code> 可快捷移除末尾标签。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

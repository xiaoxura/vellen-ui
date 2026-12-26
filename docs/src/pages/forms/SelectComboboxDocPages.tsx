import { useState } from 'react'
import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  Combobox,
  Field,
  Segmented,
  Select,
  Switch,
  type ComboboxOption,
  type SelectOptionEntry,
  type SelectSize,
} from 'vellen-ui'
import { PaletteIcon } from '../../../../src/core/icons'
import { A11yNotes, Demo, DocPage, DocSection, PropsTable, type PropRow } from '../../doc/DocKit'

const DEPLOY_REGIONS: readonly SelectOptionEntry[] = [
  {
    label: '中国大陆可用区',
    options: [
      { value: 'cn-shanghai', label: '华东 2（上海）', description: '双活主集群 · P99 < 12ms' },
      { value: 'cn-beijing', label: '华北 2（北京）', description: '灾备冷备镜像区' },
    ],
  },
  {
    label: '亚太与国际节点',
    options: [
      { value: 'ap-singapore', label: '亚太东南 1（新加坡）', description: '国际边缘 BGP 接入' },
      { value: 'eu-frankfurt', label: '欧洲中部 1（法兰克福）', description: 'GDPR 合规隔离区（维护中）', disabled: true },
    ],
  },
]

const SELECT_PROPS: PropRow[] = [
  {
    name: 'options',
    type: 'readonly (SelectOptionItem | SelectOptionGroup)[]',
    description: '结构化选项或分组数组；也支持直接传入原生 <option> 与 <optgroup> JSX 子节点。',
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
    description: '简洁字符串值变更回调（清空时回传空字符串 ""）。',
  },
  {
    name: 'onChange',
    type: '(event: SelectChangeEvent) => void',
    description: '兼容原生表单库（如 target.value / target.name）的合成事件回调。',
  },
  {
    name: 'placeholder',
    type: 'string',
    default: "'请选择'",
    description: '未选中任何项时的占位文案。',
  },
  {
    name: 'size',
    type: "'xs' | 'sm' | 'md'",
    default: "'md'",
    description: '触发器高度尺寸档位。',
  },
  {
    name: 'leading',
    type: 'React.ReactNode',
    description: '触发按钮左侧前置图标或色点装饰。',
  },
  {
    name: 'clearable',
    type: 'boolean',
    default: 'false',
    description: '有选中值时在箭头左侧显示一键清空按钮，清空后返回未选态。',
  },
  {
    name: 'error',
    type: 'boolean | string',
    description: '校验失败视觉红框并向触发按钮注入 aria-invalid="true"。',
  },
  {
    name: 'disabled',
    type: 'boolean',
    default: 'false',
    description: '禁用触发器与浮层展开。',
  },
  {
    name: 'children',
    type: 'React.ReactNode',
    description: '渐进迁移友好：可直接书写 <option> / <optgroup> 作为选项数据源。',
  },
  {
    name: 'id',
    type: 'string',
    description: '用于联动 <Field htmlFor> 点击标签聚焦触发器。',
  },
  {
    name: 'name',
    type: 'string',
    default: "''",
    description: '表单字段名；非空时在触发器旁自动同步渲染 <input type="hidden" name={name} value={currentValue} disabled={disabled} /> 支持原生 FormData 提交（无 name 时不渲染隐藏域，disabled 时随 HTML 规范自动排除）。',
  },
  {
    name: 'title',
    type: 'string',
    description: '触发器按钮原生悬停提示文本。',
  },
  {
    name: 'className / menuClassName',
    type: 'string',
    description: '分别作用于触发器按钮与 Portal 下拉弹层面板的自定义类名。',
  },
  {
    name: 'aria-label / aria-labelledby / aria-describedby',
    type: 'string',
    description: '触发器的无障碍标签名称与校验说明关联 ID。',
  },
  {
    name: 'data-testid',
    type: 'string',
    description: '自动化测试定位标识（透传至触发器按钮）。',
  },
]

const SELECT_OPTION_PROPS: PropRow[] = [
  { name: 'value', type: 'string', required: true, description: '选项唯一值。' },
  { name: 'label', type: 'string', required: true, description: '选项主标题文案（同时参与键盘首字母快速检索）。' },
  { name: 'description', type: 'React.ReactNode', description: '双行下拉项的次级副说明文案。' },
  { name: 'disabled', type: 'boolean', default: 'false', description: '禁用该选项（键盘上下导航会自动跳过禁用项）。' },
]

export function SelectDocPage() {
  const [size, setSize] = useState<SelectSize>('md')
  const [clearable, setClearable] = useState(true)
  const [region, setRegion] = useState('cn-shanghai')
  const [license, setLicense] = useState('mit')

  return (
    <DocPage
      title="Select 下拉选择"
      subtitle="Select"
      lead="接入全局 overlayStack 的定制下拉选择器。支持分组列表、双行副说明（description）、前置图标、一键清空、视口边缘智能向上翻转以及原生 <option> JSX 无缝迁移。"
      importCode="import { Select } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/select.css"
    >
      <DocSection
        title="分组、双行副说明与一键清空"
        description="下拉弹层通过 Portal 挂载至 body，不受父容器 overflow: hidden 裁切，并在贴近屏幕底边时自动向上翻转展开。"
      >
        <Demo
          layout="col"
          controls={
            <div className="u-between" style={{ width: '100%' }}>
              <Segmented
                size="sm"
                aria-label="Select 尺寸"
                value={size}
                onChange={setSize}
                options={[
                  { value: 'xs', label: 'xs' },
                  { value: 'sm', label: 'sm' },
                  { value: 'md', label: 'md' },
                ]}
              />
              <div className="u-row" style={{ gap: 8 }}>
                <span className="u-label">允许清空 (clearable)</span>
                <Switch size="sm" checked={clearable} onCheckedChange={setClearable} />
              </div>
            </div>
          }
          code={`<Select
  size="${size}"
  clearable={${clearable}}
  leading={<PaletteIcon size={14} />}
  value={region}
  onValueChange={setRegion}
  options={DEPLOY_REGIONS}
/>`}
        >
          <div style={{ maxWidth: 'min(100%, 380px)' }}>
            <Field label="目标部署可用区" htmlFor="sel-region">
              <Select
                id="sel-region"
                size={size}
                clearable={clearable}
                leading={<PaletteIcon size={14} />}
                value={region}
                onValueChange={setRegion}
                placeholder="请选择部署集群…"
                options={DEPLOY_REGIONS}
              />
            </Field>
          </div>
        </Demo>
      </DocSection>

      <DocSection
        title="渐进迁移：直接包裹原生 <option> 与 <optgroup>"
        description="重构存量原生 <select> 代码时无需改写数据结构，直接将标签名替换为 <Select> 即可获得一致的纸墨弹层与键盘体验。"
      >
        <Demo
          code={`<Select value={license} onValueChange={setLicense}>
  <optgroup label="宽松开源协议">
    <option value="mit">MIT License</option>
    <option value="apache-2">Apache License 2.0</option>
  </optgroup>
  <optgroup label="传染性协议">
    <option value="gpl-3">GNU GPL v3.0</option>
  </optgroup>
</Select>`}
        >
          <div style={{ width: 280, maxWidth: '100%' }}>
            <Select value={license} onValueChange={setLicense} aria-label="开源许可证">
              <optgroup label="宽松开源协议">
                <option value="mit">MIT License</option>
                <option value="apache-2">Apache License 2.0</option>
              </optgroup>
              <optgroup label="强著佐权协议">
                <option value="gpl-3">GNU GPL v3.0</option>
              </optgroup>
            </Select>
          </div>
          <Badge variant="code">当前协议：{license.toUpperCase()}</Badge>
        </Demo>
      </DocSection>

      <DocSection title="校验报错与禁用边界">
        <Demo layout="block">
          <div className="u-grid-2">
            <Field label="必选校验未通过 (error)" error="发布前必须指定回滚快照存储桶">
              <Select error placeholder="尚未绑定快照存储桶" options={DEPLOY_REGIONS} />
            </Field>
            <Field label="只读锁定态 (disabled)">
              <Select disabled value="cn-shanghai" options={DEPLOY_REGIONS} />
            </Field>
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API 参考">
        <PropsTable
          title="SelectProps"
          extendsNote="继承 Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'value' | 'defaultValue' | 'onChange' | 'type'>，支持 ref 转发至触发器 <button>"
          rows={SELECT_PROPS}
        />
        <PropsTable title="SelectOptionItem（SelectOptionGroup 为 { label, disabled?, options }）" rows={SELECT_OPTION_PROPS} />
        <A11yNotes
          items={[
            <>触发器遵循 WAI-ARIA Listbox 模式（<code>aria-haspopup=&quot;listbox&quot;</code> + <code>aria-expanded</code>），展开后支持 <code>ArrowUp</code> / <code>ArrowDown</code> / <code>Home</code> / <code>End</code> 漫游、首字母连续键入检索（Typeahead），以及 <code>Enter</code> / <code>Space</code> 确认。</>,
            <>浮层注册于全局 <code>overlayStack</code>：在 <code>Dialog</code> 或 <code>Drawer</code> 内展开下拉菜单时按 <code>Escape</code> 仅收起菜单并归还焦点，绝不穿透关闭外层弹窗。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

const TECH_STACK_OPTIONS: readonly ComboboxOption[] = [
  { value: 'tokens', label: 'tokens.css', group: '基础层', description: '6 色调色板与 color-mix() 语义派生' },
  { value: 'motion', label: 'motion.css', group: '基础层', description: 'CSS linear() 物理弹簧与 --vl-ms' },
  { value: 'table', label: 'table.css', group: '高频数据组件', description: '排序、全选半选与骨架屏' },
  { value: 'select', label: 'select.css', group: '表单与选择器', description: '视口翻转下拉列表' },
  { value: 'combobox', label: 'combobox.css', group: '表单与选择器', description: '多选标签折叠搜索框' },
  { value: 'dialog', label: 'dialog.css', group: '浮层体系', description: 'overlayStack 模态对话框' },
  { value: 'legacy-ie', label: 'ie11-polyfill.css', group: '已废弃', description: '不再维护的旧版兼容层', disabled: true },
]

const COMBOBOX_PROPS: PropRow[] = [
  {
    name: 'options',
    type: 'readonly ComboboxOption[]',
    required: true,
    description: '候选项列表，支持按 group 分组、双行 description 副说明及单项禁用。',
  },
  {
    name: 'value',
    type: 'string | string[]',
    description: '受控选中值（单选为 string，开启 multiple 时为 string[]）。',
  },
  {
    name: 'defaultValue',
    type: 'string | string[]',
    description: '非受控默认选中值。',
  },
  {
    name: 'onValueChange',
    type: '(value: string | string[]) => void',
    description: '选中项新增、移除或一键清空时的回调。',
  },
  {
    name: 'multiple',
    type: 'boolean',
    default: 'false',
    description: '开启多选胶囊模式；选中项以可移除 Tag 渲染在搜索框内，并支持 Backspace 快捷退格移除。',
  },
  {
    name: 'maxTagCount',
    type: 'number',
    description: '多选模式下最多展开显示的 Tag 数量，超出项自动折叠为 "+N" 计数徽章，保持单行高度整洁。',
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
    description: '控件基准尺寸。',
  },
  {
    name: 'error',
    type: 'boolean | string',
    description: '校验错误态描边并注入 aria-invalid="true"。',
  },
  {
    name: 'id',
    type: 'string',
    description: '绑定至内部搜索 <input>，实现点击 <Field htmlFor> 标签直接聚焦并展开面板。',
  },
  {
    name: 'placeholder',
    type: 'string',
    default: "'搜索并选择…'",
    description: '未选择时的搜索占位提示。',
  },
  {
    name: 'emptyText',
    type: 'string',
    default: "'无匹配选项'",
    description: '关键词过滤无结果时的空状态提示文案。',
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
    description: '附加到外层 .vl-combobox 容器的自定义类名。',
  },
  {
    name: 'aria-label',
    type: 'string',
    default: "'可搜索选择框'",
    description: '内部 role="combobox" 搜索输入框的无障碍名称。',
  },
  {
    name: 'aria-labelledby',
    type: 'string',
    description: '关联外部标签元素的 DOM ID。',
  },
]

const COMBOBOX_OPTION_PROPS: PropRow[] = [
  { name: 'value', type: 'string', required: true, description: '选项唯一标识值。' },
  { name: 'label', type: 'string', required: true, description: '显示标签文本（同时匹配关键词过滤）。' },
  { name: 'description', type: 'string', description: '选项次行说明（同样参与模糊搜索匹配）。' },
  { name: 'group', type: 'string', description: '所属分组标题；相同 group 的选项自动归并渲染分组头。' },
  { name: 'disabled', type: 'boolean', default: 'false', description: '禁用该候选项。' },
]

export function ComboboxDocPage() {
  const [bundles, setBundles] = useState<string[]>(['tokens', 'motion', 'table', 'combobox'])
  const [owner, setOwner] = useState('lin')
  const [collapseTags, setCollapseTags] = useState(true)

  return (
    <DocPage
      title="Combobox 搜索选择"
      subtitle="Combobox"
      lead="融合即时关键词过滤、分组副说明与多选 Tag 胶囊的高效检索选择器。支持通过 maxTagCount 将超量多选项收敛为紧凑的 +N 计数胶囊。"
      importCode="import { Combobox } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/combobox.css"
    >
      <DocSection
        title="多选标签折叠（maxTagCount）与分组检索"
        description="输入『弹簧』、『排序』或『table』即可同时检索标题与副说明文案；开启 maxTagCount={2} 防止多选撑爆工具栏高度。"
      >
        <Demo
          layout="block"
          controls={
            <div className="u-between" style={{ width: '100%' }}>
              <span className="u-label">已选 {bundles.length} 个按需 CSS 分包</span>
              <div className="u-row" style={{ gap: 8 }}>
                <span className="u-label">启用 maxTagCount=2 折叠</span>
                <Switch size="sm" checked={collapseTags} onCheckedChange={setCollapseTags} />
              </div>
            </div>
          }
          code={`<Combobox
  id="bundle-picker"
  multiple
  clearable
  maxTagCount={${collapseTags ? '2' : 'undefined'}}
  options={TECH_STACK_OPTIONS}
  value={bundles}
  onValueChange={(v) => setBundles(v as string[])}
/>`}
        >
          <Card style={{ maxWidth: 'min(100%, 540px)' }}>
            <CardHeader>
              <strong>按需样式打包器（CSS Bundle Picker）</strong>
            </CardHeader>
            <CardContent className="u-stack">
              <Field
                label="勾选需打入子应用的组件样式"
                htmlFor="demo-cb-bundles"
                hint="点击此标签可直接聚焦搜索框"
              >
                <Combobox
                  id="demo-cb-bundles"
                  multiple
                  clearable
                  maxTagCount={collapseTags ? 2 : undefined}
                  options={TECH_STACK_OPTIONS}
                  value={bundles}
                  onValueChange={(v) => setBundles(v as string[])}
                  placeholder="输入组件名或特性检索…"
                />
              </Field>

              <Field label="构建产物负责人（单选可清空）" htmlFor="demo-cb-owner">
                <Combobox
                  id="demo-cb-owner"
                  clearable
                  value={owner}
                  onValueChange={(v) => setOwner(v as string)}
                  options={[
                    { value: 'lin', label: '林知微 (@linzhiwei)', description: '设计系统与核心令牌架构' },
                    { value: 'zhou', label: '周明轩 (@zhoumx)', description: '无障碍与 overlayStack 维护' },
                    { value: 'chen', label: '陈思远 (@chensy)', description: '构建流水线与发布签名' },
                  ]}
                />
              </Field>
            </CardContent>
          </Card>
        </Demo>
      </DocSection>

      <DocSection title="空检索结果、错误校验与禁用边界">
        <Demo layout="block">
          <div className="u-grid-2">
            <Field label="至少绑定一项告警通道 (error)" error="生产级服务必须指定至少 1 个值班通知组">
              <Combobox
                multiple
                error
                options={TECH_STACK_OPTIONS}
                defaultValue={[]}
                placeholder="尚未选择通知组…"
              />
            </Field>
            <Field label="归档项目锁定态 (disabled)">
              <Combobox
                multiple
                disabled
                options={TECH_STACK_OPTIONS}
                defaultValue={['tokens', 'table']}
              />
            </Field>
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API 参考">
        <PropsTable
          title="ComboboxProps"
          extendsNote="继承 Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'defaultValue' | 'onChange' | 'size' | 'type'>，支持 ref 转发至内部搜索 <input>"
          rows={COMBOBOX_PROPS}
        />
        <PropsTable title="ComboboxOption" rows={COMBOBOX_OPTION_PROPS} />
        <A11yNotes
          items={[
            <>内部输入框遵循 WAI-ARIA 1.2 <code>role=&quot;combobox&quot;</code> 规范，实时联动 <code>aria-expanded</code>、<code>aria-controls</code> 以及多选列表框的 <code>aria-multiselectable</code>。</>,
            <>支持 <code>ArrowDown</code> / <code>ArrowUp</code> 跳过禁用项高亮候选列表，<code>Enter</code> 切换选中状态，多选输入框为空时按 <code>Backspace</code> 快捷移除末尾已选标签，按 <code>Escape</code> 仅收起候选浮层。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

import { useState } from 'react'
import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  Checkbox,
  Divider,
  Group,
  RadioGroup,
  Row,
  Segmented,
  Switch,
  type RadioGroupVariant,
  type SwitchSize,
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
    description: '半选混合态：自动同步底层 DOM input.indeterminate = true 与 aria-checked="mixed"，并以弹簧显现短横线 MinusIcon。',
  },
  {
    name: 'onCheckedChange',
    type: '(checked: boolean) => void',
    description: '简化的布尔值状态回调。',
  },
  {
    name: 'onChange',
    type: 'React.ChangeEventHandler<HTMLInputElement>',
    description: '标准原生 Change 事件处理器。',
  },
  {
    name: 'label',
    type: 'React.ReactNode',
    description: '复选框右侧主文案标签。',
  },
  {
    name: 'description',
    type: 'React.ReactNode',
    description: '主标签下方的辅助解释文案。',
  },
  {
    name: 'disabled',
    type: 'boolean',
    default: 'false',
    description: '禁用点击与键盘空格切换。',
  },
]

const PERMISSION_SCOPES = [
  { id: 'repo:read', label: '读取仓库与提交图谱 (repo:read)', desc: '允许克隆只读镜像与拉取 Release 元数据' },
  { id: 'pkg:write', label: '推送签名制品包 (pkg:write)', desc: '允许向私有 npm / 容器镜像仓上传新版本' },
  { id: 'audit:export', label: '导出安全审计流水 (audit:export)', desc: '按月打包 JSONL 操作日志' },
]

export function CheckboxDocPage() {
  const [selected, setSelected] = useState<string[]>(['repo:read', 'pkg:write'])

  const allChecked = selected.length === PERMISSION_SCOPES.length
  const isIndeterminate = selected.length > 0 && !allChecked

  const toggleAll = () => {
    setSelected(allChecked ? [] : PERMISSION_SCOPES.map((s) => s.id))
  }

  const toggleOne = (id: string, next: boolean) => {
    setSelected((prev) => (next ? [...prev, id] : prev.filter((k) => k !== id)))
  }

  return (
    <DocPage
      title="Checkbox 复选框"
      subtitle="Checkbox"
      lead="用于多项独立开关或树形权限批量勾选的复选控件。完整支持原生 indeterminate 半选态与双行副说明排版，对勾与短横线切换均由 spring-snappy 物理曲线驱动。"
      importCode="import { Checkbox } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/selection.css"
    >
      <DocSection
        title="全选 / 半选（indeterminate）权限树实测"
        description="取消任意一项子权限即可触发父级复选框的半选短横线状态（aria-checked='mixed'）。"
      >
        <Demo
          layout="block"
          code={`<Checkbox
  checked={allChecked}
  indeterminate={isIndeterminate}
  onCheckedChange={toggleAll}
  label="授予全部 CI 流水线令牌权限"
/>`}
        >
          <Card style={{ maxWidth: 'min(100%, 520px)' }}>
            <CardHeader>
              <div className="u-between">
                <Checkbox
                  checked={allChecked}
                  indeterminate={isIndeterminate}
                  onCheckedChange={toggleAll}
                  label={<strong>授予全部 CI 流水线令牌权限</strong>}
                />
                <Badge variant="code">
                  {selected.length} / {PERMISSION_SCOPES.length}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="u-stack">
              {PERMISSION_SCOPES.map((item) => (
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

      <DocSection title="禁用与混合边界状态">
        <Demo>
          <Checkbox disabled label="未勾选禁用" />
          <Checkbox disabled defaultChecked label="已勾选锁定（系统必选）" />
          <Checkbox disabled indeterminate label="半选态锁定" />
        </Demo>
      </DocSection>

      <DocSection title="API 参考">
        <PropsTable
          title="CheckboxProps"
          extendsNote="继承 Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange'>，ref 转发至底层 <input>"
          rows={CHECKBOX_PROPS}
        />
        <A11yNotes
          items={[
            <>整个可视区域由语义化 <code>&lt;label&gt;</code> 包裹隐藏式原生 <code>&lt;input type=&quot;checkbox&quot;&gt;</code>，点击说明副文本同样可触发勾选，键盘 <code>Space</code> 切换状态。</>,
            <>开启 <code>indeterminate</code> 时，既通过 ref 回调同步 DOM 属性 <code>node.indeterminate = true</code>，又显式写入 <code>aria-checked=&quot;mixed&quot;</code>。</>,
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
    description: '单选项数组，每项支持 value、label、description 与 disabled。',
  },
  {
    name: 'value',
    type: 'T',
    description: '受控当前选中项的 value。',
  },
  {
    name: 'defaultValue',
    type: 'T',
    description: '非受控默认选中值（未传时默认取第一个非禁用项）。',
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
    description: '视觉形态：常规单选列表（default）或带 1px 纸面描边与选中强调边框的卡片单选组（card）。',
  },
  {
    name: 'orientation',
    type: "'column' | 'row'",
    default: "'column'",
    description: '排列方向：垂直列表或水平并排。',
  },
  {
    name: 'disabled',
    type: 'boolean',
    default: 'false',
    description: '整组禁用（自动同步 aria-disabled 并锁定所有子单选项）。',
  },
  {
    name: 'name',
    type: 'string',
    description: '原生 radio group name（不传时通过 useId 自动生成唯一隔离组名）。',
  },
  {
    name: 'className',
    type: 'string',
    description: '附加到外层 role="radiogroup" 容器的类名。',
  },
  {
    name: 'aria-label / aria-labelledby',
    type: 'string',
    description: '单选组的无障碍分组名称。',
  },
]

const RADIO_OPTION_PROPS: PropRow[] = [
  { name: 'value', type: 'T (string)', required: true, description: '单选项唯一值。' },
  { name: 'label', type: 'React.ReactNode', required: true, description: '选项主文案（支持嵌入 Badge 等富节点）。' },
  { name: 'description', type: 'React.ReactNode', description: '选项副说明文案。' },
  { name: 'disabled', type: 'boolean', default: 'false', description: '单独禁用该选项。' },
]

export function RadioGroupDocPage() {
  const [variant, setVariant] = useState<RadioGroupVariant>('card')
  const [orientation, setOrientation] = useState<'column' | 'row'>('column')
  const [tier, setTier] = useState('edge-pro')

  return (
    <DocPage
      title="RadioGroup 单选组"
      subtitle="RadioGroup"
      lead="在互斥方案中做出唯一抉择。除了轻巧的常规单选点，升级后的 variant='card' 卡片变体专为算力规格、发版策略、账单周期等带副说明的方案对比场景而生。"
      importCode="import { RadioGroup } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/selection.css"
    >
      <DocSection
        title="卡片式单选组（variant='card'）与朝向切换"
        description="选中卡片会自动切换为 --vl-accent 描边与柔和的 --vl-accent-soft 底色渲染。"
      >
        <Demo
          layout="block"
          controls={
            <div className="u-between" style={{ width: '100%' }}>
              <Segmented
                size="sm"
                aria-label="RadioGroup 变体"
                value={variant}
                onChange={setVariant}
                options={[
                  { value: 'card', label: '卡片式 card' },
                  { value: 'default', label: '常规式 default' },
                ]}
              />
              <Segmented
                size="sm"
                aria-label="排列朝向"
                value={orientation}
                onChange={setOrientation}
                options={[
                  { value: 'column', label: '垂直 column' },
                  { value: 'row', label: '水平 row' },
                ]}
              />
            </div>
          }
          code={`<RadioGroup
  variant="${variant}"
  orientation="${orientation}"
  value={tier}
  onValueChange={setTier}
  options={[
    { value: 'shared', label: '共享轻量实例 · 2 vCPU', description: '适合开发联调与静态文档预览' },
    { value: 'edge-pro', label: '独享计算节点 · 8 vCPU', description: 'NVMe 本地盘 + 零冷启动快照' },
    { value: 'bare-metal', label: '裸金属物理机（售罄）', description: '整机独占 NUMA 拓扑', disabled: true },
  ]}
/>`}
        >
          <div style={{ maxWidth: orientation === 'column' ? 'min(100%, 500px)' : '100%' }}>
            <RadioGroup
              aria-label="部署实例规格"
              variant={variant}
              orientation={orientation}
              value={tier}
              onValueChange={setTier}
              options={[
                {
                  value: 'shared',
                  label: '共享轻量实例 · 2 vCPU / 4 GB',
                  description: '适合开发联调与按需预览构建环境',
                },
                {
                  value: 'edge-pro',
                  label: (
                    <span className="u-row" style={{ gap: 8 }}>
                      <span>独享计算节点 · 8 vCPU / 16 GB</span>
                      <Badge size="sm" variant="accent">推荐</Badge>
                    </span>
                  ),
                  description: 'NVMe 本地高速缓存 + 跨可用区热备切换',
                },
                {
                  value: 'bare-metal',
                  label: '裸金属专属主机 · 64 vCPU（当前可用区已满）',
                  description: '整机独占物理网卡与 NUMA 绑核',
                  disabled: true,
                },
              ]}
            />
          </div>
        </Demo>
      </DocSection>

      <DocSection title="整组禁用边界（disabled）">
        <Demo layout="block">
          <div style={{ maxWidth: 'min(100%, 460px)' }}>
            <RadioGroup
              aria-label="锁定的加密算法"
              variant="card"
              disabled
              defaultValue="ed25519"
              options={[
                { value: 'ed25519', label: 'Ed25519 椭圆曲线签名（合规策略强制锁定）', description: '64 字节紧凑签名，抗侧信道计时攻击' },
                { value: 'rsa4096', label: 'RSA-4096 传统密钥对', description: '兼容遗留硬件 HSM 模块' },
              ]}
            />
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API 参考">
        <PropsTable
          title="RadioGroupProps<T>"
          extendsNote="继承 Omit<React.HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange'>，支持 ref 转发至 role='radiogroup' 容器 <div>"
          rows={RADIO_GROUP_PROPS}
        />
        <PropsTable title="RadioOption<T>" rows={RADIO_OPTION_PROPS} />
        <A11yNotes
          items={[
            <>基于同 <code>name</code> 的原生 <code>&lt;input type=&quot;radio&quot;&gt;</code> 构建，天然具备浏览器标准键盘交互：<code>Tab</code> 进入当前选中项，方向键 <code>ArrowUp/Down/Left/Right</code> 循环切换并自动跳过禁用项。</>,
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
    description: '开关切换回调。',
  },
  {
    name: 'size',
    type: "'sm' | 'md' | 'lg'",
    default: "'md'",
    description: '滑块轨道尺寸档位。',
  },
  {
    name: 'disabled',
    type: 'boolean',
    default: 'false',
    description: '禁用开关。',
  },
]

export function SwitchDocPage() {
  const [size, setSize] = useState<SwitchSize>('md')
  const [sourcemap, setSourcemap] = useState(true)
  const [brotli, setBrotli] = useState(true)
  const [canary, setCanary] = useState(false)

  return (
    <DocPage
      title="Switch 开关"
      subtitle="Switch"
      lead="立即生效的二元状态拨杆（无需点击底部『保存』按钮的场景首选）。圆润滑块采用 --vl-spring 曲线驱动，带有克制的 ~3% 物理惯性微过冲。"
      importCode="import { Switch } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/switch.css"
    >
      <DocSection
        title="三档尺寸与弹簧滑块手感"
        description="支持 sm / md / lg 三档规格，适配行内密集表格、标准设置列表与移动端大触控区。"
      >
        <Demo
          controls={
            <Segmented
              size="sm"
              aria-label="Switch 尺寸"
              value={size}
              onChange={setSize}
              options={[
                { value: 'sm', label: 'sm' },
                { value: 'md', label: 'md' },
                { value: 'lg', label: 'lg' },
              ]}
            />
          }
          code={`<Switch size="${size}" defaultChecked aria-label="开启实时构建" />`}
        >
          <Switch size="sm" defaultChecked aria-label="小号开关" />
          <Switch size="md" defaultChecked aria-label="中号开关" />
          <Switch size="lg" defaultChecked aria-label="大号开关" />
          <Divider orientation="vertical" style={{ height: 22 }} />
          <span className="u-label">当前演示尺寸 ({size})：</span>
          <Switch size={size} checked={sourcemap} onCheckedChange={setSourcemap} aria-label="动态开关" />
        </Demo>
      </DocSection>

      <DocSection
        title="真实业务组合：搭配 Group & Row 构建设置面板"
        description="点击整行或右侧拨杆均可联动切换，清晰承载配置说明。"
      >
        <Demo layout="block">
          <div style={{ maxWidth: 'min(100%, 520px)' }}>
            <Group>
              <Row
                label="上传私有 SourceMap 映射表"
                description="仅用于内部错误堆栈还原，不向公网静态 CDN 暴露 .map 文件"
                control={<Switch checked={sourcemap} onCheckedChange={setSourcemap} aria-label="上传私有 SourceMap" />}
                onClick={() => setSourcemap((v) => !v)}
              />
              <Row
                label="启用 Brotli 11 级预压缩"
                description="构建阶段预先生成 .br 产物，平均再缩减 18% 样式与脚本体积"
                control={<Switch checked={brotli} onCheckedChange={setBrotli} aria-label="Brotli 预压缩" />}
                onClick={() => setBrotli((v) => !v)}
              />
              <Row
                label="允许 5% 边缘节点灰度引流"
                description="向带 X-Canary: 1 请求头的内测流量返回最新候选构建"
                control={<Switch checked={canary} onCheckedChange={setCanary} aria-label="边缘节点灰度" />}
                onClick={() => setCanary((v) => !v)}
              />
            </Group>
          </div>
        </Demo>
      </DocSection>

      <DocSection title="禁用边界状态">
        <Demo>
          <Switch disabled aria-label="关闭禁用" />
          <Switch disabled defaultChecked aria-label="开启禁用" />
        </Demo>
      </DocSection>

      <DocSection title="API 参考">
        <PropsTable
          title="SwitchProps"
          extendsNote="继承 Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'>，ref 转发至 <button role='switch'>"
          rows={SWITCH_PROPS}
        />
        <A11yNotes
          items={[
            <>使用语义化 <code>&lt;button type=&quot;button&quot; role=&quot;switch&quot;&gt;</code> 并实时维护 <code>aria-checked</code>，支持 <code>Space</code> 与 <code>Enter</code> 键盘切换；单独使用时请传入 <code>aria-label</code> 或 <code>aria-labelledby</code>。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

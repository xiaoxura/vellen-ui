import { useState } from 'react'
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  Field,
  Input,
  NumberInput,
  Segmented,
  Select,
  Switch,
  type ButtonSize,
  type ButtonStatus,
  type ButtonVariant,
  toast,
} from 'vellen-ui'
import { CheckIcon, CopyIcon, SearchIcon, UploadCloudIcon } from '../../../../src/core/icons'
import { A11yNotes, Demo, DocPage, DocSection, PropsTable, type PropRow } from '../../doc/DocKit'

const BUTTON_PROPS: PropRow[] = [
  {
    name: 'variant',
    type: "'primary' | 'accent' | 'secondary' | 'outline' | 'ghost' | 'subtle' | 'danger'",
    default: "'primary'",
    description: '视觉层级变体：深墨主按钮、品牌色强调、无框浅灰次按钮、描边、幽灵无底、柔强调与危险警示。',
  },
  {
    name: 'size',
    type: "'xs' | 'sm' | 'md' | 'lg' | 'icon'",
    default: "'md'",
    description: '按钮尺寸档位（随全局 comfortable / compact 密度自动同步高度与圆角）；icon 为正方图标按钮。',
  },
  {
    name: 'pill',
    type: 'boolean',
    default: 'false',
    description: '是否渲染为全圆角胶囊按钮（9999px）。',
  },
  {
    name: 'loading',
    type: 'boolean',
    default: 'false',
    description: '加载态简写；自动挂载 aria-busy="true" 并拦截重复点击。',
  },
  {
    name: 'status',
    type: "'idle' | 'loading' | 'success' | 'error'",
    description: '显式过程态变形：idle 文案向上滑出，loading 旋转环 / success 对勾描边 / error 抖动状态平滑滑入。',
  },
  {
    name: 'statusText',
    type: 'string',
    description: '处于 loading / success / error 过程态时紧随状态图标显示的说明文案。',
  },
  {
    name: 'leading',
    type: 'React.ReactNode',
    description: '主文案左侧前置图标或装饰节点。',
  },
  {
    name: 'trailing',
    type: 'React.ReactNode',
    description: '主文案右侧后置图标、箭头或快捷键胶囊。',
  },
  {
    name: 'block',
    type: 'boolean',
    default: 'false',
    description: '是否撑满父容器 100% 宽度。',
  },
  {
    name: 'disabled',
    type: 'boolean',
    default: 'false',
    description: '禁用按钮（链接模式下同步写入 aria-disabled 并阻止跳转）。',
  },
  {
    name: 'type',
    type: "'button' | 'submit' | 'reset'",
    default: "'button'",
    description: '原生 button 类型；默认显式设为 "button"，避免在 <form> 内意外触发刷新提交。',
  },
  {
    name: 'href',
    type: 'string',
    description: '传入后自动切换底层标签为语义化 <a> 锚点，保持与按钮完全一致的视觉与弹簧按压反馈。',
  },
  {
    name: 'target',
    type: 'string',
    description: '链接模式（传入 href 时）的窗口打开目标，如 "_blank"。',
  },
  {
    name: 'rel',
    type: 'string',
    description: '链接模式的关系属性，如 "noopener noreferrer"。',
  },
]

export function ButtonDocPage() {
  const [variant, setVariant] = useState<ButtonVariant>('primary')
  const [size, setSize] = useState<ButtonSize>('md')
  const [deployStatus, setDeployStatus] = useState<ButtonStatus>('idle')
  const [failStatus, setFailStatus] = useState<ButtonStatus>('idle')

  const triggerDeploy = () => {
    if (deployStatus !== 'idle') return
    setDeployStatus('loading')
    window.setTimeout(() => {
      setDeployStatus('success')
      window.setTimeout(() => setDeployStatus('idle'), 1800)
    }, 900)
  }

  const triggerFail = () => {
    if (failStatus !== 'idle') return
    setFailStatus('loading')
    window.setTimeout(() => {
      setFailStatus('error')
      window.setTimeout(() => setFailStatus('idle'), 1800)
    }, 800)
  }

  return (
    <DocPage
      title="Button 按钮"
      subtitle="Button"
      lead="触发即时动作或语义跳转的核心控件。内置 6 种纸墨视觉层级、5 档几何尺寸、基于 spring-snappy 的微按压回弹，以及无需外部状态库即可完成的『加载 → 对勾落笔 / 失败轻抖』原位过程态变形。"
      importCode="import { Button } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/button.css"
    >
      <DocSection
        title="交互概览与视觉层级"
        description="通过顶部控制栏切换 6 种变体与尺寸档位，感受不同表面底色上的边界清晰度。"
      >
        <Demo
          controls={
            <div className="u-between" style={{ width: '100%' }}>
              <Segmented
                size="sm"
                aria-label="按钮变体"
                value={variant}
                onChange={setVariant}
                options={[
                  { value: 'primary', label: 'primary' },
                  { value: 'secondary', label: 'secondary' },
                  { value: 'outline', label: 'outline' },
                  { value: 'subtle', label: 'subtle' },
                  { value: 'ghost', label: 'ghost' },
                  { value: 'danger', label: 'danger' },
                ]}
              />
              <Segmented
                size="sm"
                aria-label="按钮尺寸"
                value={size}
                onChange={setSize}
                options={[
                  { value: 'xs', label: 'xs' },
                  { value: 'sm', label: 'sm' },
                  { value: 'md', label: 'md' },
                  { value: 'lg', label: 'lg' },
                ]}
              />
            </div>
          }
          code={`<Button variant="${variant}" size="${size}">执行构建任务</Button>
<Button variant="secondary" leading={<UploadCloudIcon size={15} />}>上传签名包</Button>
<Button variant="outline" size="icon" aria-label="复制指纹"><CopyIcon size={14} /></Button>`}
        >
          <Button variant={variant} size={size}>
            执行构建任务
          </Button>
          <Button variant="secondary" size={size} leading={<UploadCloudIcon size={15} />}>
            上传签名包
          </Button>
          <Button variant="outline" size="icon" aria-label="复制指纹" onClick={() => toast.success('已复制指纹')}>
            <CopyIcon size={14} />
          </Button>
          <Button variant="ghost" size={size} href="#/docs/field">
            锚点链接模式 (href)
          </Button>
        </Demo>
      </DocSection>

      <DocSection
        title="过程态原位变形（Status Morphing）"
        description="异步提交无需跳出突兀遮罩：传入 status 与 statusText 后，按钮保持宽度稳定，原位完成旋转等待、对勾描边或错误抖动反馈。"
      >
        <Demo
          code={`<Button
  variant="primary"
  status={deployStatus}
  statusText={deployStatus === 'loading' ? '正在校验签名…' : '已签发上线'}
  onClick={triggerDeploy}
>
  签发生产版本
</Button>`}
        >
          <Button
            variant="primary"
            status={deployStatus}
            statusText={
              deployStatus === 'loading'
                ? '正在校验签名…'
                : deployStatus === 'success'
                  ? '已签发 v0.4.2'
                  : undefined
            }
            onClick={triggerDeploy}
          >
            签发生产版本（体验成功态）
          </Button>

          <Button
            variant="outline"
            status={failStatus}
            statusText={
              failStatus === 'loading'
                ? '连通性探测中…'
                : failStatus === 'error'
                  ? '网关握手超时'
                  : undefined
            }
            onClick={triggerFail}
          >
            探测上游网关（体验失败抖动）
          </Button>
        </Demo>
      </DocSection>

      <DocSection
        title="真实业务组合：制品库发布操作栏"
        description="在卡片底部操作栏中组合幽灵取消、描边预检与主强调提交按钮，区分明确的主次动线。"
      >
        <Demo layout="block">
          <Card style={{ maxWidth: 'min(100%, 540px)' }}>
            <CardHeader>
              <div className="u-between">
                <strong>发布桌面端安装包 v2.8.0-rc.3</strong>
                <Badge variant="verified">SHA-256 已就绪</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <span className="u-muted">
                目标渠道：macOS Universal (.dmg) 与 Linux AppImage，预计分发边缘节点同步耗时 18 秒。
              </span>
            </CardContent>
            <CardFooter className="u-between">
              <Button size="sm" variant="danger" onClick={() => toast.warning('已撤回候选构建')}>
                废弃候选包
              </Button>
              <div className="u-row" style={{ gap: 8 }}>
                <Button size="sm" variant="ghost">
                  保存草稿
                </Button>
                <Button size="sm" variant="outline" leading={<SearchIcon size={13} />}>
                  差异预检
                </Button>
                <Button size="sm" variant="primary" leading={<CheckIcon size={13} />}>
                  正式推送至 CDN
                </Button>
              </div>
            </CardFooter>
          </Card>
        </Demo>
      </DocSection>

      <DocSection
        title="边界与禁用状态"
        description="覆盖 disabled、loading 防连点、block 通栏撑满与链接禁用拦截。"
      >
        <Demo layout="col">
          <div className="u-row">
            <Button disabled>主按钮禁用</Button>
            <Button variant="secondary" disabled>
              次级禁用
            </Button>
            <Button variant="danger" loading>
              删除执行中 (loading)
            </Button>
            <Button variant="outline" href="#/docs/button" disabled>
              禁用态锚点链接
            </Button>
          </div>
          <div style={{ maxWidth: 'min(100%, 340px)' }}>
            <Button block variant="subtle">
              通栏操作按钮 (block)
            </Button>
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API 参考">
        <PropsTable
          title="ButtonProps"
          extendsNote="继承 React.ButtonHTMLAttributes<HTMLButtonElement>，支持 ref 转发至 <button> 或 <a>"
          rows={BUTTON_PROPS}
        />
        <A11yNotes
          items={[
            <>默认显式声明 <code>type=&quot;button&quot;</code>，防止置于原生 <code>&lt;form&gt;</code> 内时意外触发表单刷新提交。</>,
            <>当处于 <code>loading</code> 或 <code>status=&quot;loading&quot;</code> 时自动设置 <code>aria-busy=&quot;true&quot;</code> 并屏蔽点击与键盘重入；仅含图标的 <code>size=&quot;icon&quot;</code> 按钮请务必传入 <code>aria-label</code>。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

const FIELD_PROPS: PropRow[] = [
  {
    name: 'label',
    type: 'React.ReactNode',
    description: '表单项主标签文本；配合 htmlFor 点击可直接聚焦对应输入控件。',
  },
  {
    name: 'htmlFor',
    type: 'string',
    description: '关联底层表单控件（Input / Select / Combobox / NumberInput / DatePicker）的 DOM id。',
  },
  {
    name: 'required',
    type: 'boolean',
    default: 'false',
    description: '是否在标签右侧渲染高辨识度必填星号标记（aria-hidden="true"）。',
  },
  {
    name: 'hint',
    type: 'React.ReactNode',
    description: '标签栏右侧轻量辅助提示（如格式约束、"选填" 或配额说明）。',
  },
  {
    name: 'description',
    type: 'React.ReactNode',
    description: '控件下方的说明文案；当 error 出现时自动让位于错误提示，避免版面跳动。',
  },
  {
    name: 'error',
    type: 'React.ReactNode',
    description: '校验失败信息；渲染 role="alert" 的危险色提示文本。',
  },
  {
    name: 'orientation',
    type: "'vertical' | 'horizontal'",
    default: "'vertical'",
    description: '布局朝向：常规纵向堆叠表单（vertical）或左右对齐的紧凑配置面板（horizontal）。',
  },
  {
    name: 'children',
    type: 'React.ReactNode',
    required: true,
    description: '包裹的单个或组合表单输入控件。',
  },
  {
    name: 'className',
    type: 'string',
    description: '附加到外层 .vl-field 容器的自定义类名。',
  },
]

export function FieldDocPage() {
  const [orientation, setOrientation] = useState<'vertical' | 'horizontal'>('vertical')
  const [slug, setSlug] = useState('Invalid Space!')
  const [region, setRegion] = useState('cn-shanghai')
  const [timeoutSec, setTimeoutSec] = useState(30)
  const [strictTls, setStrictTls] = useState(true)

  const slugError = /^[a-z0-9-]+$/.test(slug)
    ? undefined
    : '工作区标识仅允许小写字母、数字与连字符（-）'

  return (
    <DocPage
      title="Field 表单项"
      subtitle="Field"
      lead="为任意输入控件提供统一的标签、必填星号、右上角补充提示、底部说明与 role='alert' 校验报错容器。支持纵向标准表单与横向配置面板两种排版模式。"
      importCode="import { Field } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/field.css"
    >
      <DocSection
        title="纵向与横向双朝向布局"
        description="使用 orientation='horizontal' 可快速构建类似桌面偏好设置或网关参数面板的左右分栏表单。"
      >
        <Demo
          layout="block"
          controls={
            <div className="u-between" style={{ width: '100%' }}>
              <span className="u-label">切换 Field 排版朝向（orientation）</span>
              <Segmented
                size="sm"
                aria-label="Field 布局方向"
                value={orientation}
                onChange={setOrientation}
                options={[
                  { value: 'vertical', label: '纵向 vertical' },
                  { value: 'horizontal', label: '横向 horizontal' },
                ]}
              />
            </div>
          }
          code={`<Field
  orientation="${orientation}"
  label="工作区短标识"
  htmlFor="ws-slug"
  required
  hint="创建后不可更改"
  description="将作为 API 子域名与 CLI 配置文件前缀。"
  error={slugError}
>
  <Input id="ws-slug" mono value={slug} onChange={...} error={Boolean(slugError)} />
</Field>`}
        >
          <div className="u-stack" style={{ maxWidth: 'min(100%, 560px)' }}>
            <Field
              orientation={orientation}
              label="工作区短标识"
              htmlFor="demo-ws-slug"
              required
              hint="全局唯一"
              description="将作为 API 访问子域名与 CLI 配置前缀。"
              error={slugError}
            >
              <Input
                id="demo-ws-slug"
                mono
                clearable
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                error={Boolean(slugError)}
              />
            </Field>

            <Field
              orientation={orientation}
              label="主存储可用区"
              htmlFor="demo-ws-region"
              description="决定对象存储与增量快照的物理落盘位置。"
            >
              <Select
                id="demo-ws-region"
                value={region}
                onValueChange={setRegion}
                options={[
                  { value: 'cn-shanghai', label: '华东 2（上海）', description: '骨干网多线 BGP' },
                  { value: 'ap-singapore', label: '亚太东南 1（新加坡）', description: '国际边缘互联' },
                ]}
              />
            </Field>

            <Field
              orientation={orientation}
              label="上游握手超时"
              htmlFor="demo-ws-timeout"
              hint="5–120s"
            >
              <NumberInput
                id="demo-ws-timeout"
                min={5}
                max={120}
                step={5}
                suffix="s"
                value={timeoutSec}
                onChange={setTimeoutSec}
              />
            </Field>

            <Field
              orientation="horizontal"
              label="强制双向 mTLS 校验"
              htmlFor="demo-ws-tls"
              description="拒绝一切未携带客户端证书链的边缘节点连接请求。"
            >
              <Switch id="demo-ws-tls" checked={strictTls} onCheckedChange={setStrictTls} />
            </Field>
          </div>
        </Demo>
      </DocSection>

      <DocSection
        title="校验报错替换纪律（零版面跳动）"
        description="当传入 error 时，底部柔和的 description 自动切换为高对比危险色报错文本；清空上方输入框中的空格与大写字母即可观察平滑恢复。"
      >
        <Demo layout="block">
          <div style={{ maxWidth: 'min(100%, 440px)' }}>
            <Field
              label="Webhook 回调地址"
              htmlFor="demo-webhook-err"
              required
              hint="仅限 HTTPS"
              error="回调地址必须以 https:// 开头，暂不允许明文 HTTP 内网穿透地址"
            >
              <Input
                id="demo-webhook-err"
                mono
                defaultValue="http://10.0.4.18:8080/hook"
                error
              />
            </Field>
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API 参考">
        <PropsTable
          title="FieldProps"
          extendsNote="继承 React.HTMLAttributes<HTMLDivElement>，支持 ref 转发至外层 <div>"
          rows={FIELD_PROPS}
        />
        <A11yNotes
          items={[
            <>传入 <code>htmlFor</code> 并为子控件（包括 <code>Input</code>、<code>Select</code>、<code>Combobox</code>、<code>NumberInput</code>、<code>DatePicker</code>）设置相同 <code>id</code> 后，点击标签文字即可精准聚焦目标控件。</>,
            <><code>error</code> 容器内置 <code>role=&quot;alert&quot;</code>，屏幕阅读器会在表单异步校验失败时即时播报错误原因。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

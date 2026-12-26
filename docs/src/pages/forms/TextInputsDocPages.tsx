import { useState } from 'react'
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CodeBlock,
  Field,
  Input,
  NO_AUTOFILL_INPUT_PROPS,
  SecretInput,
  Segmented,
  Switch,
  Textarea,
  type InputSize,
  toast,
} from 'vellen-ui'
import { CopyIcon, SearchIcon } from '../../../../src/core/icons'
import { A11yNotes, Demo, DocPage, DocSection, PropsTable, type PropRow } from '../../doc/DocKit'

const INPUT_PROPS: PropRow[] = [
  {
    name: 'size',
    type: "'sm' | 'md' | 'lg'",
    default: "'md'",
    description: '输入框尺寸档位（随全局 compact / comfortable 密度同步高度与圆角）。',
  },
  {
    name: 'leading',
    type: 'React.ReactNode',
    description: '前置装饰槽位（如搜索图标、协议前缀 "https://"）；未传任何槽位时退化为单 <input> 零包裹 DOM。',
  },
  {
    name: 'trailing',
    type: 'React.ReactNode',
    description: '后置装饰槽位（如单位 "ms"、快捷键胶囊 "⌘K"）。',
  },
  {
    name: 'clearable',
    type: 'boolean',
    default: 'false',
    description: '非空且未禁用/只读时显示一键清空按钮；点击清空后焦点自动保留在输入框内。',
  },
  {
    name: 'onClear',
    type: '() => void',
    description: '点击清空按钮时的附加回调（同时会触发标准 onChange 空字符串事件）。',
  },
  {
    name: 'mono',
    type: 'boolean',
    default: 'false',
    description: '启用 --vl-font-code (Maple Mono NF CN) 等宽字体渲染，适合路径、哈希、Token 与表达式输入。',
  },
  {
    name: 'error',
    type: 'boolean | string',
    description: '校验失败视觉红框，并自动向底层 <input> 注入 aria-invalid="true"。',
  },
  {
    name: 'wrapperClassName',
    type: 'string',
    description: '启用复合装饰槽位（leading / trailing / clearable）时附加到外层包裹器的类名。',
  },
]

const TEXTAREA_PROPS: PropRow[] = [
  {
    name: 'autoResize',
    type: 'boolean | { minRows?: number; maxRows?: number }',
    default: 'false',
    description: '随输入内容行数自动伸缩高度；可通过 minRows / maxRows 锁定最小与最大可视行高。',
  },
  {
    name: 'showCount',
    type: 'boolean',
    default: 'false',
    description: '在右下角以 tabular-nums 等宽数字显示实时字数（搭配原生 maxLength 显示 "32 / 200"）。',
  },
  {
    name: 'error',
    type: 'boolean | string',
    description: '错误态描边与聚焦红环，自动注入 aria-invalid="true"。',
  },
]

export function InputDocPage() {
  const [size, setSize] = useState<InputSize>('md')
  const [mono, setMono] = useState(false)
  const [query, setQuery] = useState('vellen-ui/styles/table.css')
  const [changelog, setChangelog] = useState(
    '1. 解耦 UI 正文、出版衬线与 Maple Mono 三层字体栈\n2. 表格新增受控/非受控三态排序与半选全选框',
  )

  return (
    <DocPage
      title="Input & Textarea 输入框"
      subtitle="Input · Textarea"
      lead="单行与多行文本输入基石。在无附加槽位时输出纯净单节点 <input>；在传入前后缀、一键清空或字数统计时自动升级为外框聚焦联动的复合容器。"
      importCode="import { Input, Textarea } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/input.css"
    >
      <DocSection
        title="前后缀槽位、一键清空与等宽模式"
        description="点击清空按钮后光标依然停留在输入框中，无需二次点击即可继续键入。"
      >
        <Demo
          layout="col"
          controls={
            <div className="u-between" style={{ width: '100%' }}>
              <Segmented
                size="sm"
                aria-label="输入框尺寸"
                value={size}
                onChange={setSize}
                options={[
                  { value: 'sm', label: 'sm' },
                  { value: 'md', label: 'md' },
                  { value: 'lg', label: 'lg' },
                ]}
              />
              <div className="u-row" style={{ gap: 8 }}>
                <span className="u-label">等宽字体 (mono)</span>
                <Switch size="sm" checked={mono} onCheckedChange={setMono} />
              </div>
            </div>
          }
          code={`<Input
  size="${size}"
  mono={${mono}}
  clearable
  leading={<SearchIcon size={14} />}
  trailing={<Badge size="sm" variant="code">⌘F</Badge>}
  value={query}
  onChange={(e) => setQuery(e.target.value)}
/>`}
        >
          <div className="u-stack" style={{ maxWidth: 'min(100%, 480px)' }}>
            <Input
              size={size}
              mono={mono}
              clearable
              leading={<SearchIcon size={14} />}
              trailing={<Badge size="sm" variant="code">⌘F</Badge>}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="检索按需样式包路径…"
            />
            <Input
              size={size}
              mono
              leading={<span>https://</span>}
              trailing={<span>.vellen.dev</span>}
              defaultValue="registry-ap-east"
              aria-label="制品镜像域名"
            />
          </div>
        </Demo>
      </DocSection>

      <DocSection
        title="Textarea 自适应行高与实时字数统计"
        description="开启 autoResize={{ minRows: 2, maxRows: 6 }} 与 showCount 后，多行文本框随回车平滑增高并在右下角呈现等宽字数刻度。"
      >
        <Demo
          layout="block"
          code={`<Textarea
  autoResize={{ minRows: 2, maxRows: 6 }}
  showCount
  maxLength={240}
  value={changelog}
  onChange={(e) => setChangelog(e.target.value)}
/>`}
        >
          <div style={{ maxWidth: 'min(100%, 540px)' }}>
            <Field
              label="版本发版摘要（Release Notes）"
              htmlFor="demo-release-notes"
              hint="支持多行自动增高"
            >
              <Textarea
                id="demo-release-notes"
                autoResize={{ minRows: 2, maxRows: 6 }}
                showCount
                maxLength={240}
                value={changelog}
                onChange={(e) => setChangelog(e.target.value)}
              />
            </Field>
          </div>
        </Demo>
      </DocSection>

      <DocSection
        title="边界与异常状态"
        description="涵盖校验报错红框（error）、只读展示（readOnly）与禁用态（disabled）。"
      >
        <Demo layout="col">
          <div className="u-grid-2">
            <Field label="校验失败态 (error)" error="端口监听地址格式无效，缺少端口号">
              <Input mono error defaultValue="0.0.0.0:" trailing={<span>TCP</span>} />
            </Field>
            <Field label="只读指纹态 (readOnly)" hint="可聚焦选中复制，不可篡改">
              <Input mono readOnly defaultValue="sha256:4b227777d4dd1fc61c6f884f48641d02" />
            </Field>
            <Field label="禁用态输入框 (disabled)">
              <Input disabled clearable defaultValue="已锁定系统保留命名空间" />
            </Field>
            <Field label="错误态多行输入">
              <Textarea error showCount maxLength={100} defaultValue="缺少必填的变更回滚预案条款" rows={2} />
            </Field>
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API 参考">
        <PropsTable
          title="InputProps"
          extendsNote="继承 Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'>，ref 始终转发至底层 <input>"
          rows={INPUT_PROPS}
        />
        <PropsTable
          title="TextareaProps"
          extendsNote="继承 React.TextareaHTMLAttributes<HTMLTextAreaElement>，ref 转发至底层 <textarea>"
          rows={TEXTAREA_PROPS}
        />
        <A11yNotes
          items={[
            <>复合输入框外框点击任意空白内边距处均会自动聚焦内部 <code>&lt;input&gt;</code>；一键清空按钮带有 <code>aria-label=&quot;清空输入&quot;</code> 且清空后焦点不丢失。</>,
            <>传入 <code>error</code> 时自动同步 <code>aria-invalid=&quot;true&quot;</code>，配合 <code>Field</code> 可提供完整的屏幕阅读器报错播报。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

const SECRET_INPUT_PROPS: PropRow[] = [
  {
    name: 'showToggle',
    type: 'boolean',
    default: 'true',
    description: '是否在右侧渲染明文/掩码显隐切换图标按钮。',
  },
  {
    name: 'visible',
    type: 'boolean',
    description: '受控模式下的明文可见状态（不传则为非受控内部管理，默认掩码隐藏）。',
  },
  {
    name: 'onVisibleChange',
    type: '(visible: boolean) => void',
    description: '点击显隐眼睛按钮时的状态回调。',
  },
  {
    name: 'showLabel',
    type: 'string',
    default: "'显示密钥'",
    description: '当前处于掩码态时切换按钮的无障碍 aria-label 与悬停提示。',
  },
  {
    name: 'hideLabel',
    type: 'string',
    default: "'隐藏密钥'",
    description: '当前处于明文态时切换按钮的无障碍 aria-label 与悬停提示。',
  },
  {
    name: 'error',
    type: 'boolean | string',
    description: '校验失败视觉红框，继承自 InputProps。',
  },
  {
    name: 'wrapperClassName',
    type: 'string',
    description: '附加到外层 .vl-secret-wrap 容器的自定义类名。',
  },
]

export function SecretInputDocPage() {
  const [apiKey, setApiKey] = useState('vl_live_98a7c4e2f10b63d9e512a0c8')
  const [webhookSecret, setWebhookSecret] = useState('whsec_4f8b1c90e2d7a635')
  const [peekAll, setPeekAll] = useState(false)

  return (
    <DocPage
      title="SecretInput 密钥输入"
      subtitle="SecretInput"
      lead="专为 API Key、Webhook 签名密钥、访问令牌（PAT）打造的高安全凭据输入框。在支持 -webkit-text-security 的现代浏览器中采用 type='text' + 圆点掩码渲染，从根源阻止浏览器与第三方密码管理器在后台配置页弹出『是否保存登录密码』的烦人浮窗。"
      importCode="import { SecretInput, NO_AUTOFILL_INPUT_PROPS } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/input.css"
    >
      <DocSection
        title="防密码管理器误填机制与一键显隐"
        description="默认自动注入 1Password / LastPass / Bitwarden 忽略标记（data-1p-ignore 等），并在不支持 CSS 文本掩码的旧内核上自动优雅回退为原生 type='password'。"
      >
        <Demo
          layout="block"
          code={`<Field label="生产环境 API 密钥" htmlFor="prod-key" hint="不会触发浏览器保存密码弹窗">
  <SecretInput
    id="prod-key"
    mono
    value={apiKey}
    onChange={(e) => setApiKey(e.target.value)}
  />
</Field>`}
        >
          <div style={{ maxWidth: 'min(100%, 480px)' }}>
            <Field
              label="生产环境 API 密钥"
              htmlFor="demo-secret-key"
              hint="支持点击右侧眼睛图标审阅明文"
            >
              <SecretInput
                id="demo-secret-key"
                mono
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
              />
            </Field>
          </div>
        </Demo>
      </DocSection>

      <DocSection
        title="真实业务组合：多凭据联动受控显隐"
        description="通过受控 visible 与 onVisibleChange，可在运维凭据面板中实现『一键临时核对全部密钥』与一键复制。"
      >
        <Demo
          layout="block"
          controls={
            <div className="u-between" style={{ width: '100%' }}>
              <span className="u-label">受控联动显隐所有凭据（visible={String(peekAll)}）</span>
              <div className="u-row" style={{ gap: 8 }}>
                <span className="u-muted">全局明文核对</span>
                <Switch size="sm" checked={peekAll} onCheckedChange={setPeekAll} />
              </div>
            </div>
          }
          code={`<SecretInput
  mono
  visible={peekAll}
  onVisibleChange={setPeekAll}
  value={webhookSecret}
  onChange={(e) => setWebhookSecret(e.target.value)}
/>`}
        >
          <Card style={{ maxWidth: 'min(100%, 540px)' }}>
            <CardHeader>
              <div className="u-between">
                <strong>对象存储与签名凭据（S3 / Webhook）</strong>
                <Badge variant="code">NO_AUTOFILL</Badge>
              </div>
            </CardHeader>
            <CardContent className="u-stack">
              <Field label="Access Secret Key" htmlFor="s3-sk" required>
                <div className="u-row" style={{ flexWrap: 'nowrap' }}>
                  <SecretInput
                    id="s3-sk"
                    mono
                    visible={peekAll}
                    onVisibleChange={setPeekAll}
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                  />
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label="复制 Access Secret"
                    onClick={() => toast.success('已复制 Access Secret')}
                  >
                    <CopyIcon size={14} />
                  </Button>
                </div>
              </Field>
              <Field label="Webhook HMAC 签名密钥" htmlFor="wh-sk">
                <SecretInput
                  id="wh-sk"
                  mono
                  visible={peekAll}
                  onVisibleChange={setPeekAll}
                  value={webhookSecret}
                  onChange={(e) => setWebhookSecret(e.target.value)}
                />
              </Field>
            </CardContent>
          </Card>
        </Demo>
      </DocSection>

      <DocSection
        title="边界态与底层防自动填充常量"
        description="支持禁用态、错误校验态及隐藏切换按钮（showToggle={false}）；同时导出 NO_AUTOFILL_INPUT_PROPS 供普通文本框复用。"
      >
        <Demo layout="col">
          <div className="u-grid-2">
            <Field label="密钥格式校验错误" error="密钥前缀必须以 vl_live_ 或 vl_test_ 开头">
              <SecretInput mono error defaultValue="invalid_token_882" />
            </Field>
            <Field label="只读吊销密钥（禁用态）">
              <SecretInput mono disabled defaultValue="vl_revoked_009128374" />
            </Field>
          </div>
          <Alert
            tone="info"
            title="何时使用原生密码框而非 SecretInput？"
            description="如果是用户真正的『账号登录 / 修改登录密码』表单，请直接使用 <Input type='password' autoComplete='current-password' />，以便密码管理器正常协助用户填充账号。"
          />
          <CodeBlock
            filename="NO_AUTOFILL_INPUT_PROPS"
            language="json"
            code={JSON.stringify(NO_AUTOFILL_INPUT_PROPS, null, 2)}
          />
        </Demo>
      </DocSection>

      <DocSection title="API 参考">
        <PropsTable
          title="SecretInputProps"
          extendsNote="继承 Omit<InputProps, 'type'>，支持 size / mono / error 等属性及 ref 转发"
          rows={SECRET_INPUT_PROPS}
        />
        <A11yNotes
          items={[
            <>显隐切换按钮采用语义化 <code>&lt;button type=&quot;button&quot;&gt;</code>，根据当前可见状态动态切换 <code>aria-label</code>（<code>显示密钥</code> / <code>隐藏密钥</code>）与 <code>aria-pressed</code>。</>,
            <>在不支持 <code>CSS.supports(&apos;-webkit-text-security&apos;, &apos;disc&apos;)</code> 的环境（如测试引擎 jsdom 或极早期 Firefox）中自动无损降级为 <code>type=&quot;password&quot;</code>，绝不会意外泄露明文。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

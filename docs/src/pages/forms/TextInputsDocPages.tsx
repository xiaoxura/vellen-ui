import { useState } from 'react'
import {
  Alert,
  Badge,
  Button,
  CodeBlock,
  Field,
  Input,
  NO_AUTOFILL_INPUT_PROPS,
  SecretInput,
  Switch,
  Textarea,
  toast,
} from 'vellen-ui'
import { CopyIcon, SearchIcon } from '../../../../src/core/icons'
import { A11yNotes, Demo, DocPage, DocSection, PropsTable, type PropRow } from '../../doc/DocKit'

const INPUT_PROPS: PropRow[] = [
  {
    name: 'size',
    type: "'sm' | 'md' | 'lg'",
    default: "'md'",
    description: '输入框尺寸档位（32 / 40 / 48px）。',
  },
  {
    name: 'leading',
    type: 'React.ReactNode',
    description: '左侧前置图标或文字前缀；无附加槽位时直接输出单个 <input> 节点。',
  },
  {
    name: 'trailing',
    type: 'React.ReactNode',
    description: '右侧后置单位或快捷键提示。',
  },
  {
    name: 'clearable',
    type: 'boolean',
    default: 'false',
    description: '有内容时显示一键清空按钮，清空后光标仍留在输入框内。',
  },
  {
    name: 'onClear',
    type: '() => void',
    description: '点击清空按钮时的额外回调。',
  },
  {
    name: 'mono',
    type: 'boolean',
    default: 'false',
    description: '使用等宽代码字体渲染，适合链接、路径与密钥输入。',
  },
  {
    name: 'error',
    type: 'boolean | string',
    description: '错误高亮状态，自动添加 aria-invalid="true"。',
  },
  {
    name: 'wrapperClassName',
    type: 'string',
    description: '开启前后缀或清空按钮时，附加到外层包裹容器的类名。',
  },
]

const TEXTAREA_PROPS: PropRow[] = [
  {
    name: 'autoResize',
    type: 'boolean | { minRows?: number; maxRows?: number }',
    default: 'false',
    description: '随内容行数自动伸缩高度，可通过 minRows 与 maxRows 限制行数范围。',
  },
  {
    name: 'showCount',
    type: 'boolean',
    default: 'false',
    description: '在右下角显示实时字数（配合 maxLength 显示「当前 / 上限」）。',
  },
  {
    name: 'error',
    type: 'boolean | string',
    description: '错误高亮状态，自动添加 aria-invalid="true"。',
  },
]

export function InputDocPage() {
  const [query, setQuery] = useState('设计规范周报')
  const [note, setNote] = useState('本周完成了按钮、输入框与选择器的无边框柔和视觉升级，整体留白更舒展。')

  return (
    <DocPage
      title="Input & Textarea 输入框"
      lead="单行与多行文本输入，默认采用柔和无框填充，聚焦时亮白浮起。支持前后缀、一键清空与自动增高。"
    >
      <DocSection
        title="尺寸"
        description="提供 sm、md、lg 三档高度，适配工具栏筛选、标准表单与醒目搜索框。"
      >
        <Demo
          layout="col"
          code={`<Input size="sm" placeholder="紧凑输入框 (sm)" />
<Input size="md" placeholder="标准输入框 (md)" />
<Input size="lg" placeholder="大号输入框 (lg)" />`}
        >
          <div className="u-stack" style={{ width: '100%', maxWidth: 420 }}>
            <Input size="sm" placeholder="紧凑输入框 (sm · 32px)" />
            <Input size="md" placeholder="标准输入框 (md · 40px)" />
            <Input size="lg" placeholder="大号输入框 (lg · 48px)" />
          </div>
        </Demo>
      </DocSection>

      <DocSection
        title="前后缀与清空"
        description="支持嵌入搜索图标、协议前缀、快捷键徽标与一键清空，开启 mono 可切换等宽字体。"
      >
        <Demo
          layout="col"
          code={`<Input
  clearable
  leading={<SearchIcon size={14} />}
  trailing={<Badge size="sm" variant="code">⌘F</Badge>}
  value={query}
  onChange={(e) => setQuery(e.target.value)}
/>
<Input mono leading={<span>https://</span>} trailing={<span>.vellen.dev</span>} defaultValue="studio" />`}
        >
          <div className="u-stack" style={{ width: '100%', maxWidth: 440 }}>
            <Input
              clearable
              leading={<SearchIcon size={14} />}
              trailing={<Badge size="sm" variant="code">⌘F</Badge>}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索文档标题…"
            />
            <Input
              mono
              leading={<span>https://</span>}
              trailing={<span>.vellen.dev</span>}
              defaultValue="studio"
              aria-label="自定义子域名"
            />
          </div>
        </Demo>
      </DocSection>

      <DocSection
        title="多行输入"
        description="Textarea 支持随内容自动增高与右下角实时字数统计。"
      >
        <Demo
          layout="block"
          code={`<Textarea
  autoResize={{ minRows: 2, maxRows: 6 }}
  showCount
  maxLength={200}
  value={note}
  onChange={(e) => setNote(e.target.value)}
/>`}
        >
          <div style={{ maxWidth: 480, margin: '0 auto' }}>
            <Field label="个人简介" htmlFor="demo-bio" hint="自动增高 2–6 行">
              <Textarea
                id="demo-bio"
                autoResize={{ minRows: 2, maxRows: 6 }}
                showCount
                maxLength={200}
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </Field>
          </div>
        </Demo>
      </DocSection>

      <DocSection
        title="错误与禁用"
        description="覆盖校验失败、只读复制与禁用锁定状态。"
      >
        <Demo layout="block">
          <div className="u-grid-2">
            <Field label="邮箱格式有误" error="请输入完整的邮箱地址">
              <Input error defaultValue="hello@" />
            </Field>
            <Field label="只读邀请链接" hint="可选中复制">
              <Input mono readOnly defaultValue="https://vellen.dev/invite/9k2m" />
            </Field>
            <Field label="禁用输入框">
              <Input disabled clearable defaultValue="不可修改的默认分组" />
            </Field>
            <Field label="错误态多行文本">
              <Textarea error showCount maxLength={100} defaultValue="请补充至少 20 字说明" rows={2} />
            </Field>
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API">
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
            <>点击复合输入框内边距任意空白位置都会聚焦内部 <code>&lt;input&gt;</code>；清空按钮带有 <code>aria-label=&quot;清空&quot;</code> 且点击后焦点不丢失。</>,
            <>传入 <code>error</code> 时自动同步 <code>aria-invalid=&quot;true&quot;</code>。</>,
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
    description: '是否在右侧显示明文与掩码切换图标按钮。',
  },
  {
    name: 'visible',
    type: 'boolean',
    description: '受控明文可见状态（不传时由组件内部管理，默认隐藏）。',
  },
  {
    name: 'onVisibleChange',
    type: '(visible: boolean) => void',
    description: '点击显隐按钮时的回调。',
  },
  {
    name: 'showLabel',
    type: 'string',
    default: "'显示密钥'",
    description: '掩码状态下切换按钮的 aria-label 与提示文字。',
  },
  {
    name: 'hideLabel',
    type: 'string',
    default: "'隐藏密钥'",
    description: '明文状态下切换按钮的 aria-label 与提示文字。',
  },
  {
    name: 'error',
    type: 'boolean | string',
    description: '错误高亮状态，继承自 InputProps。',
  },
  {
    name: 'wrapperClassName',
    type: 'string',
    description: '外层容器附加类名。',
  },
]

export function SecretInputDocPage() {
  const [apiKey, setApiKey] = useState('vl_live_98a7c4e2f10b63d9')
  const [webhookSecret, setWebhookSecret] = useState('whsec_4f8b1c90e2d7')
  const [peekAll, setPeekAll] = useState(false)

  return (
    <DocPage
      title="SecretInput 密钥输入"
      lead="用于输入 API Key、访问令牌等敏感凭据。采用圆点文本掩码并关闭浏览器自动填充，避免在设置页误弹出「保存登录密码」提示。"
    >
      <DocSection
        title="基础用法"
        description="点击右侧眼睛图标可临时核对明文内容。"
      >
        <Demo
          layout="block"
          code={`<SecretInput
  mono
  value={apiKey}
  onChange={(e) => setApiKey(e.target.value)}
/>`}
        >
          <div style={{ maxWidth: 440, margin: '0 auto' }}>
            <Field label="接口访问密钥" htmlFor="demo-secret-key" hint="不会触发密码保存弹窗">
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
        title="受控显隐"
        description="通过 visible 与 onVisibleChange 可以同时控制多组密钥的明文核对状态。"
      >
        <Demo
          layout="block"
          code={`<SecretInput
  mono
  visible={peekAll}
  onVisibleChange={setPeekAll}
  value={webhookSecret}
  onChange={(e) => setWebhookSecret(e.target.value)}
/>`}
        >
          <div className="u-stack" style={{ maxWidth: 460, margin: '0 auto' }}>
            <div className="u-between">
              <span className="u-label">显示全部明文</span>
              <Switch size="sm" checked={peekAll} onCheckedChange={setPeekAll} aria-label="显示全部明文" />
            </div>

            <Field label="主访问令牌" htmlFor="sk-main">
              <div className="u-row" style={{ flexWrap: 'nowrap' }}>
                <SecretInput
                  id="sk-main"
                  mono
                  visible={peekAll}
                  onVisibleChange={setPeekAll}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                />
                <Button
                  variant="secondary"
                  size="icon"
                  aria-label="复制密钥"
                  onClick={() => toast.success('已复制主访问令牌')}
                >
                  <CopyIcon size={14} />
                </Button>
              </div>
            </Field>

            <Field label="消息签名密钥" htmlFor="sk-hook">
              <SecretInput
                id="sk-hook"
                mono
                visible={peekAll}
                onVisibleChange={setPeekAll}
                value={webhookSecret}
                onChange={(e) => setWebhookSecret(e.target.value)}
              />
            </Field>
          </div>
        </Demo>
      </DocSection>

      <DocSection
        title="错误与禁用"
        description="同时导出 NO_AUTOFILL_INPUT_PROPS 常量供普通输入框关闭自动填充。"
      >
        <Demo layout="block">
          <div className="u-stack">
            <div className="u-grid-2">
              <Field label="密钥前缀不匹配" error="须以 vl_live_ 或 vl_test_ 开头">
                <SecretInput mono error defaultValue="wrong_key_882" />
              </Field>
              <Field label="已停用密钥">
                <SecretInput mono disabled defaultValue="vl_revoked_009128" />
              </Field>
            </div>
            <Alert
              tone="info"
              title="账号登录密码请使用普通 Input"
              description="用户登录或修改账号密码时，建议使用 <Input type='password' autoComplete='current-password' />，以便浏览器密码管理器正常填充。"
            />
            <CodeBlock
              filename="NO_AUTOFILL_INPUT_PROPS"
              language="json"
              code={JSON.stringify(NO_AUTOFILL_INPUT_PROPS, null, 2)}
            />
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="SecretInputProps"
          extendsNote="继承 Omit<InputProps, 'type'>，支持 size / mono / error 等属性及 ref 转发"
          rows={SECRET_INPUT_PROPS}
        />
        <A11yNotes
          items={[
            <>显隐切换按钮会根据当前状态同步更新 <code>aria-label</code>（<code>显示密钥</code> / <code>隐藏密钥</code>）与 <code>aria-pressed</code>。</>,
            <>在不支持 <code>-webkit-text-security</code> 的环境中会自动回退为原生 <code>type=&quot;password&quot;</code>，不会意外暴露明文。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

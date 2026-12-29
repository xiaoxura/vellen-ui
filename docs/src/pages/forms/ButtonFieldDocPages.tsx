import type React from 'react'
import { useState } from 'react'
import {
  Button,
  Field,
  Input,
  NumberInput,
  Select,
  Switch,
  type ButtonStatus,
  toast,
} from 'vellen-ui'
import { ChevronRightIcon, CopyIcon, SearchIcon, UploadCloudIcon } from '../../../../src/core/icons'
import { A11yNotes, Demo, DocPage, DocSection, PropsTable, type PropRow } from '../../doc/DocKit'

const BUTTON_PROPS: PropRow[] = [
  {
    name: 'variant',
    type: "'primary' | 'accent' | 'secondary' | 'outline' | 'ghost' | 'subtle' | 'danger'",
    default: "'primary'",
    description: '按钮外观：深墨主按钮、品牌强调色、柔和灰底、细描边、纯文字、柔色填充与危险警示。',
  },
  {
    name: 'size',
    type: "'xs' | 'sm' | 'md' | 'lg' | 'icon'",
    default: "'md'",
    description: '尺寸档位（28 / 32 / 40 / 48px）；icon 为正方纯图标按钮。',
  },
  {
    name: 'pill',
    type: 'boolean',
    default: 'false',
    description: '强制使用胶囊圆角（9999px）。默认圆角由 --vl-radius-field 决定，默认已是胶囊；把该变量改成固定值后，可用 pill 让个别按钮保持胶囊。',
  },
  {
    name: 'loading',
    type: 'boolean',
    default: 'false',
    description: '加载中状态，自动设置 aria-busy="true" 并拦截重复点击。',
  },
  {
    name: 'status',
    type: "'idle' | 'loading' | 'success' | 'error'",
    description: '操作反馈状态，可在按钮原位切换加载旋转、完成对勾与失败轻抖。',
  },
  {
    name: 'statusText',
    type: 'string',
    description: '处于 loading、success 或 error 状态时显示的文字。',
  },
  {
    name: 'leading',
    type: 'React.ReactNode',
    description: '文字左侧图标。',
  },
  {
    name: 'trailing',
    type: 'React.ReactNode',
    description: '文字右侧图标或箭头。',
  },
  {
    name: 'block',
    type: 'boolean',
    default: 'false',
    description: '是否撑满父容器宽度。',
  },
  {
    name: 'disabled',
    type: 'boolean',
    default: 'false',
    description: '禁用按钮（链接模式下同步阻止跳转）。',
  },
  {
    name: 'type',
    type: "'button' | 'submit' | 'reset'",
    default: "'button'",
    description: '原生按钮类型，默认为 "button"，避免在表单内误触发刷新提交。',
  },
  {
    name: 'href',
    type: 'string',
    description: '传入后渲染为 <a> 链接标签，保留一致的按钮外观与点击手感。',
  },
  {
    name: 'target',
    type: 'string',
    description: '链接打开方式，如 "_blank"。',
  },
  {
    name: 'rel',
    type: 'string',
    description: '链接关系属性，如 "noopener noreferrer"。',
  },
]

export function ButtonDocPage() {
  const [saveStatus, setSaveStatus] = useState<ButtonStatus>('idle')
  const [retryStatus, setRetryStatus] = useState<ButtonStatus>('idle')

  const triggerSave = () => {
    if (saveStatus !== 'idle') return
    setSaveStatus('loading')
    window.setTimeout(() => {
      setSaveStatus('success')
      window.setTimeout(() => setSaveStatus('idle'), 1600)
    }, 800)
  }

  const triggerFail = () => {
    if (retryStatus !== 'idle') return
    setRetryStatus('loading')
    window.setTimeout(() => {
      setRetryStatus('error')
      window.setTimeout(() => setRetryStatus('idle'), 1600)
    }, 750)
  }

  return (
    <DocPage
      title="Button 按钮"
      lead="用于触发操作或页面跳转。提供深墨主按钮、品牌强调色与柔和灰底等样式，支持加载与完成状态反馈。"
    >
      <DocSection
        title="变体"
        description="主按钮使用沉稳深墨色，需要突出品牌色彩时使用 accent，次要操作使用柔和灰底或无底样式。"
      >
        <Demo
          code={`<Button variant="primary">保存更改</Button>
<Button variant="accent">立即体验</Button>
<Button variant="secondary">次要操作</Button>
<Button variant="subtle">柔和强调</Button>
<Button variant="outline">细框按钮</Button>
<Button variant="ghost">纯文字</Button>
<Button variant="danger">删除项目</Button>`}
        >
          <Button variant="primary">保存更改</Button>
          <Button variant="accent">立即体验</Button>
          <Button variant="secondary">次要操作</Button>
          <Button variant="subtle">柔和强调</Button>
          <Button variant="outline">细框按钮</Button>
          <Button variant="ghost">纯文字</Button>
          <Button variant="danger">删除项目</Button>
        </Demo>
      </DocSection>

      <DocSection
        title="尺寸"
        description="提供 xs、sm、md、lg 四档高度。默认是胶囊圆角，把 --vl-radius-field 改成固定值就能换回圆角矩形。"
      >
        <Demo
          code={`<Button size="xs">小号 xs</Button>
<Button size="sm">紧凑 sm</Button>
<Button size="md">默认 md</Button>
<Button size="lg">大号 lg</Button>
<Button variant="accent" style={{ '--vl-radius-field': '12px' }}>圆角矩形</Button>`}
        >
          <Button size="xs" variant="secondary">小号 xs</Button>
          <Button size="sm" variant="secondary">紧凑 sm</Button>
          <Button size="md" variant="primary">默认 md</Button>
          <Button size="lg" variant="primary">大号 lg</Button>
          <Button size="md" variant="accent" style={{ '--vl-radius-field': '12px' } as React.CSSProperties}>
            圆角矩形
          </Button>
        </Demo>
      </DocSection>

      <DocSection
        title="图标"
        description="支持前置图标、后置箭头、圆形纯图标按钮，以及传入 href 渲染为链接。"
      >
        <Demo
          code={`<Button variant="secondary" leading={<UploadCloudIcon size={15} />}>上传文件</Button>
<Button variant="ghost" trailing={<ChevronRightIcon size={14} />} href="#/docs/field">查看详情</Button>
<Button variant="secondary" size="icon" aria-label="搜索"><SearchIcon size={15} /></Button>
<Button variant="outline" size="icon" pill aria-label="复制链接"><CopyIcon size={14} /></Button>`}
        >
          <Button variant="secondary" leading={<UploadCloudIcon size={15} />}>
            上传文件
          </Button>
          <Button variant="ghost" trailing={<ChevronRightIcon size={14} />} href="#/docs/field">
            查看详情
          </Button>
          <Button variant="secondary" size="icon" aria-label="搜索">
            <SearchIcon size={15} />
          </Button>
          <Button
            variant="outline"
            size="icon"
            pill
            aria-label="复制链接"
            onClick={() => toast.success('链接已复制')}
          >
            <CopyIcon size={14} />
          </Button>
        </Demo>
      </DocSection>

      <DocSection
        title="加载与状态"
        description="异步操作可在按钮内部平滑展示旋转等待、完成对勾与失败轻抖反馈。"
      >
        <Demo
          code={`<Button loading variant="secondary">正在处理</Button>
<Button
  status={saveStatus}
  statusText={saveStatus === 'loading' ? '保存中…' : '已保存'}
  onClick={triggerSave}
>
  点击保存
</Button>`}
        >
          <Button loading variant="secondary">
            正在处理
          </Button>
          <Button
            variant="primary"
            status={saveStatus}
            statusText={
              saveStatus === 'loading' ? '保存中…' : saveStatus === 'success' ? '已保存' : undefined
            }
            onClick={triggerSave}
          >
            点击保存
          </Button>
          <Button
            variant="secondary"
            status={retryStatus}
            statusText={
              retryStatus === 'loading' ? '连接中…' : retryStatus === 'error' ? '连接超时' : undefined
            }
            onClick={triggerFail}
          >
            测试失败提示
          </Button>
        </Demo>
      </DocSection>

      <DocSection
        title="禁用"
        description="禁用态会自动屏蔽点击与键盘激活，开启 block 可撑满父容器整行宽度。"
      >
        <Demo
          layout="col"
          code={`<Button disabled>主按钮禁用</Button>
<Button variant="secondary" disabled>次要禁用</Button>
<Button block variant="secondary">整行满宽按钮</Button>`}
        >
          <div className="u-row">
            <Button disabled>主按钮禁用</Button>
            <Button variant="accent" disabled>强调禁用</Button>
            <Button variant="secondary" disabled>次要禁用</Button>
            <Button variant="outline" href="#/docs/button" disabled>链接禁用</Button>
          </div>
          <div style={{ width: '100%', maxWidth: 320 }}>
            <Button block variant="secondary">
              整行满宽按钮
            </Button>
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="ButtonProps"
          extendsNote="继承 React.ButtonHTMLAttributes<HTMLButtonElement>，支持 ref 转发至 <button> 或 <a>"
          rows={BUTTON_PROPS}
        />
        <A11yNotes
          items={[
            <>默认声明 <code>type=&quot;button&quot;</code>，放在 <code>&lt;form&gt;</code> 内不会意外触发表单提交。</>,
            <>加载中自动挂载 <code>aria-busy=&quot;true&quot;</code>；纯图标按钮请传入 <code>aria-label</code>。</>,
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
    description: '字段标题；配合 htmlFor 点击可直接聚焦对应输入控件。',
  },
  {
    name: 'htmlFor',
    type: 'string',
    description: '关联内部输入控件的 DOM id。',
  },
  {
    name: 'required',
    type: 'boolean',
    default: 'false',
    description: '是否在标题右侧显示红色必填星号。',
  },
  {
    name: 'hint',
    type: 'React.ReactNode',
    description: '标题栏右侧辅助短提示（如「选填」或字符限制）。',
  },
  {
    name: 'description',
    type: 'React.ReactNode',
    description: '控件下方的补充说明；出现 error 时自动切换为错误提示。',
  },
  {
    name: 'error',
    type: 'React.ReactNode',
    description: '校验错误文案，自动带有 role="alert"。',
  },
  {
    name: 'orientation',
    type: "'vertical' | 'horizontal'",
    default: "'vertical'",
    description: '排版方向：上下堆叠（vertical）或左右分栏（horizontal）。',
  },
  {
    name: 'children',
    type: 'React.ReactNode',
    required: true,
    description: '表单输入控件。',
  },
  {
    name: 'className',
    type: 'string',
    description: '外层容器附加类名。',
  },
]

export function FieldDocPage() {
  const [slug, setSlug] = useState('my-team')
  const [region, setRegion] = useState('shanghai')
  const [seats, setSeats] = useState(12)
  const [notify, setNotify] = useState(true)

  const slugError = /^[a-z0-9-]+$/.test(slug)
    ? undefined
    : '仅支持小写字母、数字与连字符（-）'

  return (
    <DocPage
      title="Field 表单项"
      lead="为输入控件提供统一的标题、必填标记、补充提示与错误提示，支持上下堆叠与左右分栏两种布局。"
    >
      <DocSection
        title="纵向布局"
        description="默认的上下堆叠排版，适合常规资料填写与弹窗表单。"
      >
        <Demo
          layout="block"
          code={`<Field
  label="空间标识"
  htmlFor="team-slug"
  required
  hint="创建后不可修改"
  description="用于生成团队专属访问链接。"
>
  <Input id="team-slug" value={slug} onChange={...} />
</Field>`}
        >
          <div className="u-stack" style={{ maxWidth: 460, margin: '0 auto' }}>
            <Field
              label="空间标识"
              htmlFor="field-slug"
              required
              hint="全局唯一"
              description="用于生成团队专属访问链接，试着输入空格体验实时报错。"
              error={slugError}
            >
              <Input
                id="field-slug"
                mono
                clearable
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                error={Boolean(slugError)}
              />
            </Field>

            <Field label="所在地区" htmlFor="field-region" description="就近选择以获得更快的访问速度。">
              <Select
                id="field-region"
                value={region}
                onValueChange={setRegion}
                options={[
                  { value: 'shanghai', label: '中国华东（上海）' },
                  { value: 'singapore', label: '亚太地区（新加坡）' },
                ]}
              />
            </Field>
          </div>
        </Demo>
      </DocSection>

      <DocSection
        title="横向布局"
        description="传入 orientation=&quot;horizontal&quot; 切换为左右对齐，适合偏好设置与开关列表。"
      >
        <Demo
          layout="block"
          code={`<Field orientation="horizontal" label="成员席位上限" htmlFor="team-seats" hint="1–100">
  <NumberInput id="team-seats" min={1} max={100} suffix="人" value={seats} onChange={setSeats} />
</Field>`}
        >
          <div className="u-stack" style={{ maxWidth: 520, margin: '0 auto' }}>
            <Field
              orientation="horizontal"
              label="成员席位上限"
              htmlFor="field-seats"
              description="超出人数后新邀请链接会自动暂停。"
            >
              <NumberInput
                id="field-seats"
                min={1}
                max={100}
                suffix="人"
                value={seats}
                onChange={setSeats}
              />
            </Field>

            <Field
              orientation="horizontal"
              label="开启邮件提醒"
              htmlFor="field-notify"
              description="当有新成员加入时发送通知邮件。"
            >
              <Switch id="field-notify" checked={notify} onCheckedChange={setNotify} />
            </Field>
          </div>
        </Demo>
      </DocSection>

      <DocSection
        title="错误提示"
        description="传入 error 时，底部辅助说明会自动原位替换为醒目的红色错误文本。"
      >
        <Demo
          layout="block"
          code={`<Field label="通知地址" htmlFor="hook-url" required error="地址须以 https:// 开头">
  <Input id="hook-url" defaultValue="http://example.com/hook" error />
</Field>`}
        >
          <div style={{ maxWidth: 440, margin: '0 auto' }}>
            <Field
              label="通知回调地址"
              htmlFor="field-err"
              required
              hint="仅支持 HTTPS"
              error="回调地址须以 https:// 开头"
            >
              <Input
                id="field-err"
                mono
                defaultValue="http://example.com/webhook"
                error
              />
            </Field>
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="FieldProps"
          extendsNote="继承 React.HTMLAttributes<HTMLDivElement>，支持 ref 转发至外层 <div>"
          rows={FIELD_PROPS}
        />
        <A11yNotes
          items={[
            <>设置 <code>htmlFor</code> 并为子控件赋予相同 <code>id</code> 后，点击标题文字即可直接聚焦控件。</>,
            <><code>error</code> 节点带有 <code>role=&quot;alert&quot;</code>，校验失败时屏幕阅读器会自动播报错误信息。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

import { useState } from 'react'
import {
  Breadcrumb,
  Button,
  Card,
  CardContent,
  CardFooter,
  Steps,
  toast,
} from 'vellen-ui'
import { A11yNotes, Demo, DocPage, DocSection, PropsTable, type PropRow } from '../../doc/DocKit'

const BREADCRUMB_PROPS: PropRow[] = [
  {
    name: 'items',
    type: 'readonly BreadcrumbItem[]',
    required: true,
    description: '层级路径数组，末尾项自动标记 aria-current="page"。',
  },
  {
    name: 'separator',
    type: 'React.ReactNode',
    default: '<ChevronRightIcon size={13} />',
    description: '自定义分隔符（如 "/"、"›"），默认使用右尖括号图标。',
  },
  {
    name: 'className',
    type: 'string',
    description: '外层 <nav> 附加类名。',
  },
  {
    name: 'aria-label',
    type: 'string',
    default: "'面包屑导航'",
    description: '导航容器的无障碍名称。',
  },
]

const BREADCRUMB_ITEM_PROPS: PropRow[] = [
  { name: 'label', type: 'React.ReactNode', required: true, description: '节点显示文字。' },
  { name: 'href', type: 'string', description: '传入后渲染为 <a> 链接（非末项生效）。' },
  { name: 'onClick', type: '() => void', description: '未传 href 但传入 onClick 时渲染为可点击按钮。' },
]

export function BreadcrumbDocPage() {
  const [folder, setFolder] = useState<'home' | 'docs' | 'design' | 'spec'>('spec')

  const pathItems = [
    { id: 'home' as const, label: '工作空间', onClick: () => setFolder('home') },
    ...(folder !== 'home'
      ? [{ id: 'docs' as const, label: '产品文档', onClick: () => setFolder('docs') }]
      : []),
    ...(folder === 'design' || folder === 'spec'
      ? [{ id: 'design' as const, label: '视觉规范', onClick: () => setFolder('design') }]
      : []),
    ...(folder === 'spec' ? [{ id: 'spec' as const, label: '色彩与圆角' }] : []),
  ]

  return (
    <DocPage
      title="Breadcrumb 面包屑"
      lead="展示当前页面所在的目录层级，同时支持链接跳转、状态点击回调与自定义分隔符。"
    >
      <DocSection
        title="基础与自定义分隔符"
        description="点击上级目录可逐层返回，末尾当前页自动以主文字色静态显示。"
      >
        <Demo
          layout="col"
          code={`<Breadcrumb
  items={[
    { label: '工作空间', onClick: () => setFolder('home') },
    { label: '产品文档', onClick: () => setFolder('docs') },
    { label: '色彩与圆角' },
  ]}
/>
<Breadcrumb
  separator="/"
  items={[{ label: '设置', href: '#/docs/breadcrumb' }, { label: '团队成员' }]}
/>`}
        >
          <div className="u-row">
            <Breadcrumb items={pathItems} />
            {folder !== 'spec' && (
              <Button size="xs" variant="secondary" onClick={() => setFolder('spec')}>
                恢复完整路径
              </Button>
            )}
          </div>

          <Breadcrumb
            separator="/"
            items={[
              { label: '账号设置', href: '#/docs/breadcrumb' },
              { label: '团队与权限', href: '#/docs/breadcrumb' },
              { label: '成员管理' },
            ]}
          />
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="BreadcrumbProps"
          extendsNote="继承 React.HTMLAttributes<HTMLElement>，支持 ref 转发至 <nav>"
          rows={BREADCRUMB_PROPS}
        />
        <PropsTable title="BreadcrumbItem" rows={BREADCRUMB_ITEM_PROPS} />
        <A11yNotes
          items={[
            <>采用 <code>&lt;nav aria-label=&quot;面包屑导航&quot;&gt;&lt;ol&gt;...&lt;/ol&gt;&lt;/nav&gt;</code> 结构，分隔符标记 <code>aria-hidden=&quot;true&quot;</code>，末尾项自动挂载 <code>aria-current=&quot;page&quot;</code>。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

const STEPS_PROPS: PropRow[] = [
  {
    name: 'items',
    type: 'readonly StepItem[]',
    required: true,
    description: '步骤配置数组。',
  },
  {
    name: 'current',
    type: 'number',
    default: '0',
    description: '当前步骤索引（从 0 开始）；之前的步骤自动显示完成对勾。',
  },
  {
    name: 'direction',
    type: "'horizontal' | 'vertical'",
    default: "'horizontal'",
    description: '排列方向：横向（horizontal）或纵向（vertical）。',
  },
  {
    name: 'onChange',
    type: '(index: number) => void',
    description: '传入后步骤节点变为可点击按钮，支持点击或键盘切换步骤。',
  },
  {
    name: 'className',
    type: 'string',
    description: '外层 <ol> 附加类名。',
  },
]

const STEP_ITEM_PROPS: PropRow[] = [
  { name: 'title', type: 'React.ReactNode', required: true, description: '步骤标题。' },
  { name: 'description', type: 'React.ReactNode', description: '步骤补充说明。' },
  {
    name: 'status',
    type: "'wait' | 'current' | 'done' | 'error'",
    description: '手动指定该步状态（如标记某步异常为 error）。',
  },
  {
    name: 'disabled',
    type: 'boolean',
    default: 'false',
    description: '开启点击切换时单独禁止跳入某一步。',
  },
]

export function StepsDocPage() {
  const [step, setStep] = useState(1)

  return (
    <DocPage
      title="Steps 步骤条"
      lead="引导分步表单流程或展示任务进度的步骤指示器，支持横向与纵向排列、点击回跳及异常状态标注。"
    >
      <DocSection
        title="横向与点击切换"
        description="传入 onChange 后可直接点击步骤标题跳转，未解锁的后续步骤可设置 disabled。"
      >
        <Demo
          layout="block"
          code={`<Steps
  current={step}
  onChange={setStep}
  items={[
    { title: '基本信息', description: '填写空间名称' },
    { title: '邀请成员', description: '发送协作链接' },
    { title: '权限确认', description: '设置默认角色' },
    { title: '完成创建', description: '完成前三步后解锁', disabled: step < 2 },
  ]}
/>`}
        >
          <Card>
            <CardContent>
              <Steps
                current={step}
                onChange={(idx) => {
                  setStep(idx)
                  toast.info(`已切换至第 ${idx + 1} 步`)
                }}
                items={[
                  { title: '基本信息', description: '填写空间名称' },
                  { title: '邀请成员', description: '发送协作链接' },
                  { title: '权限设置', description: '分配默认角色' },
                  {
                    title: '完成创建',
                    description: '完成前 3 步后解锁',
                    disabled: step < 2,
                  },
                ]}
              />
            </CardContent>
            <CardFooter className="u-between">
              <Button
                size="sm"
                variant="secondary"
                disabled={step === 0}
                onClick={() => setStep((s) => Math.max(0, s - 1))}
              >
                上一步
              </Button>
              <Button
                size="sm"
                variant="primary"
                disabled={step >= 3}
                onClick={() => setStep((s) => Math.min(3, s + 1))}
              >
                下一步
              </Button>
            </CardFooter>
          </Card>
        </Demo>
      </DocSection>

      <DocSection
        title="纵向布局"
        description="direction=&quot;vertical&quot; 适合放在侧边栏或详情抽屉中展示阶段记录。"
      >
        <Demo
          code={`<Steps
  direction="vertical"
  current={2}
  items={[
    { title: '提交申请', description: '10:15 已提交' },
    { title: '负责人审批', description: '11:40 已通过' },
    { title: '开通权限', description: '正在处理中' },
  ]}
/>`}
        >
          <div style={{ width: 320, maxWidth: '100%' }}>
            <Steps
              direction="vertical"
              current={2}
              items={[
                { title: '提交申请', description: '今天 10:15 已提交' },
                { title: '负责人审批', description: '今天 11:40 已通过' },
                { title: '开通空间权限', description: '正在自动配置' },
              ]}
            />
          </div>
        </Demo>
      </DocSection>

      <DocSection
        title="错误状态"
        description="某一步校验失败时，可将该步的 status 设为 &quot;error&quot; 醒目标红。"
      >
        <Demo layout="block">
          <Steps
            current={1}
            items={[
              { title: '上传文件', description: '已完成' },
              { title: '格式校验', description: '发现 1 处字段缺失', status: 'error' },
              { title: '导入数据', description: '等待重试' },
            ]}
          />
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="StepsProps"
          extendsNote="继承 Omit<React.OlHTMLAttributes<HTMLOListElement>, 'onChange'>，支持 ref 转发至 <ol>"
          rows={STEPS_PROPS}
        />
        <PropsTable title="StepItem" rows={STEP_ITEM_PROPS} />
        <A11yNotes
          items={[
            <>采用有序列表 <code>&lt;ol&gt;</code> 渲染，当前步骤自动标注 <code>aria-current=&quot;step&quot;</code>；开启 <code>onChange</code> 时可用步骤渲染为原生按钮，支持键盘聚焦与激活。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

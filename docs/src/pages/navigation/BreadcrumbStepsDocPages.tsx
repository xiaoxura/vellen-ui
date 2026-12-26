import { useState } from 'react'
import {
  Breadcrumb,
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  Segmented,
  Steps,
  toast,
} from 'vellen-ui'
import { A11yNotes, Demo, DocPage, DocSection, PropsTable, type PropRow } from '../../doc/DocKit'

const BREADCRUMB_PROPS: PropRow[] = [
  {
    name: 'items',
    type: 'readonly BreadcrumbItem[]',
    required: true,
    description: '层级路径节点数组；末尾项自动识别为当前页并标记 aria-current="page"。',
  },
  {
    name: 'separator',
    type: 'React.ReactNode',
    default: '<ChevronRightIcon size={13} />',
    description: '自定义层级分隔符（默认使用内置右尖括号图标，可覆盖为 "/"、"›" 等任意节点）。',
  },
  {
    name: 'className',
    type: 'string',
    description: '附加到外层 <nav> 的自定义类名。',
  },
  {
    name: 'aria-label',
    type: 'string',
    default: "'面包屑导航'",
    description: '面包屑 <nav> 元素的无障碍地标名称。',
  },
]

const BREADCRUMB_ITEM_PROPS: PropRow[] = [
  { name: 'label', type: 'React.ReactNode', required: true, description: '节点显示文案。' },
  { name: 'href', type: 'string', description: '传入后渲染为语义化 <a> 链接（非末项时生效）。' },
  { name: 'onClick', type: '() => void', description: '未传 href 但传入 onClick 时渲染为可点击 <button type="button">。' },
]

export function BreadcrumbDocPage() {
  const [folder, setFolder] = useState<'root' | 'src' | 'components' | 'table'>('table')

  const pathItems = [
    { id: 'root' as const, label: 'vellen-ui', onClick: () => setFolder('root') },
    ...(folder !== 'root'
      ? [{ id: 'src' as const, label: 'src', onClick: () => setFolder('src') }]
      : []),
    ...(folder === 'components' || folder === 'table'
      ? [{ id: 'components' as const, label: 'components', onClick: () => setFolder('components') }]
      : []),
    ...(folder === 'table' ? [{ id: 'table' as const, label: 'Table.tsx' }] : []),
  ]

  return (
    <DocPage
      title="Breadcrumb 面包屑"
      subtitle="Breadcrumb"
      lead="清晰交代当前页面在深层信息架构中所处位置的轻量路径条。同时支持 href 链接模式与 SPA 状态驱动的 onClick 按钮模式。"
      importCode="import { Breadcrumb } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/breadcrumb.css"
    >
      <DocSection
        title="交互式目录回溯与自定义分隔符"
        description="点击上方祖先目录节点回退层级，末尾当前项自动以主墨色静态呈现且不可重复点击。"
      >
        <Demo
          layout="col"
          code={`<Breadcrumb
  items={[
    { label: 'vellen-ui', onClick: () => setFolder('root') },
    { label: 'src', onClick: () => setFolder('src') },
    { label: 'Table.tsx' },
  ]}
/>`}
        >
          <div className="u-between">
            <Breadcrumb items={pathItems} />
            {folder !== 'table' && (
              <Button size="xs" variant="outline" onClick={() => setFolder('table')}>
                恢复完整深层路径
              </Button>
            )}
          </div>

          <Breadcrumb
            separator="›"
            items={[
              { label: '组织控制台', href: '#/docs/breadcrumb' },
              { label: '制品签名仓', href: '#/docs/breadcrumb' },
              { label: 'sha256:faf9138' },
            ]}
          />
        </Demo>
      </DocSection>

      <DocSection title="API 参考">
        <PropsTable
          title="BreadcrumbProps"
          extendsNote="继承 React.HTMLAttributes<HTMLElement>，支持 ref 转发至 <nav>"
          rows={BREADCRUMB_PROPS}
        />
        <PropsTable title="BreadcrumbItem" rows={BREADCRUMB_ITEM_PROPS} />
        <A11yNotes
          items={[
            <>使用标准 <code>&lt;nav aria-label=&quot;面包屑导航&quot;&gt;&lt;ol&gt;...&lt;/ol&gt;&lt;/nav&gt;</code> 有序列表结构，分隔符标记 <code>aria-hidden=&quot;true&quot;</code>，末尾节点自动挂载 <code>aria-current=&quot;page&quot;</code>。</>,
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
    description: '步骤列表配置。',
  },
  {
    name: 'current',
    type: 'number',
    default: '0',
    description: '当前所处步骤索引（0-indexed）；小于 current 的步骤默认标记为 done，大于的标记为 wait。',
  },
  {
    name: 'direction',
    type: "'horizontal' | 'vertical'",
    default: "'horizontal'",
    description: '布局方向：顶部水平向导条（horizontal）或侧栏/抽屉内纵向流水线（vertical）。',
  },
  {
    name: 'onChange',
    type: '(index: number) => void',
    description: '传入后步骤节点升级为可聚焦交互按钮，支持点击或键盘回跳/切换步骤。',
  },
  {
    name: 'className',
    type: 'string',
    description: '外层 <ol> 容器自定义类名。',
  },
]

const STEP_ITEM_PROPS: PropRow[] = [
  { name: 'title', type: 'React.ReactNode', required: true, description: '步骤主标题。' },
  { name: 'description', type: 'React.ReactNode', description: '步骤副说明或耗时记录。' },
  {
    name: 'status',
    type: "'wait' | 'current' | 'done' | 'error'",
    description: '显式覆盖由 current 自动推导的状态（例如标记某一步校验失败为 error）。',
  },
  {
    name: 'disabled',
    type: 'boolean',
    default: 'false',
    description: '在开启可点击 onChange 时单独禁止跳入某一步（如尚未解锁的后续步骤）。',
  },
]

export function StepsDocPage() {
  const [step, setStep] = useState(1)
  const [direction, setDirection] = useState<'horizontal' | 'vertical'>('horizontal')

  return (
    <DocPage
      title="Steps 步骤条"
      subtitle="Steps"
      lead="引导多阶段向导或检视构建流水线进度的步骤指示器。升级后支持传入 onChange 开启点击/键盘直接回跳，并支持单项 error 异常阻断态与垂直流水线排版。"
      importCode="import { Steps } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/steps.css"
    >
      <DocSection
        title="可点击切换向导（onChange）与双方向排版"
        description="直接点击上方任意未禁用的步骤节点即可跳转，已完成步骤自动切换为对勾徽章。"
      >
        <Demo
          layout="block"
          controls={
            <div className="u-between" style={{ width: '100%' }}>
              <span className="u-label">当前步骤索引：current = {step}</span>
              <Segmented
                size="sm"
                aria-label="步骤条方向"
                value={direction}
                onChange={setDirection}
                options={[
                  { value: 'horizontal', label: '水平 horizontal' },
                  { value: 'vertical', label: '纵向 vertical' },
                ]}
              />
            </div>
          }
          code={`<Steps
  current={step}
  direction="${direction}"
  onChange={setStep}
  items={[
    { title: '类型与单测门禁', description: '53 项断言已通过' },
    { title: '构建 ESM 与 44 份 CSS', description: '正在生成 dist/' },
    { title: '制品哈希签名', description: 'Ed25519 离线加签' },
    { title: '推送本地 S3 存储桶', description: '需完成前置签名', disabled: step < 2 },
  ]}
/>`}
        >
          <Card>
            <CardHeader>
              <strong>发版流水线分步向导（点击步骤标题可直接回跳）</strong>
            </CardHeader>
            <CardContent>
              <Steps
                current={step}
                direction={direction}
                onChange={(idx) => {
                  setStep(idx)
                  toast.info(`已跳转至第 ${idx + 1} 步`)
                }}
                items={[
                  { title: '类型与单测门禁', description: 'tsc --noEmit & vitest' },
                  { title: '生成按需 CSS 分包', description: '44 份 @layer 样式产物' },
                  { title: '制品哈希加签', description: '生成 SHA-256 校验清单' },
                  {
                    title: '本地推送 S3 发版包',
                    description: '完成前 3 步后解锁',
                    disabled: step < 2,
                  },
                ]}
              />
            </CardContent>
            <CardFooter className="u-between">
              <Button
                size="sm"
                variant="outline"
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
                完成并推进下一步
              </Button>
            </CardFooter>
          </Card>
        </Demo>
      </DocSection>

      <DocSection
        title="异常阻断边界态（status='error'）"
        description="当流水线某环节失败时，通过单步 status='error' 精准标红故障阶段。"
      >
        <Demo layout="block">
          <Steps
            current={2}
            items={[
              { title: '拉取工作树', description: '耗时 1.2s' },
              { title: '编译 TypeScript', description: '耗时 2.8s' },
              {
                title: '对比度合规扫描',
                description: '发现 1 处次级文本低于 4.5:1',
                status: 'error',
              },
              { title: '静态站点归档', description: '已挂起' },
            ]}
          />
        </Demo>
      </DocSection>

      <DocSection title="API 参考">
        <PropsTable
          title="StepsProps"
          extendsNote="继承 Omit<React.OlHTMLAttributes<HTMLOListElement>, 'onChange'>，支持 ref 转发至 <ol>"
          rows={STEPS_PROPS}
        />
        <PropsTable title="StepItem" rows={STEP_ITEM_PROPS} />
        <A11yNotes
          items={[
            <>根节点采用语义化有序列表 <code>&lt;ol className=&quot;vl-steps&quot;&gt;</code>，当前正在进行的步骤自动标注 <code>aria-current=&quot;step&quot;</code>；传入 <code>onChange</code> 时每个非禁用节点渲染为支持 <code>Tab</code> / <code>Enter</code> / <code>Space</code> 的原生按钮。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

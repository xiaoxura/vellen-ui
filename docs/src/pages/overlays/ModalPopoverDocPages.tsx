import { useState } from 'react'
import {
  Badge,
  Button,
  DescriptionList,
  Dialog,
  Drawer,
  Field,
  Input,
  Popover,
  Segmented,
  Select,
  Steps,
  Switch,
  type DialogSize,
  type DrawerSide,
  type DrawerSize,
  toast,
} from 'vellen-ui'
import { A11yNotes, Demo, DocPage, DocSection, PropsTable, type PropRow } from '../../doc/DocKit'

const DIALOG_PROPS: PropRow[] = [
  { name: 'open', type: 'boolean', required: true, description: '受控开启状态。' },
  { name: 'onClose', type: '() => void', required: true, description: '请求关闭回调（点击遮罩、右上角关闭按钮或栈顶 Escape 触发）。' },
  { name: 'title', type: 'React.ReactNode', description: '头部标题（自动绑定 aria-labelledby）。' },
  { name: 'description', type: 'React.ReactNode', description: '标题下方的引导副文本（自动绑定 aria-describedby）。' },
  { name: 'headerActions', type: 'React.ReactNode', description: '标题栏右侧（关闭按钮左侧）附加操作插槽。' },
  { name: 'footer', type: 'React.ReactNode', description: '底部固定操作栏插槽。' },
  { name: 'size', type: "'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full'", default: "'md'", description: '对话框最大宽度规格（full 为全屏沉浸工作台）。' },
  { name: 'preventClose', type: 'boolean', default: 'false', description: '禁止通过点击遮罩或按 Escape 关闭（适合关键事务提交中锁定）。' },
  { name: 'hideHeader', type: 'boolean', default: 'false', description: '隐藏默认头部栏以完全自定义弹窗顶区。' },
  { name: 'disableBodyScroll', type: 'boolean', default: 'false', description: '禁用弹窗面板内部默认滚动（由子组件自行接管虚拟列表滚动）。' },
  { name: 'closeLabel', type: 'string', default: "'关闭'", description: '右上角关闭按钮的无障碍 aria-label。' },
  { name: 'children', type: 'React.ReactNode', required: true, description: '弹窗主体内容。' },
  { name: 'className / bodyClassName', type: 'string', description: '分别附加到面板外框与内容区的类名。' },
  { name: 'aria-labelledby / aria-describedby', type: 'string', description: '覆盖默认标题/副标题自动生成的无障碍关联 ID（如 hideHeader 时显式绑定外部标题）。' },
]

export function DialogDocPage() {
  const [open, setOpen] = useState(false)
  const [size, setSize] = useState<DialogSize>('md')
  const [preventClose, setPreventClose] = useState(false)
  const [tagVer, setTagVer] = useState('v0.2.0')
  const [targetBucket, setTargetBucket] = useState('s3-cn-prod')

  return (
    <DocPage
      title="Dialog 模态对话框"
      subtitle="Dialog"
      lead="由 --vl-spring-soft 柔和缩放浮现并接入全局 overlayStack 的标准模态对话框。内置 6 档宽度规格、引用计数滚动锁、智能焦点陷阱以及防误关锁定（preventClose）。"
      importCode="import { Dialog } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/dialog.css"
    >
      <DocSection
        title="6 档规格、嵌套选择器与防误关模式"
        description="打开弹窗后尝试展开内部 Select 并按 Escape：只有下拉框收起，外层 Dialog 稳如泰山；开启 preventClose 后遮罩点击与 Escape 均被安全锁定。"
      >
        <Demo
          layout="col"
          controls={
            <div className="u-between" style={{ width: '100%' }}>
              <Segmented
                size="sm"
                aria-label="Dialog 尺寸"
                value={size}
                onChange={setSize}
                options={[
                  { value: 'sm', label: 'sm' },
                  { value: 'md', label: 'md' },
                  { value: 'lg', label: 'lg' },
                  { value: 'xl', label: 'xl' },
                  { value: '2xl', label: '2xl' },
                ]}
              />
              <div className="u-row" style={{ gap: 8 }}>
                <span className="u-label">锁定遮罩与 ESC (preventClose)</span>
                <Switch size="sm" checked={preventClose} onCheckedChange={setPreventClose} />
              </div>
            </div>
          }
          code={`<Dialog
  open={open}
  onClose={() => setOpen(false)}
  size="${size}"
  preventClose={${preventClose}}
  title="创建签名发布标签"
  headerActions={<Badge size="sm" variant="code">Ed25519</Badge>}
  footer={<><Button variant="ghost" onClick={...}>取消</Button><Button variant="primary">确认打标</Button></>}
>
  ...
</Dialog>`}
        >
          <div className="u-row">
            <Button variant="primary" onClick={() => setOpen(true)}>
              打开 {size.toUpperCase()} 模态对话框
            </Button>
            {preventClose && (
              <Badge variant="warning">已启用 preventClose：仅允许点击「取消/确认」退出</Badge>
            )}
          </div>
        </Demo>

        <Dialog
          open={open}
          onClose={() => setOpen(false)}
          size={size}
          preventClose={preventClose}
          title="创建正式发版 Git 标签"
          description="标签推送后将由本地发版脚本打包并同步至指定 S3 存储桶。"
          headerActions={<Badge size="sm" variant="code">Ed25519 签名</Badge>}
          footer={
            <>
              <Button variant="ghost" onClick={() => setOpen(false)}>
                取消
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  toast.success(`已创建签名标签 ${tagVer}`)
                  setOpen(false)
                }}
              >
                确认打标
              </Button>
            </>
          }
        >
          <div className="u-stack">
            <Field label="语义化版本号" htmlFor="dlg-ver" required>
              <Input
                id="dlg-ver"
                mono
                data-autofocus="true"
                value={tagVer}
                onChange={(e) => setTagVer(e.target.value)}
              />
            </Field>
            <Field label="本地直推 S3 目标桶（展开按 ESC 测试栈顶隔离）" htmlFor="dlg-bucket">
              <Select
                id="dlg-bucket"
                value={targetBucket}
                onValueChange={setTargetBucket}
                options={[
                  { value: 's3-cn-prod', label: 's3://vellen-releases-cn (主站正式桶)' },
                  { value: 's3-preview', label: 's3://vellen-staging (内测预览桶)' },
                ]}
              />
            </Field>
          </div>
        </Dialog>
      </DocSection>

      <DocSection title="API 参考">
        <PropsTable
          title="DialogProps"
          extendsNote="继承 Omit<React.HTMLAttributes<HTMLDivElement>, 'title'>，支持 ref 转发至对话框面板 <div>"
          rows={DIALOG_PROPS}
        />
        <A11yNotes
          items={[
            <>Portal 渲染带有 <code>role=&quot;dialog&quot; aria-modal=&quot;true&quot;</code>，支持为任意子输入框标记 <code>data-autofocus=&quot;true&quot;</code> 实现打开即聚焦；关闭后焦点精确归还给打开前的触发按钮。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

const DRAWER_PROPS: PropRow[] = [
  { name: 'open', type: 'boolean', required: true, description: '受控开启状态。' },
  { name: 'onClose', type: '() => void', required: true, description: '请求关闭回调。' },
  { name: 'side', type: "'left' | 'right'", default: "'right'", description: '抽屉滑出边缘（左侧导航目录常用 left，右侧行详情检视常用 right）。' },
  { name: 'size', type: "'sm' | 'md' | 'lg' | 'xl'", default: "'md'", description: '抽屉面板宽度档位（320px / 420px / 560px / 720px，窄屏自动贴合视口宽度）。' },
  { name: 'title / description', type: 'React.ReactNode', description: '抽屉顶栏标题与副说明。' },
  { name: 'headerActions / footer', type: 'React.ReactNode', description: '顶栏附加动作区与底栏粘性操作区。' },
  { name: 'preventClose / hideHeader', type: 'boolean', default: 'false / false', description: '防误关锁定与隐藏默认头部。' },
  { name: 'closeLabel', type: 'string', default: "'关闭抽屉'", description: '关闭图标按钮的无障碍标签。' },
  { name: 'children', type: 'React.ReactNode', required: true, description: '抽屉滚动主体内容。' },
  { name: 'className / bodyClassName', type: 'string', description: '抽屉容器与滚动内容区自定义类名。' },
]

export function DrawerDocPage() {
  const [open, setOpen] = useState(false)
  const [side, setSide] = useState<DrawerSide>('right')
  const [size, setSize] = useState<DrawerSize>('md')

  return (
    <DocPage
      title="Drawer 侧滑抽屉"
      subtitle="Drawer"
      lead="保持列表主上下文不中断的侧边滑出工作面板。与 Dialog 共享同一套 overlayStack 栈顶 Escape、滚动锁与焦点陷阱契约。"
      importCode="import { Drawer } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/drawer.css"
    >
      <DocSection
        title="左右双侧滑出与详情检视面板"
        description="非常适合在数据表格点击某行后从右侧滑出完整流水线步骤与元数据账票。"
      >
        <Demo
          controls={
            <div className="u-between" style={{ width: '100%' }}>
              <Segmented
                size="sm"
                aria-label="滑出方向"
                value={side}
                onChange={setSide}
                options={[
                  { value: 'right', label: '右侧滑出 right' },
                  { value: 'left', label: '左侧滑出 left' },
                ]}
              />
              <Segmented
                size="sm"
                aria-label="抽屉宽度"
                value={size}
                onChange={setSize}
                options={[
                  { value: 'sm', label: 'sm' },
                  { value: 'md', label: 'md' },
                  { value: 'lg', label: 'lg' },
                  { value: 'xl', label: 'xl' },
                ]}
              />
            </div>
          }
          code={`<Drawer open={open} onClose={() => setOpen(false)} side="${side}" size="${size}" title="构建制品审计详情">
  ...
</Drawer>`}
        >
          <Button variant="primary" onClick={() => setOpen(true)}>
            从{side === 'right' ? '右侧' : '左侧'}滑出 {size.toUpperCase()} 详情抽屉
          </Button>
        </Demo>

        <Drawer
          open={open}
          onClose={() => setOpen(false)}
          side={side}
          size={size}
          title="构建批次 #2026-1226 审计详情"
          description="点击遮罩或按键盘 Escape 即可平滑收起并归还焦点。"
          headerActions={<Badge size="sm" variant="verified">已签发</Badge>}
          footer={
            <>
              <Button variant="ghost" onClick={() => setOpen(false)}>
                关闭面板
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  toast.success('已下载离线校验包')
                  setOpen(false)
                }}
              >
                下载校验清单
              </Button>
            </>
          }
        >
          <div className="u-stack" style={{ gap: 18 }}>
            <DescriptionList
              columns={1}
              items={[
                { label: '产物包名', value: <code className="vl-mono">vellen-ui-0.1.0.tgz</code> },
                { label: 'SHA-256 指纹', value: <code className="vl-mono">9f86d081884c7d659a2feaa0c55ad015</code> },
                { label: '签名操作人', value: '林知微 (@linzhiwei)' },
              ]}
            />
            <Steps
              direction="vertical"
              current={3}
              items={[
                { title: 'TypeScript 严格零警告检查', description: '耗时 1.4s' },
                { title: 'Vitest 53 项单元测试验证', description: '耗时 2.1s' },
                { title: '生成 ESM + 44 份独立 CSS 产物', description: '耗时 0.9s' },
              ]}
            />
          </div>
        </Drawer>
      </DocSection>

      <DocSection title="API 参考">
        <PropsTable
          title="DrawerProps"
          extendsNote="继承 Omit<React.HTMLAttributes<HTMLDivElement>, 'title'>，支持 ref 转发至抽屉面板 <div>"
          rows={DRAWER_PROPS}
        />
        <A11yNotes
          items={[
            <>声明 <code>role=&quot;dialog&quot; aria-modal=&quot;true&quot;</code>，Tab 焦点循环严格约束在当前抽屉内；在减弱动效模式下自动跳过水平滑行位移直接显现。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

const POPOVER_PROPS: PropRow[] = [
  { name: 'trigger', type: 'React.ReactElement', required: true, description: '单个可聚焦触发元素（组件会自动注入点击切换与 aria-expanded 属性）。' },
  {
    name: 'children',
    type: 'ReactNode | ((controls: { close: () => void }) => ReactNode)',
    required: true,
    description: '气泡面板内容；支持函数式渲染子组件，方便在内部提交按钮中一键调用 close() 关闭气泡。',
  },
  { name: 'open / defaultOpen', type: 'boolean', default: 'defaultOpen: false', description: '受控或非受控开启状态。' },
  { name: 'onOpenChange', type: '(open: boolean) => void', description: '气泡开关变更回调。' },
  { name: 'align', type: "'start' | 'end'", default: "'start'", description: '与触发元素的水平对齐边缘（贴近视口边缘时会自动防溢出修正）。' },
  { name: 'width', type: 'number', default: '280', description: '气泡面板基准宽度（px）。' },
  { name: 'className', type: 'string', description: '气泡面板附加类名。' },
  { name: 'aria-label', type: 'string', default: "'浮层'", description: '气泡对话框无障碍名称。' },
]

export function PopoverDocPage() {
  const [note, setNote] = useState('建议将浅色次级说明文字混合度提至 62% 以满足 WCAG AA')

  return (
    <DocPage
      title="Popover 气泡卡片"
      subtitle="Popover"
      lead="不遮蔽全屏背景的轻量就近交互卡片。支持非受控渲染函数 children={({ close }) => ...}，非常适合行内修订批注、快捷筛选器与迷你表单。"
      importCode="import { Popover } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/popover.css"
    >
      <DocSection
        title="函数式子组件（一键关闭）与左右边缘对齐"
        description="点击按钮在原地弹出无遮罩纸面浮卡，点击卡片外部或按 Escape 自动收起。"
      >
        <Demo
          code={`<Popover
  width={310}
  trigger={<Button variant="secondary">添加校样批注</Button>}
>
  {({ close }) => (
    <div className="u-stack">
      <Field label="审校意见"><Input value={note} onChange={...} /></Field>
      <Button size="xs" onClick={() => { save(); close() }}>保存批注</Button>
    </div>
  )}
</Popover>`}
        >
          <Popover
            width={320}
            aria-label="添加校样批注"
            trigger={<Button variant="secondary">添加校样批注 (align=&quot;start&quot;)</Button>}
          >
            {({ close }) => (
              <div className="u-stack">
                <Field label="段落校对批注" htmlFor="pop-note">
                  <Input
                    id="pop-note"
                    size="sm"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                  />
                </Field>
                <div className="u-between">
                  <span className="u-muted">按 ESC 可直接放弃</span>
                  <Button
                    size="xs"
                    variant="primary"
                    onClick={() => {
                      toast.success('校样批注已写入')
                      close()
                    }}
                  >
                    写入批注
                  </Button>
                </div>
              </div>
            )}
          </Popover>

          <Popover
            align="end"
            width={260}
            aria-label="配额概览"
            trigger={<Button variant="outline">右对齐配额卡 (align=&quot;end&quot;)</Button>}
          >
            <div className="u-stack-sm">
              <strong>当前工作区构建配额</strong>
              <span className="u-muted">本月已执行 142 次并发构建，剩余免费时长充足。</span>
              <Badge size="sm" variant="verified">状态正常</Badge>
            </div>
          </Popover>
        </Demo>
      </DocSection>

      <DocSection title="API 参考">
        <PropsTable
          title="PopoverProps"
          extendsNote="继承 Omit<React.HTMLAttributes<HTMLDivElement>, 'children'>，支持 ref 转发至气泡面板 <div>"
          rows={POPOVER_PROPS}
        />
        <A11yNotes
          items={[
            <>触发器自动注入 <code>aria-haspopup=&quot;dialog&quot;</code> 与 <code>aria-expanded</code>；弹层挂载至 <code>document.body</code> 并接入 <code>overlayStack</code>，贴近视口底部时自动向上翻转展开。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

import { useState } from 'react'
import {
  Alert,
  Breadcrumb,
  Button,
  ContextMenu,
  DescriptionList,
  Divider,
  EmptyState,
  Popover,
  Spinner,
  Steps,
  Timeline,
  confirm,
  toast,
} from 'vellen-ui'
import { A11yNotes, Demo, DocPage, DocSection, PropsTable } from '../doc/DocKit'

export function FeedbackExtraDocPage() {
  const [showBanner, setShowBanner] = useState(true)

  const handleConfirm = async (danger: boolean) => {
    const ok = await confirm({
      title: danger ? '确认彻底删除该工作区？' : '发布新版本到生产环境？',
      description: danger
        ? '删除后所有配置与历史快照将不可恢复，请谨慎操作。'
        : '将自动触发构建校验并刷新静态资源缓存。',
      confirmText: danger ? '彻底删除' : '确认发布',
      danger,
    })
    toast[ok ? 'success' : 'info'](ok ? '用户已确认执行' : '已取消操作')
  }

  return (
    <DocPage
      title="Alert · EmptyState · Spinner · confirm"
      subtitle="Feedback"
      lead="页面内联告警条、空状态占位、独立矢量加载器以及基于 Promise 的函数式确认弹窗。"
    >
      <DocSection
        title="Alert 内联提示条"
        description="提供 info / verified / warning / danger 四种语义色；支持附加右侧 action 操作与可关闭按钮。"
      >
        <Demo
          layout="col"
          code={`<Alert
  tone="info"
  title="版本更新提示"
  description="当前已切换到纯 CSS @layer components 模式。"
  onClose={() => setShow(false)}
/>
<Alert tone="verified" title="校验通过" description="全部分包 CSS 与类型声明已生成。" />
<Alert tone="warning" title="配额接近上限" action={<Button size="xs" variant="outline">扩容</Button>} />
<Alert tone="danger" title="连接异常" description="远端存储响应超时。" />`}
        >
          {showBanner ? (
            <Alert
              tone="info"
              title="版本更新提示"
              description="当前已切换到纯 CSS @layer components 模式，所有主题自动生效。"
              onClose={() => setShowBanner(false)}
            />
          ) : (
            <Button size="xs" variant="outline" onClick={() => setShowBanner(true)}>
              重新显示提示条
            </Button>
          )}
          <Alert tone="verified" title="校验通过" description="全部分包 CSS 与类型声明均已生成。" />
          <Alert
            tone="warning"
            title="配额接近上限"
            description="本月静态带宽已使用 88%。"
            action={
              <Button size="xs" variant="outline" onClick={() => toast.info('打开配额设置')}>
                查看详情
              </Button>
            }
          />
          <Alert tone="danger" title="连接异常" description="远端存储响应超时，请检查密钥与网络。" />
        </Demo>
      </DocSection>

      <DocSection
        title="confirm() 函数式确认框 & Spinner 加载器"
        description="在应用根节点挂载一次 <ConfirmViewport /> 后，即可在任意异步逻辑中 await confirm(...)；内置标准与危险双模式，无需为每个二次确认维护弹窗开关状态。"
      >
        <Demo
          code={`// 在根节点挂载一次 <ConfirmViewport />
const ok = await confirm({
  title: '确认删除该工作区？',
  description: '删除后不可恢复，请谨慎操作。',
  confirmText: '彻底删除',
  danger: true,
})
if (ok) await deleteWorkspace()`}
        >
          <Button onClick={() => handleConfirm(false)}>标准确认框</Button>
          <Button variant="danger" onClick={() => handleConfirm(true)}>危险操作确认</Button>
          <Divider orientation="vertical" />
          <Spinner size="xs" />
          <Spinner size="sm" label="同步中…" />
          <Spinner size="md" />
          <Spinner size="lg" />
        </Demo>
      </DocSection>

      <DocSection
        title="EmptyState 空状态"
        description="用于列表无数据、搜索无结果或首次进入引导；支持 compact 紧凑变体以嵌入小尺寸卡片。"
      >
        <Demo
          layout="block"
          code={`<EmptyState
  title="还没有创建任何项目"
  description="点击下方按钮初始化第一个配置，或导入已有的主题预设。"
  action={
    <>
      <Button size="sm">新建项目</Button>
      <Button size="sm" variant="outline">导入配置</Button>
    </>
  }
/>`}
        >
          <EmptyState
            title="还没有创建任何项目"
            description="点击下方按钮初始化第一个配置，或导入已有的主题预设 JSON。"
            action={
              <>
                <Button size="sm" onClick={() => toast.success('开始创建')}>新建项目</Button>
                <Button size="sm" variant="outline" onClick={() => toast.info('选择导入文件')}>导入配置</Button>
              </>
            }
          />
        </Demo>
      </DocSection>

      <PropsTable
        rows={[
          { name: 'Alert.tone', type: "'info' | 'verified' | 'warning' | 'danger'", default: "'info'", description: '语义色与自动匹配的前置图标' },
          { name: 'Alert.title / description / action / onClose', type: 'ReactNode · () => void', description: '标题、描述、右侧操作与关闭按钮回调' },
          { name: 'confirm(options)', type: 'Promise<boolean>', description: '支持 title / description / confirmText / cancelText / danger' },
          { name: 'Spinner.size / label', type: "'xs' | 'sm' | 'md' | 'lg' · ReactNode", default: "'md'", description: '尺寸（12 / 15 / 20 / 28px）与旁侧说明文案' },
          { name: 'EmptyState.title / description / icon / action / compact', type: 'ReactNode · boolean', description: '空态图标、标题、说明、操作区与紧凑布局开关' },
        ]}
      />
      <A11yNotes
        items={[
          'Alert 在 danger 模式下使用 role="alert"，其余语义使用 role="status"，兼顾实时播报与低干扰。',
          'confirm() 弹窗复用全局 overlayStack，支持 Escape 取消与焦点陷阱，关闭后自动还原焦点。',
          'Spinner 内置 role="status" 与屏幕阅读器默认文本，在减少动效模式下自动降速旋转。',
        ]}
      />
    </DocPage>
  )
}

export function PopoverContextDocPage() {
  return (
    <DocPage
      title="Popover & ContextMenu"
      subtitle="Popover · ContextMenu"
      lead="自定义内容气泡浮层与桌面级右键上下文菜单，均通过 Portal 渲染并接入全局 overlayStack 与防溢出视口定位。"
    >
      <DocSection
        title="Popover 气泡卡片"
        description="支持传普通子节点或 render-prop ({ close }) => ReactNode，方便在内部表单提交后直接关闭浮层；支持受控 open / onOpenChange 与自定义 width。"
      >
        <Demo
          code={`<Popover
  width={280}
  trigger={<Button variant="secondary">打开 Popover</Button>}
>
  {({ close }) => (
    <div className="u-stack">
      <strong>快捷筛选条件</strong>
      <p className="u-muted">点击外部或按 Escape 自动关闭。</p>
      <Button size="xs" onClick={close}>应用并关闭</Button>
    </div>
  )}
</Popover>`}
        >
          <Popover
            width={288}
            trigger={<Button variant="secondary">左对齐 Popover</Button>}
          >
            {({ close }) => (
              <div className="u-stack">
                <strong style={{ fontSize: 13.5 }}>快捷筛选条件</strong>
                <p className="u-muted" style={{ margin: 0 }}>
                  Popover 支持传入任意表单、列表或说明内容，点击外部或按 Escape 自动关闭。
                </p>
                <div className="u-row" style={{ justifyContent: 'flex-end' }}>
                  <Button size="xs" variant="ghost" onClick={close}>取消</Button>
                  <Button
                    size="xs"
                    onClick={() => {
                      close()
                      toast.success('已应用筛选')
                    }}
                  >
                    应用
                  </Button>
                </div>
              </div>
            )}
          </Popover>
          <Popover
            align="end"
            width={240}
            trigger={<Button variant="outline">右对齐 Popover</Button>}
          >
            <p className="u-muted" style={{ margin: 0 }}>
              通过 align="end" 可将气泡右边缘与触发按钮对齐，适合放在工具栏右侧。
            </p>
          </Popover>
        </Demo>
      </DocSection>

      <DocSection
        title="ContextMenu 右键菜单"
        description="包裹任意区域即可拦截 onContextMenu 并在鼠标指针坐标处弹出操作菜单，与 DropdownMenu 共用同一套菜单条目类型（DropdownMenuEntry）。"
      >
        <Demo
          layout="block"
          code={`<ContextMenu
  items={[
    { kind: 'label', label: '节点操作' },
    { id: 'copy', label: '复制配置', shortcut: '⌘C', onSelect: handleCopy },
    { kind: 'separator' },
    { id: 'del', label: '删除节点', shortcut: '⌫', danger: true, onSelect: handleDelete },
  ]}
>
  <div>在此区域内点击鼠标右键…</div>
</ContextMenu>`}
        >
          <ContextMenu
            items={[
              { kind: 'label', label: '节点操作' },
              { id: 'copy', label: '复制配置', shortcut: '⌘C', onSelect: () => toast.success('已复制配置') },
              { id: 'dup', label: '创建副本', shortcut: '⌘D', onSelect: () => toast.info('已创建副本') },
              { kind: 'separator' },
              { id: 'del', label: '删除节点', shortcut: '⌫', danger: true, onSelect: () => toast.error('已删除节点') },
            ]}
          >
            <div
              style={{
                padding: '36px 20px',
                textAlign: 'center',
                borderRadius: 'var(--vl-radius-card)',
                border: '1px dashed var(--vl-border-strong)',
                backgroundColor: 'var(--vl-card)',
                color: 'var(--vl-text-muted)',
                fontSize: 13,
                userSelect: 'none',
              }}
            >
              在此区域内点击鼠标右键打开 ContextMenu
            </div>
          </ContextMenu>
        </Demo>
      </DocSection>

      <PropsTable
        rows={[
          { name: 'Popover.trigger', type: 'ReactElement', description: '触发器元素，自动绑定 aria-haspopup / aria-expanded' },
          { name: 'Popover.children', type: 'ReactNode | ({ close }) => ReactNode', description: '气泡面板内容' },
          { name: 'Popover.open / defaultOpen / onOpenChange', type: 'boolean · (open) => void', description: '受控或非受控展开状态' },
          { name: 'Popover.align / width', type: "'start' | 'end' · number", default: "'start' · auto", description: '水平对齐方向与固定宽度（px）' },
          { name: 'ContextMenu.items', type: 'readonly DropdownMenuEntry[]', description: '右键菜单条目定义（与 DropdownMenu 完全一致）' },
        ]}
      />
      <A11yNotes
        items={[
          'Popover 和 ContextMenu 均通过 overlayStack 管理 Escape 键，嵌套在 Dialog / Drawer 内不会误关外层浮层。',
          'ContextMenu 自动做视口边界钳位，靠近屏幕右/下边缘右键点击时自动向内回退定位。',
        ]}
      />
    </DocPage>
  )
}

export function NavigationDisplayExtraDocPage() {
  const [step, setStep] = useState(1)

  return (
    <DocPage
      title="Breadcrumb · Steps · Timeline · DescriptionList · Divider"
      subtitle="Structure & Navigation"
      lead="用于页面层级导航、向导流程步骤、审计时间线与规格详情表的一整套结构化排版组件。"
    >
      <DocSection
        title="Breadcrumb 面包屑与 Divider 分割线"
        description="Breadcrumb 自动将末项标记为 aria-current='page'；Divider 支持水平/垂直方向以及居中文字标签。"
      >
        <Demo
          layout="col"
          code={`<Breadcrumb
  items={[
    { label: '首页', href: '#/' },
    { label: '组件库', href: '#/components' },
    { label: '结构化展示' },
  ]}
/>
<Divider label="或继续浏览下方组件" />`}
        >
          <Breadcrumb
            items={[
              { label: '首页', href: '#/' },
              { label: '组件库', href: '#/components' },
              { label: '结构化展示' },
            ]}
          />
          <Divider label="或继续浏览下方组件" />
        </Demo>
      </DocSection>

      <DocSection
        title="Steps 步骤条（横向 & 纵向）"
        description="支持按 current 自动推算 wait / current / done 状态，也允许单项覆写 status='error' 指示异常步骤。"
      >
        <Demo
          layout="col"
          code={`<Steps
  current={step}
  items={[
    { title: '选择主题', description: '挑选预设或 6 项基础色' },
    { title: '配置密度', description: '紧凑或舒展几何档位' },
    { title: '构建发布', description: '导出 ESM 与分包 CSS' },
  ]}
/>`}
        >
          <Steps
            current={step}
            items={[
              { title: '选择主题', description: '挑选预设或 6 项基础色' },
              { title: '配置密度', description: '紧凑或舒展几何档位' },
              { title: '构建发布', description: '导出 ESM 与分包 CSS' },
            ]}
          />
          <div className="u-row">
            <Button size="xs" variant="outline" disabled={step <= 0} onClick={() => setStep((s) => s - 1)}>
              上一步
            </Button>
            <Button size="xs" variant="primary" disabled={step >= 3} onClick={() => setStep((s) => s + 1)}>
              下一步
            </Button>
          </div>
          <Divider />
          <Steps
            direction="vertical"
            current={1}
            items={[
              { title: '安装依赖', description: 'npm install vellen-ui' },
              { title: '校验构建产物', description: '检测到主题变量缺失', status: 'error' },
              { title: '上线部署', description: '推送至静态托管' },
            ]}
          />
        </Demo>
      </DocSection>

      <DocSection
        title="Timeline 时间线与 DescriptionList 详情列表"
        description="DescriptionList 采用 1px 网格发丝线绘制边框（无双线叠加），支持 1/2/3 列与 bordered / plain 两种形态。"
      >
        <Demo
          layout="col"
          code={`<Timeline items={[
  { title: '发布 v0.1.0 全部组件', time: '今天 14:15', tone: 'verified', description: '零第三方运行时依赖。' },
  { title: '引入 View Transition 换肤', time: '今天 13:20', tone: 'accent' },
]} />
<DescriptionList
  columns={3}
  items={[
    { label: '包名', value: 'vellen-ui' },
    { label: '运行时依赖', value: '0 dependencies' },
    { label: '样式隔离', value: '@layer components' },
  ]}
/>`}
        >
          <Timeline
            items={[
              {
                title: '发布 v0.1.0 全部 40 个组件',
                time: '今天 14:15',
                tone: 'verified',
                description: '零第三方运行时依赖，完整通过类型检查与单元测试。',
              },
              {
                title: '引入 Maple Mono NF CN 与 View Transition 换肤',
                time: '今天 13:20',
                tone: 'accent',
                description: '支持指针位置圆形扩散过渡与 SlidingNav 物理弹簧滑块。',
              },
              { title: '初始化 vellen-ui 独立仓库', time: '今天 12:40', tone: 'default' },
            ]}
          />
          <DescriptionList
            columns={3}
            items={[
              { label: '包名', value: 'vellen-ui' },
              { label: '运行时依赖', value: '0 dependencies' },
              { label: '样式隔离', value: '@layer components' },
              { label: '内置主题', value: '16 套（12 浅 / 4 暗）' },
              { label: 'React 版本', value: '>= 18' },
              { label: '协议', value: 'MIT' },
            ]}
          />
          <DescriptionList
            variant="plain"
            columns={2}
            items={[
              { label: '无边框 plain 变体', value: '适合嵌入弹窗或抽屉内部' },
              { label: '响应式列数', value: '窄屏自动折叠为单列' },
            ]}
          />
        </Demo>
      </DocSection>

      <PropsTable
        rows={[
          { name: 'Breadcrumb.items / separator', type: 'readonly BreadcrumbItem[] · ReactNode', default: "— · '/'", description: '层级项与自定义分隔符' },
          { name: 'Steps.items / current / direction', type: 'readonly StepItem[] · number · horizontal | vertical', default: "— · 0 · 'horizontal'", description: '步骤定义、当前索引（0 起始）与方向' },
          { name: 'Timeline.items', type: 'readonly TimelineItem[]', description: '含 title / time? / description? / tone?' },
          { name: 'DescriptionList.items / columns / variant', type: 'readonly DescriptionItem[] · 1 | 2 | 3 · bordered | plain', default: "— · 2 · 'bordered'", description: '键值对列表、列数与边框样式' },
          { name: 'Divider.orientation / label', type: "'horizontal' | 'vertical' · ReactNode", default: "'horizontal'", description: '分割方向与水平居中文字' },
        ]}
      />
      <A11yNotes
        items={[
          'Breadcrumb 使用原生 <nav aria-label="面包屑导航"> + <ol>，末项自动标注 aria-current="page"。',
          'DescriptionList 使用语义化 <dl> / <dt> / <dd>，屏幕阅读器可准确朗读键与值的配对关系。',
        ]}
      />
    </DocPage>
  )
}

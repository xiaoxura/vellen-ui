import { useState } from 'react'
import {
  Alert,
  Badge,
  Button,
  confirm,
  toast,
} from 'vellen-ui'
import { A11yNotes, Demo, DocPage, DocSection, PropsTable, type PropRow } from '../../doc/DocKit'

const ALERT_PROPS: PropRow[] = [
  {
    name: 'tone',
    type: "'info' | 'verified' | 'warning' | 'danger'",
    default: "'info'",
    description: '四种语义横幅基调：中性信息、通过绿、预警琥珀与高危错误红（自动匹配内置语义图标）。',
  },
  {
    name: 'title',
    type: 'React.ReactNode',
    description: '提示标题行。',
  },
  {
    name: 'description',
    type: 'React.ReactNode',
    description: '详细解释说明正文（也可直接通过 children 传入）。',
  },
  {
    name: 'action',
    type: 'React.ReactNode',
    description: '横幅右侧操作按钮槽位（如「立即重试」、「查看迁移指南」）。',
  },
  {
    name: 'onClose',
    type: '() => void',
    description: '传入后在右上角渲染关闭按钮，点击触发回调。',
  },
  {
    name: 'closeLabel',
    type: 'string',
    default: "'关闭提示'",
    description: '关闭按钮的无障碍 aria-label。',
  },
]

export function AlertDocPage() {
  const [dismissed, setDismissed] = useState(false)

  return (
    <DocPage
      title="Alert 内联提示"
      subtitle="Alert"
      lead="嵌入页面或表单流内部的常驻语义横幅。相比自动消失的 Toast，Alert 适合传达需要用户仔细阅读或就地执行修复动作的上下文警告与校验结论。"
      importCode="import { Alert } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/alert.css"
    >
      <DocSection
        title="四种语义基调、就地动作与可关闭横幅"
        description="danger 与 warning 基调会自动升级为 role='alert' 紧急播报，info 与 verified 采用温和的 role='status'。"
      >
        <Demo
          layout="col"
          code={`<Alert tone="info" title="按需分包提示" description="先引入 vellen-ui/styles/base.css 再引单组件样式。" />
<Alert tone="verified" title="零 !important 扫描通过" description="43 份组件 CSS 分包层叠契约正常。" />
<Alert tone="warning" title="凭证即将到期" action={<Button size="xs" variant="outline">轮换密钥</Button>} />
<Alert tone="danger" title="S3 桶签名拒绝" onClose={() => setDismissed(true)} />`}
        >
          <Alert
            tone="info"
            title="按需分包加载提示"
            description="使用单组件样式前，请确保在应用入口引入过一次 vellen-ui/styles/base.css。"
          />
          <Alert
            tone="verified"
            title="构建与层叠门禁全部通过"
            description="全仓扫描未发现任何破坏 @layer utilities 覆盖权的 !important 规则。"
          />
          <Alert
            tone="warning"
            title="对象存储访问密钥将于 72 小时后轮换"
            description="请提前更新本地 ~/.aws/credentials 中的预发布推送令牌。"
            action={
              <Button
                size="xs"
                variant="outline"
                onClick={() => toast.info('已打开密钥轮换说明')}
              >
                轮换指引
              </Button>
            }
          />
          {!dismissed ? (
            <Alert
              tone="danger"
              title="本地 S3 同步预检失败（SignatureDoesNotMatch）"
              description="检测到宿主系统时钟偏移超过 300 秒，请执行 NTP 校时后重试。"
              onClose={() => setDismissed(true)}
            />
          ) : (
            <div className="u-row">
              <span className="u-muted">错误横幅已关闭</span>
              <Button size="xs" variant="ghost" onClick={() => setDismissed(false)}>
                重新显示
              </Button>
            </div>
          )}
        </Demo>
      </DocSection>

      <DocSection title="API 参考">
        <PropsTable
          title="AlertProps"
          extendsNote="继承 Omit<React.HTMLAttributes<HTMLDivElement>, 'title'>，支持 ref 转发"
          rows={ALERT_PROPS}
        />
        <A11yNotes
          items={[
            <>当 <code>tone</code> 为 <code>danger</code> 或 <code>warning</code> 时渲染 <code>role=&quot;alert&quot;</code>，其余渲染 <code>role=&quot;status&quot;</code>，避免普通提示打断屏幕阅读器当前朗读。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

const TOAST_METHODS_PROPS: PropRow[] = [
  { name: 'toast.success(msg, opts?)', type: '(string, ToastOptions?) => string', description: '绿色对勾成功通知（默认驻留 3200ms），返回 toast id。' },
  { name: 'toast.info(msg, opts?)', type: '(string, ToastOptions?) => string', description: '中性信息通知（默认驻留 3500ms）。' },
  { name: 'toast.warning(msg, opts?)', type: '(string, ToastOptions?) => string', description: '琥珀预警通知（默认驻留 4500ms，role="alert"）。' },
  { name: 'toast.error(msg, opts?)', type: '(string, ToastOptions?) => string', description: '错误告警通知（默认驻留 5500ms，role="alert"）。' },
  { name: 'toast.dismiss(id?)', type: '(string?) => void', description: '播放退场动画关闭指定 id 的通知；省略 id 时平滑清空当前全部可见通知。' },
]

const TOAST_OPTIONS_PROPS: PropRow[] = [
  { name: 'duration', type: 'number', description: '自动关闭毫秒数；传 0 或 Infinity 则常驻直至用户手动点击关闭。' },
  { name: 'id', type: 'string', description: '显式指定通知 ID；传入已有 ID 可原地平滑更新同一条通知（如「上传中…」→「上传完成」）。' },
  { name: 'action', type: '{ label: string; onClick: () => void }', description: '右侧内联撤销或详情动作按钮（点击后自动触发 onClick 并收起该条通知）。' },
  { name: 'testId', type: 'string', description: '自动化测试定位用的 data-testid。' },
]

export function ToastDocPage() {
  const simulateInPlaceUpdate = () => {
    const id = 's3-upload-job'
    toast.info('正在打包并推送 dist-docs 至本地 S3…', { id, duration: 0 })
    window.setTimeout(() => {
      toast.success('S3 静态站点推送完成（耗时 1.8s）', { id, duration: 3600 })
    }, 1100)
  }

  return (
    <DocPage
      title="Toast 轻提示通知"
      subtitle="ToastViewport · toast"
      lead="无需 Context 包裹、可在任意异步函数或工具模块直接命令式调用的轻量通知队列。内置 800ms 同文案防抖去重、最多 4 条队列上限、鼠标悬停暂停倒计时以及同 ID 原地状态升级。"
      importCode="import { ToastViewport, toast } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/toast.css"
    >
      <DocSection
        title="四类通知、内联撤销动作与同 ID 原位更新"
        description="将鼠标移入弹出的 Toast 卡片即可暂停自动消失倒计时，移出后按剩余毫秒数继续计时。"
      >
        <Demo
          code={`// 1. 带撤销动作
toast.info('已归档版本 v0.1.0-alpha', {
  action: { label: '撤销', onClick: () => toast.success('已恢复归档版本') },
})

// 2. 指定相同 id 实现异步进度原地更新
toast.info('正在推送产物…', { id: 'job-1', duration: 0 })
toast.success('推送完成', { id: 'job-1', duration: 3200 })`}
        >
          <Button variant="primary" onClick={() => toast.success('样式分包构建成功（44 份产物）')}>
            成功 (success)
          </Button>
          <Button
            variant="secondary"
            onClick={() =>
              toast.info('已归档旧版快照 v0.1.0-alpha', {
                action: {
                  label: '撤销归档',
                  onClick: () => toast.success('快照已恢复至活跃列表'),
                },
              })
            }
          >
            带撤销按钮 (action)
          </Button>
          <Button variant="outline" onClick={simulateInPlaceUpdate}>
            同 ID 原地状态升级
          </Button>
          <Button
            variant="outline"
            onClick={() => toast.warning('当前次级文本对比度接近 4.5:1 临界值')}
          >
            预警 (warning)
          </Button>
          <Button
            variant="danger"
            onClick={() => toast.error('连接远程制品仓超时，请检查代理配置')}
          >
            错误 (error)
          </Button>
          <Button variant="ghost" onClick={() => toast.dismiss()}>
            一键清空全部
          </Button>
        </Demo>
      </DocSection>

      <DocSection title="防连点风暴（800ms 自动合并去重）">
        <Demo>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => toast.info('剪贴板已同步最新令牌配置')}
          >
            快速连续狂点我（不会刷屏堆叠重复卡片）
          </Button>
          <Badge variant="code">DEDUPE_WINDOW = 800ms · MAX_VISIBLE = 4</Badge>
        </Demo>
      </DocSection>

      <DocSection title="API 参考">
        <PropsTable title="命令式方法（需在应用根节点挂载一次 <ToastViewport />）" rows={TOAST_METHODS_PROPS} />
        <PropsTable title="ToastOptions" rows={TOAST_OPTIONS_PROPS} />
        <A11yNotes
          items={[
            <>视口容器声明 <code>aria-live=&quot;polite&quot;</code>，单条 <code>error</code> / <code>warning</code> 卡片挂载 <code>role=&quot;alert&quot;</code>，其余挂载 <code>role=&quot;status&quot;</code>，每条通知均提供带 <code>aria-label=&quot;关闭提示&quot;</code> 的可聚焦关闭按钮。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

const CONFIRM_OPTIONS_PROPS: PropRow[] = [
  { name: 'title', type: 'React.ReactNode', required: true, description: '确认对话框主标题。' },
  { name: 'description', type: 'React.ReactNode', description: '阐明操作影响范围或不可逆后果的说明正文。' },
  { name: 'confirmText', type: 'string', default: "'确认'", description: '主确认按钮文案（建议写成具体动词，如 "吊销密钥"、"确认回滚"）。' },
  { name: 'cancelText', type: 'string', default: "'取消'", description: '取消按钮文案。' },
  { name: 'danger', type: 'boolean', default: 'false', description: '设为 true 时主确认按钮切换为高危红色 danger 变体。' },
]

export function ConfirmDocPage() {
  const [lastResult, setLastResult] = useState<string>('尚未触发')

  return (
    <DocPage
      title="Confirm 确认弹窗"
      subtitle="ConfirmViewport · confirm"
      lead="彻底告别在每个业务组件里手写 [confirmOpen, setConfirmOpen] 样板状态的 Promise 化二次确认框。一行 await confirm({...}) 即可挂起流程并获得用户布尔抉择，底层完整共享 overlayStack 与焦点陷阱。"
      importCode="import { ConfirmViewport, confirm } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/confirm.css"
    >
      <DocSection
        title="常规确认与高危破坏性确认（danger）"
        description="点击按钮唤起 Promise 确认框，无论是点击遮罩、按键盘 Escape 还是点击取消，Promise 均安全 resolve(false) 绝不悬挂。"
      >
        <Demo
          code={`const ok = await confirm({
  title: '确认吊销生产密钥 vl_live_98a7？',
  description: '吊销后所有使用该密钥的边缘服务将在 10 秒内失去写入权限，操作不可撤销。',
  confirmText: '立即吊销',
  cancelText: '保留密钥',
  danger: true,
})
if (ok) toast.success('密钥已吊销')`}
        >
          <Button
            variant="secondary"
            onClick={async () => {
              const ok = await confirm({
                title: '确认将主题配方导出并覆盖本地快照？',
                description: '当前已调整的 6 项基础色将写入 workspace-tokens.css。',
                confirmText: '写入快照',
              })
              setLastResult(ok ? '常规确认 → true' : '常规确认 → false (已取消)')
              if (ok) toast.success('已写入本地令牌快照')
            }}
          >
            触发常规确认框
          </Button>

          <Button
            variant="danger"
            onClick={async () => {
              const ok = await confirm({
                title: '确认吊销生产密钥 vl_live_98a7？',
                description: '吊销后所有依赖该凭据的工作流将立即返回 401，此操作无法恢复。',
                confirmText: '立即吊销密钥',
                cancelText: '暂不吊销',
                danger: true,
              })
              setLastResult(ok ? '危险确认 → true' : '危险确认 → false (已取消)')
              if (ok) toast.warning('生产密钥已吊销')
            }}
          >
            触发高危破坏性确认 (danger)
          </Button>

          <Badge variant="code">最近返回值：{lastResult}</Badge>
        </Demo>
      </DocSection>

      <DocSection title="API 参考">
        <PropsTable
          title="confirm(options: ConfirmOptions): Promise<boolean>（需在根节点挂载一次 <ConfirmViewport />）"
          rows={CONFIRM_OPTIONS_PROPS}
        />
        <A11yNotes
          items={[
            <>弹窗底层复用 <code>Dialog</code> 渲染 <code>role=&quot;dialog&quot; aria-modal=&quot;true&quot;</code>（通过 <code>aria-labelledby</code> 自动关联确认标题）并接入 <code>overlayStack</code>：即使是在已打开的 <code>Dialog</code> 或 <code>Drawer</code> 内再次调用 <code>await confirm()</code>，按 <code>Escape</code> 也只会关闭最顶层的确认框并返回 <code>false</code>，关闭后焦点自动退回触发按钮。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

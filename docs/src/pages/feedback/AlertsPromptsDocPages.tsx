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
    description: '四种提示色调：常规说明、完成绿、提醒琥珀与警示红，自动匹配对应语义图标。',
  },
  {
    name: 'title',
    type: 'React.ReactNode',
    description: '提示标题。',
  },
  {
    name: 'description',
    type: 'React.ReactNode',
    description: '详细说明文字（也可通过 children 传入）。',
  },
  {
    name: 'action',
    type: 'React.ReactNode',
    description: '右侧内联操作按钮。',
  },
  {
    name: 'onClose',
    type: '() => void',
    description: '传入后在右上角显示关闭按钮。',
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
      lead="嵌入页面或表单内部的常驻提示横幅，适合展示需要用户仔细阅读或就地处理的提醒与错误信息。"
    >
      <DocSection
        title="色调与操作"
        description="并排展示四种柔和色调，支持在右侧嵌入操作按钮或右上角关闭按钮。"
      >
        <Demo
          layout="col"
          code={`<Alert tone="info" title="温馨提示" description="按需引入单组件样式前，请先加载一次 base.css。" />
<Alert tone="verified" title="备份已完成" description="全部文档与附件已同步至云端。" />
<Alert tone="warning" title="存储空间接近上限" action={<Button size="xs" variant="secondary">管理空间</Button>} />
<Alert tone="danger" title="网络连接中断" onClose={() => setDismissed(true)} />`}
        >
          <div className="u-stack" style={{ width: '100%', maxWidth: 560 }}>
            <Alert
              tone="info"
              title="按需加载说明"
              description="单独引入组件样式文件前，请先在入口引入一次 vellen-ui/styles/base.css。"
            />
            <Alert
              tone="verified"
              title="云端备份已完成"
              description="最近一次修改已于 2 分钟前自动保存。"
            />
            <Alert
              tone="warning"
              title="团队套餐将于 3 天后到期"
              description="续费后可继续使用多人协作与历史版本回溯。"
              action={
                <Button
                  size="xs"
                  variant="secondary"
                  onClick={() => toast.info('已跳转至账单设置')}
                >
                  前往续费
                </Button>
              }
            />
            {!dismissed ? (
              <Alert
                tone="danger"
                title="同步失败，请检查网络连接"
                description="离线期间的编辑内容已暂存在本地，网络恢复后将自动重传。"
                onClose={() => setDismissed(true)}
              />
            ) : (
              <div className="u-row" style={{ justifyContent: 'center' }}>
                <span className="u-muted">错误提示已关闭</span>
                <Button size="xs" variant="ghost" onClick={() => setDismissed(false)}>
                  重新显示
                </Button>
              </div>
            )}
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="AlertProps"
          extendsNote="继承 Omit<React.HTMLAttributes<HTMLDivElement>, 'title'>，支持 ref 转发"
          rows={ALERT_PROPS}
        />
        <A11yNotes
          items={[
            <><code>danger</code> 与 <code>warning</code> 自动声明 <code>role=&quot;alert&quot;</code> 即时播报，<code>info</code> 与 <code>verified</code> 采用温和的 <code>role=&quot;status&quot;</code>。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

const TOAST_METHODS_PROPS: PropRow[] = [
  { name: 'toast.success(msg, opts?)', type: '(string, ToastOptions?) => string', description: '成功提示（默认停留 3200ms），返回通知 id。' },
  { name: 'toast.info(msg, opts?)', type: '(string, ToastOptions?) => string', description: '常规通知（默认停留 3500ms）。' },
  { name: 'toast.warning(msg, opts?)', type: '(string, ToastOptions?) => string', description: '提醒通知（默认停留 4500ms，role="alert"）。' },
  { name: 'toast.error(msg, opts?)', type: '(string, ToastOptions?) => string', description: '错误通知（默认停留 5500ms，role="alert"）。' },
  { name: 'toast.dismiss(id?)', type: '(string?) => void', description: '关闭指定 id 的通知；省略 id 时清空当前全部可见通知。' },
]

const TOAST_OPTIONS_PROPS: PropRow[] = [
  { name: 'duration', type: 'number', description: '自动消失毫秒数；设为 0 或 Infinity 则常驻直至手动关闭。' },
  { name: 'id', type: 'string', description: '自定义通知 ID；传入相同 ID 可在原地平滑更新文字与状态。' },
  { name: 'action', type: '{ label: string; onClick: () => void }', description: '右侧内联动作按钮（如「撤销」），点击后触发回调并关闭该条通知。' },
  { name: 'testId', type: 'string', description: '测试定位标识。' },
]

export function ToastDocPage() {
  const simulateInPlaceUpdate = () => {
    const id = 'export-doc-job'
    toast.info('正在生成 PDF 文件…', { id, duration: 0 })
    window.setTimeout(() => {
      toast.success('PDF 导出完成', { id, duration: 3200 })
    }, 1000)
  }

  return (
    <DocPage
      title="Toast 轻提示通知"
      lead="无需 Context 包裹、可在任意函数中直接调用的轻量消息通知。支持悬停暂停倒计时、同文案防重复刷屏与同 ID 原地状态更新。"
    >
      <DocSection
        title="类型与操作"
        description="鼠标移入通知卡片会自动暂停倒计时，移出后继续计时。"
      >
        <Demo
          code={`toast.success('已保存更改')
toast.info('已移至归档', {
  action: { label: '撤销', onClick: () => toast.success('已恢复文档') },
})
toast.info('正在生成 PDF…', { id: 'job-1', duration: 0 })
toast.success('PDF 导出完成', { id: 'job-1', duration: 3200 })`}
        >
          <Button variant="primary" onClick={() => toast.success('更改已保存')}>
            成功提示
          </Button>
          <Button
            variant="secondary"
            onClick={() =>
              toast.info('文档已移至归档', {
                action: {
                  label: '撤销',
                  onClick: () => toast.success('已恢复至列表'),
                },
              })
            }
          >
            带撤销按钮
          </Button>
          <Button variant="secondary" onClick={simulateInPlaceUpdate}>
            同 ID 原地更新
          </Button>
          <Button variant="secondary" onClick={() => toast.warning('网络延迟较高，正在重试')}>
            提醒提示
          </Button>
          <Button variant="danger" onClick={() => toast.error('保存失败，请稍后重试')}>
            错误提示
          </Button>
          <Button variant="ghost" onClick={() => toast.dismiss()}>
            清空全部
          </Button>
        </Demo>
      </DocSection>

      <DocSection
        title="防重复刷屏"
        description="800ms 内连续触发相同文案会自动合并，不会在屏幕上堆满重复卡片。"
      >
        <Demo code={`toast.info('链接已复制到剪贴板')`}>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => toast.info('链接已复制到剪贴板')}
          >
            连续快速点击测试（800ms 去重）
          </Button>
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable title="命令式方法（需在应用根节点挂载一次 <ToastViewport />）" rows={TOAST_METHODS_PROPS} />
        <PropsTable title="ToastOptions" rows={TOAST_OPTIONS_PROPS} />
        <A11yNotes
          items={[
            <>通知容器声明 <code>aria-live=&quot;polite&quot;</code>，每条通知均提供带 <code>aria-label=&quot;关闭提示&quot;</code> 的可聚焦关闭按钮。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

const CONFIRM_OPTIONS_PROPS: PropRow[] = [
  { name: 'title', type: 'React.ReactNode', required: true, description: '确认弹窗标题。' },
  { name: 'description', type: 'React.ReactNode', description: '说明操作影响范围的正文文字。' },
  { name: 'confirmText', type: 'string', default: "'确认'", description: '确认按钮文字（建议写成具体动作，如「确认删除」）。' },
  { name: 'cancelText', type: 'string', default: "'取消'", description: '取消按钮文字。' },
  { name: 'danger', type: 'boolean', default: 'false', description: '设为 true 时确认按钮使用危险红色样式。' },
]

export function ConfirmDocPage() {
  const [lastResult, setLastResult] = useState<string>('尚未触发')

  return (
    <DocPage
      title="Confirm 确认弹窗"
      lead="无需在业务组件里手动声明开关状态的 Promise 确认弹窗，一行 await confirm() 即可获得布尔返回值。"
    >
      <DocSection
        title="常规与危险确认"
        description="点击遮罩、按键盘 Escape 或点击取消按钮时，Promise 均会安全返回 false。"
      >
        <Demo
          code={`const ok = await confirm({
  title: '确认删除该项目？',
  description: '删除后项目内的文档与附件将无法恢复。',
  confirmText: '确认删除',
  danger: true,
})
if (ok) toast.success('项目已删除')`}
        >
          <Button
            variant="secondary"
            onClick={async () => {
              const ok = await confirm({
                title: '确认发布这篇文档？',
                description: '发布后团队内所有成员都可以查看并评论。',
                confirmText: '立即发布',
              })
              setLastResult(ok ? 'true（已确认）' : 'false（已取消）')
              if (ok) toast.success('文档已发布')
            }}
          >
            常规确认
          </Button>

          <Button
            variant="danger"
            onClick={async () => {
              const ok = await confirm({
                title: '确认删除该项目？',
                description: '删除后项目内的文档与历史记录将无法恢复。',
                confirmText: '确认删除',
                cancelText: '保留项目',
                danger: true,
              })
              setLastResult(ok ? 'true（已删除）' : 'false（已取消）')
              if (ok) toast.warning('项目已删除')
            }}
          >
            危险确认 (danger)
          </Button>

          <Badge variant="code">返回值：{lastResult}</Badge>
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="confirm(options: ConfirmOptions): Promise<boolean>（需在根节点挂载一次 <ConfirmViewport />）"
          rows={CONFIRM_OPTIONS_PROPS}
        />
        <A11yNotes
          items={[
            <>底层复用 <code>Dialog</code> 并接入 <code>overlayStack</code>：即使在已打开的对话框中再次调用 <code>await confirm()</code>，按 <code>Escape</code> 也只会关闭顶层确认框并返回 <code>false</code>。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

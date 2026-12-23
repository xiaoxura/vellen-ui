import { useState } from 'react'
import {
  Badge,
  Button,
  CodeBlock,
  DescriptionList,
  Segmented,
  Table,
  ThemeToggle,
  useVellen,
} from 'vellen-ui'
import { Demo, DocPage, DocSection } from '../doc/DocKit'

const MOTION_TOKENS = [
  { token: '--vl-ms', val: '1（reduced 下为 0）', usage: '全局动效时长乘子，所有组件动画时长均乘以该变量' },
  { token: '--vl-dur-1 / 2 / 3 / 4', val: '90 / 150 / 240 / 340ms', usage: '按压反馈、状态淡变、弹层入场与抽屉滑行四档时长' },
  { token: '--vl-spring-soft', val: 'linear(...) · 460ms', usage: '0% 过冲柔和弹簧，用于 Dialog、Accordion 与 Progress' },
  { token: '--vl-spring', val: 'linear(...) · 420ms', usage: '~3% 微过冲标准弹簧，用于 SlidingNav、Segmented、Switch' },
  { token: '--vl-spring-snappy', val: 'linear(...) · 300ms', usage: '轻快回弹弹簧，用于 Button 按压释放、Popover 与 Tooltip' },
]

export function MotionGuidePage() {
  const { motion, setMotion } = useVellen()
  const [pulse, setPulse] = useState(false)

  return (
    <DocPage
      title="动效、浮层栈与无障碍"
      subtitle="Motion & Architecture"
      lead="vellen-ui 不引入 Framer Motion 等重型动画库，完全使用原生 CSS linear() 物理弹簧、View Transition API 圆形扩散以及统一叠层栈管理。"
    >
      <DocSection
        title="1. 全局动效开关与弹簧曲线体验"
        description="切换下方动效偏好，实时对比完整物理弹簧与无障碍减弱模式（--vl-ms: 0）。"
      >
        <Demo layout="col">
          <div className="u-between">
            <Segmented
              size="sm"
              aria-label="全局动效模式"
              value={motion}
              onChange={setMotion}
              options={[
                { value: 'auto', label: '跟随系统 (auto)' },
                { value: 'full', label: '强制开启 (full)' },
                { value: 'reduced', label: '减弱动效 (reduced)' },
              ]}
            />
            <div className="u-row">
              <span className="u-muted">点击体验圆形扩散换肤：</span>
              <ThemeToggle />
            </div>
          </div>

          <div className="u-row" style={{ gap: 12 }}>
            <Button size="sm" variant="secondary" onClick={() => setPulse((v) => !v)}>
              触发弹簧位移对比
            </Button>
            <div
              style={{
                flex: 1,
                height: 36,
                borderRadius: 'var(--vl-radius-control)',
                backgroundColor: 'var(--vl-bg)',
                border: '1px solid var(--vl-border)',
                position: 'relative',
                padding: 4,
              }}
            >
              <div
                style={{
                  width: 84,
                  height: 26,
                  borderRadius: 5,
                  backgroundColor: 'var(--vl-accent)',
                  color: 'var(--vl-accent-fg)',
                  fontSize: 12,
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transform: pulse ? 'translateX(140px)' : 'translateX(0px)',
                  transition: 'transform var(--vl-spring-dur) var(--vl-spring)',
                }}
              >
                spring
              </div>
            </div>
          </div>
        </Demo>

        <Table
          rowKey={(r) => r.token}
          data={MOTION_TOKENS}
          columns={[
            { key: 'token', header: '令牌', render: (r) => <code className="vl-mono">{r.token}</code> },
            { key: 'val', header: '曲线 / 时长', render: (r) => <Badge variant="code">{r.val}</Badge> },
            { key: 'usage', header: '适用组件', render: (r) => r.usage },
          ]}
        />
      </DocSection>

      <DocSection
        title="2. 全局叠层栈（overlayStack）"
        description="Dialog、Drawer、Select、DatePicker、ColorPicker、DropdownMenu、Popover、ContextMenu 和 CommandPalette 全部注册到同一全局叠层栈。"
      >
        <DescriptionList
          columns={3}
          items={[
            { label: '严格栈顶 ESC', value: '在 Dialog 内展开 Select 时按 Escape 仅关闭 Select，绝不穿透关闭外层 Dialog。' },
            { label: '引用计数滚动锁', value: '多个浮层同时打开时引用计数递增，全部关闭后才精确还原 body overflow。' },
            { label: '焦点陷阱与恢复', value: '打开时聚焦面板容器（不给关闭按钮套蓝框），关闭后精准还原至原触发元素。' },
          ]}
        />

        <CodeBlock
          filename="custom-overlay.tsx"
          code={`import { useBodyScrollLock, useFocusTrap, useOverlayEscape } from 'vellen-ui'

// 自定义业务浮层也可直接复用同一套叠层栈纪律
useOverlayEscape(open, onClose, preventClose)
useBodyScrollLock(open)
useFocusTrap(open, panelRef)`}
        />
      </DocSection>
    </DocPage>
  )
}

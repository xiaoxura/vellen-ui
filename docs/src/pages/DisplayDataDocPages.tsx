import { useState } from 'react'
import {
  Avatar,
  AvatarGroup,
  Badge,
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CodeBlock,
  Dialog,
  Group,
  Input,
  LiveDot,
  Progress,
  Row,
  Skeleton,
  Switch,
  Table,
  toast,
  type DialogSize,
} from 'vellen-ui'
import { A11yNotes, Demo, DocPage, DocSection, PropsTable } from '../doc/DocKit'

export function GroupDocPage() {
  const [autoSync, setAutoSync] = useState(true)
  const [notify, setNotify] = useState(false)

  return (
    <DocPage
      title="Group & Row 设置行"
      subtitle="Group · Row"
      lead="借鉴桌面与移动端偏好设置面板的分组行结构。用 1px 发丝线收束多项配置或入口，保持信息密度与视觉呼吸感平衡。"
    >
      <DocSection
        title="配置列表与可点击入口行"
        description="给 Row 传入 onClick 后自动具备悬停态、role='button'、键盘 Enter/Space 触发与内嵌焦点环；leading 可放置图标或头像，control 放置右侧开关、徽章或按钮。"
      >
        <Demo
          layout="block"
          code={`<Group>
  <Row
    label="云端增量同步"
    description="编辑后 3 秒内自动加密同步到远端存储"
    control={<Switch checked={autoSync} onCheckedChange={setAutoSync} />}
  />
  <Row
    label="异常告警推送"
    description="当构建或接口延迟超阈值时发送通知"
    control={<Switch checked={notify} onCheckedChange={setNotify} />}
  />
  <Row
    leading={<Avatar name="林知微" size="sm" />}
    label="工作区所有者"
    description="点击查看成员与权限详情"
    control={<Badge variant="code">Admin ›</Badge>}
    onClick={() => toast.info('打开成员权限详情')}
  />
</Group>`}
        >
          <Group>
            <Row
              label="云端增量同步"
              description="编辑后 3 秒内自动加密同步到远端存储"
              control={<Switch checked={autoSync} onCheckedChange={setAutoSync} aria-label="云端增量同步" />}
            />
            <Row
              label="异常告警推送"
              description="当构建或接口延迟超阈值时发送通知"
              control={<Switch checked={notify} onCheckedChange={setNotify} aria-label="异常告警推送" />}
            />
            <Row
              leading={<Avatar name="林知微" size="sm" />}
              label="工作区所有者"
              description="点击查看成员与权限详情"
              control={<Badge variant="code">Admin ›</Badge>}
              onClick={() => toast.info('打开成员权限详情')}
            />
          </Group>
        </Demo>
      </DocSection>

      <PropsTable
        title="Row 属性"
        rows={[
          { name: 'label', type: 'React.ReactNode', description: '行主标题' },
          { name: 'description', type: 'React.ReactNode', description: '标题下方的次级说明文字' },
          { name: 'leading', type: 'React.ReactNode', description: '左侧前置视觉位（图标、头像或序号）' },
          { name: 'control', type: 'React.ReactNode', description: '右侧控件位（Switch、Badge、Select、Button 等）' },
          { name: 'onClick', type: 'MouseEventHandler<HTMLDivElement>', description: '传入后整行变为可点击交互入口并启用键盘激活' },
        ]}
      />
      <A11yNotes
        items={[
          '交互式 Row 自动附加 role="button" 与 tabIndex={0}，响应 Enter 和 Space 键。',
          '采用 inset 内嵌焦点环，在 overflow: hidden 的 Group 卡片内聚焦时四边完整可见，不会被圆角裁切。',
        ]}
      />
    </DocPage>
  )
}

export function DisplayDocPage() {
  return (
    <DocPage
      title="Card · Badge · LiveDot · Avatar"
      subtitle="Core Display"
      lead="构成纸面卡片容器、状态标识、实时呼吸点与人物/实体头像的基础展示套件。"
    >
      <DocSection
        title="Badge 徽章与 LiveDot 实时呼吸点"
        description="7 种语义变体均基于主题 token 自动计算对比度；LiveDot 提供 success / accent / warning 三种实时脉冲色。"
      >
        <Demo
          code={`<Badge variant="default">默认</Badge>
<Badge variant="accent">强调</Badge>
<Badge variant="outline">描边</Badge>
<Badge variant="verified"><LiveDot tone="success" />在线</Badge>
<Badge variant="warning"><LiveDot tone="warning" size="sm" />排队中</Badge>
<Badge variant="danger">异常</Badge>
<Badge variant="code">v0.1.0</Badge>`}
        >
          <Badge variant="default">默认</Badge>
          <Badge variant="accent">强调</Badge>
          <Badge variant="outline">描边</Badge>
          <Badge variant="verified">
            <LiveDot tone="success" />
            在线
          </Badge>
          <Badge variant="warning">
            <LiveDot tone="warning" size="sm" />
            排队中
          </Badge>
          <Badge variant="danger">异常</Badge>
          <Badge variant="code">v0.1.0</Badge>
          <Badge variant="outline">
            <LiveDot tone="accent" />
            同步中
          </Badge>
        </Demo>
      </DocSection>

      <DocSection
        title="Avatar 头像与 AvatarGroup 叠放组"
        description="智能提取首字：中文/CJK 姓名取单字避免小圆圈内换行裁切，英文姓名取前两词首字母，计数字样（如 +9）原样保留。"
      >
        <Demo
          code={`<Avatar name="林知微" size="sm" />
<Avatar name="Alice Chen" size="md" />
<Avatar name="周明" size="lg" />
<Avatar name="DevOps" size="xl" />
<AvatarGroup>
  <Avatar name="林知微" size="md" />
  <Avatar name="周明" size="md" />
  <Avatar name="Alice Chen" size="md" />
  <Avatar name="+5" size="md" />
</AvatarGroup>`}
        >
          <Avatar name="林知微" size="sm" />
          <Avatar name="Alice Chen" size="md" />
          <Avatar name="周明" size="lg" />
          <Avatar name="DevOps" size="xl" />
          <AvatarGroup>
            <Avatar name="林知微" size="md" />
            <Avatar name="周明" size="md" />
            <Avatar name="Alice Chen" size="md" />
            <Avatar name="+5" size="md" />
          </AvatarGroup>
        </Demo>
      </DocSection>

      <DocSection
        title="Card 卡片组合"
        description="Card 支持 CardHeader / CardContent / CardFooter 结构化分槽，开启 interactive 后支持悬停描边加深与轻按反馈。"
      >
        <Demo
          layout="block"
          code={`<Card interactive onClick={() => toast.info('已选中节点卡片')}>
  <CardHeader>
    <strong>ap-southeast-1 · 新加坡节点</strong>
    <Badge variant="verified"><LiveDot />健康</Badge>
  </CardHeader>
  <CardContent>
    <p className="u-muted">P95 延迟 38ms · 最近 30 天可用性 99.98%</p>
  </CardContent>
  <CardFooter>
    <span className="u-muted">点击查看监控详情</span>
    <Button size="xs" variant="ghost">配置</Button>
  </CardFooter>
</Card>`}
        >
          <Card interactive onClick={() => toast.info('已选中节点卡片')}>
            <CardHeader>
              <strong style={{ fontSize: 14 }}>ap-southeast-1 · 新加坡节点</strong>
              <Badge variant="verified">
                <LiveDot />
                健康
              </Badge>
            </CardHeader>
            <CardContent>
              <p className="u-muted" style={{ margin: 0 }}>
                P95 延迟 38ms · 最近 30 天可用性 99.98%
              </p>
            </CardContent>
            <CardFooter>
              <span className="u-muted">点击查看监控详情</span>
              <Button
                size="xs"
                variant="outline"
                onClick={(e) => {
                  e.stopPropagation()
                  toast.success('打开节点配置')
                }}
              >
                配置
              </Button>
            </CardFooter>
          </Card>
        </Demo>
      </DocSection>

      <PropsTable
        rows={[
          { name: 'Card.interactive', type: 'boolean', default: 'false', description: '开启可点击悬停阴影与按压微位移' },
          { name: 'Badge.variant', type: "'default' | 'accent' | 'outline' | 'verified' | 'warning' | 'danger' | 'code'", default: "'default'", description: '徽章语义外观' },
          { name: 'LiveDot.tone / size', type: "'success' | 'accent' | 'warning' · 'sm' | 'md'", default: "'success' · 'md'", description: '呼吸指示点色调与尺寸' },
          { name: 'Avatar.name', type: 'string', description: '用于计算初始字母/单字与无障碍 aria-label' },
          { name: 'Avatar.src', type: 'string', description: '可选图片地址；不传时自动回退为高对比首字头像' },
          { name: 'Avatar.size', type: "'sm' | 'md' | 'lg' | 'xl'", default: "'md'", description: '尺寸（28 / 34 / 44 / 56px）' },
        ]}
      />
    </DocPage>
  )
}

export function DataDocPage() {
  const [showEmpty, setShowEmpty] = useState(false)
  const sampleRows = [
    { id: '01', pkg: 'vellen-ui/index.js', gzip: '15.2 KB', status: '稳定' },
    { id: '02', pkg: 'vellen-ui/styles.css', gzip: '11.8 KB', status: '稳定' },
    { id: '03', pkg: 'vellen-ui/tailwind.css', gzip: '0.9 KB', status: '可选' },
  ]

  return (
    <DocPage
      title="Table · Progress · Skeleton · CodeBlock"
      subtitle="Data Display"
      lead="用于结构化指标展示、任务进度反馈、首屏加载骨架与一键复制代码片段的整套数据展示组件。"
    >
      <DocSection
        title="Progress 进度条与 Skeleton 骨架屏"
        description="Progress 支持 4 种语义色与 sm / md 高度，数字使用 tabular-nums 防止跳动；Skeleton 在减少动效模式下自动切换为静态占位。"
      >
        <Demo
          layout="col"
          code={`<Progress label="类型检查与单测" value={100} showValue tone="verified" />
<Progress label="静态资源同步" value={68} showValue tone="accent" />
<Progress label="配额用量预警" value={88} showValue tone="warning" size="sm" />
<Progress label="失败重试队列" value={24} showValue tone="danger" size="sm" />`}
        >
          <Progress label="类型检查与单测" value={100} showValue tone="verified" />
          <Progress label="静态资源同步" value={68} showValue tone="accent" />
          <Progress label="配额用量预警" value={88} showValue tone="warning" size="sm" />
          <Progress label="失败重试队列" value={24} showValue tone="danger" size="sm" />
          <div className="u-row" style={{ width: '100%', paddingTop: 4 }}>
            <Skeleton width={36} height={36} circle />
            <div className="u-stack-sm" style={{ flex: 1 }}>
              <Skeleton width="42%" height={13} />
              <Skeleton width="76%" height={11} />
            </div>
          </div>
        </Demo>
      </DocSection>

      <DocSection
        title="Table 结构化表格（含空态）"
        description="原生语义 <table> 渲染，自动横向滚动防溢出，支持列对齐、caption 屏幕阅读器标题与 emptyText 空数据占位行。"
      >
        <Demo
          layout="col"
          code={`<Table
  caption="构建产物列表"
  rowKey={(r) => r.id}
  data={rows}
  emptyText="当前筛选条件下暂无构建产物"
  columns={[
    { key: 'id', header: 'ID', render: (r) => <span className="vl-mono">{r.id}</span> },
    { key: 'pkg', header: '产物路径', render: (r) => <code className="vl-mono">{r.pkg}</code> },
    { key: 'gzip', header: 'Gzip 体积', align: 'right', render: (r) => r.gzip },
  ]}
/>`}
        >
          <div className="u-row">
            <Button size="xs" variant="outline" onClick={() => setShowEmpty((v) => !v)}>
              {showEmpty ? '恢复示例数据' : '预览空数据状态'}
            </Button>
          </div>
          <Table
            caption="构建产物列表"
            rowKey={(r) => r.id}
            data={showEmpty ? [] : sampleRows}
            emptyText="当前筛选条件下暂无构建产物"
            columns={[
              { key: 'id', header: 'ID', render: (r) => <span className="vl-mono">{r.id}</span> },
              { key: 'pkg', header: '产物路径', render: (r) => <code className="vl-mono">{r.pkg}</code> },
              {
                key: 'status',
                header: '状态',
                render: (r) => <Badge variant={r.status === '稳定' ? 'verified' : 'outline'}>{r.status}</Badge>,
              },
              { key: 'gzip', header: 'Gzip 体积', align: 'right', render: (r) => <span className="vl-mono">{r.gzip}</span> },
            ]}
          />
        </Demo>
      </DocSection>

      <DocSection
        title="CodeBlock 代码块"
        description="使用 Maple Mono NF CN 等宽字体渲染，内置一键复制（并在非 HTTPS 局域网环境自动降级到 execCommand）。"
      >
        <Demo layout="block">
          <CodeBlock
            filename="theme-override.css"
            language="css"
            code={`:root {
  --vl-accent: #1F6E58;
  --vl-radius-control: 6px;
}`}
          />
        </Demo>
      </DocSection>

      <PropsTable
        rows={[
          { name: 'Table.columns', type: 'ReadonlyArray<TableColumn<T>>', description: '列配置，含 key / header / align / render' },
          { name: 'Table.data / rowKey', type: 'ReadonlyArray<T> · (row, idx) => Key', description: '行数据与唯一键生成函数' },
          { name: 'Table.emptyText', type: 'React.ReactNode', default: "'暂无数据'", description: 'data 为空时跨列展示的提示文案' },
          { name: 'Progress.value / max', type: 'number · number', default: '— · 100', description: '当前进度值与最大值（自动钳位到 0–100%）' },
          { name: 'Progress.tone / size', type: "'accent' | 'verified' | 'warning' | 'danger' · 'sm' | 'md'", default: "'accent' · 'md'", description: '语义色与轨道粗细' },
          { name: 'Skeleton.width / height / circle', type: 'number | string · number | string · boolean', description: '骨架占位尺寸与圆形模式' },
          { name: 'CodeBlock.code / filename / language', type: 'string', description: '代码文本、顶部文件名标识与语言标注' },
        ]}
      />
    </DocPage>
  )
}

export function OverlayDocPage() {
  const [open, setOpen] = useState(false)
  const [size, setSize] = useState<DialogSize>('md')
  const [lockedOpen, setLockedOpen] = useState(false)

  return (
    <DocPage
      title="Dialog & Toast"
      subtitle="Dialog · ToastViewport"
      lead="模态对话框与非阻塞轻量通知。Dialog 接入全局 overlayStack 实现多浮层 ESC 栈与焦点陷阱，Toast 支持 4 种语义、悬停暂停倒计时、操作按钮与 800ms 重复去重。"
    >
      <DocSection
        title="Dialog 尺寸与锁定模式"
        description="提供 sm / md / lg / xl / 2xl / full 六档宽度；在表单提交中可设置 preventClose 禁止误触遮罩或按 ESC 关闭。"
      >
        <Demo
          code={`<Dialog
  open={open}
  onClose={() => setOpen(false)}
  size="md"
  title="新建 API 密钥"
  description="创建后请妥善保管，密钥仅展示一次。"
  footer={
    <>
      <Button variant="ghost" onClick={() => setOpen(false)}>取消</Button>
      <Button onClick={handleCreate}>确认创建</Button>
    </>
  }
>
  <Input placeholder="例如：ci-deploy-bot" />
</Dialog>`}
        >
          {(['sm', 'md', 'lg'] as DialogSize[]).map((s) => (
            <Button
              key={s}
              variant={s === 'md' ? 'primary' : 'secondary'}
              onClick={() => {
                setSize(s)
                setOpen(true)
              }}
            >
              打开 {s.toUpperCase()} 弹窗
            </Button>
          ))}
          <Button variant="outline" onClick={() => setLockedOpen(true)}>
            preventClose 锁定弹窗
          </Button>
        </Demo>
      </DocSection>

      <DocSection
        title="Toast 命令式通知"
        description="应用根节点挂载一次 <ToastViewport /> 后，可在任意事件回调或异步函数中直接调用 toast.success / info / warning / error；支持 action 撤销按钮与 duration: 0 常驻通知。"
      >
        <Demo
          code={`toast.success('配置已保存')
toast.info('已切换至紧凑密度')
toast.warning('连接波动，正在重连')
toast.error('上传失败，请重试', {
  duration: 0,
  action: { label: '立即重试', onClick: () => retry() },
})`}
        >
          <Button variant="secondary" onClick={() => toast.success('配置已成功保存到工作区')}>
            Success
          </Button>
          <Button variant="secondary" onClick={() => toast.info('检测到新的主题令牌更新')}>
            Info
          </Button>
          <Button variant="secondary" onClick={() => toast.warning('当前 API 配额剩余不足 10%')}>
            Warning
          </Button>
          <Button
            variant="danger"
            onClick={() =>
              toast.error('同步远端仓库超时', {
                duration: 0,
                action: {
                  label: '重试',
                  onClick: () => toast.success('已重新加入同步队列'),
                },
              })
            }
          >
            常驻 Error + Action
          </Button>
        </Demo>
      </DocSection>

      <PropsTable
        title="Dialog & Toast 属性"
        rows={[
          { name: 'Dialog.open / onClose', type: 'boolean · () => void', description: '受控开关与关闭回调' },
          { name: 'Dialog.size', type: "'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full'", default: "'md'", description: '弹窗最大宽度档位' },
          { name: 'Dialog.title / description', type: 'React.ReactNode', description: '标题与副标题，自动关联 aria-labelledby / aria-describedby' },
          { name: 'Dialog.footer / headerActions', type: 'React.ReactNode', description: '底部操作区与头部右侧自定义附加操作' },
          { name: 'Dialog.preventClose', type: 'boolean', default: 'false', description: '隐藏关闭按钮并拦截遮罩点击与 Escape 键' },
          { name: 'toast[type](msg, options)', type: 'ToastOptions', description: '支持 duration（0 为常驻）、id（更新去重）、action（操作按钮）' },
        ]}
      />
      <A11yNotes
        items={[
          'Dialog 打开后焦点优先落在带 autoFocus 的表单项或面板容器上（避免关闭按钮出现突兀蓝框），关闭时自动还原焦点至触发按钮。',
          'Dialog 内嵌 Select / Popover / DatePicker 时，按 Escape 仅关闭最顶层浮层，不会连带关闭 Dialog。',
          'ToastViewport 默认使用 aria-live="polite"（error 使用 role="alert"），鼠标悬停或键盘聚焦期间自动暂停倒计时。',
        ]}
      />

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        size={size}
        title={`Dialog 示例（${size.toUpperCase()}）`}
        description="按 Escape 或点击遮罩关闭，关闭后焦点自动还原到触发按钮。"
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>取消</Button>
            <Button
              onClick={() => {
                setOpen(false)
                toast.success('已提交弹窗表单')
              }}
            >
              确认提交
            </Button>
          </>
        }
      >
        <div className="u-stack-sm">
          <label className="u-label" htmlFor="dlg-token-name">密钥备注名</label>
          <Input id="dlg-token-name" autoFocus placeholder="例如：ci-release-bot" />
        </div>
      </Dialog>

      <Dialog
        open={lockedOpen}
        onClose={() => setLockedOpen(false)}
        size="sm"
        preventClose
        title="正在写入发布归档"
        description="preventClose={true} 时将隐藏右上角关闭按钮并忽略遮罩点击与 Escape，直到用户点击下方按钮。"
        footer={<Button onClick={() => setLockedOpen(false)}>模拟完成并关闭</Button>}
      >
        <Progress value={64} label="校验构件签名" showValue />
      </Dialog>
    </DocPage>
  )
}

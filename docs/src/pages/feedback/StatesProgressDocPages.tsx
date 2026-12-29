import { useState } from 'react'
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardContent,
  EmptyState,
  Progress,
  ProgressRing,
  Segmented,
  Skeleton,
  Spinner,
  type ProgressTone,
  type SkeletonAnimation,
  toast,
} from 'vellen-ui'
import { InboxIcon, SearchIcon } from '../../../../src/core/icons'
import { A11yNotes, Demo, DocPage, DocSection, PropsTable, type PropRow } from '../../doc/DocKit'

const EMPTY_STATE_PROPS: PropRow[] = [
  { name: 'title', type: 'React.ReactNode', required: true, description: '空状态主标题。' },
  { name: 'description', type: 'React.ReactNode', description: '解释原因或提示下一步操作的说明文字。' },
  { name: 'icon', type: 'React.ReactNode', description: '顶部图标槽位（如 InboxIcon、SearchIcon）。' },
  { name: 'action', type: 'React.ReactNode', description: '下方引导操作按钮。' },
  { name: 'compact', type: 'boolean', default: 'false', description: '紧凑模式，缩减上下留白，适合放在表格或侧栏卡片内。' },
]

export function EmptyStateDocPage() {
  return (
    <DocPage
      title="EmptyState 空状态"
      lead="列表为空或搜索无匹配结果时的引导占位面板，支持标准尺寸与内嵌紧凑模式。"
    >
      <DocSection
        title="标准与紧凑模式"
        description="左侧为标准页面级空状态，右侧为开启 compact 的紧凑内嵌样式。"
      >
        <Demo
          layout="block"
          code={`<EmptyState
  icon={<InboxIcon size={22} />}
  title="还没有任何文档"
  description="新建第一篇文档，开始记录项目想法与协作笔记。"
  action={<Button size="sm" variant="primary">新建文档</Button>}
/>
<EmptyState compact icon={<SearchIcon size={20} />} title="没有找到匹配内容" />`}
        >
          <div className="u-grid-2">
            <EmptyState
              icon={<InboxIcon size={22} />}
              title="还没有任何文档"
              description="新建第一篇文档，开始记录项目想法与团队笔记。"
              action={
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => toast.success('已新建空白文档')}
                >
                  新建文档
                </Button>
              }
            />
            <EmptyState
              compact
              icon={<SearchIcon size={20} />}
              title="未找到匹配「季度预算」的结果"
              description="试试换个关键词，或清空当前筛选条件。"
              action={
                <Button size="sm" variant="secondary" onClick={() => toast.info('已清空筛选词')}>
                  清空筛选
                </Button>
              }
            />
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="EmptyStateProps"
          extendsNote="继承 Omit<React.HTMLAttributes<HTMLDivElement>, 'title'>，支持 ref 转发"
          rows={EMPTY_STATE_PROPS}
        />
        <A11yNotes
          items={[
            <>标题采用 <code>&lt;h3&gt;</code> 渲染，装饰图标默认标记 <code>aria-hidden=&quot;true&quot;</code>。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

const PROGRESS_RING_PROPS: PropRow[] = [
  { name: 'value', type: 'number', required: true, description: '当前数值（0..max）。' },
  { name: 'max', type: 'number', default: '100', description: '最大值上限。' },
  { name: 'size', type: 'number', default: '76', description: '圆环外径（px）。' },
  { name: 'strokeWidth', type: 'number', default: '9', description: '轨道与进度描边宽度（px）。' },
  { name: 'tone', type: "'accent' | 'verified' | 'warning' | 'danger'", default: "'accent'", description: '语义色系。' },
  { name: 'showValue', type: 'boolean', default: 'true', description: '是否在圆环中心显示百分比数字。' },
  { name: 'label', type: 'string', description: '无障碍进度条名称（aria-label）。' },
  { name: 'children', type: 'React.ReactNode', description: '自定义中心内容（传入时覆盖默认百分比数字）。' },
]

const PROGRESS_PROPS: PropRow[] = [
  { name: 'value', type: 'number', required: true, description: '当前进度值（自动约束在 [0, max] 范围内）。' },
  { name: 'max', type: 'number', default: '100', description: '最大值基准。' },
  { name: 'label', type: 'React.ReactNode', description: '左上方指标名称。' },
  { name: 'showValue', type: 'boolean', default: 'false', description: '是否在右上角显示等宽百分比读数。' },
  { name: 'tone', type: "'accent' | 'verified' | 'warning' | 'danger'", default: "'accent'", description: '进度条填充色调。' },
  { name: 'size', type: "'sm' | 'md'", default: "'md'", description: '轨道粗细档位。' },
]

export function ProgressDocPage() {
  const [val, setVal] = useState(64)
  const autoTone: ProgressTone = val >= 100 ? 'verified' : val >= 85 ? 'warning' : 'accent'

  return (
    <DocPage
      title="Progress 进度条"
      lead="展示任务完成度或容量占比的水平进度条，填充宽度采用柔和无过冲弹簧平滑推进。"
    >
      <DocSection
        title="色调与尺寸"
        description="提供四种语义色调，以及 md 标准轨道与 sm 细轨道两档尺寸。"
      >
        <Demo
          layout="col"
          code={`<Progress label="云端空间 (accent)" value={58} showValue tone="accent" />
<Progress label="上传完成 (verified)" value={100} showValue tone="verified" />
<Progress label="流量预警 (warning · sm)" value={84} showValue tone="warning" size="sm" />
<Progress label="容量已满 (danger · sm)" value={96} showValue tone="danger" size="sm" />`}
        >
          <div className="u-stack" style={{ width: '100%', maxWidth: 480 }}>
            <Progress label="云端存储空间" value={58} showValue tone="accent" />
            <Progress label="附件上传完成" value={100} showValue tone="verified" />
            <Progress label="本月流量使用 (sm)" value={84} showValue tone="warning" size="sm" />
            <Progress label="磁盘剩余空间不足 (sm)" value={96} showValue tone="danger" size="sm" />
          </div>
        </Demo>
      </DocSection>

      <DocSection
        title="动态推进"
        description="点击按钮观察进度条弹簧过渡与右上角等宽数字变化。"
      >
        <Demo
          layout="col"
          code={`<Progress label="文件导出进度" value={val} showValue tone={autoTone} />`}
        >
          <div className="u-stack" style={{ width: '100%', maxWidth: 480 }}>
            <Progress label="文件导出进度" value={val} showValue tone={autoTone} />
            <div className="u-row" style={{ justifyContent: 'center' }}>
              <Button size="xs" variant="secondary" onClick={() => setVal((v) => Math.max(0, v - 20))}>
                -20%
              </Button>
              <Button size="xs" variant="secondary" onClick={() => setVal((v) => Math.min(100, v + 20))}>
                +20%
              </Button>
              <Button size="xs" variant="primary" onClick={() => setVal(100)}>
                跳至 100%
              </Button>
            </div>
          </div>
        </Demo>
      </DocSection>

      <DocSection
        title="环形进度（ProgressRing）"
        description="适合仪表盘、额度卡片或紧凑状态区，支持自定义直径、描边粗细与语义色。"
      >
        <Demo
          code={`<ProgressRing value={72} label="存储空间" />
<ProgressRing value={100} tone="verified" label="同步完成" />
<ProgressRing value={86} tone="warning" size={64} strokeWidth={7} label="内存占用" />`}
        >
          <ProgressRing value={val} label="当前进度" />
          <ProgressRing value={100} tone="verified" label="同步完成" />
          <ProgressRing value={86} tone="warning" size={64} strokeWidth={7} label="内存占用" />
          <ProgressRing value={34} tone="danger" size={64} strokeWidth={7} label="剩余配额" />
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="ProgressProps"
          extendsNote="继承 React.HTMLAttributes<HTMLDivElement>，支持 ref 转发"
          rows={PROGRESS_PROPS}
        />
        <PropsTable
          title="ProgressRingProps"
          extendsNote="继承 React.HTMLAttributes<HTMLDivElement>，ref 转发至外层 <div role='progressbar'>"
          rows={PROGRESS_RING_PROPS}
        />
        <A11yNotes
          items={[
            <>进度轨道声明 <code>role=&quot;progressbar&quot;</code>，输出归一化后的 <code>aria-valuemin=&#123;0&#125;</code>、<code>aria-valuemax=&#123;100&#125;</code> 与 <code>aria-valuenow</code>。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

const SKELETON_PROPS: PropRow[] = [
  { name: 'variant', type: "'text' | 'circle' | 'rect' | 'pill'", default: "'text'", description: '几何形状：文字行（text）、正圆头像（circle）、媒体/卡片方块（rect）、胶囊按钮（pill）。' },
  { name: 'width', type: 'number | string', description: '宽度（数字默认 px，字符串支持 % 等）。text/rect 默认 100%，circle 默认 40，pill 默认 88。' },
  { name: 'height', type: 'number | string', description: '高度。默认：text 13、rect 96、pill 32，circle 默认与宽度相等。' },
  { name: 'circle', type: 'boolean', default: 'false', description: 'variant="circle" 的简写（向后兼容）。' },
  { name: 'lines', type: 'number', default: '1', description: 'variant="text" 时渲染的行数，大于 1 时末行自动缩短至 68%。' },
  { name: 'lineGap', type: 'number', default: '10', description: '多行文字骨架之间的垂直间距（px）。' },
  { name: 'animation', type: "'shimmer' | 'pulse' | 'none'", default: "'shimmer'", description: '动效模式：斜向流光扫过（shimmer）、柔和呼吸（pulse）或静止底色（none）。' },
  { name: 'radius', type: 'number | string', description: '自定义圆角覆盖值。' },
]

export function SkeletonDocPage() {
  const [loading, setLoading] = useState(true)
  const [anim, setAnim] = useState<SkeletonAnimation>('shimmer')

  return (
    <DocPage
      title="Skeleton 骨架屏"
      lead="在异步内容到达前预先勾勒版面轮廓，等数据返回后原地替换不跳动；支持文字多行、圆形头像、媒体块、胶囊按钮及三种动效模式。"
    >
      <DocSection
        title="四种形状"
        description="text 为单行文字、circle 为头像、rect 为图片或卡片块、pill 为胶囊按钮或标签。"
      >
        <Demo
          layout="block"
          code={`<Skeleton width="55%" />
<Skeleton variant="circle" width={44} />
<Skeleton variant="rect" width={200} height={112} />
<Skeleton variant="pill" width={96} />`}
        >
          <div className="u-stack" style={{ maxWidth: 420, margin: '0 auto' }}>
            <Skeleton width="55%" />
            <div className="u-row" style={{ gap: 14 }}>
              <Skeleton variant="circle" width={36} />
              <Skeleton variant="circle" width={48} />
              <Skeleton variant="pill" width={92} />
              <Skeleton variant="pill" width={68} height={26} />
            </div>
            <Skeleton variant="rect" width={220} height={112} />
          </div>
        </Demo>
      </DocSection>

      <DocSection
        title="多行段落与动效模式"
        description="通过 lines 一键生成段落骨架（末行自动收短至 68%），可在流光、呼吸与静止三种模式间切换。"
      >
        <Demo
          layout="block"
          code={`<Skeleton lines={4} animation="shimmer" />`}
        >
          <div className="u-stack" style={{ maxWidth: 480, margin: '0 auto' }}>
            <div>
              <Segmented<SkeletonAnimation>
                size="sm"
                aria-label="骨架屏动效模式"
                value={anim}
                onChange={setAnim}
                options={[
                  { value: 'shimmer', label: '斜向流光' },
                  { value: 'pulse', label: '柔和呼吸' },
                  { value: 'none', label: '静止底色' },
                ]}
              />
            </div>
            <Skeleton lines={4} animation={anim} />
          </div>
        </Demo>
      </DocSection>

      <DocSection
        title="加载态与真实内容切换"
        description="按真实内容的轮廓拼接骨架并在外层卡片标注 aria-busy，点击按钮体验原地切换。"
      >
        <Demo
          layout="block"
          code={`<Card aria-busy={loading}>
  <CardContent className="u-stack">
    {loading ? (
      <>
        <div className="u-row" style={{ flexWrap: 'nowrap', gap: 12 }}>
          <Skeleton variant="circle" width={40} />
          <Skeleton lines={2} width="58%" />
        </div>
        <Skeleton variant="rect" height={110} />
        <Skeleton lines={3} />
      </>
    ) : (
      /* 真实卡片内容 */
    )}
  </CardContent>
</Card>`}
        >
          <div className="u-stack" style={{ maxWidth: 440, margin: '0 auto' }}>
            <Card aria-busy={loading}>
              <CardContent className="u-stack">
                {loading ? (
                  <>
                    <div className="u-row" style={{ flexWrap: 'nowrap', gap: 12 }}>
                      <Skeleton variant="circle" width={40} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <Skeleton lines={2} lineGap={8} width="62%" />
                      </div>
                      <Skeleton variant="pill" width={54} height={24} />
                    </div>
                    <Skeleton variant="rect" height={108} />
                    <Skeleton lines={3} />
                    <div className="u-row" style={{ gap: 8 }}>
                      <Skeleton variant="pill" width={88} height={32} />
                      <Skeleton variant="pill" width={72} height={32} />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="u-row" style={{ flexWrap: 'nowrap', gap: 12 }}>
                      <Avatar name="林知微" size="md" />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 650 }}>林知微 · 产品设计师</div>
                        <div className="u-muted">更新于 3 分钟前</div>
                      </div>
                      <Badge size="sm" variant="verified">已发布</Badge>
                    </div>
                    <div
                      style={{
                        height: 108,
                        borderRadius: 'var(--vl-radius-box)',
                        background:
                          'linear-gradient(125deg, var(--vl-accent-soft), color-mix(in srgb, var(--vl-verified) 14%, var(--vl-card)))',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 13.5,
                        fontWeight: 600,
                        color: 'var(--vl-accent-text)',
                      }}
                    >
                      vellen-ui 2.0 视觉规范预览图
                    </div>
                    <div style={{ fontSize: 13.5, lineHeight: 1.62, color: 'var(--vl-text-muted)' }}>
                      已完成胶囊控件、表格跟随高亮、浮起白底侧栏导航以及 6 个 AI 交互组件的浅深色走查。
                    </div>
                    <div className="u-row" style={{ gap: 8 }}>
                      <Button size="sm" variant="primary" onClick={() => toast.success('已打开预览')}>
                        查看详情
                      </Button>
                      <Button size="sm" variant="secondary" onClick={() => toast.info('链接已复制')}>
                        分享
                      </Button>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
            <div>
              <Button size="sm" variant="secondary" onClick={() => setLoading((v) => !v)}>
                {loading ? '切换为已加载内容' : '回到加载骨架'}
              </Button>
            </div>
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="SkeletonProps"
          extendsNote="继承 React.HTMLAttributes<HTMLSpanElement>，ref 转发至 <span>"
          rows={SKELETON_PROPS}
        />
        <A11yNotes
          items={[
            <>单个骨架节点自带 <code>aria-hidden=&quot;true&quot;</code>，不暴露给读屏也不参与键盘焦点。</>,
            <>建议在父级加载容器标注 <code>aria-busy=&quot;true&quot;</code>，数据到达后移除；减弱动效环境下自动停在静态底色。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

const SPINNER_PROPS: PropRow[] = [
  { name: 'size', type: "'xs' | 'sm' | 'md' | 'lg'", default: "'md'", description: '旋转圆弧直径（12 / 15 / 20 / 28px）。' },
  { name: 'label', type: 'React.ReactNode', description: '右侧伴随说明文字；省略时自动输出屏幕阅读器可见的隐藏文字「加载中」。' },
]

export function SpinnerDocPage() {
  return (
    <DocPage
      title="Spinner 加载指示"
      lead="轻量内联 SVG 旋转圆弧指示器，自动继承父元素文字颜色，在减弱动效模式下会自动停止旋转。"
    >
      <DocSection
        title="尺寸与文字"
        description="并排展示 xs、sm、md、lg 四档尺寸以及带说明文案的加载状态。"
      >
        <Demo
          code={`<Spinner size="xs" />
<Spinner size="sm" />
<Spinner size="md" />
<Spinner size="lg" />
<Spinner size="sm" label="正在同步内容…" />`}
        >
          <Spinner size="xs" />
          <Spinner size="sm" />
          <Spinner size="md" />
          <Spinner size="lg" />
          <Spinner size="sm" label="正在同步内容…" />
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="SpinnerProps"
          extendsNote="继承 React.HTMLAttributes<HTMLSpanElement>，支持 ref 转发"
          rows={SPINNER_PROPS}
        />
        <A11yNotes
          items={[
            <>容器声明 <code>role=&quot;status&quot; aria-live=&quot;polite&quot;</code>，未传 <code>label</code> 时也会自动渲染 <code>.vl-sr-only</code>「加载中」供读屏软件识别。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

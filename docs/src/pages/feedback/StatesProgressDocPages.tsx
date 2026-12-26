import { useState } from 'react'
import {
  Badge,
  Button,
  Card,
  CardContent,
  EmptyState,
  Progress,
  Skeleton,
  Spinner,
  type ProgressTone,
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

      <DocSection title="API">
        <PropsTable
          title="ProgressProps"
          extendsNote="继承 React.HTMLAttributes<HTMLDivElement>，支持 ref 转发"
          rows={PROGRESS_PROPS}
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
  { name: 'width', type: 'number | string', default: "'100%'", description: '宽度（数字默认补 px，字符串支持百分比如 "65%"）。' },
  { name: 'height', type: 'number | string', default: '14', description: '高度。' },
  { name: 'circle', type: 'boolean', default: 'false', description: '设为 true 时渲染正圆占位（适合头像骨架）。' },
]

export function SkeletonDocPage() {
  return (
    <DocPage
      title="Skeleton 骨架屏"
      lead="在异步内容加载完成前预先撑开版面尺寸的柔和流光占位块，避免数据返回时页面跳动。"
    >
      <DocSection
        title="占位与内容对比"
        description="并排对比加载中的圆形与文本条骨架，以及加载完成后的真实名片卡片。"
      >
        <Demo
          layout="block"
          code={`<div className="u-row">
  <Skeleton circle width={38} height={38} />
  <div className="u-stack-sm" style={{ flex: 1 }}>
    <Skeleton width="45%" height={14} />
    <Skeleton width="72%" height={12} />
  </div>
</div>`}
        >
          <div className="u-grid-2">
            <Card aria-busy="true">
              <CardContent className="u-stack">
                <div className="u-row" style={{ flexWrap: 'nowrap', gap: 12 }}>
                  <Skeleton circle width={38} height={38} />
                  <div className="u-stack-sm" style={{ flex: 1 }}>
                    <Skeleton width="45%" height={14} />
                    <Skeleton width="72%" height={12} />
                  </div>
                </div>
                <Skeleton width="100%" height={12} />
                <Skeleton width="84%" height={12} />
              </CardContent>
            </Card>

            <Card>
              <CardContent className="u-stack">
                <div className="u-between">
                  <div>
                    <div style={{ fontWeight: 650 }}>林知微 · 产品设计师</div>
                    <div className="u-muted">更新于 12 分钟前</div>
                  </div>
                  <Badge size="sm" variant="verified">在线</Badge>
                </div>
                <div style={{ fontSize: 13.5, lineHeight: 1.6 }}>
                  已完成新版本按钮圆角、无边框输入框与首页微卡片排版校对。
                </div>
              </CardContent>
            </Card>
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="SkeletonProps"
          extendsNote="继承 React.HTMLAttributes<HTMLSpanElement>，支持 ref 转发"
          rows={SKELETON_PROPS}
        />
        <A11yNotes
          items={[
            <>单个骨架节点标记 <code>aria-hidden=&quot;true&quot;</code>，建议在父级加载容器上添加 <code>aria-busy=&quot;true&quot;</code>；减弱动效模式下流光动画自动静止。</>,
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

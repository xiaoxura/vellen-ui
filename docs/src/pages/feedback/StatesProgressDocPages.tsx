import { useState } from 'react'
import {
  Badge,
  Button,
  Card,
  CardContent,
  EmptyState,
  Progress,
  Segmented,
  Skeleton,
  Spinner,
  Switch,
  type ProgressTone,
  type SpinnerSize,
  toast,
} from 'vellen-ui'
import { InboxIcon, SearchIcon } from '../../../../src/core/icons'
import { A11yNotes, Demo, DocPage, DocSection, PropsTable, type PropRow } from '../../doc/DocKit'

const EMPTY_STATE_PROPS: PropRow[] = [
  { name: 'title', type: 'React.ReactNode', required: true, description: '空状态主引导标题。' },
  { name: 'description', type: 'React.ReactNode', description: '解释为什么为空以及下一步如何操作的补充说明。' },
  { name: 'icon', type: 'React.ReactNode', description: '顶部柔和视觉图形槽位（如 InboxIcon、SearchIcon）。' },
  { name: 'action', type: 'React.ReactNode', description: '下方主引导动作按钮槽位（如「新建项目」、「清空筛选词」）。' },
  { name: 'compact', type: 'boolean', default: 'false', description: '紧凑内嵌模式，专为 Table 空表兜底或窄侧栏卡片缩减上下留白。' },
]

export function EmptyStateDocPage() {
  const [compact, setCompact] = useState(false)

  return (
    <DocPage
      title="EmptyState 空状态"
      subtitle="EmptyState"
      lead="在初始零数据、过滤无匹配或权限缺省时给出清晰下一步行动指引的结构化占位卡。支持标准画布级与表格内嵌 compact 双规格。"
      importCode="import { EmptyState } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/empty-state.css"
    >
      <DocSection
        title="标准空态与紧凑内嵌模式（compact）"
        description="优秀的空状态不该只写冷冰冰的『暂无数据』，而应交代当前上下文并提供一键恢复或创建入口。"
      >
        <Demo
          layout="block"
          controls={
            <div className="u-between" style={{ width: '100%' }}>
              <span className="u-label">切换上下留白规格</span>
              <div className="u-row" style={{ gap: 8 }}>
                <span className="u-label">紧凑模式 (compact)</span>
                <Switch size="sm" checked={compact} onCheckedChange={setCompact} />
              </div>
            </div>
          }
          code={`<EmptyState
  compact={${compact}}
  icon={<InboxIcon size={22} />}
  title="尚未创建任何发布快照"
  description="在本地执行 npm run build 后，可将首批签名构件归档至当前工作区。"
  action={<Button size="sm" variant="primary">创建首个快照</Button>}
/>`}
        >
          <div className="u-grid-2">
            <EmptyState
              compact={compact}
              icon={<InboxIcon size={22} />}
              title="尚未创建任何发布快照"
              description="本地执行构建校验通过后，可将首批签名构件归档至当前仓库。"
              action={
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => toast.success('已启动快照归档向导')}
                >
                  创建首个快照
                </Button>
              }
            />
            <EmptyState
              compact={compact}
              icon={<SearchIcon size={20} />}
              title="未找到匹配「arm64-musl」的产物"
              description="当前分支仅开启了 darwin-arm64 与 linux-x64 构建目标。"
              action={
                <Button size="sm" variant="secondary" onClick={() => toast.info('已重置过滤词')}>
                  重置筛选条件
                </Button>
              }
            />
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API 参考">
        <PropsTable
          title="EmptyStateProps"
          extendsNote="继承 Omit<React.HTMLAttributes<HTMLDivElement>, 'title'>，支持 ref 转发"
          rows={EMPTY_STATE_PROPS}
        />
        <A11yNotes
          items={[
            <>主标题采用语义化 <code>&lt;h3&gt;</code> 渲染，内置装饰 SVG 图标均默认标记 <code>aria-hidden=&quot;true&quot;</code>，不向屏幕阅读器制造冗余朗读噪音。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

const PROGRESS_PROPS: PropRow[] = [
  { name: 'value', type: 'number', required: true, description: '当前已完成进度数值（内部自动安全钳位至 [0, max]）。' },
  { name: 'max', type: 'number', default: '100', description: '满分基准值。' },
  { name: 'label', type: 'React.ReactNode', description: '轨道左上方显示的指标名称。' },
  { name: 'showValue', type: 'boolean', default: 'false', description: '是否在右上角以 tabular-nums 等宽百分比显示当前进度。' },
  { name: 'tone', type: "'accent' | 'verified' | 'warning' | 'danger'", default: "'accent'", description: '填充条语义色调（例如磁盘 >85% 切为 warning，>95% 切为 danger）。' },
  { name: 'size', type: "'sm' | 'md'", default: "'md'", description: '进度轨道粗细（4px / 7px）。' },
]

export function ProgressDocPage() {
  const [val, setVal] = useState(68)
  const autoTone: ProgressTone = val >= 100 ? 'verified' : val >= 85 ? 'warning' : 'accent'

  return (
    <DocPage
      title="Progress 进度条"
      subtitle="Progress"
      lead="确定性任务完成度或配额水位的线性度量条。填充宽度由 --vl-spring-soft 临界阻尼曲线驱动，平滑推进且绝不过冲溢出 100% 边界。"
      importCode="import { Progress } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/progress.css"
    >
      <DocSection
        title="四色水位语义与动态步进实测"
        description="点击下方步进按钮观察柔和弹簧推进与右上角等宽百分比读数。"
      >
        <Demo
          layout="col"
          controls={
            <div className="u-between" style={{ width: '100%' }}>
              <span className="u-label">动态调节进度值（value = {val}%）</span>
              <div className="u-row" style={{ gap: 6 }}>
                <Button size="xs" variant="outline" onClick={() => setVal((v) => Math.max(0, v - 20))}>
                  -20%
                </Button>
                <Button size="xs" variant="secondary" onClick={() => setVal((v) => Math.min(100, v + 20))}>
                  +20%
                </Button>
                <Button size="xs" variant="primary" onClick={() => setVal(100)}>
                  直达 100%
                </Button>
              </div>
            </div>
          }
          code={`<Progress label="构建分包压缩进度" value={${val}} showValue tone="${autoTone}" />`}
        >
          <div className="u-stack" style={{ maxWidth: 'min(100%, 520px)' }}>
            <Progress
              label="构建分包压缩进度（自动联动语义色）"
              value={val}
              showValue
              tone={autoTone}
            />
            <Progress label="单测通过率 (verified)" value={100} showValue tone="verified" size="sm" />
            <Progress label="对象存储月度带宽水位 (warning)" value={84} showValue tone="warning" size="sm" />
            <Progress label="内存交换区占用告警 (danger)" value={96} showValue tone="danger" size="sm" />
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API 参考">
        <PropsTable
          title="ProgressProps"
          extendsNote="继承 React.HTMLAttributes<HTMLDivElement>，支持 ref 转发"
          rows={PROGRESS_PROPS}
        />
        <A11yNotes
          items={[
            <>进度轨道 <code>.vl-progress__track</code> 遵循 WAI-ARIA <code>role=&quot;progressbar&quot;</code> 契约，将进度归一化至百分比区间并输出 <code>aria-valuemin=&#123;0&#125;</code>、<code>aria-valuemax=&#123;100&#125;</code> 与钳位取整后的 <code>aria-valuenow</code>。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

const SKELETON_PROPS: PropRow[] = [
  { name: 'width', type: 'number | string', default: "'100%'", description: '占位条宽度（数字默认补 px，字符串支持百分比如 "65%"）。' },
  { name: 'height', type: 'number | string', default: '14', description: '占位条高度。' },
  { name: 'circle', type: 'boolean', default: 'false', description: '设为 true 时渲染 9999px 正圆骨架（适合 Avatar 头像占位）。' },
]

export function SkeletonDocPage() {
  const [loaded, setLoaded] = useState(false)

  return (
    <DocPage
      title="Skeleton 骨架屏"
      subtitle="Skeleton"
      lead="在首屏结构已知但异步数据尚未抵达时，用克制的纸墨微光扫掠（--vl-skeleton-base / --vl-skeleton-shine）稳定版面几何尺寸，彻底避免内容加载瞬间的布局偏移（CLS）。"
      importCode="import { Skeleton } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/progress.css"
    >
      <DocSection
        title="等几何尺寸卡片骨架 → 真实内容平滑切换"
        description="切换开关对比骨架占位态与真实成员审计卡的等高度对齐效果。"
      >
        <Demo
          layout="block"
          controls={
            <div className="u-between" style={{ width: '100%' }}>
              <span className="u-label">模拟异步数据返回</span>
              <div className="u-row" style={{ gap: 8 }}>
                <span className="u-label">数据已就绪</span>
                <Switch size="sm" checked={loaded} onCheckedChange={setLoaded} />
              </div>
            </div>
          }
          code={`<div className="u-row">
  <Skeleton circle width={36} height={36} />
  <div className="u-stack-sm" style={{ flex: 1 }}>
    <Skeleton width="42%" height={14} />
    <Skeleton width="78%" height={12} />
  </div>
</div>`}
        >
          <Card style={{ maxWidth: 'min(100%, 460px)' }}>
            <CardContent className="u-stack">
              {!loaded ? (
                <>
                  <div className="u-row" style={{ flexWrap: 'nowrap', gap: 12 }}>
                    <Skeleton circle width={38} height={38} />
                    <div className="u-stack-sm" style={{ flex: 1 }}>
                      <Skeleton width="45%" height={14} />
                      <Skeleton width="72%" height={12} />
                    </div>
                  </div>
                  <Skeleton width="100%" height={12} />
                  <Skeleton width="86%" height={12} />
                </>
              ) : (
                <>
                  <div className="u-between">
                    <div>
                      <div style={{ fontWeight: 650 }}>林知微 · 核心设计架构师</div>
                      <div className="u-muted">最近提交：faf9138 · 12 分钟前</div>
                    </div>
                    <Badge size="sm" variant="verified">已签名</Badge>
                  </div>
                  <div style={{ fontSize: 13.5, lineHeight: 1.6 }}>
                    已完成全库 43 个组件样式分包的零 !important 校验与三层字体栈解耦。
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </Demo>
      </DocSection>

      <DocSection title="API 参考">
        <PropsTable
          title="SkeletonProps"
          extendsNote="继承 React.HTMLAttributes<HTMLSpanElement>，支持 ref 转发"
          rows={SKELETON_PROPS}
        />
        <A11yNotes
          items={[
            <>单个装饰骨架节点标记 <code>aria-hidden=&quot;true&quot;</code>；建议在父级加载区块上设置 <code>aria-busy=&quot;true&quot;</code>；在减弱动效模式下扫掠流光自动静止（时长乘以 <code>--vl-ms: 0</code>）。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

const SPINNER_PROPS: PropRow[] = [
  { name: 'size', type: "'xs' | 'sm' | 'md' | 'lg'", default: "'md'", description: '旋转圆弧直径档位（12px / 15px / 20px / 28px）。' },
  { name: 'label', type: 'React.ReactNode', description: '加载说明文案：传入时并排渲染可视文本，未传时自动注入隐藏的 .vl-sr-only "加载中" 供读屏软件识别。' },
]

export function SpinnerDocPage() {
  const [size, setSize] = useState<SpinnerSize>('md')

  return (
    <DocPage
      title="Spinner 加载指示"
      subtitle="Spinner"
      lead="未知剩余耗时场景下的纯内联 SVG 旋转圆弧指示器。严守动效无障碍契约：旋转周期绑定 calc(700ms * var(--vl-ms))，在系统开启减弱动效时自动停止旋转降级为静态柔和标识。"
      importCode="import { Spinner } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/spinner.css"
    >
      <DocSection
        title="四档尺寸与内联文案配搭"
        description="默认继承父元素的 currentColor，因此无论是放在强调色按钮还是次级文字旁都无需额外指定颜色。"
      >
        <Demo
          controls={
            <Segmented
              size="sm"
              aria-label="Spinner 尺寸"
              value={size}
              onChange={setSize}
              options={[
                { value: 'xs', label: 'xs (12px)' },
                { value: 'sm', label: 'sm (15px)' },
                { value: 'md', label: 'md (20px)' },
                { value: 'lg', label: 'lg (28px)' },
              ]}
            />
          }
          code={`<Spinner size="${size}" label="正在同步增量索引…" />`}
        >
          <Spinner size="xs" />
          <Spinner size="sm" />
          <Spinner size="md" />
          <Spinner size="lg" />
          <span style={{ marginLeft: 12 }}>
            <Spinner size={size} label="正在校验 S3 存储桶校验和…" />
          </span>
        </Demo>
      </DocSection>

      <DocSection title="API 参考">
        <PropsTable
          title="SpinnerProps"
          extendsNote="继承 React.HTMLAttributes<HTMLSpanElement>，支持 ref 转发"
          rows={SPINNER_PROPS}
        />
        <A11yNotes
          items={[
            <>容器声明 <code>role=&quot;status&quot; aria-live=&quot;polite&quot;</code>；即使不传可视 <code>label</code>，内部也会自动输出 <code>&lt;span className=&quot;vl-sr-only&quot;&gt;加载中&lt;/span&gt;</code> 确保不成为无名空标签。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

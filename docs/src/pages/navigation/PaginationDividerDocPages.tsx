import { useState } from 'react'
import {
  Badge,
  Button,
  Card,
  CardContent,
  Divider,
  Pagination,
  Switch,
} from 'vellen-ui'
import { A11yNotes, Demo, DocPage, DocSection, PropsTable, type PropRow } from '../../doc/DocKit'

const PAGINATION_PROPS: PropRow[] = [
  {
    name: 'page',
    type: 'number',
    required: true,
    description: '当前页码（1-indexed）。',
  },
  {
    name: 'pageSize',
    type: 'number',
    required: true,
    description: '每页展示条数。',
  },
  {
    name: 'total',
    type: 'number',
    required: true,
    description: '数据总记录条数。',
  },
  {
    name: 'onPageChange',
    type: '(nextPage: number) => void',
    required: true,
    description: '点击页码、上一页/下一页或首尾跳转按钮时的回调。',
  },
  {
    name: 'onPageSizeChange',
    type: '(nextSize: number) => void',
    description: '传入后在右侧渲染每页条数 Select 切换器。',
  },
  {
    name: 'pageSizeOptions',
    type: 'number[]',
    default: '[10, 20, 50, 100]',
    description: '每页条数下拉候选数组（配合 onPageSizeChange 生效）。',
  },
  {
    name: 'compact',
    type: 'boolean',
    default: 'false',
    description: '紧凑模式：隐藏中间展开页码窗，仅保留起止记录范围与翻页箭头，适合窄屏或侧栏底部。',
  },
  {
    name: 'className',
    type: 'string',
    description: '外层 <nav> 容器自定义类名。',
  },
  {
    name: 'aria-label',
    type: 'string',
    default: "'分页导航'",
    description: '分页 <nav> 地标容器的无障碍名称。',
  },
]

export function PaginationDocPage() {
  const [page, setPage] = useState(4)
  const [pageSize, setPageSize] = useState(20)
  const [compact, setCompact] = useState(false)
  const total = 348

  return (
    <DocPage
      title="Pagination 分页"
      subtitle="Pagination"
      lead="长数据集的等宽页码切片导航器。内置智能省略号窗口折叠、首尾页直达、每页容量调整（Select 联动）与窄容器 compact 精简模式，翻页时页码宽度稳定不晃动。"
      importCode="import { Pagination } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/pagination.css"
    >
      <DocSection
        title="完整页码窗、容量切换与紧凑模式"
        description="页数较多时自动折叠首尾外侧页码为省略号，调整每页条数时可在回调中将页码重置回第 1 页。"
      >
        <Demo
          layout="col"
          controls={
            <div className="u-between" style={{ width: '100%' }}>
              <span className="u-label">
                当前区间：第 {(page - 1) * pageSize + 1}–{Math.min(total, page * pageSize)} 条 / 共 {total} 条
              </span>
              <div className="u-row" style={{ gap: 8 }}>
                <span className="u-label">紧凑模式 (compact)</span>
                <Switch size="sm" checked={compact} onCheckedChange={setCompact} />
              </div>
            </div>
          }
          code={`<Pagination
  page={page}
  pageSize={pageSize}
  total={348}
  compact={${compact}}
  onPageChange={setPage}
  onPageSizeChange={(size) => { setPageSize(size); setPage(1) }}
/>`}
        >
          <Pagination
            page={page}
            pageSize={pageSize}
            total={total}
            compact={compact}
            onPageChange={setPage}
            onPageSizeChange={(size) => {
              setPageSize(size)
              setPage(1)
            }}
          />
        </Demo>
      </DocSection>

      <DocSection
        title="零记录与单页边界态"
        description="当 total=0 或仅 1 页时，首尾与翻页箭头自动安全置灰禁用。"
      >
        <Demo layout="col">
          <Pagination page={1} pageSize={20} total={0} onPageChange={() => {}} />
          <Pagination page={1} pageSize={20} total={8} compact onPageChange={() => {}} />
        </Demo>
      </DocSection>

      <DocSection title="API 参考">
        <PropsTable
          title="PaginationProps"
          extendsNote="继承 React.HTMLAttributes<HTMLElement>，支持 ref 转发至 <nav>"
          rows={PAGINATION_PROPS}
        />
        <A11yNotes
          items={[
            <>外层使用 <code>&lt;nav aria-label=&quot;分页导航&quot;&gt;</code>，当前激活页按钮显式携带 <code>aria-current=&quot;page&quot;</code>，首尾与上下页图标按钮均配备完整中文 <code>aria-label</code>。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

const DIVIDER_PROPS: PropRow[] = [
  {
    name: 'orientation',
    type: "'horizontal' | 'vertical'",
    default: "'horizontal'",
    description: '分割线走向：水平贯通区块（horizontal）或行内操作栏垂直短线（vertical）。',
  },
  {
    name: 'label',
    type: 'React.ReactNode',
    description: '水平分割线中央镶嵌的分组标题或徽标（传入时双侧发丝线自动对称避让）。',
  },
]

export function DividerDocPage() {
  return (
    <DocPage
      title="Divider 分割线"
      subtitle="Divider"
      lead="基于 --vl-border（13% / 15% 墨色混合）绘制的 1px 纸面发丝分割线。支持水平区块切分、居中嵌字章节线与行内工具条垂直分隔。"
      importCode="import { Divider } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/divider.css"
    >
      <DocSection
        title="无字发丝线、嵌字标题线与行内竖线"
        description="试试点击下方底色开关切换『托盘 surface / 画布 bg』，检验 1px 发丝线在两级纸面上的克制对比。"
      >
        <Demo
          layout="block"
          code={`<Divider />
<Divider label="以下为可选高级网关策略" />
<div className="u-row">
  <span>ESM 14.2 KB</span>
  <Divider orientation="vertical" style={{ height: 14 }} />
  <span>CSS 15.8 KB</span>
  <Divider orientation="vertical" style={{ height: 14 }} />
  <Badge size="sm" variant="verified">0 Deps</Badge>
</div>`}
        >
          <Card style={{ maxWidth: 'min(100%, 540px)' }}>
            <CardContent className="u-stack">
              <div className="u-between">
                <strong>构建产物签名报告</strong>
                <div className="u-row" style={{ gap: 10 }}>
                  <span className="vl-mono u-muted">ESM 14.2 KB</span>
                  <Divider orientation="vertical" style={{ height: 14 }} />
                  <span className="vl-mono u-muted">CSS 15.8 KB</span>
                  <Divider orientation="vertical" style={{ height: 14 }} />
                  <Badge size="sm" variant="verified">
                    0 Deps
                  </Badge>
                </div>
              </div>

              <Divider />

              <p className="u-muted" style={{ margin: 0 }}>
                全部 43 份单组件样式分包均已通过零 !important 静态扫描校验。
              </p>

              <Divider label="可选分发目标" />

              <div className="u-row">
                <Button size="xs" variant="secondary">
                  同步本地 S3 桶
                </Button>
                <Button size="xs" variant="outline">
                  归档离线 Tarball
                </Button>
              </div>
            </CardContent>
          </Card>
        </Demo>
      </DocSection>

      <DocSection title="API 参考">
        <PropsTable
          title="DividerProps"
          extendsNote="继承 React.HTMLAttributes<HTMLDivElement>，支持 ref 转发"
          rows={DIVIDER_PROPS}
        />
        <A11yNotes
          items={[
            <>根节点声明语义化 <code>role=&quot;separator&quot;</code> 并同步 <code>aria-orientation=&quot;horizontal | vertical&quot;</code>。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

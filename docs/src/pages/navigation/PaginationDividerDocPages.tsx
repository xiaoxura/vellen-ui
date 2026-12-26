import { useState } from 'react'
import {
  Badge,
  Button,
  Card,
  CardContent,
  Divider,
  Pagination,
} from 'vellen-ui'
import { A11yNotes, Demo, DocPage, DocSection, PropsTable, type PropRow } from '../../doc/DocKit'

const PAGINATION_PROPS: PropRow[] = [
  {
    name: 'page',
    type: 'number',
    required: true,
    description: '当前页码（从 1 开始）。',
  },
  {
    name: 'pageSize',
    type: 'number',
    required: true,
    description: '每页条数。',
  },
  {
    name: 'total',
    type: 'number',
    required: true,
    description: '总记录条数。',
  },
  {
    name: 'onPageChange',
    type: '(nextPage: number) => void',
    required: true,
    description: '点击页码或翻页按钮时的回调。',
  },
  {
    name: 'onPageSizeChange',
    type: '(nextSize: number) => void',
    description: '传入后在右侧显示每页条数选择器。',
  },
  {
    name: 'pageSizeOptions',
    type: 'number[]',
    default: '[10, 20, 50, 100]',
    description: '每页条数候选项（搭配 onPageSizeChange 生效）。',
  },
  {
    name: 'compact',
    type: 'boolean',
    default: 'false',
    description: '紧凑模式，仅保留记录范围与翻页箭头，适合窄屏或侧边栏底部。',
  },
  {
    name: 'className',
    type: 'string',
    description: '外层 <nav> 附加类名。',
  },
  {
    name: 'aria-label',
    type: 'string',
    default: "'分页导航'",
    description: '分页容器的无障碍名称。',
  },
]

export function PaginationDocPage() {
  const [page, setPage] = useState(4)
  const [pageSize, setPageSize] = useState(20)
  const [compactPage, setCompactPage] = useState(2)

  return (
    <DocPage
      title="Pagination 分页"
      lead="长列表页码导航器，支持省略号自动折叠、每页条数切换与紧凑模式，翻页时等宽数字平稳不晃动。"
    >
      <DocSection
        title="基础用法"
        description="页数较多时自动折叠两侧页码为省略号，传入 onPageSizeChange 可在右侧切换每页容量。"
      >
        <Demo
          code={`<Pagination
  page={page}
  pageSize={pageSize}
  total={348}
  onPageChange={setPage}
  onPageSizeChange={(size) => { setPageSize(size); setPage(1) }}
/>`}
        >
          <Pagination
            page={page}
            pageSize={pageSize}
            total={348}
            onPageChange={setPage}
            onPageSizeChange={(size) => {
              setPageSize(size)
              setPage(1)
            }}
          />
        </Demo>
      </DocSection>

      <DocSection
        title="紧凑与边界"
        description="并排展示 compact 精简模式，以及数据为空（total=0）时的自动置灰保护。"
      >
        <Demo
          layout="col"
          code={`<Pagination compact page={compactPage} pageSize={10} total={86} onPageChange={setCompactPage} />
<Pagination page={1} pageSize={20} total={0} onPageChange={() => {}} />`}
        >
          <Pagination
            compact
            page={compactPage}
            pageSize={10}
            total={86}
            onPageChange={setCompactPage}
            aria-label="紧凑分页"
          />
          <Pagination page={1} pageSize={20} total={0} onPageChange={() => {}} aria-label="空数据分页" />
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="PaginationProps"
          extendsNote="继承 React.HTMLAttributes<HTMLElement>，支持 ref 转发至 <nav>"
          rows={PAGINATION_PROPS}
        />
        <A11yNotes
          items={[
            <>使用 <code>&lt;nav aria-label=&quot;分页导航&quot;&gt;</code> 包裹，当前页按钮带有 <code>aria-current=&quot;page&quot;</code>，首尾与上下页按钮均带有中文 <code>aria-label</code>。</>,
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
    description: '方向：水平贯通线（horizontal）或行内垂直短线（vertical）。',
  },
  {
    name: 'label',
    type: 'React.ReactNode',
    description: '水平分割线中央嵌入的短文字或徽标。',
  },
]

export function DividerDocPage() {
  return (
    <DocPage
      title="Divider 分割线"
      lead="极淡的 1px 柔和分割线，用于区分内容段落、嵌入分组小标题或分隔行内信息。"
    >
      <DocSection
        title="水平与嵌字"
        description="默认绘制通栏发丝横线，传入 label 可在中央嵌入说明短句。"
      >
        <Demo
          layout="block"
          code={`<Divider />
<Divider label="或使用以下方式导出" />`}
        >
          <Card style={{ maxWidth: 480, margin: '0 auto' }}>
            <CardContent className="u-stack">
              <div style={{ fontWeight: 600 }}>周度设计小结</div>
              <p className="u-muted" style={{ margin: 0 }}>
                已完成首页四列卡片墙与全部基础表单组件的无边框视觉调整。
              </p>
              <Divider />
              <Divider label="导出格式" />
              <div className="u-row" style={{ justifyContent: 'center' }}>
                <Button size="xs" variant="secondary">导出 PDF</Button>
                <Button size="xs" variant="secondary">复制 Markdown</Button>
              </div>
            </CardContent>
          </Card>
        </Demo>
      </DocSection>

      <DocSection
        title="行内竖线"
        description="orientation=&quot;vertical&quot; 用于在同一行文字或徽标之间做轻量区隔。"
      >
        <Demo
          code={`<div className="u-row">
  <span>更新于 10 分钟前</span>
  <Divider orientation="vertical" style={{ height: 14 }} />
  <span>字数 1,280</span>
  <Divider orientation="vertical" style={{ height: 14 }} />
  <Badge size="sm" variant="verified">已发布</Badge>
</div>`}
        >
          <div className="u-row" style={{ gap: 12 }}>
            <span className="u-muted">更新于 10 分钟前</span>
            <Divider orientation="vertical" style={{ height: 14 }} />
            <span className="u-muted">字数 1,280</span>
            <Divider orientation="vertical" style={{ height: 14 }} />
            <Badge size="sm" variant="verified">已发布</Badge>
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="DividerProps"
          extendsNote="继承 React.HTMLAttributes<HTMLDivElement>，支持 ref 转发"
          rows={DIVIDER_PROPS}
        />
        <A11yNotes
          items={[
            <>声明 <code>role=&quot;separator&quot;</code> 并同步 <code>aria-orientation=&quot;horizontal | vertical&quot;</code>。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

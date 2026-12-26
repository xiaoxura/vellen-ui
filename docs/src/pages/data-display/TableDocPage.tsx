import { useMemo, useState } from 'react'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  LiveDot,
  Switch,
  Table,
  type TableColumn,
  type TableSortOrder,
  toast,
} from 'vellen-ui'
import { SearchIcon } from '../../../../src/core/icons'
import { A11yNotes, Demo, DocPage, DocSection, PropsTable, type PropRow } from '../../doc/DocKit'

interface BundleRecord {
  id: string
  entry: string
  layer: string
  gzipKb: number
  buildMs: number
  status: 'verified' | 'canary' | 'locked'
  note: string
}

const BUNDLE_DATA: readonly BundleRecord[] = [
  {
    id: 'b-full',
    entry: 'vellen-ui/styles.css',
    layer: '@layer components',
    gzipKb: 16.4,
    buildMs: 38,
    status: 'verified',
    note: '全量基础令牌、物理弹簧动效与全部组件样式合集',
  },
  {
    id: 'b-base',
    entry: 'vellen-ui/styles/base.css',
    layer: ':root + @layer',
    gzipKb: 2.9,
    buildMs: 11,
    status: 'verified',
    note: '按需引入唯一前置包（Tokens + Motion + 焦点环）',
  },
  {
    id: 'b-table',
    entry: 'vellen-ui/styles/table.css',
    layer: '@layer components',
    gzipKb: 1.8,
    buildMs: 9,
    status: 'verified',
    note: '排序表头、粘性滚动、多选高亮行与骨架占位态（自动内联 selection 依赖）',
  },
  {
    id: 'b-themes',
    entry: 'vellen-ui/themes.css',
    layer: '[data-vl-theme]',
    gzipKb: 2.1,
    buildMs: 12,
    status: 'canary',
    note: '12 套浅色与 4 套暗色纸墨主题 6 色定义',
  },
  {
    id: 'b-esm',
    entry: 'vellen-ui (ESM Core)',
    layer: 'Tree-shakeable JS',
    gzipKb: 24.6,
    buildMs: 142,
    status: 'locked',
    note: '含 overlayStack、View Transition 引擎与全部 React 组件（核心锁定不可归档）',
  },
]

const TABLE_PROPS: PropRow[] = [
  {
    name: 'columns',
    type: 'readonly TableColumn<T>[]',
    required: true,
    description: '列定义数组，声明列头、单元格渲染器、列宽、三向对齐、单行省略与列排序规则。',
  },
  {
    name: 'data',
    type: 'readonly T[]',
    required: true,
    description: '数据源记录数组。',
  },
  {
    name: 'rowKey',
    type: '(row: T, index: number) => string | number',
    required: true,
    description: '提取每行稳定唯一主键的函数；在列排序前基于原始顺序（originalIndex）一次性计算并锁定行身份，切换排序方向时选中项绝不漂移。',
  },
  {
    name: 'sortKey / sortOrder',
    type: "string / 'asc' | 'desc' | null",
    description: '受控排序列名与方向；表头点击按 asc → desc → null（恢复原序）三态循环切换。',
  },
  {
    name: 'defaultSortKey / defaultSortOrder',
    type: "string / 'asc' | 'desc'",
    default: "defaultSortOrder: 'asc'",
    description: '非受控初始排序列与方向（配合列 sortable 比较函数即可纯前端零状态代码自动排序）。',
  },
  {
    name: 'onSortChange',
    type: '(key: string, order: TableSortOrder) => void',
    description: '点击可排序表头时的回调，便于联动后端接口远程排序。',
  },
  {
    name: 'selectedKeys / defaultSelectedKeys',
    type: 'readonly (string | number)[]',
    description: '受控或非受控已勾选行主键列表；传入任一多选属性后自动在首列渲染支持半选（indeterminate）的全选框。',
  },
  {
    name: 'onSelectedKeysChange',
    type: '(keys: (string | number)[], selectedRows: T[]) => void',
    description: '勾选单行或点击表头全选时的回调，同时回传主键数组与对应原始行对象。',
  },
  {
    name: 'rowSelectable',
    type: '(row: T) => boolean',
    description: '按行判断是否允许勾选；返回 false 的行复选框自动禁用，且表头全选操作会自动跳过该行。',
  },
  {
    name: 'loading / loadingRows',
    type: 'boolean / number',
    default: 'false / 4',
    description: '加载状态：空表时渲染对齐列宽的 Skeleton 骨架行；已有数据时显示顶部进度指示与柔和遮罩，并同步封锁行复选框、列排序与行点击/键盘激活。',
  },
  {
    name: 'empty / emptyText',
    type: 'React.ReactNode',
    default: "emptyText: '暂无数据'",
    description: '数据为空且非 loading 时的空状态展示；empty 支持传入完整 <EmptyState> 自定义节点。',
  },
  {
    name: 'striped / dense',
    type: 'boolean',
    default: 'false / false',
    description: 'striped 开启隔行微灰斑马纹；dense 进一步压缩单元格上下间距适合超高密日志流。',
  },
  {
    name: 'stickyHeader',
    type: 'boolean',
    default: 'false',
    description: '显式开启表头吸顶（position: sticky）；需设为 true 才会吸顶，常与 maxHeight 配合使用。',
  },
  {
    name: 'maxHeight',
    type: 'number | string',
    description: '外层滚动容器的最大高度（如 200 或 "18rem"），配合 stickyHeader 实现表体纵向滚动时表头常驻可见。',
  },
  {
    name: 'onRowClick',
    type: '(row: T, index: number) => void',
    description: '行点击回调（如唤起右侧详情 Drawer）；点击首列复选框时已做冒泡隔离，不会误触行点击。',
  },
  {
    name: 'caption',
    type: 'string',
    description: '原生 <caption> 无障碍表格标题。',
  },
  {
    name: 'className',
    type: 'string',
    description: '附加到外层 .vl-table-wrap 滚动包裹容器的自定义类名。',
  },
  {
    name: 'tableClassName',
    type: 'string',
    description: '附加到底层原生 <table> 元素的自定义类名。',
  },
]

const TABLE_COLUMN_PROPS: PropRow[] = [
  { name: 'key', type: 'string', required: true, description: '列唯一标识键（同时作为排序 sortKey）。' },
  { name: 'header', type: 'React.ReactNode', required: true, description: '表头单元格内容。' },
  { name: 'render', type: '(row: T, index: number) => React.ReactNode', required: true, description: '数据单元格渲染函数。' },
  {
    name: 'align',
    type: "'left' | 'center' | 'right'",
    default: "'left'",
    description: '三向对齐；设为 right 时自动启用 tabular-nums 等宽数字排版且无任何 !important。',
  },
  { name: 'width', type: 'number | string', description: '固定列宽或百分比（如 140、"28%"）。' },
  {
    name: 'sortable',
    type: 'boolean | ((a: T, b: T) => number)',
    description: '开启列排序；传比较函数支持本地即时排序，传 true 支持按同名字段或受控服务端排序。',
  },
  { name: 'ellipsis', type: 'boolean', default: 'false', description: '超出列宽时单行省略号截断（text-overflow: ellipsis）。' },
]

export function TableDocPage() {
  const [query, setQuery] = useState('')
  const [selectedKeys, setSelectedKeys] = useState<Array<string | number>>(['b-full', 'b-table'])
  const [loading, setLoading] = useState(false)
  const [striped, setStriped] = useState(false)
  const [dense, setDense] = useState(false)
  const [forceEmpty, setForceEmpty] = useState(false)
  const [controlledSort, setControlledSort] = useState<{ key: string; order: TableSortOrder }>({
    key: 'gzipKb',
    order: 'desc',
  })

  const filteredData = useMemo(() => {
    if (forceEmpty) return []
    const q = query.trim().toLowerCase()
    if (!q) return BUNDLE_DATA
    return BUNDLE_DATA.filter((r) =>
      `${r.entry} ${r.layer} ${r.note}`.toLowerCase().includes(q),
    )
  }, [forceEmpty, query])

  const columns = useMemo<Array<TableColumn<BundleRecord>>>(
    () => [
      {
        key: 'entry',
        header: '导出入口',
        width: '26%',
        sortable: (a, b) => a.entry.localeCompare(b.entry),
        render: (r) => <code className="vl-mono" style={{ fontWeight: 600 }}>{r.entry}</code>,
      },
      {
        key: 'status',
        header: '状态',
        align: 'center',
        width: 112,
        render: (r) =>
          r.status === 'verified' ? (
            <Badge size="sm" variant="verified">
              <LiveDot />
              已签发
            </Badge>
          ) : r.status === 'canary' ? (
            <Badge size="sm" variant="accent">
              灰度中
            </Badge>
          ) : (
            <Badge size="sm" variant="outline">
              核心锁定
            </Badge>
          ),
      },
      {
        key: 'gzipKb',
        header: 'Gzip 体积',
        align: 'right',
        width: 116,
        sortable: (a, b) => a.gzipKb - b.gzipKb,
        render: (r) => <span className="vl-mono">{r.gzipKb.toFixed(1)} KB</span>,
      },
      {
        key: 'buildMs',
        header: '构建耗时',
        align: 'right',
        width: 110,
        sortable: (a, b) => a.buildMs - b.buildMs,
        render: (r) => <span className="vl-mono u-muted">{r.buildMs} ms</span>,
      },
      {
        key: 'note',
        header: '职责说明 (ellipsis)',
        ellipsis: true,
        render: (r) => <span className="u-muted" title={r.note}>{r.note}</span>,
      },
    ],
    [],
  )

  return (
    <DocPage
      title="Table 数据表格"
      subtitle="Table"
      lead="面向高密度研发后台与数据审阅工作台的核心表格组件。零第三方依赖原生支持受控/非受控三态列排序、支持半选与行级禁选的多选框、对齐列宽的加载骨架屏、结构化空态、吸顶滚动表头与斑马纹。"
      importCode="import { Table, type TableColumn, type TableSortOrder } from 'vellen-ui'"
      styleEntry="vellen-ui/styles/table.css"
    >
      <DocSection
        title="全功能交互工作台：三态排序 + 半选多选 + 加载与空态切换"
        description="点击『Gzip 体积』或『构建耗时』表头按升序 → 降序 → 原始序切换；注意最后一行『核心锁定』设置了 rowSelectable={() => false}，点击全选时会自动跳过锁定行。"
      >
        <Demo
          layout="block"
          controls={
            <div className="u-between" style={{ width: '100%' }}>
              <div className="u-row" style={{ gap: 14 }}>
                <label className="u-row" style={{ gap: 6, cursor: 'pointer' }}>
                  <span className="u-label">加载态 (loading)</span>
                  <Switch size="sm" checked={loading} onCheckedChange={setLoading} />
                </label>
                <label className="u-row" style={{ gap: 6, cursor: 'pointer' }}>
                  <span className="u-label">模拟空表</span>
                  <Switch size="sm" checked={forceEmpty} onCheckedChange={setForceEmpty} />
                </label>
                <label className="u-row" style={{ gap: 6, cursor: 'pointer' }}>
                  <span className="u-label">斑马纹 (striped)</span>
                  <Switch size="sm" checked={striped} onCheckedChange={setStriped} />
                </label>
                <label className="u-row" style={{ gap: 6, cursor: 'pointer' }}>
                  <span className="u-label">紧凑行 (dense)</span>
                  <Switch size="sm" checked={dense} onCheckedChange={setDense} />
                </label>
              </div>
              <div style={{ width: 220, maxWidth: '100%' }}>
                <Input
                  size="sm"
                  clearable
                  leading={<SearchIcon size={13} />}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="过滤分包名称…"
                />
              </div>
            </div>
          }
          code={`<Table
  rowKey={(r) => r.id}
  columns={columns}
  data={filteredData}
  loading={loading}
  striped={striped}
  dense={dense}
  sortKey={controlledSort.key}
  sortOrder={controlledSort.order}
  onSortChange={(key, order) => setControlledSort({ key, order })}
  selectedKeys={selectedKeys}
  onSelectedKeysChange={(keys) => setSelectedKeys(keys)}
  rowSelectable={(row) => row.status !== 'locked'}
  onRowClick={(row) => toast.info(\`查看分包：\${row.entry}\`)}
/>`}
        >
          <Card padding="none">
            {selectedKeys.length > 0 && (
              <div
                className="u-between"
                style={{
                  padding: '9px 16px',
                  borderBottom: '1px solid var(--vl-border)',
                  backgroundColor: 'var(--vl-accent-soft)',
                }}
              >
                <span style={{ fontSize: 13, fontWeight: 600 }}>
                  已勾选 <span className="vl-mono">{selectedKeys.length}</span> 项可操作构建产物
                </span>
                <div className="u-row" style={{ gap: 6 }}>
                  <Button
                    size="xs"
                    variant="primary"
                    onClick={() => toast.success(`已为 ${selectedKeys.length} 项产物生成签名摘要`)}
                  >
                    批量生成 SHA-256
                  </Button>
                  <Button size="xs" variant="ghost" onClick={() => setSelectedKeys([])}>
                    取消选择
                  </Button>
                </div>
              </div>
            )}

            <Table
              rowKey={(r) => r.id}
              columns={columns}
              data={filteredData}
              loading={loading}
              loadingRows={4}
              striped={striped}
              dense={dense}
              sortKey={controlledSort.key}
              sortOrder={controlledSort.order}
              onSortChange={(key, order) => setControlledSort({ key, order })}
              selectedKeys={selectedKeys}
              onSelectedKeysChange={(keys) => setSelectedKeys(keys)}
              rowSelectable={(row) => row.status !== 'locked'}
              onRowClick={(row) => toast.info(`已选中产物：${row.entry} (${row.gzipKb} KB)`)}
              empty={
                <EmptyState
                  compact
                  title="没有匹配的构建分包"
                  description="尝试清空搜索关键词或关闭上方的『模拟空表』开关。"
                  action={
                    <Button
                      size="xs"
                      variant="secondary"
                      onClick={() => {
                        setQuery('')
                        setForceEmpty(false)
                      }}
                    >
                      重置筛选条件
                    </Button>
                  }
                />
              }
            />
          </Card>
        </Demo>
      </DocSection>

      <DocSection
        title="固定表头纵向滚动（stickyHeader + maxHeight）与空表加载骨架屏"
        description="开启模拟空表 + loading 时，表格会自动根据当前列数与列对齐渲染等高的 Skeleton 骨架占位；长列表同时开启 stickyHeader 并设置 maxHeight 后表头在容器内吸顶常驻。"
      >
        <Demo
          layout="col"
          code={`{/* 1. 首次请求尚未返回时的空表骨架屏 */}
<Table columns={columns} data={[]} loading loadingRows={3} rowKey={(r) => r.id} />

{/* 2. 固定高度吸顶表头 */}
<Table columns={columns} data={manyRows} stickyHeader maxHeight={200} rowKey={(r) => r.id} />`}
        >
          <div className="u-stack">
            <span className="u-label">1. 空表首次加载骨架屏（loading + data=[]）：</span>
            <Table
              rowKey={(r) => r.id}
              columns={columns.slice(0, 4)}
              data={[]}
              loading
              loadingRows={3}
            />

            <span className="u-label">2. 固定高度吸顶表头（maxHeight=190 + stickyHeader）：</span>
            <Table
              rowKey={(r) => r.id}
              columns={columns.slice(0, 4)}
              data={[
                ...BUNDLE_DATA,
                { id: 'b-dialog', entry: 'vellen-ui/styles/dialog.css', layer: '@layer components', gzipKb: 1.4, buildMs: 8, status: 'verified', note: '模态框动画与尺寸' },
                { id: 'b-select', entry: 'vellen-ui/styles/select.css', layer: '@layer components', gzipKb: 1.6, buildMs: 9, status: 'verified', note: '下拉菜单定位' },
                { id: 'b-input', entry: 'vellen-ui/styles/input.css', layer: '@layer components', gzipKb: 1.5, buildMs: 8, status: 'verified', note: '前后缀复合输入' },
              ]}
              stickyHeader
              maxHeight={190}
              dense
            />
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API 参考">
        <PropsTable
          title="TableProps<T>"
          extendsNote="继承 Omit<React.TableHTMLAttributes<HTMLTableElement>, 'children'>，支持 ref 转发至底层 <table>"
          rows={TABLE_PROPS}
        />
        <PropsTable title="TableColumn<T>" rows={TABLE_COLUMN_PROPS} />
        <A11yNotes
          items={[
            <>可排序列头自动在 <code>&lt;th&gt;</code> 上实时维护 <code>aria-sort=&quot;ascending | descending | none&quot;</code>，内部触发器为原生 <code>&lt;button type=&quot;button&quot;&gt;</code> 支持 <code>Tab</code> 聚焦与 <code>Enter</code> / <code>Space</code> 切换排序。</>,
            <>全选与单行复选框均具备明确的 <code>aria-label=&quot;全选&quot;</code> / <code>&quot;选择第 N 行&quot;</code>，半选时同步 <code>aria-checked=&quot;mixed&quot;</code>；当设置 <code>onRowClick</code> 时数据行自动支持键盘 <code>Enter</code> / <code>Space</code> 激活（加载态下同步封锁）。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

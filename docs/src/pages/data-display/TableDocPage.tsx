import { useMemo, useState } from 'react'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  LiveDot,
  Table,
  type TableColumn,
  type TableSortOrder,
  toast,
} from 'vellen-ui'
import { SearchIcon } from '../../../../src/core/icons'
import { A11yNotes, Demo, DocPage, DocSection, PropsTable, type PropRow } from '../../doc/DocKit'

interface ProjectRecord {
  id: string
  name: string
  owner: string
  members: number
  sizeKb: number
  status: 'active' | 'draft' | 'archived'
  note: string
}

const PROJECT_DATA: readonly ProjectRecord[] = [
  {
    id: 'p-design',
    name: '品牌视觉指南 2.0',
    owner: '林知微',
    members: 14,
    sizeKb: 420,
    status: 'active',
    note: '包含色彩令牌、圆角规范与排版示例文档',
  },
  {
    id: 'p-docs',
    name: '组件库交互文档站',
    owner: '陈思远',
    members: 8,
    sizeKb: 186,
    status: 'active',
    note: '首页微卡片墙与 50 篇组件示例舞台',
  },
  {
    id: 'p-mobile',
    name: '移动端适配清单',
    owner: '周明轩',
    members: 5,
    sizeKb: 94,
    status: 'draft',
    note: '触屏悬停保护与窄屏单列自适应校验',
  },
  {
    id: 'p-theme',
    name: '16 套纸墨主题色卡',
    owner: '沈清秋',
    members: 6,
    sizeKb: 62,
    status: 'active',
    note: '浅色与深色模式 WCAG AA 对比度校准记录',
  },
  {
    id: 'p-legacy',
    name: '2024 旧版设计归档',
    owner: '系统归档',
    members: 3,
    sizeKb: 512,
    status: 'archived',
    note: '历史版本只读保留，不可批量修改或移除',
  },
]

const TABLE_PROPS: PropRow[] = [
  {
    name: 'columns',
    type: 'readonly TableColumn<T>[]',
    required: true,
    description: '列定义数组，声明列头、单元格渲染、列宽、对齐方式、单行省略与排序规则。',
  },
  {
    name: 'data',
    type: 'readonly T[]',
    required: true,
    description: '行数据数组。',
  },
  {
    name: 'rowKey',
    type: '(row: T, index: number) => string | number',
    required: true,
    description: '提取每行稳定主键的函数，排序切换时勾选行不会漂移。',
  },
  {
    name: 'sortKey / sortOrder',
    type: "string / 'asc' | 'desc' | null",
    description: '受控排序列名与方向，点击列头按 asc → desc → null 三态循环。',
  },
  {
    name: 'defaultSortKey / defaultSortOrder',
    type: "string / 'asc' | 'desc'",
    default: "defaultSortOrder: 'asc'",
    description: '非受控初始排序列与方向。',
  },
  {
    name: 'onSortChange',
    type: '(key: string, order: TableSortOrder) => void',
    description: '点击可排序表头时的回调。',
  },
  {
    name: 'selectedKeys / defaultSelectedKeys',
    type: 'readonly (string | number)[]',
    description: '受控或非受控已勾选行主键数组；传入后自动在首列显示支持半选的全选框。',
  },
  {
    name: 'onSelectedKeysChange',
    type: '(keys: (string | number)[], selectedRows: T[]) => void',
    description: '勾选单行或全选时的回调，同时回传主键数组与行数据对象。',
  },
  {
    name: 'rowSelectable',
    type: '(row: T) => boolean',
    description: '按行判断是否可勾选；返回 false 的行自动置灰，全选时会自动跳过。',
  },
  {
    name: 'loading / loadingRows',
    type: 'boolean / number',
    default: 'false / 4',
    description: '加载状态：无数据时显示对齐列宽的骨架屏，有数据时显示遮罩并暂停行操作。',
  },
  {
    name: 'empty / emptyText',
    type: 'React.ReactNode',
    default: "emptyText: '暂无数据'",
    description: '数据为空时的展示节点或文字，支持传入自定义 <EmptyState>。',
  },
  {
    name: 'striped / dense',
    type: 'boolean',
    default: 'false / false',
    description: 'striped 开启隔行微灰底色；dense 收窄单元格内边距。',
  },
  {
    name: 'stickyHeader',
    type: 'boolean',
    default: 'false',
    description: '开启表头吸顶，常与 maxHeight 配合使用。',
  },
  {
    name: 'maxHeight',
    type: 'number | string',
    description: '滚动容器最大高度（如 200 或 "18rem"），超出后表体内部纵向滚动。',
  },
  {
    name: 'onRowClick',
    type: '(row: T, index: number) => void',
    description: '点击整行时的回调（点击首列复选框不会误触发行点击）。',
  },
  {
    name: 'caption',
    type: 'string',
    description: '原生 <caption> 无障碍表格标题。',
  },
  {
    name: 'className',
    type: 'string',
    description: '外层滚动容器附加类名。',
  },
  {
    name: 'tableClassName',
    type: 'string',
    description: '底层 <table> 元素附加类名。',
  },
]

const TABLE_COLUMN_PROPS: PropRow[] = [
  { name: 'key', type: 'string', required: true, description: '列唯一标识键（同时作为排序字段名）。' },
  { name: 'header', type: 'React.ReactNode', required: true, description: '表头标题内容。' },
  { name: 'render', type: '(row: T, index: number) => React.ReactNode', required: true, description: '单元格内容渲染函数。' },
  {
    name: 'align',
    type: "'left' | 'center' | 'right'",
    default: "'left'",
    description: '列对齐方式；设为 right 时自动启用等宽数字对齐。',
  },
  { name: 'width', type: 'number | string', description: '列宽（如 120 或 "26%"）。' },
  {
    name: 'sortable',
    type: 'boolean | ((a: T, b: T) => number)',
    description: '开启列排序；传比较函数支持前端排序，传 true 可配合 onSortChange 做远程排序。',
  },
  { name: 'ellipsis', type: 'boolean', default: 'false', description: '超出列宽时单行省略号截断。' },
]

export function TableDocPage() {
  const [query, setQuery] = useState('')
  const [selectedKeys, setSelectedKeys] = useState<Array<string | number>>(['p-design', 'p-docs'])
  const [sort, setSort] = useState<{ key: string; order: TableSortOrder }>({
    key: 'members',
    order: 'desc',
  })

  const filteredData = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return PROJECT_DATA
    return PROJECT_DATA.filter((r) =>
      `${r.name} ${r.owner} ${r.note}`.toLowerCase().includes(q),
    )
  }, [query])

  const columns = useMemo<Array<TableColumn<ProjectRecord>>>(
    () => [
      {
        key: 'name',
        header: '文档名称',
        width: '26%',
        sortable: (a, b) => a.name.localeCompare(b.name),
        render: (r) => <span style={{ fontWeight: 600 }}>{r.name}</span>,
      },
      {
        key: 'owner',
        header: '负责人',
        width: 100,
        render: (r) => r.owner,
      },
      {
        key: 'status',
        header: '状态',
        align: 'center',
        width: 108,
        render: (r) =>
          r.status === 'active' ? (
            <Badge size="sm" variant="verified">
              <LiveDot />
              协作中
            </Badge>
          ) : r.status === 'draft' ? (
            <Badge size="sm" variant="accent">草稿</Badge>
          ) : (
            <Badge size="sm" variant="default">已归档</Badge>
          ),
      },
      {
        key: 'members',
        header: '协作成员',
        align: 'right',
        width: 104,
        sortable: (a, b) => a.members - b.members,
        render: (r) => <span className="vl-mono">{r.members} 人</span>,
      },
      {
        key: 'note',
        header: '说明',
        ellipsis: true,
        render: (r) => <span className="u-muted" title={r.note}>{r.note}</span>,
      },
    ],
    [],
  )

  return (
    <DocPage
      title="Table 数据表格"
      lead="清晰展示多行结构化数据，支持列排序、多选、吸顶表头与加载骨架。"
    >
      <DocSection
        title="排序与多选"
        description="点击列头可按升序、降序、原序三态切换；最后一行「已归档」通过 rowSelectable 设为不可选，全选时会自动跳过。"
      >
        <Demo
          layout="block"
          code={`<Table
  rowKey={(r) => r.id}
  columns={columns}
  data={filteredData}
  sortKey={sort.key}
  sortOrder={sort.order}
  onSortChange={(key, order) => setSort({ key, order })}
  selectedKeys={selectedKeys}
  onSelectedKeysChange={(keys) => setSelectedKeys(keys)}
  rowSelectable={(row) => row.status !== 'archived'}
/>`}
        >
          <div className="u-stack">
            <div className="u-between">
              <div style={{ width: 240, maxWidth: '100%' }}>
                <Input
                  size="sm"
                  clearable
                  leading={<SearchIcon size={13} />}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="搜索文档或负责人…"
                />
              </div>
              {selectedKeys.length > 0 && (
                <div className="u-row" style={{ gap: 8 }}>
                  <span className="u-muted">已选 {selectedKeys.length} 项</span>
                  <Button
                    size="xs"
                    variant="primary"
                    onClick={() => toast.success(`已导出 ${selectedKeys.length} 份文档`)}
                  >
                    批量导出
                  </Button>
                  <Button size="xs" variant="ghost" onClick={() => setSelectedKeys([])}>
                    取消选择
                  </Button>
                </div>
              )}
            </div>

            <Card padding="none">
              <Table
                rowKey={(r) => r.id}
                columns={columns}
                data={filteredData}
                sortKey={sort.key}
                sortOrder={sort.order}
                onSortChange={(key, order) => setSort({ key, order })}
                selectedKeys={selectedKeys}
                onSelectedKeysChange={(keys) => setSelectedKeys(keys)}
                rowSelectable={(row) => row.status !== 'archived'}
                onRowClick={(row) => toast.info(`打开文档：${row.name}`)}
              />
            </Card>
          </div>
        </Demo>
      </DocSection>

      <DocSection
        title="吸顶表头与斑马纹"
        description="配合 stickyHeader、maxHeight、striped 与 dense 展示较长的数据列表。"
      >
        <Demo
          layout="block"
          code={`<Table
  rowKey={(r) => r.id}
  columns={columns}
  data={manyRows}
  stickyHeader
  maxHeight={200}
  striped
  dense
/>`}
        >
          <Card padding="none">
            <Table
              rowKey={(r) => r.id}
              columns={columns.slice(0, 4)}
              data={[
                ...PROJECT_DATA,
                { id: 'p-icon', name: '内置 SVG 图标清单', owner: '林知微', members: 4, sizeKb: 28, status: 'active', note: '24 枚控制图标' },
                { id: 'p-a11y', name: '键盘无障碍走查表', owner: '周明轩', members: 7, sizeKb: 76, status: 'active', note: '焦点环与读屏核对' },
              ]}
              stickyHeader
              maxHeight={200}
              striped
              dense
            />
          </Card>
        </Demo>
      </DocSection>

      <DocSection
        title="加载与空态"
        description="空表加载时自动按列宽生成等高骨架屏；无匹配记录时可渲染引导空状态。"
      >
        <Demo
          layout="block"
          code={`<Table rowKey={(r) => r.id} columns={columns} data={[]} loading loadingRows={3} />
<Table rowKey={(r) => r.id} columns={columns} data={[]} empty={<EmptyState compact title="暂无匹配记录" />} />`}
        >
          <div className="u-stack" style={{ gap: 20 }}>
            <Card padding="none">
              <Table
                rowKey={(r) => r.id}
                columns={columns.slice(0, 4)}
                data={[]}
                loading
                loadingRows={3}
              />
            </Card>

            <Card padding="none">
              <Table
                rowKey={(r) => r.id}
                columns={columns.slice(0, 4)}
                data={[]}
                empty={
                  <EmptyState
                    compact
                    title="暂无匹配文档"
                    description="可以新建一篇文档，或尝试调整搜索关键词。"
                  />
                }
              />
            </Card>
          </div>
        </Demo>
      </DocSection>

      <DocSection title="API">
        <PropsTable
          title="TableProps<T>"
          extendsNote="继承 Omit<React.TableHTMLAttributes<HTMLTableElement>, 'children'>，支持 ref 转发至底层 <table>"
          rows={TABLE_PROPS}
        />
        <PropsTable title="TableColumn<T>" rows={TABLE_COLUMN_PROPS} />
        <A11yNotes
          items={[
            <>可排序列头自动维护 <code>aria-sort=&quot;ascending | descending | none&quot;</code>，支持键盘 <code>Tab</code> 聚焦后按 <code>Enter</code> 或 <code>Space</code> 切换。</>,
            <>全选与单行复选框均带有清晰的中文 <code>aria-label</code>；传入 <code>onRowClick</code> 时数据行同样支持键盘回车激活。</>,
          ]}
        />
      </DocSection>
    </DocPage>
  )
}

import { useMemo, useState } from 'react'
import {
  Accordion,
  Avatar,
  Badge,
  Button,
  Card,
  DescriptionList,
  Drawer,
  EmptyState,
  Input,
  LiveDot,
  Pagination,
  Progress,
  SlidingNav,
  Steps,
  Table,
  Tag,
  Timeline,
  confirm,
  toast,
  type TableColumn,
} from 'vellen-ui'
import { InboxIcon, SearchIcon, UploadCloudIcon } from '../../../src/core/icons'

interface ReleaseArtifact {
  id: string
  version: string
  target: string
  bucket: string
  sha256: string
  sizeMb: number
  buildSec: number
  author: string
  state: 'signed' | 'canary' | 'pending' | 'baseline'
}

const INITIAL_ARTIFACTS: readonly ReleaseArtifact[] = [
  {
    id: 'rel-042-mac',
    version: 'v0.4.2',
    target: 'darwin-arm64.dmg',
    bucket: 's3://releases-cn/desktop/',
    sha256: '9f86d081884c7d659a2f',
    sizeMb: 18.4,
    buildSec: 42,
    author: '林知微',
    state: 'signed',
  },
  {
    id: 'rel-042-linux',
    version: 'v0.4.2',
    target: 'linux-x86_64.AppImage',
    bucket: 's3://releases-cn/desktop/',
    sha256: '4b227777d4dd1fc61c6f',
    sizeMb: 21.7,
    buildSec: 51,
    author: '陈思远',
    state: 'signed',
  },
  {
    id: 'rel-043-rc',
    version: 'v0.4.3-rc.1',
    target: 'vellen-ui-0.4.3-rc.1.tgz',
    bucket: 's3://releases-cn/npm-mirror/',
    sha256: 'e3b0c44298fc1c149afb',
    sizeMb: 0.6,
    buildSec: 14,
    author: '周明轩',
    state: 'canary',
  },
  {
    id: 'rel-043-docs',
    version: 'v0.4.3-rc.1',
    target: 'dist-docs-static.tar.zst',
    bucket: 's3://releases-cn/docs-site/',
    sha256: 'd4735e3a265e16eee03f',
    sizeMb: 3.2,
    buildSec: 19,
    author: '林知微',
    state: 'pending',
  },
  {
    id: 'rel-041-win',
    version: 'v0.4.1',
    target: 'win32-x64-setup.exe',
    bucket: 's3://releases-cn/desktop/',
    sha256: '4e07408562bedb8b60ce',
    sizeMb: 19.8,
    buildSec: 47,
    author: '沈清秋',
    state: 'signed',
  },
  {
    id: 'rel-040-lts',
    version: 'v0.4.0-baseline',
    target: 'gateway-linux-amd64',
    bucket: 's3://releases-cn/core-bin/',
    sha256: '6b86b273ff34fce19d6b',
    sizeMb: 11.2,
    buildSec: 26,
    author: '陈思远',
    state: 'baseline',
  },
]

export function ReleaseStudioExample() {
  const [navSection, setNavSection] = useState<'queue' | 'audit'>('queue')
  const [artifacts, setArtifacts] = useState<readonly ReleaseArtifact[]>(INITIAL_ARTIFACTS)
  const [query, setQuery] = useState('')
  const [stateFilter, setStateFilter] = useState<'all' | 'signed' | 'canary' | 'pending'>('all')
  const [selectedKeys, setSelectedKeys] = useState<Array<string | number>>(['rel-043-docs'])
  const [page, setPage] = useState(1)
  const [inspectRow, setInspectRow] = useState<ReleaseArtifact | null>(null)
  const pageSize = 4

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return artifacts.filter((item) => {
      if (stateFilter !== 'all' && item.state !== stateFilter) return false
      if (!q) return true
      return `${item.version} ${item.target} ${item.sha256} ${item.author}`
        .toLowerCase()
        .includes(q)
    })
  }, [artifacts, query, stateFilter])

  const pagedRows = useMemo(
    () => filtered.slice((page - 1) * pageSize, page * pageSize),
    [filtered, page],
  )

  const batchPublish = () => {
    const count = selectedKeys.length
    setArtifacts((prev) =>
      prev.map((row) =>
        selectedKeys.includes(row.id) ? { ...row, state: 'signed' } : row,
      ),
    )
    setSelectedKeys([])
    toast.success(`已同步 ${count} 个构建包至存储桶`)
  }

  const columns = useMemo<Array<TableColumn<ReleaseArtifact>>>(
    () => [
      {
        key: 'target',
        header: '文件与版本',
        width: '29%',
        sortable: (a, b) => a.target.localeCompare(b.target),
        render: (r) => (
          <div>
            <div className="vl-mono" style={{ fontWeight: 600, fontSize: 12.5 }}>
              {r.target}
            </div>
            <div className="u-muted" style={{ fontSize: 11.5 }}>
              {r.version} · <code className="vl-mono">{r.sha256.slice(0, 10)}</code>
            </div>
          </div>
        ),
      },
      {
        key: 'state',
        header: '状态',
        width: 118,
        render: (r) => {
          if (r.state === 'signed')
            return (
              <Badge size="sm" variant="verified">
                <LiveDot />
                已发布
              </Badge>
            )
          if (r.state === 'canary')
            return (
              <Badge size="sm" variant="accent">
                灰度中
              </Badge>
            )
          if (r.state === 'pending')
            return (
              <Badge size="sm" variant="warning">
                待同步
              </Badge>
            )
          return <Badge size="sm">长期基线</Badge>
        },
      },
      {
        key: 'author',
        header: '负责人',
        width: 118,
        render: (r) => (
          <div className="u-row" style={{ gap: 7, flexWrap: 'nowrap' }}>
            <Avatar size="sm" name={r.author} />
            <span style={{ fontSize: 12.5 }}>{r.author}</span>
          </div>
        ),
      },
      {
        key: 'sizeMb',
        header: '大小',
        align: 'right',
        width: 104,
        sortable: (a, b) => a.sizeMb - b.sizeMb,
        render: (r) => <span className="vl-mono">{r.sizeMb.toFixed(1)} MB</span>,
      },
      {
        key: 'buildSec',
        header: '耗时',
        align: 'right',
        width: 88,
        sortable: (a, b) => a.buildSec - b.buildSec,
        render: (r) => <span className="vl-mono u-muted">{r.buildSec}s</span>,
      },
      {
        key: 'action',
        header: '操作',
        align: 'right',
        width: 86,
        render: (r) => (
          <Button
            size="xs"
            variant="ghost"
            onClick={(e) => {
              e.stopPropagation()
              setInspectRow(r)
            }}
          >
            详情 →
          </Button>
        ),
      },
    ],
    [],
  )

  return (
    <div className="ex-frame">
      <div className="ex-topbar">
        <div className="u-row" style={{ gap: 10 }}>
          <strong style={{ fontSize: 14.5 }}>版本发布台</strong>
          <span className="u-muted">点击任意行可查看签名信息与发布进度</span>
        </div>
        <Button
          size="xs"
          variant="secondary"
          pill
          leading={<UploadCloudIcon size={13} />}
          onClick={() => toast.info('本地发布环境已就绪')}
        >
          检查连接
        </Button>
      </div>

      <div className="ex-body">
        <aside className="ex-sidebar" aria-label="发布台菜单">
          <SlidingNav className="u-stack-sm" style={{ gap: 3 }} aria-label="发布分区">
            <button
              type="button"
              className="ex-nav-btn vl-focusable"
              aria-current={navSection === 'queue' ? 'page' : undefined}
              onClick={() => setNavSection('queue')}
            >
              <span>构建包列表</span>
              <Badge size="sm">{artifacts.length}</Badge>
            </button>
            <button
              type="button"
              className="ex-nav-btn vl-focusable"
              aria-current={navSection === 'audit' ? 'page' : undefined}
              onClick={() => setNavSection('audit')}
            >
              <span>发布记录</span>
              <Badge size="sm" variant="verified">正常</Badge>
            </button>
          </SlidingNav>

          <div className="u-stack-sm">
            <Progress label="存储空间用量" value={38} showValue size="sm" tone="verified" />
            <span className="u-muted" style={{ fontSize: 11.5 }}>
              最近一次同步耗时 1.9 秒
            </span>
          </div>
        </aside>

        <div className="ex-content">
          {navSection === 'queue' ? (
            <>
              <div className="u-between">
                <div className="u-row" style={{ gap: 6 }}>
                  {(
                    [
                      ['all', '全部'],
                      ['signed', '已发布'],
                      ['canary', '灰度中'],
                      ['pending', '待同步'],
                    ] as const
                  ).map(([val, label]) => (
                    <Tag
                      key={val}
                      size="sm"
                      selected={stateFilter === val}
                      onSelect={() => {
                        setStateFilter(val)
                        setPage(1)
                      }}
                    >
                      {label}
                    </Tag>
                  ))}
                </div>

                <div style={{ width: 240, maxWidth: '100%' }}>
                  <Input
                    size="sm"
                    clearable
                    leading={<SearchIcon size={13} />}
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value)
                      setPage(1)
                    }}
                    placeholder="搜索文件名、版本或负责人…"
                    aria-label="筛选构建包"
                  />
                </div>
              </div>

              {selectedKeys.length > 0 && (
                <div
                  className="u-between"
                  style={{
                    padding: '10px 16px',
                    borderRadius: 'var(--vl-radius-control)',
                    backgroundColor: 'var(--vl-accent-soft)',
                  }}
                >
                  <span style={{ fontSize: 13, fontWeight: 600 }}>
                    已选择 <span className="vl-mono">{selectedKeys.length}</span> 个构建包
                  </span>
                  <div className="u-row" style={{ gap: 8 }}>
                    <Button size="xs" variant="primary" onClick={batchPublish}>
                      批量同步发布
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
                data={pagedRows}
                defaultSortKey="buildSec"
                defaultSortOrder="asc"
                selectedKeys={selectedKeys}
                onSelectedKeysChange={(keys) => setSelectedKeys(keys)}
                rowSelectable={(r) => r.state !== 'baseline'}
                onRowClick={(row) => setInspectRow(row)}
                empty={
                  <EmptyState
                    compact
                    icon={<InboxIcon size={20} />}
                    title="未找到匹配的构建包"
                    description="试试清空关键词或切回全部标签。"
                    action={
                      <Button
                        size="xs"
                        variant="secondary"
                        onClick={() => {
                          setQuery('')
                          setStateFilter('all')
                          setPage(1)
                        }}
                      >
                        重置筛选
                      </Button>
                    }
                  />
                }
              />

              <Pagination
                page={page}
                pageSize={pageSize}
                total={filtered.length}
                onPageChange={setPage}
              />
            </>
          ) : (
            <div className="u-grid-2" style={{ alignItems: 'start' }}>
              <Card>
                <div className="u-stack">
                  <strong>近期发布动态</strong>
                  <Timeline
                    items={[
                      {
                        id: 'a1',
                        tone: 'verified',
                        time: '12:48',
                        title: '桌面端安装包已完成同步',
                        description: '签名核对一致，下载索引已更新。',
                      },
                      {
                        id: 'a2',
                        tone: 'accent',
                        time: '11:30',
                        title: 'v0.4.3-rc.1 开启灰度测试',
                        description: '零第三方运行时依赖检查通过。',
                      },
                      {
                        id: 'a3',
                        tone: 'default',
                        time: '昨日 19:15',
                        title: '归档 v0.4.0 稳定基线包',
                        description: '保留为只读回滚版本，避免误改。',
                      },
                    ]}
                  />
                </div>
              </Card>

              <Accordion
                defaultOpenIds={['gate-1']}
                items={[
                  {
                    id: 'gate-1',
                    title: '发布前检查项（全部通过）',
                    content: '类型检查、单元测试与样式体积检查均已通过。',
                  },
                  {
                    id: 'gate-2',
                    title: '快速回滚说明',
                    content: '历史版本均独立保存，回滚只需切换版本清单指针。',
                  },
                ]}
              />
            </div>
          )}
        </div>
      </div>

      <Drawer
        open={inspectRow !== null}
        onClose={() => setInspectRow(null)}
        size="md"
        title={inspectRow ? inspectRow.target : '构建包详情'}
        description="按 Escape 或点击遮罩可收起侧栏"
        footer={
          inspectRow && (
            <div className="u-between" style={{ width: '100%' }}>
              <Button
                size="sm"
                variant="danger"
                onClick={async () => {
                  const ok = await confirm({
                    title: `确认将 ${inspectRow.version} 回滚至上一稳定版本？`,
                    description: '历史构建文件仍会保留，仅切换线上下载指针。',
                    confirmText: '确认回滚',
                    danger: true,
                  })
                  if (ok) {
                    toast.warning(`已提交 ${inspectRow.target} 回滚请求`)
                    setInspectRow(null)
                  }
                }}
              >
                回滚版本
              </Button>
              <Button size="sm" variant="primary" onClick={() => setInspectRow(null)}>
                关闭
              </Button>
            </div>
          )
        }
      >
        {inspectRow && (
          <div className="u-stack" style={{ gap: 18 }}>
            <DescriptionList
              columns={1}
              items={[
                { label: '版本号', value: <Badge variant="code">{inspectRow.version}</Badge> },
                { label: '存储路径', value: <code className="vl-mono">{inspectRow.bucket}{inspectRow.target}</code> },
                { label: '校验摘要', value: <code className="vl-mono">{inspectRow.sha256}…</code> },
                { label: '文件大小 / 耗时', value: `${inspectRow.sizeMb.toFixed(1)} MB · ${inspectRow.buildSec} 秒` },
              ]}
            />
            <Steps
              direction="vertical"
              current={inspectRow.state === 'pending' ? 2 : 3}
              items={[
                { title: '本地构建打包', description: '代码编译与体积检查完成' },
                { title: '生成数字签名', description: `负责人：${inspectRow.author}` },
                {
                  title: '同步至存储桶',
                  description: inspectRow.state === 'pending' ? '等待触发同步' : '已完成分发校验',
                },
              ]}
            />
          </div>
        )}
      </Drawer>
    </div>
  )
}

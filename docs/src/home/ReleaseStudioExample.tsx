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
    target: 'go-gateway-linux-amd64',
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

  const batchSignAndPush = () => {
    const count = selectedKeys.length
    setArtifacts((prev) =>
      prev.map((row) =>
        selectedKeys.includes(row.id) ? { ...row, state: 'signed' } : row,
      ),
    )
    setSelectedKeys([])
    toast.success(`已从本地直推 ${count} 项签名构件至 S3 正式存储桶`)
  }

  const columns = useMemo<Array<TableColumn<ReleaseArtifact>>>(
    () => [
      {
        key: 'target',
        header: '构件与版本',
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
        header: '发布状态',
        width: 120,
        render: (r) => {
          if (r.state === 'signed')
            return (
              <Badge size="sm" variant="verified">
                <LiveDot />
                已推 S3
              </Badge>
            )
          if (r.state === 'canary')
            return (
              <Badge size="sm" variant="accent">
                5% 灰度
              </Badge>
            )
          if (r.state === 'pending')
            return (
              <Badge size="sm" variant="warning">
                待本地推送
              </Badge>
            )
          return (
            <Badge size="sm" variant="outline">
              回滚基线
            </Badge>
          )
        },
      },
      {
        key: 'author',
        header: '构建人',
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
        header: '包体大小',
        align: 'right',
        width: 108,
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
        header: '审计',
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
            检视 →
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
          <strong style={{ fontSize: 14 }}>本地制品签名与 S3 发布台</strong>
          <Badge size="sm" variant="code">local-s3-sync</Badge>
          <span className="u-muted">点击任意构件行可滑出右侧 Ed25519 签名与回滚抽屉</span>
        </div>
        <Button
          size="xs"
          variant="secondary"
          leading={<UploadCloudIcon size={13} />}
          onClick={() => toast.info('本地构建工作树干净，所有增量哈希已就绪')}
        >
          校验本地 S3 凭证
        </Button>
      </div>

      <div className="ex-body">
        <aside className="ex-sidebar" aria-label="发版台分区">
          <SlidingNav className="u-stack-sm" style={{ gap: 3 }} aria-label="发版菜单">
            <button
              type="button"
              className="ex-nav-btn vl-focusable"
              aria-current={navSection === 'queue' ? 'page' : undefined}
              onClick={() => setNavSection('queue')}
            >
              <span>发版构件队列</span>
              <Badge size="sm" variant="code">{artifacts.length}</Badge>
            </button>
            <button
              type="button"
              className="ex-nav-btn vl-focusable"
              aria-current={navSection === 'audit' ? 'page' : undefined}
              onClick={() => setNavSection('audit')}
            >
              <span>同步与回滚轨迹</span>
              <Badge size="sm" variant="verified">正常</Badge>
            </button>
          </SlidingNav>

          <div className="u-stack-sm">
            <Progress
              label="S3 存储桶月度配额"
              value={38}
              showValue
              size="sm"
              tone="verified"
            />
            <span className="u-muted" style={{ fontSize: 11.5 }}>
              本地直推模式已启用，平均同步延迟 1.9 秒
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
                      ['signed', '已推 S3'],
                      ['canary', '灰度中'],
                      ['pending', '待推送'],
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
                    placeholder="按平台、版本号或哈希过滤…"
                    aria-label="过滤发版构件"
                  />
                </div>
              </div>

              <Card padding="none">
                {selectedKeys.length > 0 && (
                  <div
                    className="u-between"
                    style={{
                      padding: '8px 14px',
                      borderBottom: '1px solid var(--vl-border)',
                      backgroundColor: 'var(--vl-accent-soft)',
                    }}
                  >
                    <span style={{ fontSize: 12.5, fontWeight: 600 }}>
                      已选 <span className="vl-mono">{selectedKeys.length}</span> 项构件（回滚基线包已自动锁定防误选）
                    </span>
                    <div className="u-row" style={{ gap: 6 }}>
                      <Button size="xs" variant="primary" onClick={batchSignAndPush}>
                        本地批量加签并推送 S3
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
                      title="当前筛选条件下无匹配构件"
                      description="尝试清空关键词或切回『全部』状态标签。"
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
                          重置全部过滤
                        </Button>
                      }
                    />
                  }
                />
              </Card>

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
                <div style={{ padding: 16 }} className="u-stack">
                  <strong>最近三次本地直推审计流</strong>
                  <Timeline
                    items={[
                      {
                        id: 'a1',
                        tone: 'verified',
                        time: '12:48:19',
                        title: 'darwin-arm64.dmg 与 linux.AppImage 已同步至 S3',
                        description: 'Ed25519 离线签名核对一致，CDN 目录索引已原子切换。',
                      },
                      {
                        id: 'a2',
                        tone: 'accent',
                        time: '11:30:04',
                        title: 'v0.4.3-rc.1 NPM Tarball 开启 5% 镜像灰度',
                        description: '零运行时依赖字段（dependencies: {}）门禁检查通过。',
                      },
                      {
                        id: 'a3',
                        tone: 'default',
                        time: '昨日 19:15',
                        title: '冻结 v0.4.0-baseline Go 网关单二进制基线',
                        description: '设为长期只读回滚锚点，表格多选自动锁定不可覆盖。',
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
                    title: '发版前置门禁清单（3 / 3 已通过）',
                    subtitle: 'Quality Gates',
                    content:
                      '1. tsc --noEmit 严格零报错；2. Vitest 53 项交互与无障碍断言全绿；3. 全量 CSS 零 !important 扫描通过。',
                  },
                  {
                    id: 'gate-2',
                    title: 'S3 回滚原子指针机制',
                    subtitle: 'Zero-Downtime',
                    content:
                      '历史版本包在 S3 按不可变哈希路径永久保留，回滚操作仅重写 latest.json 版本清单指针，3 秒内全局生效。',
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
        title={inspectRow ? `构件检视 · ${inspectRow.target}` : '构件检视'}
        description="按 Escape 或点击遮罩可收起面板"
        footer={
          inspectRow && (
            <div className="u-between" style={{ width: '100%' }}>
              <Button
                size="sm"
                variant="danger"
                onClick={async () => {
                  const ok = await confirm({
                    title: `确认将 ${inspectRow.version} 回切至基线版本？`,
                    description: '将在本地重写 S3 latest.json 清单指针，历史构建包本身不会被物理删除。',
                    confirmText: '执行指针回滚',
                    danger: true,
                  })
                  if (ok) {
                    toast.warning(`已发起 ${inspectRow.target} 指针回切演练`)
                    setInspectRow(null)
                  }
                }}
              >
                回滚指针演练
              </Button>
              <Button size="sm" variant="primary" onClick={() => setInspectRow(null)}>
                完成审阅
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
                { label: '目标 S3 路径', value: <code className="vl-mono">{inspectRow.bucket}{inspectRow.target}</code> },
                { label: 'SHA-256 前缀', value: <code className="vl-mono">{inspectRow.sha256}…</code> },
                { label: '包体规格 / 耗时', value: `${inspectRow.sizeMb.toFixed(1)} MB · ${inspectRow.buildSec} 秒` },
              ]}
            />
            <Steps
              direction="vertical"
              current={inspectRow.state === 'pending' ? 2 : 3}
              items={[
                { title: '本地静态编译与 Tree-shaking', description: '零第三方运行时依赖注入' },
                { title: '离线 Ed25519 私钥签名', description: `构建负责人：${inspectRow.author}` },
                {
                  title: '本地直推 S3 存储桶并刷新清单',
                  description: inspectRow.state === 'pending' ? '等待工程师触发推送' : '已完成多区域校验',
                },
              ]}
            />
          </div>
        )}
      </Drawer>
    </div>
  )
}

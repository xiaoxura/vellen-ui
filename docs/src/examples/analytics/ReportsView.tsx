import { useMemo, useState } from 'react'
import {
  Badge,
  Button,
  Dialog,
  EmptyState,
  Field,
  Input,
  RadioGroup,
  Segmented,
  Select,
  Switch,
  Tag,
  toast,
} from 'vellen-ui'
import { PlusIcon } from '../../home/showcaseArt'
import type { ReportFrequency, ScheduledReport } from './records'
import { SendIcon } from './icons'

type FilterState = 'all' | 'enabled' | 'paused'

const FILTER_OPTIONS: ReadonlyArray<{ value: FilterState; label: string }> = [
  { value: 'all', label: '全部' },
  { value: 'enabled', label: '已启用' },
  { value: 'paused', label: '已暂停' },
]

const MODULE_OPTIONS = [
  { value: '全站经营概览', label: '全站经营概览' },
  { value: '客户分层与复购', label: '客户分层与复购' },
  { value: '渠道投放漏斗', label: '渠道投放漏斗' },
  { value: '商品销售排行', label: '商品销售排行' },
]

const FREQUENCY_OPTIONS: ReadonlyArray<{
  value: ReportFrequency
  label: string
  description: string
}> = [
  { value: 'daily', label: '每日推送', description: '每天 09:00 自动汇总前日数据' },
  { value: 'weekly', label: '每周推送', description: '每周一 09:30 发送上周复盘' },
  { value: 'monthly', label: '每月推送', description: '每月 1 日 08:30 发送月度简报' },
]

function frequencyMeta(freq: ReportFrequency): { scheduleText: string; nextRun: string } {
  switch (freq) {
    case 'daily':
      return { scheduleText: '每日 09:00', nextRun: '明天 09:00' }
    case 'weekly':
      return { scheduleText: '每周一 09:30', nextRun: '2027-01-04 09:30' }
    case 'monthly':
      return { scheduleText: '每月 1 日 08:30', nextRun: '2027-01-01 08:30' }
  }
}

export function ReportsView({
  reports,
  onToggle,
  onCreate,
}: {
  reports: readonly ScheduledReport[]
  onToggle: (id: string, next: boolean) => void
  onCreate: (report: ScheduledReport) => void
}) {
  const [filter, setFilter] = useState<FilterState>('all')
  const [dialogOpen, setDialogOpen] = useState(false)

  const [name, setName] = useState('')
  const [moduleName, setModuleName] = useState('全站经营概览')
  const [frequency, setFrequency] = useState<ReportFrequency>('weekly')
  const [recipients, setRecipients] = useState('ops@xinghe.data')
  const [nameError, setNameError] = useState('')

  const enabledCount = useMemo(() => reports.filter((r) => r.enabled).length, [reports])

  const visibleReports = useMemo(() => {
    if (filter === 'enabled') return reports.filter((r) => r.enabled)
    if (filter === 'paused') return reports.filter((r) => !r.enabled)
    return reports
  }, [reports, filter])

  const openDialog = () => {
    setName('')
    setModuleName('全站经营概览')
    setFrequency('weekly')
    setRecipients('ops@xinghe.data')
    setNameError('')
    setDialogOpen(true)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) {
      setNameError('请输入报表名称')
      return
    }
    const meta = frequencyMeta(frequency)
    const created: ScheduledReport = {
      id: `rep-${Date.now()}`,
      name: trimmed,
      module: moduleName,
      frequency,
      scheduleText: meta.scheduleText,
      nextRun: meta.nextRun,
      recipients: recipients.trim() || 'ops@xinghe.data',
      lastSent: '尚未发送',
      enabled: true,
    }
    onCreate(created)
    setDialogOpen(false)
    toast.success(`已创建定时报表「${trimmed}」`)
  }

  return (
    <div className="an-stack">
      <div className="an-toolbar">
        <div className="an-toolbar__left">
          <Segmented
            size="sm"
            aria-label="筛选报表状态"
            options={FILTER_OPTIONS}
            value={filter}
            onChange={setFilter}
          />
          <span className="app-muted app-num">
            {enabledCount} / {reports.length} 项定时任务运行中
          </span>
        </div>

        <Button
          size="sm"
          variant="primary"
          leading={<PlusIcon size={14} />}
          onClick={openDialog}
        >
          新建报表
        </Button>
      </div>

      <section className="app-panel an-reports-panel" aria-label="定时报表列表">
        {visibleReports.length === 0 ? (
          <EmptyState
            compact
            title="当前分组下没有报表"
            description="可以切换状态筛选，或点击右上角新建一份定时推送报表。"
            action={
              <Button size="sm" variant="secondary" onClick={() => setFilter('all')}>
                查看全部报表
              </Button>
            }
          />
        ) : (
          <ul className="an-report-list">
            {visibleReports.map((rep) => (
              <li
                key={rep.id}
                className="an-report-row"
                data-paused={!rep.enabled ? 'true' : undefined}
              >
                <div className="an-report-row__main">
                  <div className="an-report-row__head">
                    <span className="an-report-row__title">{rep.name}</span>
                    <Tag size="sm" tone={rep.enabled ? 'accent' : 'default'}>
                      {rep.module}
                    </Tag>
                    <Badge size="sm" variant={rep.enabled ? 'verified' : 'default'}>
                      {rep.scheduleText}
                    </Badge>
                  </div>
                  <div className="an-report-row__meta">
                    <span>收件人：{rep.recipients}</span>
                    <span aria-hidden="true">·</span>
                    <span className="app-num">下次推送：{rep.enabled ? rep.nextRun : '已暂停'}</span>
                    <span aria-hidden="true">·</span>
                    <span className="app-num">上次：{rep.lastSent}</span>
                  </div>
                </div>

                <div className="an-report-row__actions">
                  <Button
                    size="xs"
                    variant="ghost"
                    leading={<SendIcon size={13} />}
                    onClick={() => toast.success(`已向 ${rep.recipients} 立即发送「${rep.name}」`)}
                  >
                    立即发送
                  </Button>
                  <Switch
                    size="sm"
                    checked={rep.enabled}
                    aria-label={`${rep.enabled ? '暂停' : '启用'} ${rep.name}`}
                    onCheckedChange={(checked) => {
                      onToggle(rep.id, checked)
                      toast.info(
                        checked ? `已启用「${rep.name}」定时推送` : `已暂停「${rep.name}」定时推送`,
                      )
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        size="md"
        title="新建定时报表"
        description="配置数据范围与推送周期，系统将自动生成 PDF 简报并发送至指定邮箱。"
        footer={
          <div className="an-dialog-foot">
            <Button size="sm" variant="secondary" onClick={() => setDialogOpen(false)}>
              取消
            </Button>
            <Button size="sm" variant="primary" type="submit" form="an-new-report-form">
              保存报表
            </Button>
          </div>
        }
      >
        <form id="an-new-report-form" className="an-form" onSubmit={handleSubmit}>
          <Field label="报表名称" htmlFor="an-rep-name" required error={nameError || undefined}>
            <Input
              id="an-rep-name"
              placeholder="例如：华东大区每周复购简报"
              value={name}
              error={Boolean(nameError)}
              onChange={(e) => {
                setName(e.target.value)
                if (nameError) setNameError('')
              }}
            />
          </Field>

          <Field label="数据模块" htmlFor="an-rep-module">
            <Select
              id="an-rep-module"
              options={MODULE_OPTIONS}
              value={moduleName}
              onValueChange={setModuleName}
            />
          </Field>

          <Field label="发送频率">
            <RadioGroup
              variant="card"
              options={FREQUENCY_OPTIONS}
              value={frequency}
              onValueChange={setFrequency}
            />
          </Field>

          <Field
            label="接收邮箱"
            htmlFor="an-rep-mail"
            description="多个邮箱地址请用英文逗号分隔"
          >
            <Input
              id="an-rep-mail"
              placeholder="ops@xinghe.data"
              value={recipients}
              onChange={(e) => setRecipients(e.target.value)}
            />
          </Field>
        </form>
      </Dialog>
    </div>
  )
}

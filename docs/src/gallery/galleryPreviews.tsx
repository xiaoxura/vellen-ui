import type React from 'react'
import {
  Accordion,
  Alert,
  Avatar,
  AvatarGroup,
  Badge,
  Breadcrumb,
  Button,
  Card,
  CardContent,
  Checkbox,
  ColorPicker,
  DatePicker,
  DescriptionList,
  Divider,
  EmptyState,
  Group,
  Input,
  LiveDot,
  NumberInput,
  PinInput,
  Progress,
  RadioGroup,
  Row,
  SecretInput,
  Segmented,
  Select,
  Skeleton,
  Slider,
  SlidingNav,
  Spinner,
  Steps,
  Switch,
  Tabs,
  Tag,
  ThemeToggle,
  Timeline,
} from 'vellen-ui'
import { InboxIcon, SearchIcon, UploadCloudIcon } from '../../../src/core/icons'

export const GALLERY_PREVIEWS: Readonly<Record<string, () => React.ReactNode>> = {
  '/docs/button': () => (
    <div className="u-row" style={{ gap: 6 }}>
      <Button size="sm" variant="primary">签发</Button>
      <Button size="sm" variant="secondary">预检</Button>
      <Button size="sm" variant="subtle">灰度</Button>
    </div>
  ),
  '/docs/field': () => (
    <div style={{ width: 196 }}>
      <div className="u-between" style={{ marginBottom: 4 }}>
        <span className="u-label">工作区标识 *</span>
        <span className="u-muted" style={{ fontSize: 11 }}>唯一</span>
      </div>
      <Input size="sm" mono defaultValue="vellen-core" readOnly />
    </div>
  ),
  '/docs/input': () => (
    <div style={{ width: 204 }}>
      <Input
        size="sm"
        leading={<SearchIcon size={13} />}
        trailing={<Badge size="sm" variant="code">⌘F</Badge>}
        defaultValue="table.css"
        readOnly
      />
    </div>
  ),
  '/docs/secret-input': () => (
    <div style={{ width: 204 }}>
      <SecretInput size="sm" mono defaultValue="vl_live_98a7c4e2" readOnly />
    </div>
  ),
  '/docs/number-input': () => (
    <div style={{ width: 170 }}>
      <NumberInput size="sm" defaultValue={1200} suffix="req/s" />
    </div>
  ),
  '/docs/pin-input': () => <PinInput size="sm" length={4} defaultValue="2026" />,
  '/docs/select': () => (
    <div style={{ width: 186 }}>
      <Select size="sm" defaultValue="sh" options={[{ value: 'sh', label: '华东 2（上海）' }]} />
    </div>
  ),
  '/docs/combobox': () => (
    <div className="u-row" style={{ gap: 5 }}>
      <Tag size="sm" tone="accent">tokens.css ×</Tag>
      <Tag size="sm" tone="accent">table.css ×</Tag>
      <Badge size="sm" variant="outline">+2</Badge>
    </div>
  ),
  '/docs/checkbox': () => (
    <div className="u-stack-sm">
      <Checkbox indeterminate label="授予流水线权限" readOnly />
      <Checkbox defaultChecked label="推送签名构件" readOnly />
    </div>
  ),
  '/docs/radio-group': () => (
    <RadioGroup
      orientation="row"
      defaultValue="pro"
      options={[
        { value: 'pro', label: '独享 8C' },
        { value: 'lite', label: '轻量 2C' },
      ]}
    />
  ),
  '/docs/switch': () => (
    <div className="u-row">
      <Switch size="sm" defaultChecked />
      <Switch defaultChecked />
      <Switch />
    </div>
  ),
  '/docs/date-picker': () => (
    <div style={{ width: 176 }}>
      <DatePicker size="sm" value="2026-12-26" onChange={() => {}} />
    </div>
  ),
  '/docs/color-picker': () => (
    <div className="u-row">
      <ColorPicker size="sm" value="#0169CC" onChange={() => {}} />
      <ColorPicker size="sm" value="#1F6E58" onChange={() => {}} />
      <ColorPicker size="sm" value="#B8522E" onChange={() => {}} />
      <ColorPicker size="sm" value="#1D4E89" onChange={() => {}} />
    </div>
  ),
  '/docs/slider': () => (
    <div style={{ width: 184 }}>
      <Slider value={68} onChange={() => {}} />
    </div>
  ),
  '/docs/file-drop': () => (
    <div className="u-row" style={{ gap: 8 }}>
      <UploadCloudIcon size={18} />
      <span className="u-muted">拖入 .yml / .json ≤ 2MB</span>
    </div>
  ),
  '/docs/sliding-nav': () => (
    <SlidingNav style={{ display: 'flex', gap: 4 }}>
      <span className="site-nav__link" aria-current="page">产物</span>
      <span className="site-nav__link">耗时</span>
      <span className="site-nav__link">审计</span>
    </SlidingNav>
  ),
  '/docs/theme-toggle': () => (
    <div className="u-row">
      <ThemeToggle />
      <Badge size="sm" variant="code">circle()</Badge>
    </div>
  ),
  '/docs/segmented': () => (
    <Segmented
      size="sm"
      defaultValue="a"
      options={[
        { value: 'a', label: '差异' },
        { value: 'b', label: '语法树' },
        { value: 'c', label: '体积' },
      ]}
    />
  ),
  '/docs/tabs': () => (
    <Tabs
      defaultValue="a"
      items={[
        { value: 'a', label: '规格' },
        { value: 'b', label: '导出' },
        { value: 'c', label: '签名' },
      ]}
    />
  ),
  '/docs/breadcrumb': () => (
    <Breadcrumb items={[{ label: 'src' }, { label: 'Table' }, { label: 'Table.tsx' }]} />
  ),
  '/docs/steps': () => (
    <div style={{ width: 210 }}>
      <Steps current={1} items={[{ title: '预检' }, { title: '签名' }, { title: '推送' }]} />
    </div>
  ),
  '/docs/pagination': () => (
    <div className="u-row" style={{ gap: 4 }}>
      <Badge size="sm" variant="outline">1</Badge>
      <Badge size="sm" variant="accent">2</Badge>
      <Badge size="sm" variant="outline">3</Badge>
      <span className="vl-mono u-muted" style={{ fontSize: 11 }}>… 18</span>
    </div>
  ),
  '/docs/divider': () => (
    <div style={{ width: 200 }}>
      <Divider label="纸面发丝线" />
    </div>
  ),
  '/docs/table': () => (
    <div className="u-stack-sm" style={{ width: 212 }}>
      <div className="u-between">
        <Checkbox defaultChecked label="styles.css" readOnly />
        <Badge size="sm" variant="code">16.4 KB ↓</Badge>
      </div>
      <div className="u-between">
        <Checkbox label="base.css" readOnly />
        <Badge size="sm" variant="outline">2.9 KB</Badge>
      </div>
    </div>
  ),
  '/docs/card': () => (
    <Card padding="sm" style={{ width: 204 }}>
      <CardContent className="u-between">
        <span style={{ fontSize: 12.5, fontWeight: 600 }}>纸片微阴影</span>
        <Badge size="sm" variant="verified">98.4%</Badge>
      </CardContent>
    </Card>
  ),
  '/docs/group': () => (
    <div style={{ width: 208 }}>
      <Group>
        <Row label="Brotli 压缩" control={<Switch size="sm" defaultChecked />} />
      </Group>
    </div>
  ),
  '/docs/description-list': () => (
    <div style={{ width: 210 }}>
      <DescriptionList
        columns={1}
        items={[{ label: '提交指纹', value: <code className="vl-mono">faf9138</code> }]}
      />
    </div>
  ),
  '/docs/accordion': () => (
    <div style={{ width: 208 }}>
      <Accordion items={[{ id: '1', title: '@layer 层叠契约', content: '内容' }]} />
    </div>
  ),
  '/docs/timeline': () => (
    <div style={{ width: 204 }}>
      <Timeline
        items={[
          { id: '1', tone: 'verified', title: '全量流量恢复' },
          { id: '2', tone: 'accent', title: '5% 灰度推送' },
        ]}
      />
    </div>
  ),
  '/docs/badge': () => (
    <div className="u-row" style={{ gap: 6 }}>
      <Badge size="sm" variant="verified"><LiveDot />在线</Badge>
      <Badge size="sm" variant="accent">Canary</Badge>
      <Badge size="sm" variant="code">0.1.0</Badge>
    </div>
  ),
  '/docs/tag': () => (
    <div className="u-row" style={{ gap: 6 }}>
      <Tag size="sm" selected onSelect={() => {}}>WCAG AA</Tag>
      <Tag size="sm" tone="accent" onClose={() => {}}>0 Deps</Tag>
    </div>
  ),
  '/docs/avatar': () => (
    <AvatarGroup size="sm" max={3}>
      <Avatar name="林知微" />
      <Avatar name="Ada Lovelace" />
      <Avatar name="陈思远" />
      <Avatar name="周明轩" />
      <Avatar name="沈清秋" />
    </AvatarGroup>
  ),
  '/docs/code-block': () => (
    <div className="u-row" style={{ gap: 6 }}>
      <Badge variant="code">Maple Mono</Badge>
      <Badge size="sm" variant="outline">highlightLines</Badge>
    </div>
  ),
  '/docs/dialog': () => (
    <div className="u-row" style={{ gap: 6 }}>
      <Button size="xs" variant="primary">打开 Dialog</Button>
      <Badge size="sm" variant="code">ESC 栈顶</Badge>
    </div>
  ),
  '/docs/drawer': () => (
    <div className="u-row" style={{ gap: 6 }}>
      <Button size="xs" variant="secondary">详情抽屉 →</Button>
      <Badge size="sm" variant="outline">420px</Badge>
    </div>
  ),
  '/docs/popover': () => (
    <div className="u-row" style={{ gap: 6 }}>
      <Button size="xs" variant="outline">校样批注</Button>
      <Badge size="sm" variant="accent">Popover</Badge>
    </div>
  ),
  '/docs/dropdown-menu': () => (
    <div className="u-row" style={{ gap: 6 }}>
      <Button size="xs" variant="secondary">制品操作 ▾</Button>
      <Badge size="sm" variant="code">⌘⇧P</Badge>
    </div>
  ),
  '/docs/context-menu': () => (
    <div className="u-row" style={{ gap: 6 }}>
      <Badge size="sm" variant="outline">右键唤起</Badge>
      <Badge size="sm" variant="code">Shift+F10</Badge>
    </div>
  ),
  '/docs/command-palette': () => (
    <div className="u-row" style={{ gap: 6 }}>
      <Badge variant="code">⌘K</Badge>
      <span className="u-muted">全局检索与调度…</span>
    </div>
  ),
  '/docs/tooltip': () => (
    <div className="u-row" style={{ gap: 6 }}>
      <Badge size="sm" variant="code">0ms 热瞬切</Badge>
      <Button size="xs" variant="secondary">悬停提示</Button>
    </div>
  ),
  '/docs/alert': () => (
    <div style={{ width: 208 }}>
      <Alert tone="verified" title="零 !important 校验通过" />
    </div>
  ),
  '/docs/toast': () => (
    <div className="u-row" style={{ gap: 6 }}>
      <Badge size="sm" variant="verified">已推送 S3</Badge>
      <Badge size="sm" variant="outline">撤销</Badge>
    </div>
  ),
  '/docs/confirm': () => (
    <div className="u-row" style={{ gap: 6 }}>
      <Badge size="sm" variant="code">Promise</Badge>
      <Button size="xs" variant="danger">吊销密钥</Button>
    </div>
  ),
  '/docs/empty-state': () => (
    <div style={{ width: 210 }}>
      <EmptyState compact icon={<InboxIcon size={16} />} title="暂无归档快照" />
    </div>
  ),
  '/docs/progress': () => (
    <div style={{ width: 196 }}>
      <Progress label="分包压缩" value={82} showValue size="sm" />
    </div>
  ),
  '/docs/skeleton': () => (
    <div className="u-row" style={{ width: 196, flexWrap: 'nowrap', gap: 10 }}>
      <Skeleton circle width={28} height={28} />
      <div className="u-stack-sm" style={{ flex: 1 }}>
        <Skeleton width="60%" height={10} />
        <Skeleton width="90%" height={10} />
      </div>
    </div>
  ),
  '/docs/spinner': () => <Spinner size="sm" label="校验签名中…" />,
}

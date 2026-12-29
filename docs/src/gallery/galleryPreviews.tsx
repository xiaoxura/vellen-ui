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
  PasswordConfirm,
  PinInput,
  Progress,
  RadioGroup,
  Row,
  SecretInput,
  Segmented,
  Select,
  Skeleton,
  Rating,
  SidestepSlider,
  Slider,
  SlidingNav,
  Spinner,
  Steps,
  Switch,
  Tabs,
  Tag,
  ThemeToggle,
  HotkeyInput,
  Image,
  ImageGeneration,
  Kbd,
  SplitPane,
  Tree,
  PromptInput,
  StreamingText,
  SuggestionChips,
  Thinking,
  Timeline,
  ToolCall,
} from 'vellen-ui'
import { InboxIcon, SearchIcon, UploadCloudIcon } from '../../../src/core/icons'
import { AI_DEMO_STUDIO_ART } from '../pages/ai/ThinkingAndImageDocPages'

export const GALLERY_PREVIEWS: Readonly<Record<string, () => React.ReactNode>> = {
  '/docs/button': () => (
    <div className="u-row" style={{ gap: 8 }}>
      <Button size="sm" variant="primary">保存</Button>
      <Button size="sm" variant="accent">新建</Button>
      <Button size="sm" variant="secondary">取消</Button>
    </div>
  ),
  '/docs/field': () => (
    <div style={{ width: 196 }}>
      <div className="u-between" style={{ marginBottom: 4 }}>
        <span className="u-label">项目名称 *</span>
      </div>
      <Input size="sm" defaultValue="设计周刊" readOnly />
    </div>
  ),
  '/docs/input': () => (
    <div style={{ width: 204 }}>
      <Input
        size="sm"
        leading={<SearchIcon size={13} />}
        defaultValue="搜索关键词"
        readOnly
      />
    </div>
  ),
  '/docs/secret-input': () => (
    <div style={{ width: 204 }}>
      <SecretInput size="sm" mono defaultValue="sk_live_98a7c4e2" readOnly />
    </div>
  ),
  '/docs/password-confirm': () => (
    <div style={{ width: 220, transform: 'scale(0.84)', transformOrigin: 'center center' }}>
      <PasswordConfirm
        defaultValue="vell-2026"
        defaultConfirmValue="vell-2025"
        showStatus={false}
      />
    </div>
  ),
  '/docs/number-input': () => (
    <div style={{ width: 170 }}>
      <NumberInput size="sm" defaultValue={12} suffix="人" />
    </div>
  ),
  '/docs/pin-input': () => <PinInput size="sm" length={4} defaultValue="2026" />,
  '/docs/select': () => (
    <div style={{ width: 186 }}>
      <Select size="sm" defaultValue="sh" options={[{ value: 'sh', label: 'UTC+08:00 上海' }]} />
    </div>
  ),
  '/docs/combobox': () => (
    <div className="u-row" style={{ gap: 6 }}>
      <Tag size="sm" selected>设计</Tag>
      <Tag size="sm" selected>前端</Tag>
      <Badge size="sm">+2</Badge>
    </div>
  ),
  '/docs/checkbox': () => (
    <div className="u-stack-sm">
      <Checkbox indeterminate label="全选文件" readOnly />
      <Checkbox defaultChecked label="记住登录状态" readOnly />
    </div>
  ),
  '/docs/radio-group': () => (
    <RadioGroup
      orientation="row"
      defaultValue="month"
      options={[
        { value: 'month', label: '按月' },
        { value: 'year', label: '按年' },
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
      <ColorPicker size="sm" value="#2563EB" onChange={() => {}} />
      <ColorPicker size="sm" value="#1F6E58" onChange={() => {}} />
      <ColorPicker size="sm" value="#B85814" onChange={() => {}} />
      <ColorPicker size="sm" value="#6D28D9" onChange={() => {}} />
    </div>
  ),
  '/docs/slider': () => (
    <div style={{ width: 184 }}>
      <Slider value={68} onChange={() => {}} />
    </div>
  ),
  '/docs/sidestep-slider': () => (
    <div style={{ width: 204 }}>
      <SidestepSlider
        label="亮度"
        unit="%"
        value={64}
        onChange={() => {}}
        height={40}
        textSize={13}
        gap={8}
        roundness={50}
      />
    </div>
  ),
  '/docs/rating': () => <Rating readOnly value={4} size="lg" />,
  '/docs/file-drop': () => (
    <div className="u-row" style={{ gap: 8 }}>
      <UploadCloudIcon size={18} />
      <span className="u-muted">拖入图片或文档上传</span>
    </div>
  ),
  '/docs/sliding-nav': () => (
    <SlidingNav style={{ display: 'flex', gap: 4 }}>
      <span className="site-nav__link" aria-current="page">概览</span>
      <span className="site-nav__link">成员</span>
      <span className="site-nav__link">设置</span>
    </SlidingNav>
  ),
  '/docs/theme-toggle': () => (
    <div className="u-row">
      <ThemeToggle />
      <Badge size="sm">日夜切换</Badge>
    </div>
  ),
  '/docs/segmented': () => (
    <Segmented
      size="sm"
      defaultValue="day"
      options={[
        { value: 'day', label: '日' },
        { value: 'week', label: '周' },
        { value: 'month', label: '月' },
      ]}
    />
  ),
  '/docs/tabs': () => (
    <Tabs
      defaultValue="a"
      items={[
        { value: 'a', label: '详情' },
        { value: 'b', label: '记录' },
        { value: 'c', label: '设置' },
      ]}
    />
  ),
  '/docs/breadcrumb': () => (
    <Breadcrumb items={[{ label: '首页' }, { label: '项目' }, { label: '设置' }]} />
  ),
  '/docs/steps': () => (
    <div style={{ width: 210 }}>
      <Steps current={1} items={[{ title: '填写' }, { title: '确认' }, { title: '完成' }]} />
    </div>
  ),
  '/docs/pagination': () => (
    <div className="u-row" style={{ gap: 5 }}>
      <Badge size="sm">1</Badge>
      <Badge size="sm" variant="accent">2</Badge>
      <Badge size="sm">3</Badge>
      <span className="vl-mono u-muted" style={{ fontSize: 11 }}>… 12</span>
    </div>
  ),
  '/docs/divider': () => (
    <div style={{ width: 200 }}>
      <Divider label="或" />
    </div>
  ),
  '/docs/table': () => (
    <div className="u-stack-sm" style={{ width: 212 }}>
      <div className="u-between">
        <Checkbox defaultChecked label="设计资产" readOnly />
        <Badge size="sm">16.4 MB</Badge>
      </div>
      <div className="u-between">
        <Checkbox label="图标合集" readOnly />
        <Badge size="sm">2.9 MB</Badge>
      </div>
    </div>
  ),
  '/docs/card': () => (
    <Card padding="sm" style={{ width: 204 }}>
      <CardContent className="u-between">
        <span style={{ fontSize: 12.5, fontWeight: 600 }}>本月概览</span>
        <Badge size="sm" variant="verified">+14%</Badge>
      </CardContent>
    </Card>
  ),
  '/docs/group': () => (
    <div style={{ width: 208 }}>
      <Group>
        <Row label="消息提醒" control={<Switch size="sm" defaultChecked />} />
      </Group>
    </div>
  ),
  '/docs/description-list': () => (
    <div style={{ width: 210 }}>
      <DescriptionList
        columns={1}
        items={[{ label: '更新时间', value: '今天 14:30' }]}
      />
    </div>
  ),
  '/docs/accordion': () => (
    <div style={{ width: 208 }}>
      <Accordion items={[{ id: '1', title: '支持按需引入吗？', content: '支持' }]} />
    </div>
  ),
  '/docs/timeline': () => (
    <div style={{ width: 204 }}>
      <Timeline
        items={[
          { id: '1', tone: 'verified', title: '已完成发布' },
          { id: '2', tone: 'accent', title: '提交代码审核' },
        ]}
      />
    </div>
  ),
  '/docs/badge': () => (
    <div className="u-row" style={{ gap: 6 }}>
      <Badge size="sm" variant="verified"><LiveDot />在线</Badge>
      <Badge size="sm" variant="accent">最新</Badge>
      <Badge size="sm">v0.4</Badge>
    </div>
  ),
  '/docs/tag': () => (
    <div className="u-row" style={{ gap: 6 }}>
      <Tag size="sm" selected onSelect={() => {}}>设计</Tag>
      <Tag size="sm" onClose={() => {}}>前端</Tag>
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
      <Badge variant="code">TSX</Badge>
      <Badge size="sm">一键复制</Badge>
    </div>
  ),
  '/docs/dialog': () => (
    <div className="u-row" style={{ gap: 6 }}>
      <Button size="xs" variant="primary">打开弹窗</Button>
    </div>
  ),
  '/docs/drawer': () => (
    <div className="u-row" style={{ gap: 6 }}>
      <Button size="xs" variant="secondary">打开侧栏 →</Button>
    </div>
  ),
  '/docs/popover': () => (
    <div className="u-row" style={{ gap: 6 }}>
      <Button size="xs" variant="secondary">查看说明</Button>
      <Badge size="sm" variant="accent">气泡</Badge>
    </div>
  ),
  '/docs/dropdown-menu': () => (
    <div className="u-row" style={{ gap: 6 }}>
      <Button size="xs" variant="secondary">更多操作 ▾</Button>
    </div>
  ),
  '/docs/context-menu': () => (
    <div className="u-row" style={{ gap: 6 }}>
      <Badge size="sm">右键菜单</Badge>
      <Badge size="sm" variant="code">Shift+F10</Badge>
    </div>
  ),
  '/docs/command-palette': () => (
    <div className="u-row" style={{ gap: 6 }}>
      <Badge variant="code">⌘K</Badge>
      <span className="u-muted">搜索文档与操作…</span>
    </div>
  ),
  '/docs/tooltip': () => (
    <div className="u-row" style={{ gap: 6 }}>
      <Button size="xs" variant="secondary">悬停提示</Button>
    </div>
  ),
  '/docs/alert': () => (
    <div style={{ width: 208 }}>
      <Alert tone="verified" title="更改已自动保存" />
    </div>
  ),
  '/docs/toast': () => (
    <div className="u-row" style={{ gap: 6 }}>
      <Badge size="sm" variant="verified">已保存更改</Badge>
      <Badge size="sm">撤销</Badge>
    </div>
  ),
  '/docs/confirm': () => (
    <div className="u-row" style={{ gap: 6 }}>
      <Button size="xs" variant="danger">删除项目</Button>
    </div>
  ),
  '/docs/empty-state': () => (
    <div style={{ width: 210 }}>
      <EmptyState compact icon={<InboxIcon size={16} />} title="暂无收藏内容" />
    </div>
  ),
  '/docs/progress': () => (
    <div style={{ width: 196 }}>
      <Progress label="云端空间" value={68} showValue size="sm" />
    </div>
  ),
  '/docs/skeleton': () => (
    <div className="u-row" style={{ width: 196, flexWrap: 'nowrap', gap: 10 }}>
      <Skeleton variant="circle" width={30} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <Skeleton lines={2} lineGap={7} height={10} />
      </div>
    </div>
  ),
  '/docs/spinner': () => <Spinner size="sm" label="正在加载…" />,
  '/docs/thinking': () => (
    <div style={{ width: 210 }}>
      <Thinking status="thinking" duration={3.2} />
    </div>
  ),
  '/docs/image-generation': () => (
    <div style={{ width: 176 }}>
      <ImageGeneration status="generating" aspectRatio="16 / 10" stage="细化光影…" progress={64} />
    </div>
  ),
  '/docs/prompt-input': () => (
    <div style={{ width: 210 }}>
      <PromptInput defaultValue="总结今天的设计评审" />
    </div>
  ),
  '/docs/tool-call': () => (
    <div style={{ width: 212 }}>
      <ToolCall name="web_search" status="success" duration={280} />
    </div>
  ),
  '/docs/streaming-text': () => (
    <div style={{ width: 200 }}>
      <StreamingText text="正在生成设计方案" streaming cursor="dot" />
    </div>
  ),
  '/docs/suggestion-chips': () => (
    <SuggestionChips size="sm" items={['总结要点', '换个风格']} />
  ),
  '/docs/hotkey': () => (
    <div className="u-row" style={{ gap: 8 }}>
      <Kbd keys={['⌘', 'K']} />
      <div style={{ width: 112 }}>
        <HotkeyInput defaultValue="Mod+P" aria-label="快捷键预览" style={{ minWidth: 0, height: 30, padding: '0 8px' }} />
      </div>
    </div>
  ),
  '/docs/split-pane': () => (
    <div style={{ width: 184, height: 64, borderRadius: 10, border: '1px solid var(--vl-hairline)', overflow: 'hidden', background: 'var(--vl-card)' }}>
      <SplitPane
        defaultSize={42}
        first={<div style={{ padding: 8, fontSize: 11, color: 'var(--vl-text-muted)' }}>左栏</div>}
        second={<div style={{ padding: 8, fontSize: 11, color: 'var(--vl-text-muted)', background: 'var(--vl-bg)', height: '100%' }}>右栏</div>}
      />
    </div>
  ),
  '/docs/tree': () => (
    <div style={{ width: 176 }}>
      <Tree
        defaultExpandedIds={['a']}
        defaultSelectedId="b"
        nodes={[{ id: 'a', label: 'styles', children: [{ id: 'b', label: 'tokens.css' }] }]}
      />
    </div>
  ),
  '/docs/image': () => (
    <div style={{ width: 148 }}>
      <Image src={AI_DEMO_STUDIO_ART} alt="陶瓷杯预览" aspectRatio="16 / 10" />
    </div>
  ),
}

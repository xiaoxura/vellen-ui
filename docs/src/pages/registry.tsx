import type React from 'react'
import {
  Accordion,
  Alert,
  Avatar,
  AvatarGroup,
  Badge,
  Breadcrumb,
  Button,
  Checkbox,
  ColorPicker,
  DatePicker,
  Divider,
  Group,
  Input,
  LiveDot,
  NumberInput,
  Progress,
  Row,
  Segmented,
  Select,
  Slider,
  SlidingNav,
  Spinner,
  Steps,
  Switch,
  Tabs,
  Tag,
  ThemeToggle,
} from 'vellen-ui'
import {
  ButtonDocPage,
  InputDocPage,
  SelectDocPage,
  SelectionDocPage,
  SwitchDocPage,
} from './FormCoreDocPages'
import { SegmentedDocPage, SlidingNavDocPage, TabsDocPage } from './NavCoreDocPages'
import { DataDocPage, DisplayDocPage, GroupDocPage, OverlayDocPage } from './DisplayDataDocPages'
import { GettingStartedPage, ThemingPage } from './GuidePages'
import { MotionGuidePage } from './MotionGuidePage'
import {
  ColorPickerDocPage,
  DatePickerDocPage,
  PaginationDocPage,
  SliderDocPage,
  TooltipDocPage,
} from './PickersDocPages'
import {
  AccordionDocPage,
  CommandPaletteDocPage,
  DrawerDocPage,
  DropdownMenuDocPage,
} from './ExtraOverlayDocPages'
import {
  ComboboxDocPage,
  FieldDocPage,
  FileDropTagDocPage,
  NumberPinDocPage,
} from './FormExtraDocPages'
import {
  FeedbackExtraDocPage,
  NavigationDisplayExtraDocPage,
  PopoverContextDocPage,
} from './FeedbackDisplayDocPages'

export interface DocPageMeta {
  path: string
  title: string
  subtitle?: string
  group: '开始' | '表单与操作' | '导航与切换' | '数据与展示' | '浮层与反馈'
  render: () => React.ReactNode
  preview?: () => React.ReactNode
}

export const DOC_GROUPS: ReadonlyArray<DocPageMeta['group']> = [
  '开始',
  '表单与操作',
  '导航与切换',
  '数据与展示',
  '浮层与反馈',
]

export const DOC_PAGES: readonly DocPageMeta[] = [
  {
    path: '/docs/getting-started',
    title: '快速开始',
    subtitle: 'Install',
    group: '开始',
    render: () => <GettingStartedPage />,
  },
  {
    path: '/docs/theming',
    title: '主题与多项目定制',
    subtitle: 'Theming',
    group: '开始',
    render: () => <ThemingPage />,
  },
  {
    path: '/docs/motion',
    title: '动效与浮层栈',
    subtitle: 'Motion & Stack',
    group: '开始',
    render: () => <MotionGuidePage />,
  },
  {
    path: '/docs/button',
    title: 'Button 按钮',
    subtitle: 'Button',
    group: '表单与操作',
    render: () => <ButtonDocPage />,
    preview: () => (
      <div className="u-row">
        <Button size="sm" variant="primary">主按钮</Button>
        <Button size="sm" variant="secondary">次要</Button>
        <Button size="sm" variant="subtle">强调</Button>
      </div>
    ),
  },
  {
    path: '/docs/input',
    title: 'Input 输入框',
    subtitle: 'Input · SecretInput',
    group: '表单与操作',
    render: () => <InputDocPage />,
    preview: () => (
      <div style={{ width: 200 }}>
        <Input size="sm" defaultValue="vellen-ui" readOnly />
      </div>
    ),
  },
  {
    path: '/docs/select',
    title: 'Select 下拉选择',
    subtitle: 'Select',
    group: '表单与操作',
    render: () => <SelectDocPage />,
    preview: () => (
      <div style={{ width: 180 }}>
        <Select size="sm" defaultValue="a" options={[{ value: 'a', label: '清行主题' }]} />
      </div>
    ),
  },
  {
    path: '/docs/switch',
    title: 'Switch 开关',
    subtitle: 'Switch',
    group: '表单与操作',
    render: () => <SwitchDocPage />,
    preview: () => (
      <div className="u-row">
        <Switch defaultChecked />
        <Switch />
      </div>
    ),
  },
  {
    path: '/docs/selection',
    title: 'Checkbox & Radio',
    subtitle: 'Selection',
    group: '表单与操作',
    render: () => <SelectionDocPage />,
    preview: () => (
      <div className="u-stack-sm">
        <Checkbox defaultChecked label="启用语义变量" readOnly />
        <Checkbox label="仅暗色主题" readOnly />
      </div>
    ),
  },
  {
    path: '/docs/date-picker',
    title: 'DatePicker 日期时间',
    subtitle: 'Date · Month · Time',
    group: '表单与操作',
    render: () => <DatePickerDocPage />,
    preview: () => (
      <div style={{ width: 170 }}>
        <DatePicker size="sm" value="2026-12-23" onChange={() => {}} />
      </div>
    ),
  },
  {
    path: '/docs/color-picker',
    title: 'ColorPicker 颜色选择',
    subtitle: 'ColorPicker',
    group: '表单与操作',
    render: () => <ColorPickerDocPage />,
    preview: () => (
      <div className="u-row">
        <ColorPicker size="sm" value="#0169CC" onChange={() => {}} />
        <ColorPicker size="sm" value="#1F6E58" onChange={() => {}} />
        <ColorPicker size="sm" value="#B8522E" onChange={() => {}} />
      </div>
    ),
  },
  {
    path: '/docs/slider',
    title: 'Slider 滑块',
    subtitle: 'Slider',
    group: '表单与操作',
    render: () => <SliderDocPage />,
    preview: () => (
      <div style={{ width: 180 }}>
        <Slider value={62} onChange={() => {}} />
      </div>
    ),
  },
  {
    path: '/docs/field',
    title: 'Field 表单项',
    subtitle: 'Label · Error',
    group: '表单与操作',
    render: () => <FieldDocPage />,
    preview: () => (
      <div style={{ width: 190 }}>
        <div className="u-label" style={{ marginBottom: 4 }}>项目名称 *</div>
        <Input size="sm" defaultValue="vellen-ui" readOnly />
      </div>
    ),
  },
  {
    path: '/docs/combobox',
    title: 'Combobox 搜索选择',
    subtitle: 'Single · Multi',
    group: '表单与操作',
    render: () => <ComboboxDocPage />,
    preview: () => (
      <div className="u-row" style={{ gap: 4 }}>
        <Tag tone="accent">React ×</Tag>
        <Tag tone="accent">Vite ×</Tag>
      </div>
    ),
  },
  {
    path: '/docs/number-pin',
    title: 'Number & PinInput',
    subtitle: 'Stepper · OTP',
    group: '表单与操作',
    render: () => <NumberPinDocPage />,
    preview: () => <NumberInput size="sm" defaultValue={8} />,
  },
  {
    path: '/docs/file-drop-tag',
    title: 'FileDrop & Tag',
    subtitle: 'Upload · Tag',
    group: '表单与操作',
    render: () => <FileDropTagDocPage />,
    preview: () => (
      <div className="u-row" style={{ gap: 6 }}>
        <Tag tone="accent">Tokens</Tag>
        <Tag tone="verified">0 deps</Tag>
      </div>
    ),
  },
  {
    path: '/docs/sliding-nav',
    title: 'SlidingNav & 主题切换',
    subtitle: 'SlidingNav · ThemeToggle',
    group: '导航与切换',
    render: () => <SlidingNavDocPage />,
    preview: () => (
      <div className="u-row">
        <SlidingNav style={{ display: 'flex', gap: 2 }}>
          <span className="site-nav__link" aria-current="page">首页</span>
          <span className="site-nav__link">组件</span>
        </SlidingNav>
        <ThemeToggle />
      </div>
    ),
  },
  {
    path: '/docs/segmented',
    title: 'Segmented 分段控制',
    subtitle: 'Segmented',
    group: '导航与切换',
    render: () => <SegmentedDocPage />,
    preview: () => (
      <Segmented
        size="sm"
        defaultValue="a"
        options={[
          { value: 'a', label: '小样' },
          { value: 'b', label: '工作台' },
          { value: 'c', label: '看板' },
        ]}
      />
    ),
  },
  {
    path: '/docs/tabs',
    title: 'Tabs 标签页',
    subtitle: 'Tabs',
    group: '导航与切换',
    render: () => <TabsDocPage />,
    preview: () => (
      <Tabs
        defaultValue="a"
        items={[
          { value: 'a', label: '概览' },
          { value: 'b', label: '属性' },
          { value: 'c', label: '源码' },
        ]}
      />
    ),
  },
  {
    path: '/docs/pagination',
    title: 'Pagination 分页',
    subtitle: 'Pagination',
    group: '导航与切换',
    render: () => <PaginationDocPage />,
    preview: () => (
      <div className="u-row" style={{ gap: 4 }}>
        <Badge variant="outline">1</Badge>
        <Badge variant="accent">2</Badge>
        <Badge variant="outline">3</Badge>
        <span className="u-muted">… 12</span>
      </div>
    ),
  },
  {
    path: '/docs/structure',
    title: 'Breadcrumb · Steps · Timeline',
    subtitle: 'Structure & DL',
    group: '导航与切换',
    render: () => <NavigationDisplayExtraDocPage />,
    preview: () => (
      <div className="u-stack-sm" style={{ width: 210 }}>
        <Breadcrumb items={[{ label: '首页' }, { label: '详情' }]} />
        <Divider />
        <Steps current={1} items={[{ title: '一' }, { title: '二' }]} />
      </div>
    ),
  },
  {
    path: '/docs/group',
    title: 'Group & Row',
    subtitle: 'Settings List',
    group: '数据与展示',
    render: () => <GroupDocPage />,
    preview: () => (
      <div style={{ width: 210 }}>
        <Group>
          <Row label="云同步" control={<Switch size="sm" defaultChecked />} />
        </Group>
      </div>
    ),
  },
  {
    path: '/docs/accordion',
    title: 'Accordion 折叠面板',
    subtitle: 'Accordion',
    group: '数据与展示',
    render: () => <AccordionDocPage />,
    preview: () => (
      <div style={{ width: 210 }}>
        <Accordion items={[{ id: '1', title: '折叠说明项', content: '内容' }]} />
      </div>
    ),
  },
  {
    path: '/docs/display',
    title: 'Card · Badge · Avatar',
    subtitle: 'Display',
    group: '数据与展示',
    render: () => <DisplayDocPage />,
    preview: () => (
      <div className="u-stack-sm" style={{ alignItems: 'center' }}>
        <AvatarGroup>
          <Avatar name="林知微" size="sm" />
          <Avatar name="周明" size="sm" />
          <Avatar name="陈思" size="sm" />
        </AvatarGroup>
        <div className="u-row">
          <Badge variant="verified"><LiveDot />在线</Badge>
          <Badge variant="accent">Pro</Badge>
        </div>
      </div>
    ),
  },
  {
    path: '/docs/data',
    title: 'Table · Progress · Code',
    subtitle: 'Data',
    group: '数据与展示',
    render: () => <DataDocPage />,
    preview: () => (
      <div style={{ width: 200 }}>
        <Progress label="构建完成度" value={76} showValue size="sm" />
      </div>
    ),
  },
  {
    path: '/docs/overlays',
    title: 'Dialog & Toast',
    subtitle: 'Dialog · Toast',
    group: '浮层与反馈',
    render: () => <OverlayDocPage />,
    preview: () => (
      <div className="u-row">
        <Badge variant="verified">已保存</Badge>
        <Button size="xs" variant="outline">Dialog</Button>
      </div>
    ),
  },
  {
    path: '/docs/drawer',
    title: 'Drawer 抽屉',
    subtitle: 'Left · Right',
    group: '浮层与反馈',
    render: () => <DrawerDocPage />,
    preview: () => (
      <div className="u-row">
        <Button size="xs" variant="secondary">右侧抽屉</Button>
        <Badge variant="outline">overlayStack</Badge>
      </div>
    ),
  },
  {
    path: '/docs/dropdown-menu',
    title: 'DropdownMenu 菜单',
    subtitle: 'Menu',
    group: '浮层与反馈',
    render: () => <DropdownMenuDocPage />,
    preview: () => (
      <div className="u-row">
        <Button size="xs" variant="secondary">更多操作 ▾</Button>
        <Badge variant="code">⌘D</Badge>
      </div>
    ),
  },
  {
    path: '/docs/command-palette',
    title: 'CommandPalette 命令',
    subtitle: '⌘K Spotlight',
    group: '浮层与反馈',
    render: () => <CommandPaletteDocPage />,
    preview: () => (
      <div className="u-row">
        <Badge variant="code">⌘K</Badge>
        <span className="u-muted">快速检索命令…</span>
      </div>
    ),
  },
  {
    path: '/docs/tooltip',
    title: 'Tooltip 浮层提示',
    subtitle: 'Warm-group Portal',
    group: '浮层与反馈',
    render: () => <TooltipDocPage />,
    preview: () => (
      <div className="u-row">
        <Badge variant="code">⌘S</Badge>
        <Button size="xs" variant="secondary">Hover 提示</Button>
      </div>
    ),
  },
  {
    path: '/docs/feedback',
    title: 'Alert · Empty · confirm',
    subtitle: 'Spinner · Alert',
    group: '浮层与反馈',
    render: () => <FeedbackExtraDocPage />,
    preview: () => (
      <div className="u-stack-sm" style={{ width: 205 }}>
        <Alert tone="verified" title="校验通过" />
        <div className="u-row" style={{ justifyContent: 'center' }}>
          <Spinner size="sm" label="加载中" />
        </div>
      </div>
    ),
  },
  {
    path: '/docs/popover-context',
    title: 'Popover & ContextMenu',
    subtitle: 'Popover · Right-click',
    group: '浮层与反馈',
    render: () => <PopoverContextDocPage />,
    preview: () => (
      <div className="u-row">
        <Button size="xs" variant="secondary">Popover</Button>
        <Badge variant="outline">右键菜单</Badge>
      </div>
    ),
  },
]

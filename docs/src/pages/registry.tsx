import type React from 'react'
import {
  AccordionDocPage,
  CodeBlockDocPage,
  TimelineDocPage,
} from './data-display/AccordionTimelineCodeDocPages'
import {
  AvatarDocPage,
  BadgeDocPage,
  TagDocPage,
} from './data-display/BadgeTagAvatarDocPages'
import {
  CardDocPage,
  DescriptionListDocPage,
  GroupDocPage,
} from './data-display/CardGroupDescDocPages'
import { TableDocPage } from './data-display/TableDocPage'
import {
  AlertDocPage,
  ConfirmDocPage,
  ToastDocPage,
} from './feedback/AlertsPromptsDocPages'
import {
  EmptyStateDocPage,
  ProgressDocPage,
  SkeletonDocPage,
  SpinnerDocPage,
} from './feedback/StatesProgressDocPages'
import { ButtonDocPage, FieldDocPage } from './forms/ButtonFieldDocPages'
import { NumberInputDocPage, PinInputDocPage } from './forms/NumericPinDocPages'
import { ComboboxDocPage, SelectDocPage } from './forms/SelectComboboxDocPages'
import {
  CheckboxDocPage,
  RadioGroupDocPage,
  SwitchDocPage,
} from './forms/SelectionSwitchDocPages'
import { InputDocPage, SecretInputDocPage } from './forms/TextInputsDocPages'
import { PasswordConfirmDocPage } from './forms/PasswordConfirmDocPage'
import {
  GettingStartedPage,
  MotionGuidePage,
} from './guides/GettingStartedAndMotionPages'
import { ThemingPage } from './guides/ThemingGuidePage'
import {
  BreadcrumbDocPage,
  StepsDocPage,
} from './navigation/BreadcrumbStepsDocPages'
import {
  DividerDocPage,
  PaginationDocPage,
} from './navigation/PaginationDividerDocPages'
import {
  SegmentedDocPage,
  TabsDocPage,
} from './navigation/SegmentedTabsDocPages'
import {
  SlidingNavDocPage,
  ThemeToggleDocPage,
} from './navigation/SlidingAndThemeDocPages'
import {
  CommandPaletteDocPage,
  TooltipDocPage,
} from './overlays/CommandTooltipDocPages'
import {
  ContextMenuDocPage,
  DropdownMenuDocPage,
} from './overlays/DropdownContextDocPages'
import {
  DialogDocPage,
  DrawerDocPage,
  PopoverDocPage,
} from './overlays/ModalPopoverDocPages'
import {
  ColorPickerDocPage,
  DatePickerDocPage,
} from './pickers/DateColorPickerDocPages'
import {
  FileDropDocPage,
  SliderDocPage,
} from './pickers/SliderFileDropDocPages'
import { SidestepSliderDocPage } from './pickers/SidestepSliderDocPage'
import { RatingDocPage } from './pickers/RatingDocPage'
import {
  HotkeyDocPage,
  ImageDocPage,
  SplitPaneDocPage,
  TreeDocPage,
} from './utilities/UtilityDocPages'
import {
  ImageGenerationDocPage,
  ThinkingDocPage,
} from './ai/ThinkingAndImageDocPages'
import {
  PromptInputDocPage,
  StreamingTextDocPage,
  SuggestionChipsDocPage,
  ToolCallDocPage,
} from './ai/PromptAndAgentDocPages'

export type DocGroupName =
  | '开始'
  | '表单与输入'
  | '选择器与上传'
  | '导航与结构'
  | '数据与展示'
  | '浮层与菜单'
  | '反馈与状态'
  | 'AI 交互'

export interface DocPageMeta {
  path: string
  title: string
  subtitle?: string
  group: DocGroupName
  render: () => React.ReactNode
}

export const DOC_GROUPS: readonly DocGroupName[] = [
  '开始',
  '表单与输入',
  '选择器与上传',
  '导航与结构',
  '数据与展示',
  '浮层与菜单',
  '反馈与状态',
  'AI 交互',
]

export const DOC_PAGES: readonly DocPageMeta[] = [
  /* —— 1. 开始 (3 页) —— */
  { path: '/docs/getting-started', title: '快速开始', subtitle: 'Getting Started', group: '开始', render: () => <GettingStartedPage /> },
  { path: '/docs/theming', title: '主题与定制', subtitle: 'Theming & Tokens', group: '开始', render: () => <ThemingPage /> },
  { path: '/docs/motion', title: '动效与浮层栈', subtitle: 'Motion & OverlayStack', group: '开始', render: () => <MotionGuidePage /> },

  /* —— 2. 表单与输入 (11 页) —— */
  { path: '/docs/button', title: 'Button 按钮', subtitle: 'Button', group: '表单与输入', render: () => <ButtonDocPage /> },
  { path: '/docs/field', title: 'Field 表单项', subtitle: 'Field', group: '表单与输入', render: () => <FieldDocPage /> },
  { path: '/docs/input', title: 'Input & Textarea', subtitle: 'Input · Textarea', group: '表单与输入', render: () => <InputDocPage /> },
  { path: '/docs/secret-input', title: 'SecretInput 密钥', subtitle: 'SecretInput', group: '表单与输入', render: () => <SecretInputDocPage /> },
  { path: '/docs/password-confirm', title: 'PasswordConfirm 密码确认', subtitle: 'PasswordConfirm', group: '表单与输入', render: () => <PasswordConfirmDocPage /> },
  { path: '/docs/number-input', title: 'NumberInput 步进', subtitle: 'NumberInput', group: '表单与输入', render: () => <NumberInputDocPage /> },
  { path: '/docs/pin-input', title: 'PinInput 验证码', subtitle: 'PinInput', group: '表单与输入', render: () => <PinInputDocPage /> },
  { path: '/docs/hotkey', title: 'Hotkey & Kbd 快捷键', subtitle: 'HotkeyInput · Kbd', group: '表单与输入', render: () => <HotkeyDocPage /> },
  { path: '/docs/select', title: 'Select 下拉选择', subtitle: 'Select', group: '表单与输入', render: () => <SelectDocPage /> },
  { path: '/docs/combobox', title: 'Combobox 搜索选择', subtitle: 'Combobox', group: '表单与输入', render: () => <ComboboxDocPage /> },
  { path: '/docs/checkbox', title: 'Checkbox 复选框', subtitle: 'Checkbox', group: '表单与输入', render: () => <CheckboxDocPage /> },
  { path: '/docs/radio-group', title: 'RadioGroup 单选组', subtitle: 'RadioGroup', group: '表单与输入', render: () => <RadioGroupDocPage /> },
  { path: '/docs/switch', title: 'Switch 开关', subtitle: 'Switch', group: '表单与输入', render: () => <SwitchDocPage /> },

  /* —— 3. 选择器与上传 (5 页) —— */
  { path: '/docs/date-picker', title: 'DatePicker 日期时间', subtitle: 'DatePicker', group: '选择器与上传', render: () => <DatePickerDocPage /> },
  { path: '/docs/color-picker', title: 'ColorPicker 调色器', subtitle: 'ColorPicker', group: '选择器与上传', render: () => <ColorPickerDocPage /> },
  { path: '/docs/slider', title: 'Slider 滑块', subtitle: 'Slider', group: '选择器与上传', render: () => <SliderDocPage /> },
  { path: '/docs/sidestep-slider', title: 'SidestepSlider 让位滑块', subtitle: 'SidestepSlider', group: '选择器与上传', render: () => <SidestepSliderDocPage /> },
  { path: '/docs/rating', title: 'Rating 评分', subtitle: 'Rating', group: '选择器与上传', render: () => <RatingDocPage /> },
  { path: '/docs/file-drop', title: 'FileDrop 拖拽上传', subtitle: 'FileDrop', group: '选择器与上传', render: () => <FileDropDocPage /> },

  /* —— 4. 导航与结构 (8 页) —— */
  { path: '/docs/sliding-nav', title: 'SlidingNav 滑块导航', subtitle: 'SlidingNav · SlidingTabs', group: '导航与结构', render: () => <SlidingNavDocPage /> },
  { path: '/docs/theme-toggle', title: 'ThemeToggle 换肤', subtitle: 'ThemeToggle', group: '导航与结构', render: () => <ThemeToggleDocPage /> },
  { path: '/docs/segmented', title: 'Segmented 分段控制', subtitle: 'Segmented', group: '导航与结构', render: () => <SegmentedDocPage /> },
  { path: '/docs/tabs', title: 'Tabs 标签页', subtitle: 'Tabs', group: '导航与结构', render: () => <TabsDocPage /> },
  { path: '/docs/breadcrumb', title: 'Breadcrumb 面包屑', subtitle: 'Breadcrumb', group: '导航与结构', render: () => <BreadcrumbDocPage /> },
  { path: '/docs/steps', title: 'Steps 步骤条', subtitle: 'Steps', group: '导航与结构', render: () => <StepsDocPage /> },
  { path: '/docs/pagination', title: 'Pagination 分页', subtitle: 'Pagination', group: '导航与结构', render: () => <PaginationDocPage /> },
  { path: '/docs/divider', title: 'Divider 分割线', subtitle: 'Divider', group: '导航与结构', render: () => <DividerDocPage /> },
  { path: '/docs/split-pane', title: 'SplitPane 拖拽分栏', subtitle: 'SplitPane', group: '导航与结构', render: () => <SplitPaneDocPage /> },

  /* —— 5. 数据与展示 (10 页) —— */
  { path: '/docs/table', title: 'Table 数据表格', subtitle: 'Table', group: '数据与展示', render: () => <TableDocPage /> },
  { path: '/docs/card', title: 'Card 复合卡片', subtitle: 'Card', group: '数据与展示', render: () => <CardDocPage /> },
  { path: '/docs/group', title: 'Group & Row', subtitle: 'Group · Row', group: '数据与展示', render: () => <GroupDocPage /> },
  { path: '/docs/description-list', title: 'DescriptionList 描述', subtitle: 'DescriptionList', group: '数据与展示', render: () => <DescriptionListDocPage /> },
  { path: '/docs/accordion', title: 'Accordion 折叠面板', subtitle: 'Accordion', group: '数据与展示', render: () => <AccordionDocPage /> },
  { path: '/docs/timeline', title: 'Timeline 时间轴', subtitle: 'Timeline', group: '数据与展示', render: () => <TimelineDocPage /> },
  { path: '/docs/badge', title: 'Badge & LiveDot', subtitle: 'Badge · LiveDot', group: '数据与展示', render: () => <BadgeDocPage /> },
  { path: '/docs/tag', title: 'Tag 交互标签', subtitle: 'Tag', group: '数据与展示', render: () => <TagDocPage /> },
  { path: '/docs/avatar', title: 'Avatar & Group', subtitle: 'Avatar · AvatarGroup', group: '数据与展示', render: () => <AvatarDocPage /> },
  { path: '/docs/code-block', title: 'CodeBlock 代码块', subtitle: 'CodeBlock', group: '数据与展示', render: () => <CodeBlockDocPage /> },
  { path: '/docs/tree', title: 'Tree 树形目录', subtitle: 'Tree', group: '数据与展示', render: () => <TreeDocPage /> },
  { path: '/docs/image', title: 'Image 图片与灯箱', subtitle: 'Image', group: '数据与展示', render: () => <ImageDocPage /> },

  /* —— 6. 浮层与菜单 (7 页) —— */
  { path: '/docs/dialog', title: 'Dialog 对话框', subtitle: 'Dialog', group: '浮层与菜单', render: () => <DialogDocPage /> },
  { path: '/docs/drawer', title: 'Drawer 侧滑抽屉', subtitle: 'Drawer', group: '浮层与菜单', render: () => <DrawerDocPage /> },
  { path: '/docs/popover', title: 'Popover 气泡卡片', subtitle: 'Popover', group: '浮层与菜单', render: () => <PopoverDocPage /> },
  { path: '/docs/dropdown-menu', title: 'DropdownMenu 菜单', subtitle: 'DropdownMenu', group: '浮层与菜单', render: () => <DropdownMenuDocPage /> },
  { path: '/docs/context-menu', title: 'ContextMenu 右键', subtitle: 'ContextMenu', group: '浮层与菜单', render: () => <ContextMenuDocPage /> },
  { path: '/docs/command-palette', title: 'CommandPalette 命令', subtitle: 'CommandPalette', group: '浮层与菜单', render: () => <CommandPaletteDocPage /> },
  { path: '/docs/tooltip', title: 'Tooltip 浮层提示', subtitle: 'Tooltip', group: '浮层与菜单', render: () => <TooltipDocPage /> },

  /* —— 7. 反馈与状态 (7 页) —— */
  { path: '/docs/alert', title: 'Alert 内联提示', subtitle: 'Alert', group: '反馈与状态', render: () => <AlertDocPage /> },
  { path: '/docs/toast', title: 'Toast 轻提示通知', subtitle: 'ToastViewport · toast', group: '反馈与状态', render: () => <ToastDocPage /> },
  { path: '/docs/confirm', title: 'Confirm 确认弹窗', subtitle: 'ConfirmViewport · confirm', group: '反馈与状态', render: () => <ConfirmDocPage /> },
  { path: '/docs/empty-state', title: 'EmptyState 空状态', subtitle: 'EmptyState', group: '反馈与状态', render: () => <EmptyStateDocPage /> },
  { path: '/docs/progress', title: 'Progress 进度条', subtitle: 'Progress', group: '反馈与状态', render: () => <ProgressDocPage /> },
  { path: '/docs/skeleton', title: 'Skeleton 骨架屏', subtitle: 'Skeleton', group: '反馈与状态', render: () => <SkeletonDocPage /> },
  { path: '/docs/spinner', title: 'Spinner 加载指示', subtitle: 'Spinner', group: '反馈与状态', render: () => <SpinnerDocPage /> },

  /* —— 8. AI 交互 (6 页) —— */
  { path: '/docs/thinking', title: 'Thinking 思考过程', subtitle: 'Thinking', group: 'AI 交互', render: () => <ThinkingDocPage /> },
  { path: '/docs/image-generation', title: 'ImageGeneration 图片生成', subtitle: 'ImageGeneration', group: 'AI 交互', render: () => <ImageGenerationDocPage /> },
  { path: '/docs/prompt-input', title: 'PromptInput 提示词输入', subtitle: 'PromptInput', group: 'AI 交互', render: () => <PromptInputDocPage /> },
  { path: '/docs/tool-call', title: 'ToolCall 工具调用', subtitle: 'ToolCall', group: 'AI 交互', render: () => <ToolCallDocPage /> },
  { path: '/docs/streaming-text', title: 'StreamingText 流式文本', subtitle: 'StreamingText', group: 'AI 交互', render: () => <StreamingTextDocPage /> },
  { path: '/docs/suggestion-chips', title: 'SuggestionChips 快捷建议', subtitle: 'SuggestionChips', group: 'AI 交互', render: () => <SuggestionChipsDocPage /> },
]

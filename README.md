# vellen-ui

温润扁平、零第三方运行时依赖的 React 组件库。以柔和明度差替代密集框线，基于 6 色 `color-mix()` 语义派生、原生 CSS `@layer components` 与 `linear()` 物理弹簧构建，覆盖 **59 组基础与 AI 交互组件**、**16 套浅深主题** 与 **4 套完整示例应用**。

[![npm version](https://img.shields.io/npm/v/vellen-ui?style=flat-square&color=2563eb)](https://www.npmjs.com/package/vellen-ui)
[![React](https://img.shields.io/badge/React-%3E%3D18-149eca?style=flat-square)](https://react.dev)
[![Zero Runtime Dependencies](https://img.shields.io/badge/dependencies-0-1f6e58?style=flat-square)](./package.json)
[![CSS Layer](https://img.shields.io/badge/CSS-%40layer%20components-2b5b84?style=flat-square)](./src/styles/tokens.css)
[![Built-in Themes](https://img.shields.io/badge/themes-16%20Paper%20%26%20Ink-b8522e?style=flat-square)](./src/styles/themes.css)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x%20Strict-3178c6?style=flat-square)](./tsconfig.json)
[![License: MIT](https://img.shields.io/badge/License-MIT-0169cc?style=flat-square)](./LICENSE)

---

## 核心特性

- **零第三方运行时依赖**：`dependencies` 为空，仅依赖 `react >= 18` 与 `react-dom >= 18`，内置控制图标、日期计算、浮层栈与弹簧状态机全部自洽维护。
- **柔和胶囊几何与四层明度**：默认单行控件采用胶囊圆角（`--vl-radius-field`，支持一键覆盖为固定圆角），卡片与浮层采用 1px 发丝线与 `superellipse(1.75)` 超椭圆渐进增强；支持 `comfortable`（40px）与 `compact`（36px）两档密度。
- **全库物理弹簧微动效**：基于 CSS `linear()` 弹簧曲线打造一致手感——按钮/复选框/滑块/评分的弹性回弹、表格/导航/菜单/文件树的悬停平滑跟随背板、`Tooltip` 跨按钮 FLIP 滑行、`Toast` FLIP 堆叠与 `Drawer` 底部面板下拉手势；所有时长乘以 `var(--vl-ms)`，自动适配系统「减弱动态效果」。
- **6 色派生与 16 套内置主题**：覆盖 6 个核心颜色变量即可由 CSS `color-mix()` 自动推导完整语义色阶与高对比前景色（`--vl-*-text`）；内置 12 套浅色与 4 套深色主题，均通过 WCAG AA（`>= 4.5:1`）自动化对比度测试。
- **原生 `@layer components` 与零 `!important`**：组件源码不隐式引入 CSS、默认不污染宿主 `html`/`body`；搭配 Tailwind CSS v4 时可直接用 `className` 无冲突覆盖任意样式。
- **完整 AI 与特色交互原语**：原生内置思考过程 `Thinking`、文生图显影 `ImageGeneration`、提示词框 `PromptInput`、工具调用链 `ToolCall`、流式文本 `StreamingText`、快捷建议 `SuggestionChips` 与逐位定位密码确认框 `PasswordConfirm`。

---

## 快速开始

### 安装

```bash
npm install vellen-ui
# 或
pnpm add vellen-ui
```

### 入口配置

在应用入口显式引入样式，并用 `VellenProvider` 包裹根组件；若使用命令式 `toast()` 或 `confirm()`，在根节点各挂载一次对应 Viewport 即可：

```tsx
import 'vellen-ui/styles.css'
import 'vellen-ui/themes.css'
import 'vellen-ui/page.css' // 可选：页面画布底色、平滑字体与细滚动条

import {
  Button,
  ConfirmViewport,
  ThemeToggle,
  ToastViewport,
  VellenProvider,
  confirm,
  toast,
} from 'vellen-ui'

export function App() {
  const handleSave = async () => {
    const ok = await confirm({
      title: '确认保存更改？',
      description: '更新后团队成员将立即看到最新配置。',
    })
    if (ok) toast.success('更改已保存')
  }

  return (
    <VellenProvider
      defaultTheme="qingxing"
      defaultDarkTheme="wuye"
      defaultDensity="comfortable"
      storageKey="app-appearance"
    >
      <ThemeToggle />
      <Button variant="primary" onClick={handleSave}>
        保存更改
      </Button>

      <ConfirmViewport />
      <ToastViewport />
    </VellenProvider>
  )
}
```

---

## 样式入口与按需加载

除全量样式表外，`dist/styles/` 还提供 `base.css` 与 **56 份独立单组件 CSS**（内部已自动包含复用的子组件样式）：

| 导出路径 | 说明 |
| --- | --- |
| `vellen-ui/styles.css` | 基础令牌、弹簧动效与全部组件样式合集（推荐常规项目） |
| `vellen-ui/themes.css` | 内置 16 套浅色与深色主题（12 浅 + 4 暗） |
| `vellen-ui/page.css` | 可选页面级 `html`/`body` 画布底色、选区高亮与细滚动条 |
| `vellen-ui/tailwind.css` | Tailwind CSS v4 `@theme inline` 语义颜色与字体桥接 |
| `vellen-ui/styles/base.css` | 按需引入时的前置基础包（令牌、动效、焦点环与共享悬停背板） |
| `vellen-ui/styles/<name>.css` | 56 份单组件样式（如 `button.css`、`table.css`、`password-confirm.css`） |

按需最小引入示例：

```tsx
import 'vellen-ui/styles/base.css'
import 'vellen-ui/styles/button.css'
import 'vellen-ui/styles/password-confirm.css'
```

---

## 主题定制与 Tailwind CSS v4

### 自定义 6 色主题

覆盖以下 6 个基础变量即可生成完整的浅色或深色界面色阶（也可仅覆盖 `--vl-accent` 快速换品牌色）：

```css
:root {
  --vl-accent: #1f6e58;
  --vl-accent-fg: #ffffff;
  --vl-bg: #f7f9f8;
  --vl-surface: #fcfdfc;
  --vl-text: #13201b;
  --vl-code-bg: #ebf1ee;
}
```

### 内置 16 套主题

| 模式 | 主题 ID 与名称 |
| --- | --- |
| **浅色（12 套）** | `qingxing`（清行 · 默认）、`caogao`（草稿）、`lindi`（林地）、`yuanma`（源码）、`luhuo`（炉火）、`guidao`（轨道）、`ningjing`（宁静）、`jujiao`（聚焦）、`zhanfang`（绽放）、`xiandaipai`（现代派）、`yinshua`（印刷）、`nuanzhi`（暖纸） |
| **深色（4 套）** | `wuye`（午夜 · 默认深色）、`wenji`（文集）、`huabu`（画布）、`tanye`（碳夜代码） |

### 配合 Tailwind CSS v4

```css
@import "tailwindcss";
@import "vellen-ui/styles.css";
@import "vellen-ui/themes.css";
@import "vellen-ui/tailwind.css";
```

引入桥接文件后，可直接使用 `bg-bg`、`bg-surface`、`bg-card`、`bg-fill`、`text-fg`、`text-muted`、`text-accent`、`font-sans`、`font-serif`、`font-mono` 等语义工具类，或通过 `className="w-full rounded-full px-6"` 直接调整任意组件。

---

## 组件清单

| 分类 | 组件与原语 | 说明 |
| --- | --- | --- |
| **表单与输入** | `Button` · `Field` · `Input` · `Textarea` · `SecretInput` · `PasswordConfirm` · `NumberInput` · `PinInput` · `HotkeyInput` / `Kbd` · `Select` · `Combobox` · `Checkbox` · `RadioGroup` · `Switch` | 弹性回弹与原位状态变形按钮；`PasswordConfirm` 等宽逐位光束比对、一键明文对比与绿波确认；`SecretInput` 防密码管理器误弹窗；`HotkeyInput` 交互式快捷键录制；`Select` / `Combobox` 悬停跟随背板 |
| **选择器与上传** | `DatePicker` · `ColorPicker` · `Slider` · `SidestepSlider` · `Rating` · `FileDrop` | 零日期库 `date` / `month` / `time` 选择器；24 色预设 + HEX + 系统吸管取色；软胶囊形变滑块；逐字波纹让位与双色裁切触觉滑块；支持小数只读展示的星级评分；带前置校验与拖入浮起反馈的文件上传 |
| **导航与结构** | `SlidingNav` / `NavGroup` / `NavItem` · `SlidingTabs` · `ThemeToggle` · `Segmented` · `Tabs` · `Breadcrumb` · `Steps` · `Pagination` · `Divider` · `SplitPane` | 弹簧激活滑块 + 悬停跟随背板导航（支持图标收起态）；指针坐标圆形扩散日夜切换；可拖拽与键盘微调的水平/垂直分栏容器 `SplitPane` |
| **数据与展示** | `Table` · `Card` · `Group` / `Row` · `DescriptionList` · `Accordion` · `Timeline` · `Badge` / `LiveDot` · `Tag` · `Avatar` / `AvatarGroup` · `CodeBlock` · `Tree` · `Image` | 带行悬停跟随、排序、多选与骨架屏的数据表格；WAI-ARIA 悬停跟随文件树 `Tree`；自带比例裁切、失败回退与 Lightbox 缩放灯箱的 `Image`；中英文首字头像组与行号高亮代码块 |
| **浮层与菜单** | `Dialog` · `Drawer` · `Popover` · `DropdownMenu` · `ContextMenu` · `CommandPalette` · `Tooltip` | 全部接入 `overlayStack` 与视口边缘翻转；`Drawer` 支持 `left` / `right` / `bottom` 底部面板手势下拉关闭；五大菜单共享悬停跟随背板；`Tooltip` 支持 400ms 热切换 FLIP 滑行与 `shortcut` 角标 |
| **AI 交互** | `Thinking` · `ImageGeneration` · `PromptInput` · `ToolCall` · `StreamingText` · `SuggestionChips` | 流式思考折叠卡片、弥散光晕文生图过渡与去模糊显影、自适应 AI 提示词输入框、工具调用状态链、流式光标文本与快捷建议胶囊 |
| **反馈与状态** | `Alert` · `ToastViewport` / `toast` · `ConfirmViewport` / `confirm` · `EmptyState` · `Progress` / `ProgressRing` · `Skeleton` · `Spinner` | 居中对齐 + 弹性入场 + FLIP 重排的命令式 `toast`；`await confirm()` 异步确认框；线性与环形进度 `ProgressRing`；支持多行文本、圆形与扫光/呼吸模式的独立 `Skeleton` |
| **上下文与 Hooks** | `VellenProvider` · `useVellen` · `VELLEN_THEMES` · `useOverlayEscape` · `useBodyScrollLock` · `useFocusTrap` · `getOverlayStackDepth` | 主题、密度、动效上下文及全局叠层管理 Hooks，可供业务自定义弹层直接复用 |

---

## 交互式文档站与示例应用

文档站内置 **62 页独立组件与指南文档**（含在线调色工坊与组件总览），以及 **4 套完整交互式示例应用** + **2 个业务场景页**：

- **数据分析看板**：时间范围切换联动指标卡、SVG 趋势图、渠道分布与可排序客户表。
- **邮箱**：三栏收件箱，支持文件夹筛选、搜索、加星、归档、撤销轻提示与写信弹窗。
- **电商商城**：商品列表、详情规格、跨页面同步的购物车抽屉与结账流程。
- **AI 对话与生图工作台**：串联 `Thinking`、`ToolCall`、`StreamingText`、`ImageGeneration`、`PromptInput`、`SplitPane`、`Tree`、`Image` 与 `ProgressRing` 的完整 AI 创作工作台。

---

## 本地开发与验证

```bash
npm install

npm run dev         # 启动本地交互式文档站（默认 http://127.0.0.1:5179）
npm run typecheck   # 运行 TypeScript 类型检查（覆盖 src/ 与 docs/src/）
npm test            # 运行 34 组单元测试与全量文档 API 契约校验
npm run build       # 构建库产物（dist/ ESM、CJS、.d.ts 与 57 份样式入口）
npm run build:docs  # 构建静态文档站产物至 dist-docs/
```

新增或修改组件前，请参阅 [AGENTS.md](./AGENTS.md) 中的组件架构与无障碍约定。

---

## License

[MIT](./LICENSE) © 2026 xiaoxura

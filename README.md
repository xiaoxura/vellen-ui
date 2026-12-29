# vellen-ui

温润扁平、零第三方运行时依赖的 React 组件库。以柔和明度差替代密集框线，基于 6 色 `color-mix()` 语义派生、原生 CSS `@layer components` 与 `linear()` 物理弹簧构建。

[![React](https://img.shields.io/badge/React-%3E%3D18-149eca?style=flat-square)](https://react.dev)
[![Zero Runtime Dependencies](https://img.shields.io/badge/dependencies-0-1f6e58?style=flat-square)](./package.json)
[![CSS Layer](https://img.shields.io/badge/CSS-%40layer%20components-2b5b84?style=flat-square)](./src/styles/tokens.css)
[![Built-in Themes](https://img.shields.io/badge/themes-16%20Paper%20%26%20Ink-b8522e?style=flat-square)](./src/styles/themes.css)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x%20Strict-3178c6?style=flat-square)](https://www.typescriptlang.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-0169cc?style=flat-square)](./LICENSE)

---

## 核心特性

- **零第三方运行时依赖**：`dependencies` 为空，仅依赖 `react >= 18` 与 `react-dom >= 18`，内置控制图标与状态机自洽维护。
- **温润无框视觉层次**：微灰画布、亮白舞台、纯白浮起卡片与无边框浅灰填充凹槽（Filled Well）自然分层；支持 `comfortable`（默认 40px）与 `compact`（36px）两档几何密度，以及 `superellipse(1.75)` 超椭圆圆角渐进增强。
- **6 色派生与 16 套内置主题**：只需提供 6 个基础颜色变量，其余文字阶、填充槽、柔和底色及可读前景色（`--vl-*-text`）均由 CSS `color-mix()` 自动生成；内置 12 套浅色与 4 套深色主题，均通过 WCAG AA（`>= 4.5:1`）对比度校准。
- **原生 `@layer components` 与零 `!important`**：组件源码不隐式导入 CSS、默认不污染宿主 `html`/`body`；搭配 Tailwind CSS v4 时可直接用 `className` 覆盖任意尺寸、圆角与颜色。
- **统一浮层栈与无障碍动效**：11 类弹窗、下拉与提示统一接入 `overlayStack`（支持多层嵌套 `Escape` 逐层关闭、滚动计数锁定与焦点归还）；所有动画时长乘以 `var(--vl-ms)`，自动响应系统「减弱动态效果」设置。

---

## 快速开始

### 安装

```bash
npm install vellen-ui
```

本地多项目工作区联调可直接使用文件引用：

```json
{
  "dependencies": {
    "vellen-ui": "file:../vellen-ui"
  }
}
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
| `vellen-ui/styles/base.css` | 按需引入时的前置基础包（令牌、动效与焦点环） |
| `vellen-ui/styles/<name>.css` | 56 份单组件样式（如 `button.css`、`table.css`、`password-confirm.css`） |

按需最小引入示例：

```tsx
import 'vellen-ui/styles/base.css'
import 'vellen-ui/styles/button.css'
import 'vellen-ui/styles/table.css'
```

---

## 主题定制与 Tailwind CSS v4

### 自定义 6 色主题

覆盖以下 6 个基础变量即可生成完整的浅色或深色界面色阶：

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
| **表单与输入** | `Button` · `Field` · `Input` · `Textarea` · `SecretInput` · `PasswordConfirm` · `NumberInput` · `PinInput` · `HotkeyInput` / `Kbd` · `Select` · `Combobox` · `Checkbox` · `RadioGroup` · `Switch` | 深墨 `primary` 与品牌色 `accent` 按钮及原位状态反馈；全系无框填充输入框与选择器；`PasswordConfirm` 逐位光束比对与绿波确认；`SecretInput` 防密码管理器误弹窗；`Textarea` 自动增高；`Combobox` 多选折叠 `+N` |
| **选择器与上传** | `DatePicker` · `ColorPicker` · `Slider` · `Rating` · `FileDrop` | 零日期库 `date` / `month` / `time` 选择器；24 色预设 + HEX + 系统吸管取色；支持小数只读展示的星级评分；带格式、大小、数量前置校验的文件拖拽上传 |
| **导航与结构** | `SlidingNav` · `SlidingTabs` · `ThemeToggle` · `Segmented` · `Tabs` · `Breadcrumb` · `Steps` · `Pagination` · `Divider` | 不绑定路由的弹簧滑块容器；指针坐标圆形扩散日夜切换；支持右侧操作区的标签页、可点击步骤条与等宽分页 |
| **数据与展示** | `Table` · `Card` · `Group` / `Row` · `DescriptionList` · `Accordion` · `Timeline` · `Badge` / `LiveDot` · `Tag` · `Avatar` / `AvatarGroup` · `CodeBlock` | 三态列排序、半选多选、吸顶表头与骨架屏表格；纯 CSS 无跳动折叠面板；自动提取中英文首字缩写且零裂图回退的头像与头像组；带行号高亮的代码块 |
| **浮层与菜单** | `Dialog` · `Drawer` · `Popover` · `DropdownMenu` · `ContextMenu` · `CommandPalette` · `Tooltip` | 全部接入 `overlayStack` 并支持视口边缘自动翻转；`ContextMenu` 支持键盘 `Shift+F10` 居中唤起；`Tooltip` 支持相邻工具栏 350ms 内零延迟瞬切 |
| **AI 交互** | `Thinking` · `ImageGeneration` · `PromptInput` · `ToolCall` · `StreamingText` · `SuggestionChips` | 流式思考折叠卡片、弥散光晕文生图过渡与去模糊显影、自适应 AI 提示词输入框、工具调用状态链、流式光标文本与快捷建议胶囊 |
| **反馈与状态** | `Alert` · `ToastViewport` / `toast` · `ConfirmViewport` / `confirm` · `EmptyState` · `Progress` · `Skeleton` · `Spinner` | 4 种柔和色调内联横幅；800ms 去重与悬停暂停的命令式 `toast`；`await confirm()` 异步确认框；减弱动效友好的进度、骨架与加载指示器 |
| **上下文与 Hooks** | `VellenProvider` · `useVellen` · `VELLEN_THEMES` · `useOverlayEscape` · `useBodyScrollLock` · `useFocusTrap` · `getOverlayStackDepth` | 主题、密度、动效上下文及全局叠层管理 Hooks，可供业务自定义弹层直接复用 |

---

## 本地开发与验证

```bash
npm install

npm run dev         # 启动本地交互式文档站（默认 http://127.0.0.1:5179）
npm run typecheck   # 运行 TypeScript 类型检查（覆盖 src/ 与 docs/src/）
npm test            # 运行单元测试与 60+ 张文档 API 契约测试
npm run build       # 构建库产物（dist/ ESM、CJS、.d.ts 与全量/按需 CSS）
npm run build:docs  # 构建静态文档站产物至 dist-docs/
```

新增或修改组件前，请参阅 [AGENTS.md](./AGENTS.md) 中的组件架构与无障碍约定。

---

## License

[MIT](./LICENSE) © 2026 xiaoxura

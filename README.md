# vellen-ui

> 克制、锋利、富有纸面触感的零依赖 React 组件库。  
> A quiet, tactile, zero-dependency React UI component library built on semantic CSS tokens, spring physics, and `@layer components`.

[![React](https://img.shields.io/badge/React-%3E%3D18-149eca?style=flat-square)](https://react.dev)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-1f6e58?style=flat-square)](./package.json)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178c6?style=flat-square)](https://www.typescriptlang.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-0169cc?style=flat-square)](./LICENSE)

---

## 核心特性

- **零第三方运行时依赖**：`dependencies` 始终为空，仅要求 `react >= 18` 与 `react-dom >= 18`，内置精简内联 SVG 控件图标，无多余包体积负担。
- **纯 CSS `@layer components` 架构**：组件样式全部包裹在 `@layer components` 中，独立使用即开即用，与 **Tailwind CSS v4** 共存时 utility 类天然拥有更高层叠优先级，零 `!important` 冲突。
- **语义令牌与 16 套内置主题**：只需定义 6 个基础调色板变量，其余边框、悬停态、柔强调色与骨架高光均由现代 CSS `color-mix()` 自动派生；内置 12 套浅色与 4 套暗色纸墨主题。
- **双密度档位（`compact` / `comfortable`）**：同一套组件可在高密度工程工作台与舒展阅读型应用间无缝切换。
- **物理弹簧动效与圆形扩散换肤**：基于 CSS `linear()` 弹簧曲线与全局 `--vl-ms` 速率倍率，自动响应 `prefers-reduced-motion`；内置基于 View Transition API 的指针坐标圆形扩散日/夜切换与 `SlidingNav` / `SlidingTabs` 滑动指示器。
- **统一浮层栈与完整无障碍**：内置 `overlayStack` 管理嵌套 `Escape` 关闭、引用计数滚动锁与智能焦点陷阱；全组件支持键盘导航、WAI-ARIA 语义与 `ref` 转发。
- **内建交互式文档站**：同仓 `docs/` 目录提供完整的组件总览、多项目主题实时调试器、动效专题与交互文档。

---

## 快速开始

### 安装

```bash
npm install vellen-ui
```

本地多项目联调或源码依赖时，也可在宿主项目的 `package.json` 中直接指向仓库：

```json
{
  "dependencies": {
    "vellen-ui": "github:xiaoxura/vellen-ui"
  }
}
```

### 应用入口配置

在入口文件引入全量样式与主题，并用 `VellenProvider` 包裹应用根组件；如使用命令式 `toast()` 或 `confirm()`，在根节点挂载一次对应的 Viewport 即可：

```tsx
import 'vellen-ui/styles.css'
import 'vellen-ui/themes.css'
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
  const handlePublish = async () => {
    const ok = await confirm({
      title: '确认发布新版本？',
      description: '将自动触发构建校验并刷新静态资源缓存。',
    })
    if (ok) toast.success('发布任务已提交')
  }

  return (
    <VellenProvider defaultTheme="qingxing" defaultDensity="compact">
      <ThemeToggle />
      <Button variant="primary" onClick={handlePublish}>
        发布版本
      </Button>
      <ConfirmViewport />
      <ToastViewport />
    </VellenProvider>
  )
}
```

### 按需引入样式（可选）

除全量包 `vellen-ui/styles.css` 外，构建产物同时输出 43 份独立样式入口：

| 样式入口 | 说明 |
| --- | --- |
| `vellen-ui/styles.css` | 全部基础令牌、动效与所有组件样式（推荐） |
| `vellen-ui/themes.css` | 16 套内置主题配色（12 浅 / 4 暗） |
| `vellen-ui/page.css` | 可选页面级基础排版与滚动条样式（默认不污染宿主） |
| `vellen-ui/tailwind.css` | Tailwind CSS v4 `@theme inline` 令牌桥接 |
| `vellen-ui/styles/base.css` | 仅基础变量、动效与焦点规范，搭配 `vellen-ui/styles/<name>.css` 按需引入 |

---

## 多项目主题定制

不同业务项目无需改动任何组件代码，只需在宿主 CSS 中覆写少量 `--vl-*` 语义变量即可换皮：

```css
:root {
  --vl-accent: #1f6e58;
  --vl-accent-fg: #ffffff;
  --vl-bg: #f7faf8;
  --vl-surface: #edf4f0;
  --vl-text: #10211b;
  --vl-code-bg: #e7f0eb;

  /* 可选：微调几何圆角与控件高度 */
  --vl-radius-control: 8px;
  --vl-h-md: 38px;
}
```

### 配合 Tailwind CSS v4 使用

引入桥接文件后，即可在宿主业务代码里直接使用 `bg-bg`、`bg-surface`、`text-accent`、`border-border` 等语义工具类：

```css
@import "tailwindcss";
@import "vellen-ui/styles.css";
@import "vellen-ui/themes.css";
@import "vellen-ui/tailwind.css";
```

### 内置 16 套主题

- **浅色（12 套）**：`qingxing`（清行 · 默认）、`caogao`（草稿）、`lindi`（林地）、`yuanma`（源码）、`luhuo`（炉火）、`guidao`（轨道）、`ningjing`（宁静）、`jujiao`（聚焦）、`zhanfang`（绽放）、`xiandaipai`（现代派）、`yinshua`（印刷）、`nuanzhi`（暖纸）
- **暗色（4 套）**：`wuye`（午夜 · 默认暗色）、`wenji`（文集）、`huabu`（画布）、`tanye`（碳夜代码）

---

## 组件一览

| 分类 | 包含组件 |
| --- | --- |
| **表单与输入** | `Button` · `Input` · `Textarea` · `SecretInput` · `Field` · `Select` · `Combobox` · `Switch` · `Checkbox` · `RadioGroup` · `NumberInput` · `PinInput` · `FileDrop` · `Tag` |
| **选择器与范围** | `DatePicker`（日期 / 月份 / 时间） · `ColorPicker` · `Slider` |
| **导航与切换** | `SlidingNav` · `SlidingTabs` · `ThemeToggle` · `Segmented` · `Tabs` · `Pagination` · `Breadcrumb` · `Steps` |
| **数据与展示** | `Group` / `Row` · `Accordion` · `Card`（Header / Content / Footer） · `Badge` · `LiveDot` · `Avatar` / `AvatarGroup` · `Table` · `Progress` · `Skeleton` · `CodeBlock` · `Timeline` · `DescriptionList` · `Divider` |
| **浮层与反馈** | `Dialog` · `Drawer` · `DropdownMenu` · `ContextMenu` · `Popover` · `CommandPalette` · `Tooltip` · `ToastViewport` / `toast()` · `ConfirmViewport` / `confirm()` · `Alert` · `EmptyState` · `Spinner` |
| **核心能力** | `VellenProvider` / `useVellen` · `overlayStack`（`useOverlayEscape` / `useBodyScrollLock` / `useFocusTrap`） |

---

## 本地开发与文档站

```bash
npm install

npm run dev         # 启动交互式组件文档站（默认 http://127.0.0.1:5179）
npm run typecheck   # TypeScript 类型检查
npm test            # 运行 Vitest + Testing Library 单元测试
npm run build       # 构建库产物（dist/ ESM、CJS、.d.ts 与 43 份 CSS）
npm run build:docs  # 构建静态文档站至 dist-docs/
```

组件开发规范与约束详见 [AGENTS.md](./AGENTS.md)。

---

## License

[MIT](./LICENSE) © 2026 xiaoxura

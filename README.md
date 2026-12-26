# vellen-ui

> **纸墨有度，锋利无声。**  
> 克制、富有纸面触感的零运行时依赖 React 组件库 —— 基于 6 色 `color-mix()` 语义派生、三层字体秩序、双密度几何、原生 CSS `@layer components` 与 `linear()` 物理弹簧构建。

[![React](https://img.shields.io/badge/React-%3E%3D18-149eca?style=flat-square)](https://react.dev)
[![Zero Runtime Dependencies](https://img.shields.io/badge/dependencies-0-1f6e58?style=flat-square)](./package.json)
[![CSS Layer](https://img.shields.io/badge/CSS-%40layer%20components-2b5b84?style=flat-square)](./src/styles/tokens.css)
[![Built-in Themes](https://img.shields.io/badge/themes-16%20Paper%20%26%20Ink-b8522e?style=flat-square)](./src/styles/themes.css)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x%20Strict-3178c6?style=flat-square)](https://www.typescriptlang.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-0169cc?style=flat-square)](./LICENSE)

---

## 为什么构建 vellen-ui？

在同时维护多个桌面工作台、内部运维系统与技术内容站点时，现有 React UI 方案往往迫使团队在两个极端之间妥协：

- **重型黑盒组件库**：动辄携带数十个第三方运行时依赖与 JS 动画引擎，选择器权重深重，与 Tailwind CSS 共存时充斥 `!important` 覆盖拉锯战，且默认荧光高饱和视觉缺乏长期阅读耐受度。
- **Copy-Paste 源码模板库**：单项目初期自由度高，但当同一团队并行维护 5～10 个项目时，一处无障碍修复、表格增强或浮层焦点陷阱升级需要跨仓手动同步，迅速陷入版本碎片化。

**`vellen-ui` 走的是第三条工程路径**——作为单一零依赖包集中演进交互骨架与无障碍状态机，同时将视觉控制权 100% 交还给原生 CSS 层叠与极简语义令牌：

| 架构维度 | 传统重型组件库 | Copy-Paste 源码模板 | **vellen-ui** |
| --- | --- | --- | --- |
| **第三方运行时依赖** | 15～40+ 个子包 | 依赖若干 Headless 原语包 | **`0`（`dependencies` 为空，仅依赖 React >= 18）** |
| **多项目同步升级成本** | 低（版本号升级） | 高（多仓手工合并补丁） | **低（集中维护状态机，CSS 变量隔离项目个性）** |
| **Tailwind CSS v4 兼容** | 常需 `!important` 抢权重 | 强绑定 Tailwind 工具类 | **原生 `@layer components`（全库 `0` 处 `!important`）** |
| **换肤最少变量数** | 数十至上百个色阶变量 | 需重配整套色阶表 | **仅 `6` 项基础色，`color-mix()` 自动推演 28+ 语义色** |
| **嵌套浮层与 ESC 纪律** | 各组件各自监听，易穿透 | 取决于组装方式 | **11 类浮层统一接入 LIFO `overlayStack` 栈顶隔离** |

---

## 三大底层架构机制

```mermaid
flowchart LR
  Inputs["6 项基础色输入\n(--vl-accent / bg / surface / text...)"] --> Mix["CSS color-mix() 派生引擎\n28+ 描边 / 柔强调 / 状态阶"]
  Mix --> Layer["@layer components (0 !important)\n43 份自洽单组件 CSS"]
  Layer --> Host["宿主样式 & Tailwind v4\n@layer utilities 无冲突覆盖"]
  Motion["--vl-ms 无障碍总闸 × linear() 弹簧"] --> Layer
```

### 1. 6 色语义派生与三层字体秩序

- **6 → 28+ 自动派生**：任何主题或业务项目只需给出 `--vl-accent`、`--vl-accent-fg`、`--vl-bg`、`--vl-surface`、`--vl-text`、`--vl-code-bg` 六个基础色，次级文字（经 WCAG AA 对比度校准）、两级发丝描边、柔光状态底色与骨架流光全部由现代 CSS `color-mix(in srgb, ...)` 实时合成。
- **三层独立字体栈**：
  - `--vl-font-ui`：高净度现代无衬线（`Inter` / `Geist` / `PingFang SC` / `Noto Sans SC`），保障紧凑控件与大段中文清爽易读；
  - `--vl-font-serif`（`.vl-serif`）：纸媒出版衬线（`Newsreader` / `Source Serif 4` / `Noto Serif SC`），服务刊物级标题与导语点缀；
  - `--vl-font-code`（`.vl-mono`）：工程等宽刻度（优先 `Maple Mono NF CN`），搭配 `tabular-nums` 杜绝动态数字水平抖动。
- **双密度几何联动（`compact` / `comfortable`）**：一键同步伸缩四档控件高度（`36px` vs `42px` 基准）、三级圆角以及卡片、表头、表格单元格与设置行的内边距令牌。

### 2. 原生 `@layer components` 与零全局污染

- 组件 TSX 源码**绝不隐式 `import '*.css'`**，杜绝 SSR / Bundler 样式顺序失控。
- `vellen-ui/styles.css` 仅声明 `:root` 令牌并作用域 `.vl-*` 类名，**默认绝不修改宿主 `html` / `body`**（可选的画布背景与细滚动条严格隔离在 `vellen-ui/page.css`）。
- 全库组件样式包裹在 `@layer components` 且**零 `!important`**，宿主未分层 CSS 或 Tailwind CSS v4 的 `@layer utilities` 天然拥有更高层叠优先级。

### 3. 物理弹簧、圆形扩散换肤与统一 `overlayStack`

- **零 JS 动画运行时**：采用 CSS `linear()` 多点采样物理弹簧（柔和 `0%` 过冲、标准 `~3%` 过冲、清脆短回弹），全库所有时长统一乘以 `var(--vl-ms)`——在 `prefers-reduced-motion: reduce` 或 `data-vl-motion="reduced"` 下瞬间归零静默。
- **指针坐标圆形揭幕**：`VellenProvider` 与 `ThemeToggle` 基于 View Transition API 从最近一次鼠标点击坐标向外做 `clip-path: circle()` 扩散换肤，并自动成对记忆最近使用的浅色与暗色主题。
- **LIFO 叠层栈（`overlayStack`）**：`Dialog`、`Drawer`、`Confirm`、`CommandPalette`、`Select`、`Combobox`、`DatePicker`、`ColorPicker`、`DropdownMenu`/`ContextMenu`、`Popover`、`Tooltip` 全部共享同一全局栈。在 `Dialog` 内展开 `Select`、`Tooltip` 或 `confirm()` 时按 `Escape`，严格只关闭栈顶浮层并精准归还焦点。
- **全量 `forwardRef` 与原生属性透传**：全部交互与展示组件（含泛型 `Table<T>`、`Select`、`Combobox`、`Tabs<T>`、`Segmented<T>`、`RadioGroup<T>` 等）均支持 `ref` 转发并透传原生 `className`、`aria-*`、`data-*` 属性。

---

## 3 分钟快速上手

### 安装

```bash
npm install vellen-ui
```

多项目本地工作区源码联调或 Git 依赖方式：

```json
{
  "dependencies": {
    "vellen-ui": "file:../vellen-ui"
  }
}
```

### 应用入口配置

在入口显式引入样式，并用 `VellenProvider` 包裹根组件；若使用命令式 `toast()` 或 `confirm()`，在根节点各挂载一次对应 Viewport 即可：

```tsx
import 'vellen-ui/styles.css'
import 'vellen-ui/themes.css'
import 'vellen-ui/page.css' // 可选：应用默认画布底色、平滑字体与滚动条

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
  const handleRelease = async () => {
    const ok = await confirm({
      title: '确认签发生产构建包？',
      description: '将生成 Ed25519 离线签名并同步至目标存储桶。',
      confirmText: '确认签发',
    })
    if (ok) toast.success('构建包已签发上线')
  }

  return (
    <VellenProvider
      defaultTheme="qingxing"
      defaultDarkTheme="wuye"
      defaultDensity="compact"
      storageKey="app-appearance"
    >
      <ThemeToggle />
      <Button variant="primary" onClick={handleRelease}>
        签发版本
      </Button>

      <ConfirmViewport />
      <ToastViewport />
    </VellenProvider>
  )
}
```

---

## 样式入口与按需分包指南

构建产物除全量样式表外，在 `dist/styles/` 下输出 `base.css` + **43 份自洽单组件 CSS**（共 44 个子入口；其中 `table.css`、`pagination.css`、`confirm.css`、`context-menu.css` 已自动打包其内部复用的子组件样式，按需组合零遗漏）：

| 导出路径 | 用途说明 |
| --- | --- |
| `vellen-ui/styles.css` | 全量基础令牌、物理弹簧动效与全部组件样式无重复合集（推荐常规项目） |
| `vellen-ui/themes.css` | 内置 16 套浅/暗纸墨主题配色（12 浅 + 4 暗） |
| `vellen-ui/page.css` | 可选页面级 `html`/`body` 画布排版、选区高亮与细滚动条 |
| `vellen-ui/tailwind.css` | Tailwind CSS v4 `@theme inline` 语义颜色与三层字体桥接 |
| `vellen-ui/styles/base.css` | 按需引入时的唯一前置基础包（Tokens + Motion + `.vl-focusable`） |
| `vellen-ui/styles/<name>.css` | 43 份自洽单组件样式（如 `button.css`、`table.css`、`context-menu.css`） |

按需最小化引入示例：

```tsx
import 'vellen-ui/styles/base.css'
import 'vellen-ui/styles/button.css'
import 'vellen-ui/styles/table.css'
```

---

## 多项目换肤配方与 Tailwind CSS v4 协同

同一套 `vellen-ui` 组件无需任何业务分叉属性（`isProjectA`），仅靠令牌与密度即可塑造截然不同的产品气质：

### 配方 A：高密研发运维控制台（`compact` · 36px 基准）

```css
:root {
  --vl-accent: #0969da;
  --vl-accent-fg: #ffffff;
  --vl-bg: #f8fafc;
  --vl-surface: #eef2f6;
  --vl-text: #0f172a;
  --vl-code-bg: #e2e8f0;
}
```

### 配方 B：暖纸技术出版与知识库（`comfortable` · 42px 基准）

```css
:root {
  --vl-accent: #b8522e;
  --vl-accent-fg: #ffffff;
  --vl-bg: #faf7f2;
  --vl-surface: #f2ece1;
  --vl-text: #1f1d1a;
  --vl-code-bg: #eae2d3;
}
```

### 配合 Tailwind CSS v4 使用

```css
@import "tailwindcss";
@import "vellen-ui/styles.css";
@import "vellen-ui/themes.css";
@import "vellen-ui/tailwind.css";
```

引入桥接包后，既可在业务布局中直接使用 `bg-bg`、`bg-surface`、`bg-card`、`text-fg`、`text-muted`、`text-accent`、`border-border`、`font-sans`、`font-serif`、`font-mono` 等语义类，也可直接在任意组件上通过 `className="w-full rounded-full px-6"` 无冲突覆盖几何样式。

### 内置 16 套纸墨主题速查

| 模式 | 主题 ID 与中文名 |
| --- | --- |
| **浅色（12 套）** | `qingxing`（清行 · 纯白默认）、`caogao`（草稿 · 手稿暖纸）、`lindi`（林地 · 标本松柏绿）、`yuanma`（源码 · 工程冷灰）、`luhuo`（炉火 · 琥珀赭石）、`guidao`（轨道 · 深空蓝灰）、`ningjing`（宁静 · 器皿青灰）、`jujiao`（聚焦 · 极简黑白）、`zhanfang`（绽放 · 克制靛紫）、`xiandaipai`（现代派 · 瑞士朱红）、`yinshua`（印刷 · 胶版米纸油墨）、`nuanzhi`（暖纸 · 陶土期刊） |
| **暗色（4 套）** | `wuye`（午夜 · 天文深蓝默认暗色）、`wenji`（文集 · 夜间暖炭精读）、`huabu`（画布 · 暗室专业蓝灰）、`tanye`（碳夜代码 · 高锐极客碳黑） |

---

## 全量组件与核心原语地图

| 职能域 | 导出组件 / 原语 | 代表性工程细节 |
| --- | --- | --- |
| **表单与输入** | `Button` · `Field` · `Input` · `Textarea` · `SecretInput` · `NumberInput` · `PinInput` · `Select` · `Combobox` · `Checkbox` · `RadioGroup` · `Switch` | `Button` 原位过程态（加载→对勾/失败轻抖）；`SecretInput` 采用 `-webkit-text-security` 杜绝浏览器弹保存密码窗；`Input` 前后缀/清空/等宽模式；`Textarea` 自适应高度与字数统计；`Select` 原生 `FormData` 隐藏域同步与 `<option>` 渐进迁移；`Combobox` 分组检索与 `maxTagCount` 折叠；`Checkbox` 原生 `indeterminate` 半选；`RadioGroup` 卡片变体 |
| **选择器与上传** | `DatePicker` · `ColorPicker` · `Slider` · `FileDrop` | `DatePicker` 零日期库覆盖 `date` / `month` / `time` 与月历键盘漫游；`ColorPicker` 预设矩阵 + HEX 校验 + 系统吸管；`FileDrop` 支持格式、单文件大小、总数量前置拦截与 `onReject` 回调 |
| **导航与结构** | `SlidingNav` · `SlidingTabs` · `ThemeToggle` · `Segmented` · `Tabs` · `Breadcrumb` · `Steps` · `Pagination` · `Divider` | `SlidingNav` / `SlidingTabs` 基于 `ResizeObserver` 驱动弹簧药丸穿梭且不绑定路由库；`ThemeToggle` 指针坐标圆形揭幕换肤；`Tabs` 支持右侧 `extra` 操作槽位；`Steps` 支持点击回跳与单步 `error` 态 |
| **数据与展示** | `Table` · `Card` · `Group` / `Row` · `DescriptionList` · `Accordion` · `Timeline` · `Badge` / `LiveDot` · `Tag` · `Avatar` / `AvatarGroup` · `CodeBlock` | `Table` 原生支持受控/非受控三态列排序、支持半选与行级禁选的全选多选框、对齐列宽的 `Skeleton` 骨架屏、吸顶表头与结构化空态；`Accordion` 纯 CSS `0fr → 1fr` 无抖动展开；`Avatar` 404 图片自动零裂图回退首字缩写与 `+N` 叠放；`CodeBlock` 防误选行号与重点行高亮 |
| **浮层与菜单** | `Dialog` · `Drawer` · `Popover` · `DropdownMenu` · `ContextMenu` · `CommandPalette` · `Tooltip` | 模态与弹层全量接入 `overlayStack` 并支持视口边缘碰撞翻转；`ContextMenu` 支持键盘 `ContextMenu` / `Shift+F10` 目标元素中心唤醒；`CommandPalette` 多字段与隐藏别名检索；`Tooltip` 内置 350ms Warm-group 相邻工具栏 `0ms` 热组瞬切且触屏零粘连 |
| **反馈与状态** | `Alert` · `ToastViewport` / `toast` · `ConfirmViewport` / `confirm` · `EmptyState` · `Progress` · `Skeleton` · `Spinner` | `toast` 支持 800ms 同文案防刷屏去重、悬停暂停倒计时与同 ID 原地升级；`await confirm()` Promise 化确认框；`Spinner` 在减弱动效模式下自动静止降级 |
| **核心原语** | `VellenProvider` · `useVellen` · `VELLEN_THEMES` · `useOverlayEscape` · `useBodyScrollLock` · `useFocusTrap` · `getOverlayStackDepth` | 暴露完整的主题/密度/动效上下文与全局叠层栈 Hooks，供宿主项目自定义业务弹层直接复用 |

---

## 本地开发与质量门禁

同仓 `docs/` 目录内置完整交互式文档站（含实时标本台、三大高辨识度应用工作台、组件总览墙与 50 篇深度 API 专页）：

```bash
npm install

npm run dev         # 启动本地交互式文档站（默认 http://127.0.0.1:5179）
npm run typecheck   # 运行 TypeScript 严格类型检查（覆盖 src/ 与 docs/src/）
npm test            # 运行 Vitest + Testing Library 单元测试套件
npm run build       # 构建库产物（dist/ ESM、CJS、.d.ts 与全量/按需 CSS）
npm run build:docs  # 构建静态文档站产物至 dist-docs/
```

贡献代码或新增组件前，请先阅读 [AGENTS.md](./AGENTS.md) 中的工程红线与无障碍规范。

---

## License

[MIT](./LICENSE) © 2026 xiaoxura

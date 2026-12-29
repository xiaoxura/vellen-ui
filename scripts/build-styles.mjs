import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, '..')
const srcDir = resolve(root, 'src')
const distDir = resolve(root, 'dist')
const distStylesDir = resolve(distDir, 'styles')

const BASE_FILES = ['styles/tokens.css', 'styles/motion.css', 'styles/base.css']

/**
 * Per-component CSS bundles.
 * Components that internally compose other vellen-ui components declare `deps`
 * so `vellen-ui/styles/base.css` + `vellen-ui/styles/<component>.css` stays
 * 100% self-contained, while `dist/styles.css` still emits each source file once.
 */
const COMPONENT_CSS_ENTRIES = [
  { name: 'button', path: 'components/Button/button.css' },
  { name: 'input', path: 'components/Input/input.css' },
  { name: 'password-confirm', path: 'components/PasswordConfirm/password-confirm.css' },
  { name: 'select', path: 'components/Select/select.css' },
  { name: 'segmented', path: 'components/Segmented/segmented.css' },
  { name: 'switch', path: 'components/Switch/switch.css' },
  { name: 'selection', path: 'components/Selection/selection.css' },
  { name: 'tabs', path: 'components/Tabs/tabs.css' },
  { name: 'sliding-nav', path: 'components/SlidingNav/sliding-nav.css' },
  { name: 'group', path: 'components/Group/group.css' },
  { name: 'avatar', path: 'components/Avatar/avatar.css' },
  { name: 'progress', path: 'components/Progress/progress.css' },
  { name: 'skeleton', path: 'components/Skeleton/skeleton.css' },
  { name: 'table', path: 'components/Table/table.css', deps: ['selection'] },
  { name: 'code-block', path: 'components/CodeBlock/code-block.css' },
  { name: 'tooltip', path: 'components/Tooltip/tooltip.css' },
  { name: 'slider', path: 'components/Slider/slider.css' },
  { name: 'sidestep-slider', path: 'components/SidestepSlider/sidestep-slider.css' },
  { name: 'rating', path: 'components/Rating/rating.css' },
  { name: 'thinking', path: 'components/Thinking/thinking.css' },
  { name: 'image-generation', path: 'components/ImageGeneration/image-generation.css' },
  { name: 'prompt-input', path: 'components/PromptInput/prompt-input.css' },
  { name: 'tool-call', path: 'components/ToolCall/tool-call.css' },
  { name: 'streaming-text', path: 'components/StreamingText/streaming-text.css' },
  { name: 'suggestion-chips', path: 'components/SuggestionChips/suggestion-chips.css' },
  { name: 'tree', path: 'components/Tree/tree.css' },
  { name: 'split-pane', path: 'components/SplitPane/split-pane.css' },
  { name: 'hotkey', path: 'components/Hotkey/hotkey.css' },
  { name: 'image', path: 'components/Image/image.css' },
  { name: 'pagination', path: 'components/Pagination/pagination.css', deps: ['button', 'select'] },
  { name: 'color-picker', path: 'components/ColorPicker/color-picker.css' },
  { name: 'date-picker', path: 'components/DatePicker/date-picker.css' },
  { name: 'accordion', path: 'components/Accordion/accordion.css' },
  { name: 'drawer', path: 'components/Drawer/drawer.css' },
  { name: 'dropdown-menu', path: 'components/DropdownMenu/dropdown-menu.css' },
  { name: 'context-menu', path: null, deps: ['dropdown-menu'] },
  { name: 'command-palette', path: 'components/CommandPalette/command-palette.css' },
  { name: 'field', path: 'components/Field/field.css' },
  { name: 'alert', path: 'components/Alert/alert.css' },
  { name: 'empty-state', path: 'components/EmptyState/empty-state.css' },
  { name: 'popover', path: 'components/Popover/popover.css' },
  { name: 'confirm', path: 'components/Confirm/confirm.css', deps: ['button', 'dialog'] },
  { name: 'tag', path: 'components/Tag/tag.css' },
  { name: 'combobox', path: 'components/Combobox/combobox.css' },
  { name: 'number-input', path: 'components/NumberInput/number-input.css' },
  { name: 'pin-input', path: 'components/PinInput/pin-input.css' },
  { name: 'file-drop', path: 'components/FileDrop/file-drop.css' },
  { name: 'spinner', path: 'components/Spinner/spinner.css' },
  { name: 'breadcrumb', path: 'components/Breadcrumb/breadcrumb.css' },
  { name: 'steps', path: 'components/Steps/steps.css' },
  { name: 'timeline', path: 'components/Timeline/timeline.css' },
  { name: 'description-list', path: 'components/DescriptionList/description-list.css' },
  { name: 'divider', path: 'components/Divider/divider.css' },
  { name: 'badge', path: 'components/Badge/badge.css' },
  { name: 'card', path: 'components/Card/card.css' },
  { name: 'dialog', path: 'components/Dialog/dialog.css' },
  { name: 'toast', path: 'components/Toast/toast.css' },
]

async function readSrc(relPath) {
  return (await readFile(resolve(srcDir, relPath), 'utf8')).trim()
}

function collectEntryCss(name, entryMap, rawMap, seen = new Set()) {
  if (seen.has(name)) return []
  seen.add(name)
  const entry = entryMap.get(name)
  if (!entry) throw new Error(`Unknown CSS entry dependency: ${name}`)
  const chunks = []
  for (const dep of entry.deps ?? []) {
    chunks.push(...collectEntryCss(dep, entryMap, rawMap, seen))
  }
  const own = rawMap.get(name)
  if (own) chunks.push(own)
  return chunks
}

async function main() {
  await mkdir(distStylesDir, { recursive: true })

  const baseParts = await Promise.all(BASE_FILES.map(readSrc))
  const baseBundle = ['/*! vellen-ui base styles (tokens + motion + base) */', ...baseParts, ''].join(
    '\n\n',
  )
  await writeFile(resolve(distStylesDir, 'base.css'), baseBundle, 'utf8')

  const entryMap = new Map(COMPONENT_CSS_ENTRIES.map((e) => [e.name, e]))
  const rawMap = new Map()
  const uniqueComponentBundles = []

  for (const entry of COMPONENT_CSS_ENTRIES) {
    if (entry.path) {
      const content = await readSrc(entry.path)
      rawMap.set(entry.name, content)
      uniqueComponentBundles.push(content)
    }
  }

  for (const entry of COMPONENT_CSS_ENTRIES) {
    const parts = collectEntryCss(entry.name, entryMap, rawMap)
    await writeFile(resolve(distStylesDir, `${entry.name}.css`), `${parts.join('\n\n')}\n`, 'utf8')
  }

  const fullStyles = [
    '/*! vellen-ui full stylesheet (tokens + motion + base + all components) */',
    ...baseParts,
    ...uniqueComponentBundles,
    '',
  ].join('\n\n')
  await writeFile(resolve(distDir, 'styles.css'), fullStyles, 'utf8')

  const passthrough = [
    ['styles/themes.css', 'themes.css'],
    ['styles/page.css', 'page.css'],
    ['styles/tailwind.css', 'tailwind.css'],
  ]
  for (const [srcRel, distName] of passthrough) {
    const content = await readSrc(srcRel)
    await writeFile(resolve(distDir, distName), `${content}\n`, 'utf8')
  }

  console.log(
    `Built vellen-ui CSS: dist/styles.css + ${COMPONENT_CSS_ENTRIES.length + 1} entries in dist/styles/`,
  )
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})

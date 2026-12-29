import { readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Avatar, AvatarGroup } from '../Avatar/Avatar'
import { Badge } from '../Badge/Badge'
import { Card, CardContent, CardHeader } from '../Card/Card'
import { CodeBlock } from '../CodeBlock/CodeBlock'
import { DatePicker } from '../DatePicker/DatePicker'
import { Field } from '../Field/Field'
import { FileDrop } from '../FileDrop/FileDrop'
import { NumberInput } from '../NumberInput/NumberInput'
import { PinInput } from '../PinInput/PinInput'
import { Steps } from '../Steps/Steps'
import { Tabs } from '../Tabs/Tabs'
import { Tag } from '../Tag/Tag'

function collectCssFiles(dir: string): string[] {
  const out: string[] = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) out.push(...collectCssFiles(full))
    else if (entry.name.endsWith('.css')) out.push(full)
  }
  return out
}

describe('P1 Component Upgrades & CSS Discipline', () => {
  it('supports NumberInput prefix/suffix, fixed precision, and error state', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <NumberInput
        aria-label="采样率"
        defaultValue={1.5}
        step={0.25}
        precision={2}
        prefix="≈"
        suffix="req/s"
        error
        onChange={onChange}
      />,
    )

    const spin = screen.getByRole('spinbutton', { name: '采样率' })
    expect(spin).toHaveValue('1.50')
    expect(spin).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByText('req/s')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '增加' }))
    expect(onChange).toHaveBeenCalledWith(1.75)
    expect(spin).toHaveValue('1.75')
  })

  it('supports PinInput alphanumeric mode, size variants, and error state', async () => {
    const user = userEvent.setup()
    const onComplete = vi.fn()
    render(<PinInput length={4} alphanumeric size="sm" error onComplete={onComplete} />)

    const cell1 = screen.getByLabelText('第 1 位')
    expect(cell1).toHaveAttribute('aria-invalid', 'true')
    fireEvent.paste(cell1, { clipboardData: { getData: () => 'V9-X2' } })
    expect(onComplete).toHaveBeenCalledWith('V9X2')

    const onNumericChange = vi.fn()
    render(<PinInput aria-label="纯数字码" length={4} onChange={onNumericChange} />)
    const numCell1 = screen.getAllByLabelText('第 1 位')[1]!
    await user.type(numCell1, 'a7')
    expect(onNumericChange).toHaveBeenCalledWith('7')
  })

  it('validates FileDrop maxSize, maxFiles, and accept with structured onReject', () => {
    const onFilesChange = vi.fn()
    const onReject = vi.fn()
    const { container } = render(
      <FileDrop
        accept=".json"
        maxSize={100}
        maxFiles={1}
        compact
        error
        onFilesChange={onFilesChange}
        onReject={onReject}
      />,
    )

    const input = container.querySelector('input[type="file"]') as HTMLInputElement
    const badType = new File(['hello'], 'readme.txt', { type: 'text/plain' })
    const tooBig = new File(['x'.repeat(200)], 'huge.json', { type: 'application/json' })
    const good1 = new File(['{"ok":1}'], 'a.json', { type: 'application/json' })
    const good2 = new File(['{"ok":2}'], 'b.json', { type: 'application/json' })

    fireEvent.change(input, { target: { files: [badType, tooBig, good1, good2] } })

    expect(onReject).toHaveBeenCalledTimes(1)
    expect(onReject.mock.calls[0]?.[0]).toEqual([
      { file: badType, reason: 'invalid-type' },
      { file: tooBig, reason: 'file-too-large' },
      { file: good2, reason: 'too-many-files' },
    ])
    expect(onFilesChange).toHaveBeenCalledWith([good1])
  })

  it('supports DatePicker error state and arrow-key roving focus in calendar grid', async () => {
    const user = userEvent.setup()
    render(<DatePicker aria-label="排期" value="2026-05-15" error onChange={() => {}} />)

    const trigger = screen.getByRole('button', { name: '排期' })
    expect(trigger).toHaveAttribute('aria-invalid', 'true')

    await user.click(trigger)
    const day15 = screen.getByRole('button', { name: '15' })
    day15.focus()
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('button', { name: '16' })).toHaveFocus()
  })

  it('renders CodeBlock line numbers/highlights, Avatar error fallback & AvatarGroup max', () => {
    const { container } = render(
      <div>
        <CodeBlock
          code={'const a = 1\nconst b = 2\nconst c = 3'}
          showLineNumbers
          highlightLines={[2]}
        />
        <Avatar name="沈清秋" src="https://invalid.example/avatar.png" />
        <AvatarGroup max={2} size="sm">
          <Avatar name="林知微" />
          <Avatar name="周行简" />
          <Avatar name="苏怀瑾" />
          <Avatar name="陆鸣" />
        </AvatarGroup>
      </div>,
    )

    const highlighted = container.querySelectorAll('.vl-codeblock__line[data-highlighted="true"]')
    expect(highlighted).toHaveLength(1)
    expect(highlighted[0]).toHaveTextContent('const b = 2')

    // Trigger image error -> falls back to CJK initial "沈"
    const img = screen.getByAltText('沈清秋')
    fireEvent.error(img)
    expect(screen.getByRole('img', { name: '沈清秋' })).toHaveTextContent('沈')

    // AvatarGroup truncates 4 avatars to 2 + "+2"
    expect(screen.getByRole('img', { name: '其余 2 位成员' })).toHaveTextContent('+2')
  })

  it('supports Card variants/padding, Badge/Tag sizes, Tabs extra, Steps onChange, and horizontal Field', async () => {
    const user = userEvent.setup()
    const onStepChange = vi.fn()
    render(
      <Card variant="elevated" padding="none">
        <CardHeader>
          <Badge size="sm" variant="verified">
            AA 4.6:1
          </Badge>
          <Tag size="sm" icon={<span>#</span>}>
            v0.2
          </Tag>
        </CardHeader>
        <CardContent>
          <Tabs
            defaultValue="one"
            extra={<button type="button">导出报告</button>}
            items={[
              { value: 'one', label: '概览', content: <div>内容一</div> },
              { value: 'two', label: '审计', content: <div>内容二</div> },
            ]}
          />
          <Steps
            current={1}
            onChange={onStepChange}
            items={[
              { title: '构建' },
              { title: '签名' },
              { title: '灰度', disabled: true },
            ]}
          />
          <Field label="静默模式" orientation="horizontal" description="关闭非紧急通知">
            <input type="checkbox" />
          </Field>
        </CardContent>
      </Card>,
    )

    expect(screen.getByRole('button', { name: '导出报告' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /构建/ }))
    expect(onStepChange).toHaveBeenCalledWith(0)
    expect(screen.getByRole('button', { name: /灰度/ })).toBeDisabled()
  })

function parseHexRgb(hex: string): [number, number, number] {
  const clean = hex.trim().replace('#', '')
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean
  const num = Number.parseInt(full, 16)
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255]
}

function mixSrgb(
  fg: [number, number, number],
  fgWeightPct: number,
  bg: [number, number, number],
): [number, number, number] {
  const w = fgWeightPct / 100
  return [
    fg[0] * w + bg[0] * (1 - w),
    fg[1] * w + bg[1] * (1 - w),
    fg[2] * w + bg[2] * (1 - w),
  ]
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const toLinear = (v: number) => {
    const s = v / 255
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b)
}

function wcagContrast(a: [number, number, number], b: [number, number, number]): number {
  const l1 = relativeLuminance(a)
  const l2 = relativeLuminance(b)
  const bright = Math.max(l1, l2)
  const dark = Math.min(l1, l2)
  return (bright + 0.05) / (dark + 0.05)
}

  it('enforces zero !important across all src CSS files', () => {
    const srcRoot = resolve(__dirname, '../..')
    const cssFiles = collectCssFiles(srcRoot)
    expect(cssFiles.length).toBeGreaterThanOrEqual(45)

    for (const file of cssFiles) {
      const content = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
      expect(content, `${file} must not contain !important`).not.toContain('!important')
    }
  })

  it('guarantees WCAG AA (>= 4.5:1) contrast for --vl-text-subtle and --vl-text-muted across all 16 themes', () => {
    const srcRoot = resolve(__dirname, '../..')
    const tokensCss = readFileSync(join(srcRoot, 'styles/tokens.css'), 'utf8')
    const themesCss = readFileSync(join(srcRoot, 'styles/themes.css'), 'utf8')

    const [lightSection = '', darkSection = ''] = tokensCss.split('[data-color-mode="dark"]')
    const lightMutedPct = Number(
      /--vl-text-muted:\s*color-mix\(in srgb,\s*var\(--vl-text\)\s*(\d+)%/.exec(lightSection)?.[1],
    )
    const lightSubtlePct = Number(
      /--vl-text-subtle:\s*color-mix\(in srgb,\s*var\(--vl-text\)\s*(\d+)%/.exec(lightSection)?.[1],
    )
    const darkMutedPct = Number(
      /--vl-text-muted:\s*color-mix\(in srgb,\s*var\(--vl-text\)\s*(\d+)%/.exec(darkSection)?.[1],
    )
    const darkSubtlePct = Number(
      /--vl-text-subtle:\s*color-mix\(in srgb,\s*var\(--vl-text\)\s*(\d+)%/.exec(darkSection)?.[1],
    )

    expect(lightSubtlePct).toBeGreaterThanOrEqual(62)
    expect(lightMutedPct).toBeGreaterThanOrEqual(72)

    const blockRe = /\[data-vl-theme="([a-z]+)"\][^{]*\{([^}]+)\}/g
    let count = 0
    for (const match of themesCss.matchAll(blockRe)) {
      const themeId = match[1]!
      const body = match[2]!
      const bgHex = /--vl-bg:\s*(#[0-9a-fA-F]{6})/.exec(body)?.[1]
      const textHex = /--vl-text:\s*(#[0-9a-fA-F]{6})/.exec(body)?.[1]
      const scheme = /color-scheme:\s*(light|dark)/.exec(body)?.[1] ?? 'light'
      expect(bgHex, `${themeId} --vl-bg`).toBeDefined()
      expect(textHex, `${themeId} --vl-text`).toBeDefined()

      const bg = parseHexRgb(bgHex!)
      const text = parseHexRgb(textHex!)
      const subtlePct = scheme === 'dark' ? darkSubtlePct : lightSubtlePct
      const mutedPct = scheme === 'dark' ? darkMutedPct : lightMutedPct

      const subtleRgb = mixSrgb(text, subtlePct, bg)
      const mutedRgb = mixSrgb(text, mutedPct, bg)

      expect(
        wcagContrast(subtleRgb, bg),
        `theme "${themeId}" (${scheme}) --vl-text-subtle contrast must be >= 4.5:1`,
      ).toBeGreaterThanOrEqual(4.5)
      expect(
        wcagContrast(mutedRgb, bg),
        `theme "${themeId}" (${scheme}) --vl-text-muted contrast must be >= 6.0:1`,
      ).toBeGreaterThanOrEqual(6.0)
      count += 1
    }
    expect(count).toBe(16)
  })

  it('guards narrow-viewport overflow and flex contraction rules in Tabs, Segmented, and Table CSS', () => {
    const srcRoot = resolve(__dirname, '../..')
    const tabsCss = readFileSync(join(srcRoot, 'components/Tabs/tabs.css'), 'utf8')
    const segCss = readFileSync(join(srcRoot, 'components/Segmented/segmented.css'), 'utf8')
    const tableCss = readFileSync(join(srcRoot, 'components/Table/table.css'), 'utf8')

    expect(tabsCss).toMatch(/\.vl-tabs-list\s*\{[^}]*overflow-x:\s*auto/)
    expect(tabsCss).toMatch(/\.vl-tabs-list\s*\{[^}]*min-width:\s*0/)
    expect(tabsCss).toMatch(/\.vl-tabs-indicator\s*\{[^}]*bottom:\s*0;/)

    expect(segCss).toMatch(/\.vl-segmented--block\s*\{[^}]*min-width:\s*0/)
    expect(segCss).toMatch(/\.vl-segmented--block\s+\.vl-segmented__item\s*\{[^}]*min-width:\s*0/)
    expect(segCss).toMatch(/text-overflow:\s*ellipsis/)

    expect(tableCss).toMatch(/\.vl-table-wrap\s*\{[^}]*min-width:\s*0/)
    expect(tableCss).toMatch(/\.vl-table-wrap\s*\{[^}]*max-width:\s*100%/)
  })

  it('verifies four-tier lightness, Filled Well controls, superellipse geometry & 16-theme ink/accent WCAG AA contrast', () => {
    const srcRoot = resolve(__dirname, '../..')
    const tokensCss = readFileSync(join(srcRoot, 'styles/tokens.css'), 'utf8')
    const baseCss = readFileSync(join(srcRoot, 'styles/base.css'), 'utf8')
    const themesCss = readFileSync(join(srcRoot, 'styles/themes.css'), 'utf8')
    const tailwindCss = readFileSync(join(srcRoot, 'styles/tailwind.css'), 'utf8')

    expect(tokensCss).toContain('--vl-fill:')
    expect(tokensCss).toContain('--vl-fill-hover:')
    expect(tokensCss).toContain('--vl-ink:')
    expect(tokensCss).toContain('--vl-ink-fg:')
    expect(tokensCss).toContain('--vl-h-md: 40px;')
    expect(tokensCss).toContain('--vl-radius-control: 12px;')
    expect(tokensCss).toContain('--vl-radius-field: var(--vl-radius-pill);')
    expect(tokensCss).toContain('--vl-radius-card: 22px;')
    expect(tokensCss).toContain('--vl-radius-panel: 26px;')
    expect(tokensCss).toContain('--vl-radius-stage: 30px;')
    expect(tokensCss).toContain('[data-vl-density="compact"]')

    expect(baseCss).toContain('@supports (corner-shape: superellipse(1.75))')
    expect(tailwindCss).toContain('--color-fill: var(--vl-fill);')
    expect(tailwindCss).toContain('--color-ink: var(--vl-ink);')
    expect(tailwindCss).toContain('--color-ink-fg: var(--vl-ink-fg);')

    // Filled Well form controls use borderless --vl-fill at rest and lift to --vl-card on focus/open
    for (const rel of [
      'components/Input/input.css',
      'components/Select/select.css',
      'components/Combobox/combobox.css',
      'components/NumberInput/number-input.css',
      'components/PinInput/pin-input.css',
      'components/DatePicker/date-picker.css',
      'components/ColorPicker/color-picker.css',
    ]) {
      const css = readFileSync(join(srcRoot, rel), 'utf8')
      expect(css, `${rel} should use --vl-fill`).toContain('background-color: var(--vl-fill);')
      expect(css, `${rel} should lift to --vl-card on focus/open`).toContain(
        'background-color: var(--vl-card);',
      )
    }

    const blockRe = /\[data-vl-theme="([a-z]+)"\][^{]*\{([^}]+)\}/g
    let verified = 0
    for (const match of themesCss.matchAll(blockRe)) {
      const themeId = match[1]!
      const body = match[2]!
      const bg = parseHexRgb(/--vl-bg:\s*(#[0-9a-fA-F]{6})/.exec(body)![1]!)
      const surface = parseHexRgb(/--vl-surface:\s*(#[0-9a-fA-F]{6})/.exec(body)![1]!)
      const text = parseHexRgb(/--vl-text:\s*(#[0-9a-fA-F]{6})/.exec(body)![1]!)
      const accent = parseHexRgb(/--vl-accent:\s*(#[0-9a-fA-F]{6})/.exec(body)![1]!)
      const accentFg = parseHexRgb(/--vl-accent-fg:\s*(#[0-9a-fA-F]{6})/.exec(body)![1]!)
      const scheme = /color-scheme:\s*(light|dark)/.exec(body)?.[1] ?? 'light'

      const ink = scheme === 'dark' ? text : mixSrgb(text, 96, bg)
      const inkFg: [number, number, number] = scheme === 'dark' ? bg : [255, 255, 255]
      const fill = scheme === 'dark' ? mixSrgb(text, 8, surface) : mixSrgb(text, 5.5, bg)
      const accentHover =
        scheme === 'dark' ? mixSrgb(accent, 88, [255, 255, 255]) : mixSrgb(accent, 88, text)

      expect(
        wcagContrast(ink, inkFg),
        `theme "${themeId}" primary ink button contrast`,
      ).toBeGreaterThanOrEqual(11)
      expect(
        wcagContrast(accent, accentFg),
        `theme "${themeId}" accent button contrast`,
      ).toBeGreaterThanOrEqual(4.5)
      expect(
        wcagContrast(accentHover, accentFg),
        `theme "${themeId}" accent hover button contrast`,
      ).toBeGreaterThanOrEqual(4.5)
      expect(
        wcagContrast(text, fill),
        `theme "${themeId}" text on Filled Well contrast`,
      ).toBeGreaterThanOrEqual(10)
      verified += 1
    }
    expect(verified).toBe(16)
  })

  it('guarantees WCAG AA (>= 4.5:1) contrast for soft-tint foregrounds across default, selected, and hover states in all 16 themes', () => {
    const srcRoot = resolve(__dirname, '../..')
    const tokensCss = readFileSync(join(srcRoot, 'styles/tokens.css'), 'utf8')
    const themesCss = readFileSync(join(srcRoot, 'styles/themes.css'), 'utf8')

    // Verify Button, Badge, Tag, Select, and Combobox bind readable --vl-*-text & --vl-*-soft-hover tokens
    const buttonCss = readFileSync(join(srcRoot, 'components/Button/button.css'), 'utf8')
    const badgeCss = readFileSync(join(srcRoot, 'components/Badge/badge.css'), 'utf8')
    const tagCss = readFileSync(join(srcRoot, 'components/Tag/tag.css'), 'utf8')
    const selectCss = readFileSync(join(srcRoot, 'components/Select/select.css'), 'utf8')
    const comboboxCss = readFileSync(join(srcRoot, 'components/Combobox/combobox.css'), 'utf8')

    expect(buttonCss).toMatch(
      /\.vl-btn--subtle\s*\{[^}]*background-color:\s*var\(--vl-accent-soft\)[^}]*color:\s*var\(--vl-accent-text\)/,
    )
    expect(buttonCss).toMatch(
      /\.vl-btn--subtle:hover[^{]*\{[^}]*background-color:\s*var\(--vl-accent-soft-hover\)/,
    )
    expect(buttonCss).toMatch(
      /\.vl-btn--danger\s*\{[^}]*background-color:\s*var\(--vl-danger-soft\)[^}]*color:\s*var\(--vl-danger-text\)/,
    )
    expect(buttonCss).toMatch(
      /\.vl-btn--danger:hover[^{]*\{[^}]*background-color:\s*var\(--vl-danger-soft-hover\)/,
    )

    expect(badgeCss).toMatch(
      /\.vl-badge--accent\s*\{[^}]*background-color:\s*var\(--vl-accent-soft\)[^}]*color:\s*var\(--vl-accent-text\)/,
    )
    expect(badgeCss).toMatch(/\.vl-badge--verified\s*\{[^}]*color:\s*var\(--vl-verified-text\)/)
    expect(badgeCss).toMatch(/\.vl-badge--warning\s*\{[^}]*color:\s*var\(--vl-warning-text\)/)
    expect(badgeCss).toMatch(/\.vl-badge--danger\s*\{[^}]*color:\s*var\(--vl-danger-text\)/)

    expect(tagCss).toMatch(
      /\.vl-tag\[data-selected="true"\]\s*\{[^}]*background-color:\s*var\(--vl-accent-soft\)[^}]*color:\s*var\(--vl-accent-text\)/,
    )
    expect(tagCss).toMatch(
      /\.vl-tag--clickable\[data-selected="true"\]:hover\s*\{[^}]*background-color:\s*var\(--vl-accent-soft-hover\)/,
    )
    expect(selectCss).toMatch(
      /\.vl-select-option\[aria-selected="true"\]\s*\{[^}]*color:\s*var\(--vl-accent-text\)/,
    )
    expect(comboboxCss).toMatch(/\.vl-combobox__chip\s*\{[^}]*color:\s*var\(--vl-accent-text\)/)

    const [lightSection = '', darkSection = ''] = tokensCss.split('[data-color-mode="dark"]')
    const pctOf = (section: string, name: string) => {
      const m = new RegExp(
        `${name}:\\s*color-mix\\(in srgb,\\s*(?:var\\([^)]+\\)|#[0-9a-fA-F]+)\\s+([0-9.]+)%`,
      ).exec(section)
      expect(m, `token ${name} mix percentage`).not.toBeNull()
      return Number(m![1])
    }

    const weights = {
      light: {
        accentSoft: pctOf(lightSection, '--vl-accent-soft'),
        accentHover: pctOf(lightSection, '--vl-accent-soft-hover'),
        accentText: pctOf(lightSection, '--vl-accent-text'),
        verSoft: pctOf(lightSection, '--vl-verified-soft'),
        verHover: pctOf(lightSection, '--vl-verified-soft-hover'),
        verText: pctOf(lightSection, '--vl-verified-text'),
        warnSoft: pctOf(lightSection, '--vl-warning-soft'),
        warnHover: pctOf(lightSection, '--vl-warning-soft-hover'),
        warnText: pctOf(lightSection, '--vl-warning-text'),
        dngSoft: pctOf(lightSection, '--vl-danger-soft'),
        dngHover: pctOf(lightSection, '--vl-danger-soft-hover'),
        dngText: pctOf(lightSection, '--vl-danger-text'),
      },
      dark: {
        accentSoft: pctOf(darkSection, '--vl-accent-soft'),
        accentHover: pctOf(darkSection, '--vl-accent-soft-hover'),
        accentText: pctOf(darkSection, '--vl-accent-text'),
        verSoft: pctOf(darkSection, '--vl-verified-soft'),
        verHover: pctOf(darkSection, '--vl-verified-soft-hover'),
        verText: pctOf(darkSection, '--vl-verified-text'),
        warnSoft: pctOf(darkSection, '--vl-warning-soft'),
        warnHover: pctOf(darkSection, '--vl-warning-soft-hover'),
        warnText: pctOf(darkSection, '--vl-warning-text'),
        dngSoft: pctOf(darkSection, '--vl-danger-soft'),
        dngHover: pctOf(darkSection, '--vl-danger-soft-hover'),
        dngText: pctOf(darkSection, '--vl-danger-text'),
      },
    }

      const roundRgb = (c: [number, number, number]): [number, number, number] => [
      Math.round(c[0]),
      Math.round(c[1]),
      Math.round(c[2]),
    ]
    const strictContrast = (a: [number, number, number], b: [number, number, number]) =>
      Math.min(wcagContrast(a, b), wcagContrast(roundRgb(a), roundRgb(b)))

    const blockRe = /\[data-vl-theme="([a-z]+)"\][^{]*\{([^}]+)\}/g
    let count = 0
    for (const match of themesCss.matchAll(blockRe)) {
      const id = match[1]!
      const body = match[2]!
      const scheme = (/color-scheme:\s*(light|dark)/.exec(body)?.[1] ?? 'light') as 'light' | 'dark'
      const isDark = scheme === 'dark'
      const w = weights[scheme]
      const getHex = (token: string, fallback: string) =>
        new RegExp(`${token}:\\s*(#[0-9a-fA-F]{6})`).exec(body)?.[1] ?? fallback

      const bg = parseHexRgb(getHex('--vl-bg', '#F9F9FB'))
      const surface = parseHexRgb(getHex('--vl-surface', '#FDFDFE'))
      const text = parseHexRgb(getHex('--vl-text', '#14151A'))
      const accent = parseHexRgb(getHex('--vl-accent', '#2563EB'))
      const verified = parseHexRgb(getHex('--vl-verified', isDark ? '#34D399' : '#0F766E'))
      const warning = parseHexRgb(getHex('--vl-warning', isDark ? '#FBBF24' : '#B45309'))
      const danger = parseHexRgb(getHex('--vl-danger', isDark ? '#FB7185' : '#C92A2A'))

      const anchor: [number, number, number] = isDark ? [255, 255, 255] : text
      const fill = isDark ? mixSrgb(text, 8, surface) : mixSrgb(text, 5.5, bg)
      const fillHover = isDark ? mixSrgb(text, 12, surface) : mixSrgb(text, 8.5, bg)
      const accentText = mixSrgb(accent, w.accentText, anchor)
      const verText = mixSrgb(verified, w.verText, anchor)
      const warnText = mixSrgb(warning, w.warnText, anchor)
      const dngText = mixSrgb(danger, w.dngText, anchor)

      const pairs: Array<[string, [number, number, number], [number, number, number]]> = [
        ['accent-text/soft', accentText, mixSrgb(accent, w.accentSoft, bg)],
        ['accent-text/soft-hover', accentText, mixSrgb(accent, w.accentHover, bg)],
        ['accent-text/fill-hover', accentText, fillHover],
        ['verified-text/soft', verText, mixSrgb(verified, w.verSoft, bg)],
        ['verified-text/soft-hover', verText, mixSrgb(verified, w.verHover, bg)],
        ['warning-text/soft', warnText, mixSrgb(warning, w.warnSoft, bg)],
        ['warning-text/soft-hover', warnText, mixSrgb(warning, w.warnHover, bg)],
        ['warning-text/fill', warnText, fill],
        ['danger-text/soft', dngText, mixSrgb(danger, w.dngSoft, bg)],
        ['danger-text/soft-hover', dngText, mixSrgb(danger, w.dngHover, bg)],
      ]
      for (const [label, fg, bgCol] of pairs) {
        expect(strictContrast(fg, bgCol), `${id} ${label}`).toBeGreaterThanOrEqual(4.5)
      }
      count += 1
    }
    expect(count).toBe(16)
  })

  it('wraps 100% of top-level selectors and @keyframes inside @layer components across all component CSS files and motion.css', () => {
    const srcRoot = resolve(__dirname, '../..')
    const extractTopLevelHeaders = (raw: string): string[] => {
      const clean = raw.replace(/\/\*[\s\S]*?\*\//g, '').trim()
      const headers: string[] = []
      let depth = 0
      let start = 0
      for (let i = 0; i < clean.length; i += 1) {
        if (clean[i] === '{') {
          if (depth === 0) headers.push(clean.slice(start, i).trim())
          depth += 1
        } else if (clean[i] === '}') {
          depth -= 1
          if (depth === 0) start = i + 1
        }
      }
      expect(depth).toBe(0)
      return headers
    }

    const componentCssFiles = collectCssFiles(join(srcRoot, 'components'))
    expect(componentCssFiles).toHaveLength(50)
    for (const file of componentCssFiles) {
      const headers = extractTopLevelHeaders(readFileSync(file, 'utf8'))
      expect(
        headers,
        `${file} must not declare top-level selectors or @keyframes outside @layer components`,
      ).toEqual(['@layer components'])
    }

    const motionHeaders = extractTopLevelHeaders(
      readFileSync(join(srcRoot, 'styles/motion.css'), 'utf8'),
    )
    expect(motionHeaders.some((h) => h.startsWith('@keyframes'))).toBe(false)
    expect(motionHeaders).toContain('@layer components')
  })
})

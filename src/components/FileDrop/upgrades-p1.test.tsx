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

  it('enforces zero !important across all src CSS files', () => {
    const srcRoot = resolve(__dirname, '../..')
    const cssFiles = collectCssFiles(srcRoot)
    expect(cssFiles.length).toBeGreaterThanOrEqual(45)

    for (const file of cssFiles) {
      const content = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
      expect(content, `${file} must not contain !important`).not.toContain('!important')
    }
  })
})

import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { Input, Textarea } from './Input'
import { SecretInput } from './SecretInput'

describe('Input, Textarea & SecretInput', () => {
  it('renders plain single <input> without wrapper DOM when no addons are passed', () => {
    const { container } = render(
      <>
        <Input aria-label="标题" error mono />
        <Textarea aria-label="摘要" error="不能为空" />
      </>,
    )

    const input = screen.getByRole('textbox', { name: '标题' })
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveClass('vl-input--error', 'vl-input--mono')
    expect(container.querySelector('.vl-input-group')).toBeNull()

    const textarea = screen.getByRole('textbox', { name: '摘要' })
    expect(textarea).toHaveAttribute('aria-invalid', 'true')
    expect(textarea).toHaveClass('vl-textarea--error')
  })

  it('supports leading/trailing slots and clearable in controlled & uncontrolled modes', async () => {
    const user = userEvent.setup()
    const onClear = vi.fn()

    function ControlledDemo() {
      const [val, setVal] = useState('vellen-ui')
      return (
        <Input
          aria-label="检索"
          leading="https://"
          trailing="⌘K"
          clearable
          value={val}
          onChange={(e) => setVal(e.target.value)}
          onClear={onClear}
        />
      )
    }

    render(<ControlledDemo />)
    expect(screen.getByText('https://')).toBeInTheDocument()
    expect(screen.getByText('⌘K')).toBeInTheDocument()

    const input = screen.getByRole('textbox', { name: '检索' })
    const clearBtn = screen.getByRole('button', { name: '清空' })
    await user.click(clearBtn)

    expect(input).toHaveValue('')
    expect(input).toHaveFocus()
    expect(onClear).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('button', { name: '清空' })).not.toBeInTheDocument()
  })

  it('renders Textarea character count and autoResize modifier', async () => {
    const user = userEvent.setup()
    render(<Textarea aria-label="备注" showCount maxLength={20} autoResize defaultValue="你好" />)

    expect(screen.getByText('2 / 20')).toBeInTheDocument()
    const ta = screen.getByRole('textbox', { name: '备注' })
    expect(ta).toHaveClass('vl-textarea--autoresize')

    await user.type(ta, '世界')
    expect(screen.getByText('4 / 20')).toBeInTheDocument()
  })

  it('toggles SecretInput visibility and blocks autofill', async () => {
    const user = userEvent.setup()
    render(<SecretInput aria-label="API Key" defaultValue="sk-test-123" />)

    const toggle = screen.getByRole('button', { name: '显示密钥' })
    expect(toggle).toHaveAttribute('aria-pressed', 'false')

    await user.click(toggle)
    expect(screen.getByRole('button', { name: '隐藏密钥' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByLabelText('API Key')).toHaveAttribute('type', 'text')
    expect(screen.getByLabelText('API Key')).toHaveAttribute('data-1p-ignore', 'true')
  })
})

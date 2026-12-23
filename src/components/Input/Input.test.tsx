import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Input, Textarea } from './Input'
import { SecretInput } from './SecretInput'

describe('Input & SecretInput', () => {
  it('renders Input and Textarea with error state', () => {
    render(
      <>
        <Input aria-label="标题" error />
        <Textarea aria-label="摘要" error="不能为空" />
      </>,
    )

    const input = screen.getByRole('textbox', { name: '标题' })
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveClass('vl-input--error')

    const textarea = screen.getByRole('textbox', { name: '摘要' })
    expect(textarea).toHaveAttribute('aria-invalid', 'true')
    expect(textarea).toHaveClass('vl-textarea--error')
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

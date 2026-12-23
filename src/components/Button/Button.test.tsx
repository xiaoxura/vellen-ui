import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button } from './Button'

describe('Button', () => {
  it('renders variant and size classes and fires onClick', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(
      <Button variant="subtle" size="sm" onClick={onClick}>
        保存
      </Button>,
    )

    const btn = screen.getByRole('button', { name: '保存' })
    expect(btn).toHaveClass('vl-btn', 'vl-btn--subtle', 'vl-btn--sm')
    await user.click(btn)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('disables clicks and sets aria-busy when loading', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(
      <Button loading onClick={onClick}>
        提交中
      </Button>,
    )

    const btn = screen.getByRole('button', { name: '提交中' })
    expect(btn).toBeDisabled()
    expect(btn).toHaveAttribute('aria-busy', 'true')
    expect(btn).toHaveAttribute('data-status', 'loading')
    await user.click(btn)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('supports explicit status="success"', () => {
    render(<Button status="success">已保存</Button>)
    const btn = screen.getByRole('button', { name: '已保存' })
    expect(btn).toHaveAttribute('data-status', 'success')
    expect(btn).not.toBeDisabled()
  })
})

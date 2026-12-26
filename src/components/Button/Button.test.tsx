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
    expect(btn).not.toHaveClass('vl-btn--pill')
    await user.click(btn)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('supports accent variant and pill capsule geometry', () => {
    render(
      <Button variant="accent" pill>
        立即体验
      </Button>,
    )

    const btn = screen.getByRole('button', { name: '立即体验' })
    expect(btn).toHaveClass('vl-btn', 'vl-btn--accent', 'vl-btn--md', 'vl-btn--pill')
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

  it('supports explicit status="success" and disabled anchor mode', async () => {
    const user = userEvent.setup()
    const onAnchorClick = vi.fn()
    const { rerender } = render(<Button status="success">已保存</Button>)

    const btn = screen.getByRole('button', { name: '已保存' })
    expect(btn).toHaveAttribute('data-status', 'success')
    expect(btn).not.toBeDisabled()

    rerender(
      <Button href="#/docs/button" variant="accent" pill disabled onClick={onAnchorClick}>
        跳转文档
      </Button>,
    )
    const link = screen.getByText('跳转文档').closest('a')!
    expect(link).toHaveClass('vl-btn--accent', 'vl-btn--pill')
    expect(link).toHaveAttribute('aria-disabled', 'true')
    expect(link).not.toHaveAttribute('href')
    await user.click(link)
    expect(onAnchorClick).not.toHaveBeenCalled()
  })
})

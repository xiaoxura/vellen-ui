import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Dialog } from './Dialog'

describe('Dialog', () => {
  it('renders accessible dialog and closes on Escape or close button', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()

    render(
      <Dialog open onClose={onClose} title="确认发布" description="将同步到生产环境">
        <p>确认执行本次操作？</p>
      </Dialog>,
    )

    const dialog = screen.getByRole('dialog', { name: '确认发布' })
    expect(dialog).toBeInTheDocument()
    expect(screen.getByText('将同步到生产环境')).toBeInTheDocument()

    await user.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(1)

    await user.click(screen.getByRole('button', { name: '关闭' }))
    expect(onClose).toHaveBeenCalledTimes(2)
  })

  it('blocks closing when preventClose is true', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()

    render(
      <Dialog open preventClose onClose={onClose} title="处理中">
        <p>请勿关闭</p>
      </Dialog>,
    )

    await user.keyboard('{Escape}')
    expect(onClose).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: '关闭' })).toBeDisabled()
  })
})

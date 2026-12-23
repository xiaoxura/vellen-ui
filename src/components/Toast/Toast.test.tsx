import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ToastViewport, toast } from './Toast'

describe('Toast', () => {
  afterEach(() => {
    act(() => {
      toast.clearAll()
    })
  })

  it('shows toast messages and supports action buttons', async () => {
    const user = userEvent.setup()
    const onUndo = vi.fn()
    render(<ToastViewport />)

    act(() => {
      toast.success('已归档项目', {
        duration: 0,
        action: { label: '撤销', onClick: onUndo },
      })
    })

    expect(screen.getByRole('status')).toHaveTextContent('已归档项目')
    await user.click(screen.getByRole('button', { name: '撤销' }))
    expect(onUndo).toHaveBeenCalledTimes(1)
  })

  it('dedupes identical rapid toast messages', () => {
    render(<ToastViewport />)

    act(() => {
      toast.info('已复制链接', { duration: 0 })
      toast.info('已复制链接', { duration: 0 })
    })

    expect(screen.getAllByText('已复制链接')).toHaveLength(1)
  })
})

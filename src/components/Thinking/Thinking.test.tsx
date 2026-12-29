import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef } from 'react'
import { Thinking } from './Thinking'

describe('Thinking', () => {
  it('renders streaming status, duration, and toggles uncontrolled collapsible body', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    const ref = createRef<HTMLDivElement>()

    render(
      <Thinking
        ref={ref}
        status="thinking"
        duration={3.4}
        steps={['拆解需求', '检索令牌']}
        onOpenChange={onOpenChange}
        data-testid="thinking-box"
      >
        正在比对浅色与深色对比度。
      </Thinking>,
    )

    const root = screen.getByTestId('thinking-box')
    expect(root).toBe(ref.current)
    expect(root).toHaveAttribute('data-status', 'thinking')
    expect(root).toHaveAttribute('data-open', 'false')

    const trigger = screen.getByRole('button', { name: /思考中…/ })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByText('3.4s')).toBeInTheDocument()

    await user.click(trigger)
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(root).toHaveAttribute('data-open', 'true')
    expect(onOpenChange).toHaveBeenCalledWith(true)
    expect(screen.getByText('正在比对浅色与深色对比度。')).toBeInTheDocument()
    expect(screen.getByText('检索令牌')).toBeInTheDocument()
  })

  it('supports controlled open state and static header when no body is provided', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    const { rerender } = render(
      <Thinking open={false} onOpenChange={onOpenChange} title="推理完成" duration="2.1 秒">
        详细步骤
      </Thinking>,
    )

    const trigger = screen.getByRole('button', { name: /推理完成/ })
    await user.click(trigger)
    expect(onOpenChange).toHaveBeenCalledWith(true)
    expect(trigger).toHaveAttribute('aria-expanded', 'false')

    rerender(<Thinking status="thinking" variant="subtle" />)
    expect(screen.queryByRole('button')).toBeNull()
    expect(screen.getByRole('status')).toHaveTextContent('思考中…')
  })
})

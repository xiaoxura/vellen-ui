import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef } from 'react'
import { ToolCall } from './ToolCall'

describe('ToolCall', () => {
  it('renders tool status, duration, and expands input/output payloads', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    const ref = createRef<HTMLDivElement>()

    render(
      <ToolCall
        ref={ref}
        name="web_search"
        summary="vellen-ui 语义令牌"
        status="success"
        duration={380}
        input={'{"q":"vellen-ui"}'}
        output="命中 6 篇文档"
        onOpenChange={onOpenChange}
        data-testid="tool-call"
      />,
    )

    const root = screen.getByTestId('tool-call')
    expect(root).toBe(ref.current)
    expect(root).toHaveAttribute('data-status', 'success')
    expect(screen.getByText('380ms')).toBeInTheDocument()

    const trigger = screen.getByRole('button', { name: /web_search/ })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')

    await user.click(trigger)
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(onOpenChange).toHaveBeenCalledWith(true)
    expect(screen.getByText('{"q":"vellen-ui"}')).toBeInTheDocument()
    expect(screen.getByText('命中 6 篇文档')).toBeInTheDocument()
  })

  it('renders static row when no expandable details are supplied and formats seconds >= 1000ms', () => {
    render(<ToolCall name="read_file" status="running" duration={1450} />)
    expect(screen.queryByRole('button')).toBeNull()
    expect(screen.getByText('1.5s')).toBeInTheDocument()
    expect(screen.getByLabelText('执行中')).toBeInTheDocument()
  })
})

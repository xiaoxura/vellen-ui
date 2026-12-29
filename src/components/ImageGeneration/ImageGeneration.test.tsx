import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef } from 'react'
import { ImageGeneration } from './ImageGeneration'

describe('ImageGeneration', () => {
  it('renders generating progress, stage, prompt, and forwards ref', () => {
    const ref = createRef<HTMLDivElement>()
    render(
      <ImageGeneration
        ref={ref}
        status="generating"
        stage="细化光影中…"
        progress={64}
        prompt="清晨窗边的手工陶瓷杯"
        data-testid="img-gen"
      />,
    )

    const box = screen.getByTestId('img-gen')
    expect(box).toBe(ref.current)
    expect(box).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByText('细化光影中…')).toBeInTheDocument()
    expect(screen.getByText('64%')).toBeInTheDocument()
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '64')
    expect(screen.getByText('清晨窗边的手工陶瓷杯')).toBeInTheDocument()
  })

  it('transitions to ready image with overlay actions and supports error retry', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()

    const { rerender } = render(
      <ImageGeneration
        status="ready"
        src="https://example.com/cup.png"
        alt="陶瓷杯成图"
        actions={<button type="button">下载</button>}
      />,
    )

    expect(screen.getByRole('img', { name: '陶瓷杯成图' })).toHaveAttribute(
      'src',
      'https://example.com/cup.png',
    )
    expect(screen.getByRole('button', { name: '下载' })).toBeInTheDocument()

    rerender(
      <ImageGeneration
        status="error"
        errorMessage="配额已用尽"
        retryLabel="重试一次"
        onRetry={onRetry}
      />,
    )
    expect(screen.getByRole('alert')).toHaveTextContent('配额已用尽')
    await user.click(screen.getByRole('button', { name: '重试一次' }))
    expect(onRetry).toHaveBeenCalledTimes(1)
  })
})

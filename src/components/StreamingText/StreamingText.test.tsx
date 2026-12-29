import { render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { StreamingText } from './StreamingText'

describe('StreamingText', () => {
  it('renders live streaming state with cursor and removes cursor once complete', () => {
    const ref = createRef<HTMLDivElement>()
    const { container, rerender } = render(
      <StreamingText ref={ref} text="正在整理设计规范…" streaming cursor="bar" data-testid="stream" />,
    )

    const el = screen.getByTestId('stream')
    expect(el).toBe(ref.current)
    expect(el).toHaveAttribute('aria-busy', 'true')
    expect(el).toHaveTextContent('正在整理设计规范…')
    expect(container.querySelector('.vl-streaming__cursor--bar')).not.toBeNull()

    rerender(<StreamingText text="已完成全部检查。" streaming={false} data-testid="stream" />)
    expect(el).not.toHaveAttribute('aria-busy')
    expect(container.querySelector('.vl-streaming__cursor')).toBeNull()
  })
})

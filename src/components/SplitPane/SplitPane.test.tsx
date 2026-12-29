import { fireEvent, render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { SplitPane } from './SplitPane'

describe('SplitPane', () => {
  it('adjusts split ratio via keyboard arrows, Home/End, and double-click reset', () => {
    const onSizeChange = vi.fn()
    const ref = createRef<HTMLDivElement>()

    render(
      <SplitPane
        ref={ref}
        defaultSize={40}
        minSize={20}
        maxSize={75}
        onSizeChange={onSizeChange}
        first={<div>左栏</div>}
        second={<div>右栏</div>}
        data-testid="split"
      />,
    )

    expect(screen.getByTestId('split')).toBe(ref.current)
    const sep = screen.getByRole('separator', { name: '调整分栏比例' })
    expect(sep).toHaveAttribute('aria-valuenow', '40')

    fireEvent.keyDown(sep, { key: 'ArrowRight' })
    expect(onSizeChange).toHaveBeenLastCalledWith(44)
    expect(sep).toHaveAttribute('aria-valuenow', '44')

    fireEvent.keyDown(sep, { key: 'End' })
    expect(onSizeChange).toHaveBeenLastCalledWith(75)

    fireEvent.keyDown(sep, { key: 'Home' })
    expect(onSizeChange).toHaveBeenLastCalledWith(20)

    fireEvent.doubleClick(sep)
    expect(onSizeChange).toHaveBeenLastCalledWith(40)
  })
})

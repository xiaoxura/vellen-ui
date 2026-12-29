import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef } from 'react'
import { Rating } from './Rating'

describe('Rating', () => {
  it('renders an accessible radiogroup and updates uncontrolled value on click', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Rating aria-label="服务评分" defaultValue={2} onValueChange={onValueChange} />)

    const group = screen.getByRole('radiogroup', { name: '服务评分' })
    expect(group).toHaveClass('vl-rating', 'vl-rating--md')
    expect(screen.getAllByRole('radio')).toHaveLength(5)
    expect(screen.getByRole('radio', { name: '2 星' })).toHaveAttribute('aria-checked', 'true')

    await user.click(screen.getByRole('radio', { name: '4 星' }))
    expect(onValueChange).toHaveBeenLastCalledWith(4)
    expect(screen.getByRole('radio', { name: '4 星' })).toHaveAttribute('aria-checked', 'true')

    // Clicking the selected star clears it when allowClear (default) is on.
    await user.click(screen.getByRole('radio', { name: '4 星' }))
    expect(onValueChange).toHaveBeenLastCalledWith(0)
    expect(screen.getByRole('radio', { name: '1 星' })).toHaveAttribute('tabindex', '0')
  })

  it('stays controlled and supports arrow / Home / End keyboard navigation with roving focus', () => {
    const onValueChange = vi.fn()
    const { rerender } = render(
      <Rating aria-label="满意度" value={3} max={4} allowClear={false} onValueChange={onValueChange} />,
    )
    const third = screen.getByRole('radio', { name: '3 星' })
    expect(third).toHaveAttribute('tabindex', '0')
    expect(screen.getByRole('radio', { name: '1 星' })).toHaveAttribute('tabindex', '-1')

    fireEvent.keyDown(third, { key: 'ArrowRight' })
    expect(onValueChange).toHaveBeenLastCalledWith(4)
    // Controlled: value does not change until the parent re-renders.
    expect(third).toHaveAttribute('aria-checked', 'true')

    rerender(<Rating aria-label="满意度" value={4} max={4} allowClear={false} onValueChange={onValueChange} />)
    const fourth = screen.getByRole('radio', { name: '4 星' })
    expect(fourth).toHaveFocus()
    fireEvent.keyDown(fourth, { key: 'Home' })
    expect(onValueChange).toHaveBeenLastCalledWith(1)
    fireEvent.keyDown(fourth, { key: 'End' })
    expect(onValueChange).toHaveBeenLastCalledWith(4)
    fireEvent.keyDown(fourth, { key: 'ArrowLeft' })
    expect(onValueChange).toHaveBeenLastCalledWith(3)

    fireEvent.click(fourth)
    expect(onValueChange).toHaveBeenLastCalledWith(4)
  })

  it('renders readOnly fractional scores as an image and forwards ref + native attributes', () => {
    const ref = createRef<HTMLDivElement>()
    const { container } = render(
      <Rating ref={ref} readOnly value={4.6} size="sm" data-testid="score" className="extra" />,
    )
    const img = screen.getByRole('img', { name: '评分 4.6 / 5' })
    expect(img).toBe(ref.current)
    expect(img).toHaveClass('vl-rating--readonly', 'vl-rating--sm', 'extra')
    expect(screen.getByTestId('score')).toBe(img)
    expect(screen.queryAllByRole('radio')).toHaveLength(0)

    const glyphs = container.querySelectorAll<HTMLElement>('.vl-rating__glyph')
    expect(glyphs[3].style.getPropertyValue('--vl-rating-fill')).toBe('100%')
    expect(parseFloat(glyphs[4].style.getPropertyValue('--vl-rating-fill'))).toBeCloseTo(60)
  })

  it('blocks interaction when disabled and uses custom item labels', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <Rating
        aria-label="评分"
        disabled
        defaultValue={1}
        getItemLabel={(score, max) => `${score} / ${max}`}
        onValueChange={onValueChange}
      />,
    )
    const group = screen.getByRole('radiogroup', { name: '评分' })
    expect(group).toHaveAttribute('aria-disabled', 'true')
    const star = screen.getByRole('radio', { name: '3 / 5' })
    expect(star).toBeDisabled()
    await user.click(star)
    expect(onValueChange).not.toHaveBeenCalled()
  })
})

import { render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { Skeleton } from './Skeleton'

describe('Skeleton', () => {
  it('renders text, circle, rect, and pill variants with sensible defaults and ref forwarding', () => {
    const ref = createRef<HTMLSpanElement>()
    const { rerender } = render(<Skeleton ref={ref} data-testid="sk" />)

    const el = screen.getByTestId('sk')
    expect(el).toBe(ref.current)
    expect(el).toHaveAttribute('aria-hidden', 'true')
    expect(el).toHaveClass('vl-skeleton', 'vl-skeleton--text')
    expect(el.style.width).toBe('100%')
    expect(el.style.height).toBe('13px')

    rerender(<Skeleton variant="circle" width={48} data-testid="sk" />)
    expect(el).toHaveClass('vl-skeleton--circle')
    expect(el.style.width).toBe('48px')
    expect(el.style.height).toBe('48px')

    rerender(<Skeleton circle width={32} data-testid="sk" />)
    expect(el).toHaveClass('vl-skeleton--circle')
    expect(el.style.height).toBe('32px')

    rerender(<Skeleton variant="rect" data-testid="sk" />)
    expect(el).toHaveClass('vl-skeleton--rect')
    expect(el.style.height).toBe('96px')

    rerender(<Skeleton variant="pill" animation="pulse" data-testid="sk" />)
    expect(el).toHaveClass('vl-skeleton--pill', 'vl-skeleton--pulse')
    expect(el.style.width).toBe('88px')
    expect(el.style.height).toBe('32px')
  })

  it('renders multi-line text stacks with a shorter trailing line and supports static animation', () => {
    render(<Skeleton lines={3} lineGap={12} animation="none" data-testid="sk-lines" />)

    const wrap = screen.getByTestId('sk-lines')
    expect(wrap).toHaveClass('vl-skeleton-lines')
    expect(wrap.style.gap).toBe('12px')

    const rows = Array.from(wrap.querySelectorAll<HTMLElement>('.vl-skeleton'))
    expect(rows).toHaveLength(3)
    expect(rows[0].style.width).toBe('100%')
    expect(rows[1].style.width).toBe('100%')
    expect(rows[2].style.width).toBe('68%')
    expect(rows[0]).toHaveClass('vl-skeleton--static')
  })
})

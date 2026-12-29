import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { VellenProvider } from '../../core/VellenProvider'
import { NavGroup, NavItem, SlidingNav } from './SlidingNav'
import { ThemeToggle } from './ThemeToggle'

describe('SlidingNav, NavGroup, NavItem & ThemeToggle', () => {
  it('renders SlidingNav with active pill and hover glide indicator, ignoring touch and disabled items', () => {
    const { container } = render(
      <SlidingNav pillVariant="raised" aria-label="主导航">
        <a href="#a" aria-current="page">
          首页
        </a>
        <a href="#b">组件</a>
        <button type="button" disabled>
          已禁用
        </button>
      </SlidingNav>,
    )

    const nav = screen.getByRole('navigation', { name: '主导航' })
    const links = Array.from(nav.querySelectorAll('a'))
    const disabledBtn = screen.getByRole('button', { name: '已禁用' })

    expect(container.querySelector('.vl-sliding-nav__pill--raised')).toBeInTheDocument()
    expect(container.querySelector('.vl-sliding-nav__hover')).toBeInTheDocument()

    vi.spyOn(nav, 'getBoundingClientRect').mockReturnValue({
      top: 0, bottom: 40, left: 0, right: 300, width: 300, height: 40, x: 0, y: 0, toJSON: () => ({}),
    })
    Object.defineProperty(nav, 'offsetWidth', { value: 300, configurable: true })
    Object.defineProperty(nav, 'offsetHeight', { value: 40, configurable: true })
    links.forEach((el, idx) => {
      vi.spyOn(el, 'getBoundingClientRect').mockReturnValue({
        top: 4, bottom: 36, left: idx * 80, right: idx * 80 + 72, width: 72, height: 32, x: idx * 80, y: 4, toJSON: () => ({}),
      })
    })

    // Touch pointer should not activate hover backdrop
    const touchOver = new MouseEvent('pointerover', { bubbles: true })
    Object.defineProperty(touchOver, 'pointerType', { value: 'touch' })
    fireEvent(links[1], touchOver)
    expect(nav).not.toHaveAttribute('data-hover')

    // Mouse hover glides to second link
    fireEvent.pointerOver(links[1], { pointerType: 'mouse' })
    expect(nav).toHaveAttribute('data-hover', 'true')
    expect(nav.style.getPropertyValue('--vl-nav-hx')).toBe('80px')
    expect(nav.style.getPropertyValue('--vl-nav-hw')).toBe('72px')

    // Hovering disabled item hides hover indicator
    fireEvent.pointerOver(disabledBtn, { pointerType: 'mouse' })
    expect(nav).not.toHaveAttribute('data-hover')

    // Leaving nav clears hover state
    fireEvent.pointerOver(links[0], { pointerType: 'mouse' })
    expect(nav).toHaveAttribute('data-hover', 'true')
    fireEvent.pointerLeave(nav)
    expect(nav).not.toHaveAttribute('data-hover')
  })

  it('supports NavGroup, NavItem links/buttons, badge, sub, disabled, and collapsed rail mode', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    const { rerender } = render(
      <SlidingNav aria-label="侧栏导航">
        <NavGroup label="工作区">
          <NavItem active badge="12" onClick={onSelect}>
            收件箱
          </NavItem>
          <NavItem sub href="#shared">
            与我共享
          </NavItem>
          <NavItem disabled onClick={onSelect}>
            回收站
          </NavItem>
        </NavGroup>
      </SlidingNav>,
    )

    expect(screen.getByRole('group', { name: '工作区' })).toBeInTheDocument()
    const inbox = screen.getByRole('button', { name: /收件箱/ })
    expect(inbox).toHaveAttribute('aria-current', 'page')
    expect(inbox).toHaveAttribute('data-has-badge', 'true')

    const shared = screen.getByRole('link', { name: '与我共享' })
    expect(shared).toHaveClass('vl-nav-item--sub')
    expect(shared).toHaveAttribute('href', '#shared')

    const trash = screen.getByRole('button', { name: '回收站' })
    expect(trash).toBeDisabled()
    await user.click(trash)
    expect(onSelect).not.toHaveBeenCalled()

    await user.click(inbox)
    expect(onSelect).toHaveBeenCalledTimes(1)

    rerender(
      <SlidingNav collapsed aria-label="侧栏导航">
        <NavGroup label="工作区">
          <NavItem active>收件箱</NavItem>
        </NavGroup>
      </SlidingNav>,
    )
    expect(screen.getByRole('navigation', { name: '侧栏导航' })).toHaveAttribute('data-collapsed', 'true')
    expect(screen.getByRole('button', { name: '收件箱' })).toHaveAttribute('title', '收件箱')
  })

  it('toggles light and dark themes via ThemeToggle', async () => {
    const user = userEvent.setup()
    render(
      <VellenProvider defaultTheme="qingxing" themeTransition={false}>
        <ThemeToggle />
      </VellenProvider>,
    )

    expect(document.documentElement).toHaveAttribute('data-vl-color-mode', 'light')
    await user.click(screen.getByRole('button', { name: '切换至深色模式' }))
    expect(document.documentElement).toHaveAttribute('data-vl-color-mode', 'dark')
    expect(document.documentElement).toHaveAttribute('data-vl-theme', 'wuye')

    await user.click(screen.getByRole('button', { name: '切换至浅色模式' }))
    expect(document.documentElement).toHaveAttribute('data-vl-color-mode', 'light')
    expect(document.documentElement).toHaveAttribute('data-vl-theme', 'qingxing')
  })
})

import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { VellenProvider } from '../../core/VellenProvider'
import { SlidingNav } from './SlidingNav'
import { ThemeToggle } from './ThemeToggle'

describe('SlidingNav & ThemeToggle', () => {
  it('renders SlidingNav with pill indicator and tracks aria-current', () => {
    const { container } = render(
      <SlidingNav aria-label="主导航">
        <a href="#a" aria-current="page">
          首页
        </a>
        <a href="#b">组件</a>
      </SlidingNav>,
    )

    expect(container.querySelector('.vl-sliding-nav__pill')).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: '主导航' })).toBeInTheDocument()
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

import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { VELLEN_THEMES } from './themes'
import { VellenProvider, useVellen } from './VellenProvider'

function Probe() {
  const { theme, colorMode, density, motion, setTheme, setDensity, setMotion } = useVellen()
  return (
    <div>
      <span data-testid="state">{`${theme}|${colorMode}|${density}|${motion}`}</span>
      <button type="button" onClick={() => setTheme('wuye')}>
        dark
      </button>
      <button type="button" onClick={() => setDensity('comfortable')}>
        comfortable
      </button>
      <button type="button" onClick={() => setMotion('reduced')}>
        reduced
      </button>
    </div>
  )
}

describe('VellenProvider', () => {
  afterEach(() => {
    try {
      window.localStorage?.clear?.()
    } catch {
      // ignore in environments without backed localStorage
    }
    document.documentElement.removeAttribute('data-vl-theme')
    document.documentElement.removeAttribute('data-vl-color-mode')
    document.documentElement.removeAttribute('data-vl-density')
    document.documentElement.removeAttribute('data-vl-motion')
  })

  it('defaults to comfortable density and qingxing light theme when unspecified', () => {
    render(
      <VellenProvider themeTransition={false}>
        <Probe />
      </VellenProvider>,
    )

    expect(screen.getByTestId('state')).toHaveTextContent('qingxing|light|comfortable|auto')
    expect(document.documentElement).toHaveAttribute('data-vl-density', 'comfortable')

    expect(VELLEN_THEMES).toHaveLength(16)
    for (const preset of VELLEN_THEMES) {
      expect(preset.swatches.bg.toLowerCase()).not.toBe(preset.swatches.surface.toLowerCase())
      if (preset.colorMode === 'light') {
        expect(preset.swatches.bg.toUpperCase()).not.toBe('#FFFFFF')
      }
    }
  })

  it('syncs data attributes to documentElement and infers dark mode for dark themes', async () => {
    const user = userEvent.setup()
    render(
      <VellenProvider defaultTheme="qingxing" defaultDensity="compact">
        <Probe />
      </VellenProvider>,
    )

    expect(screen.getByTestId('state')).toHaveTextContent('qingxing|light|compact|auto')
    expect(document.documentElement).toHaveAttribute('data-vl-theme', 'qingxing')
    expect(document.documentElement).toHaveAttribute('data-vl-color-mode', 'light')

    await user.click(screen.getByRole('button', { name: 'dark' }))
    expect(screen.getByTestId('state')).toHaveTextContent('wuye|dark|compact|auto')
    expect(document.documentElement).toHaveAttribute('data-vl-theme', 'wuye')
    expect(document.documentElement).toHaveAttribute('data-vl-color-mode', 'dark')

    await user.click(screen.getByRole('button', { name: 'comfortable' }))
    await user.click(screen.getByRole('button', { name: 'reduced' }))
    expect(document.documentElement).toHaveAttribute('data-vl-density', 'comfortable')
    expect(document.documentElement).toHaveAttribute('data-vl-motion', 'reduced')
  })
})

import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef } from 'react'
import { HotkeyInput, Kbd } from './Hotkey'

describe('Kbd & HotkeyInput', () => {
  it('renders formatted keycaps and records, cancels, and clears shortcuts', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    const ref = createRef<HTMLButtonElement>()

    render(
      <div>
        <Kbd keys={['⌘', 'K']} />
        <HotkeyInput ref={ref} defaultValue="Mod+K" onValueChange={onValueChange} aria-label="全局搜索快捷键" />
      </div>,
    )

    const btn = screen.getByRole('button', { name: '全局搜索快捷键' })
    expect(btn).toBe(ref.current)
    expect(btn).toHaveTextContent('⌘')
    expect(btn).toHaveTextContent('K')

    await user.click(btn)
    expect(btn).toHaveAttribute('data-recording', 'true')

    // Escape cancels without changing value
    fireEvent.keyDown(btn, { key: 'Escape' })
    expect(btn).not.toHaveAttribute('data-recording')
    expect(onValueChange).not.toHaveBeenCalled()

    // Record Shift+Meta+P
    await user.click(btn)
    fireEvent.keyDown(btn, { key: 'p', metaKey: true, shiftKey: true })
    expect(onValueChange).toHaveBeenLastCalledWith('Mod+Shift+P')

    // Clear with Backspace
    await user.click(btn)
    fireEvent.keyDown(btn, { key: 'Backspace' })
    expect(onValueChange).toHaveBeenLastCalledWith('')
  })
})

import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Tag } from './Tag'

describe('Tag', () => {
  it('isolates select and close buttons without nested interactive roles and prevents Enter/Space/click cross-talk', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    const onClose = vi.fn()

    const { container } = render(
      <Tag selected onSelect={onSelect} onClose={onClose} closeLabel="移除 React">
        React
      </Tag>,
    )

    // Zero nested interactive roles (no button inside button or role="button")
    expect(container.querySelectorAll('button button, [role="button"] button')).toHaveLength(0)

    const selectBtn = screen.getByRole('button', { name: 'React' })
    const closeBtn = screen.getByRole('button', { name: '移除 React' })
    expect(selectBtn).toHaveAttribute('aria-pressed', 'true')

    // Focus close button -> Enter triggers close ONLY
    closeBtn.focus()
    await user.keyboard('{Enter}')
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(onSelect).not.toHaveBeenCalled()

    // Focus close button -> Space triggers close ONLY
    await user.keyboard(' ')
    expect(onClose).toHaveBeenCalledTimes(2)
    expect(onSelect).not.toHaveBeenCalled()

    // Click close button -> triggers close ONLY
    await user.click(closeBtn)
    expect(onClose).toHaveBeenCalledTimes(3)
    expect(onSelect).not.toHaveBeenCalled()

    // Focus select button -> Enter, Space, and click trigger select ONLY
    selectBtn.focus()
    await user.keyboard('{Enter}')
    expect(onSelect).toHaveBeenCalledTimes(1)
    await user.keyboard(' ')
    expect(onSelect).toHaveBeenCalledTimes(2)
    await user.click(selectBtn)
    expect(onSelect).toHaveBeenCalledTimes(3)
    expect(onClose).toHaveBeenCalledTimes(3)
  })

  it('composes native onClick/onKeyDown with onSelect and respects preventDefault()', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    const onClick = vi.fn()
    const onKeyDown = vi.fn()

    const { rerender } = render(
      <Tag onSelect={onSelect} onClose={() => {}} onClick={onClick} onKeyDown={onKeyDown}>
        TypeScript
      </Tag>,
    )

    const selectBtn = screen.getByRole('button', { name: 'TypeScript' })
    await user.click(selectBtn)
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(onSelect).toHaveBeenCalledTimes(1)

    selectBtn.focus()
    await user.keyboard('{Enter}')
    expect(onKeyDown).toHaveBeenCalledTimes(1)
    expect(onSelect).toHaveBeenCalledTimes(2)

    // Respect preventDefault in native onClick and onKeyDown
    const blockedSelect = vi.fn()
    rerender(
      <Tag
        onSelect={blockedSelect}
        onClick={(e) => e.preventDefault()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') e.preventDefault()
        }}
      >
        TypeScript
      </Tag>,
    )

    const blockedBtn = screen.getByRole('button', { name: 'TypeScript' })
    await user.click(blockedBtn)
    blockedBtn.focus()
    await user.keyboard('{Enter}')
    await user.keyboard(' ')
    expect(blockedSelect).not.toHaveBeenCalled()
  })
})

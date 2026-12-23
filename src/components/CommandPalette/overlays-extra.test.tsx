import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Accordion } from '../Accordion/Accordion'
import { Drawer } from '../Drawer/Drawer'
import { DropdownMenu } from '../DropdownMenu/DropdownMenu'
import { CommandPalette } from './CommandPalette'

describe('Accordion, Drawer, DropdownMenu, CommandPalette', () => {
  it('toggles Accordion panels with single-open default', async () => {
    const user = userEvent.setup()
    render(
      <Accordion
        items={[
          { id: 'a', title: '第一项', content: '内容 A' },
          { id: 'b', title: '第二项', content: '内容 B' },
        ]}
      />,
    )

    const trigA = screen.getByRole('button', { name: '第一项' })
    const trigB = screen.getByRole('button', { name: '第二项' })
    expect(trigA).toHaveAttribute('aria-expanded', 'false')

    await user.click(trigA)
    expect(trigA).toHaveAttribute('aria-expanded', 'true')

    await user.click(trigB)
    expect(trigA).toHaveAttribute('aria-expanded', 'false')
    expect(trigB).toHaveAttribute('aria-expanded', 'true')
  })

  it('closes Drawer on Escape', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    render(
      <Drawer open onClose={onClose} title="详情抽屉">
        <p>抽屉内容</p>
      </Drawer>,
    )

    expect(screen.getByRole('dialog', { name: '详情抽屉' })).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('opens DropdownMenu and executes item with keyboard', async () => {
    const user = userEvent.setup()
    const onRename = vi.fn()
    const onDelete = vi.fn()
    render(
      <DropdownMenu
        trigger={<button type="button">更多操作</button>}
        items={[
          { id: 'rename', label: '重命名', onSelect: onRename },
          { kind: 'separator' },
          { id: 'delete', label: '删除', danger: true, onSelect: onDelete },
        ]}
      />,
    )

    await user.click(screen.getByRole('button', { name: '更多操作' }))
    expect(screen.getByRole('menu')).toBeInTheDocument()
    await user.click(screen.getByRole('menuitem', { name: '删除' }))
    expect(onDelete).toHaveBeenCalledTimes(1)
    expect(onRename).not.toHaveBeenCalled()
  })

  it('filters and runs commands in CommandPalette with keyboard', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    const onRunTheme = vi.fn()
    render(
      <CommandPalette
        open
        onClose={onClose}
        commands={[
          { id: 'a', label: '打开组件总览', group: '导航', onSelect: vi.fn() },
          { id: 'b', label: '切换深色主题', group: '偏好', onSelect: onRunTheme },
        ]}
      />,
    )

    const input = screen.getByRole('combobox')
    await user.type(input, '深色{Enter}')
    expect(onRunTheme).toHaveBeenCalledTimes(1)
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})

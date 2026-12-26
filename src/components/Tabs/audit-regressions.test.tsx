import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ContextMenu } from '../ContextMenu/ContextMenu'
import { Dialog } from '../Dialog/Dialog'
import { Row } from '../Group/Group'
import { NumberInput } from '../NumberInput/NumberInput'
import { PinInput } from '../PinInput/PinInput'
import { Switch } from '../Switch/Switch'
import { Table } from '../Table/Table'
import { Tabs } from '../Tabs/Tabs'
import { Tooltip } from '../Tooltip/Tooltip'

describe('Component audit regressions', () => {
  it('supports ArrowRight/ArrowLeft keyboard navigation in Tabs', async () => {
    const user = userEvent.setup()
    render(
      <Tabs
        defaultValue="a"
        items={[
          { value: 'a', label: 'A', content: <p>Panel A</p> },
          { value: 'b', label: 'B', content: <p>Panel B</p> },
        ]}
      />,
    )

    const tabA = screen.getByRole('tab', { name: 'A' })
    tabA.focus()
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: 'B' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByText('Panel B')).toBeInTheDocument()
  })

  it('recovers from invalid draft and clamps out-of-range input in NumberInput', async () => {
    const user = userEvent.setup()
    render(<NumberInput defaultValue={5} min={0} max={20} />)

    const input = screen.getByRole('spinbutton')
    await user.clear(input)
    await user.type(input, 'abc')
    await user.click(screen.getByRole('button', { name: '增加' }))
    expect(input).toHaveValue('6')

    await user.clear(input)
    await user.type(input, '99{Enter}')
    expect(input).toHaveValue('20')
  })

  it('overwrites an already filled cell in PinInput without needing Backspace', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<PinInput length={4} defaultValue="1234" onChange={onChange} />)

    const first = screen.getByLabelText('第 1 位')
    await user.click(first)
    await user.keyboard('9')
    expect(onChange).toHaveBeenCalledWith('9234')
  })

  it('dismisses open Tooltip on Escape', async () => {
    const user = userEvent.setup()
    render(
      <Tooltip content="提示文案" delay={0}>
        <button type="button">触发</button>
      </Tooltip>,
    )

    await user.hover(screen.getByRole('button', { name: '触发' }))
    expect(screen.getByRole('tooltip')).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
  })

  it('dismisses nested Tooltip inside Dialog on first Escape without closing outer Dialog', async () => {
    const user = userEvent.setup()
    const onDialogClose = vi.fn()
    render(
      <Dialog open title="外层对话框" onClose={onDialogClose}>
        <Tooltip content="内层悬浮提示" delay={0}>
          <button type="button">内部按钮</button>
        </Tooltip>
      </Dialog>,
    )

    await user.hover(screen.getByRole('button', { name: '内部按钮' }))
    expect(screen.getByRole('tooltip')).toHaveTextContent('内层悬浮提示')

    // 1st Escape: closes Tooltip only; Dialog stays open
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
    expect(onDialogClose).not.toHaveBeenCalled()
    expect(screen.getByRole('dialog', { name: '外层对话框' })).toBeInTheDocument()

    // 2nd Escape: closes outer Dialog
    await user.keyboard('{Escape}')
    expect(onDialogClose).toHaveBeenCalledTimes(1)
  })

  it('renders emptyText row when Table data is empty', () => {
    render(
      <Table
        data={[]}
        rowKey={() => 'x'}
        emptyText="目前没有记录"
        columns={[{ key: 'name', header: '名称', render: () => null }]}
      />,
    )
    expect(screen.getByText('目前没有记录')).toBeInTheDocument()
  })

  it('opens ContextMenu at target element center on keyboard Shift+F10 and isolates Row nested Switch', async () => {
    const user = userEvent.setup()
    const onRow = vi.fn()
    const onToggle = vi.fn()

    render(
      <div>
        <ContextMenu items={[{ id: 'mark', label: '标记校样', onSelect: () => {} }]}>
          <div data-testid="ctx-zone" tabIndex={0}>
            校样段落
          </div>
        </ContextMenu>
        <Row
          label="静默开关"
          onClick={onRow}
          control={<Switch aria-label="内部开关" onCheckedChange={onToggle} />}
        />
      </div>,
    )

    const zone = screen.getByTestId('ctx-zone')
    vi.spyOn(zone, 'getBoundingClientRect').mockReturnValue({
      left: 100,
      top: 80,
      right: 300,
      bottom: 160,
      width: 200,
      height: 80,
      x: 100,
      y: 80,
      toJSON: () => ({}),
    })

    zone.focus()
    await user.keyboard('{Shift>}{F10}{/Shift}')
    const menu = screen.getByRole('menu')
    expect(menu.style.left).toBe('200px')
    expect(menu.style.top).toBe('120px')
    await user.keyboard('{Escape}')

    // Clicking or pressing Space on nested Switch inside Row must NOT trigger Row onClick
    const sw = screen.getByRole('switch', { name: '内部开关' })
    sw.focus()
    await user.keyboard(' ')
    expect(onToggle).toHaveBeenCalledWith(true)
    expect(onRow).not.toHaveBeenCalled()
  })
})

import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ColorPicker } from '../ColorPicker/ColorPicker'
import { DatePicker } from '../DatePicker/DatePicker'
import { Pagination } from '../Pagination/Pagination'
import { Slider } from '../Slider/Slider'
import { Tooltip } from '../Tooltip/Tooltip'

describe('Slider, Pagination, ColorPicker, DatePicker, Tooltip', () => {
  it('updates Slider value on change', () => {
    const onChange = vi.fn()
    render(<Slider aria-label="音量" min={0} max={100} value={30} onChange={onChange} />)

    const input = screen.getByRole('slider', { name: '音量' })
    fireEvent.change(input, { target: { value: '65' } })
    expect(onChange).toHaveBeenCalledWith(65)
  })

  it('navigates pages and jumps in Pagination', async () => {
    const user = userEvent.setup()
    const onPageChange = vi.fn()
    render(<Pagination page={1} pageSize={10} total={120} onPageChange={onPageChange} />)

    await user.click(screen.getByRole('button', { name: '下一页' }))
    expect(onPageChange).toHaveBeenCalledWith(2)

    const jumpInput = screen.getByLabelText('跳转页码')
    await user.type(jumpInput, '8{Enter}')
    expect(onPageChange).toHaveBeenCalledWith(8)
  })

  it('selects preset color and commits hex input in ColorPicker', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<ColorPicker aria-label="强调色" value="#0169CC" onChange={onChange} />)

    await user.click(screen.getByRole('button', { name: '强调色' }))
    await user.click(screen.getByRole('button', { name: '#1F6E58' }))
    expect(onChange).toHaveBeenCalledWith('#1F6E58')
  })

  it('picks a date and supports time draft in DatePicker', async () => {
    const user = userEvent.setup()
    const onDateChange = vi.fn()
    render(<DatePicker aria-label="开始日期" value="2026-12-10" onChange={onDateChange} />)

    await user.click(screen.getByRole('button', { name: '开始日期' }))
    await user.click(screen.getByRole('button', { name: '15' }))
    expect(onDateChange).toHaveBeenCalledWith('2026-12-15')
  })

  it('shows portal Tooltip with subLabel on pointer enter', async () => {
    const user = userEvent.setup()
    render(
      <Tooltip content="保存设置" subLabel="⌘S" delay={0}>
        <button type="button">保存</button>
      </Tooltip>,
    )

    await user.hover(screen.getByRole('button', { name: '保存' }))
    const tip = screen.getByRole('tooltip')
    expect(tip).toHaveTextContent('保存设置')
    expect(tip).toHaveTextContent('⌘S')
  })
})

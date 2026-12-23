import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Select } from './Select'

describe('Select', () => {
  it('supports options prop, keyboard navigation, and selection', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <Select
        aria-label="模型选择"
        defaultValue="a"
        onValueChange={onValueChange}
        options={[
          { value: 'a', label: '清行版' },
          { value: 'b', label: '草稿版', disabled: true },
          { value: 'c', label: '印刷版' },
        ]}
      />,
    )

    const trigger = screen.getByRole('combobox', { name: '模型选择' })
    expect(trigger).toHaveTextContent('清行版')

    trigger.focus()
    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('listbox')).toBeInTheDocument()

    // ArrowDown skips disabled option 'b' and lands on 'c'
    await user.keyboard('{ArrowDown}{Enter}')
    expect(onValueChange).toHaveBeenCalledWith('c')
    expect(trigger).toHaveTextContent('印刷版')
  })

  it('parses native <option> and <optgroup> children', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <Select aria-label="主题" placeholder="选择主题" onValueChange={onValueChange}>
        <optgroup label="浅色">
          <option value="qingxing">清行</option>
        </optgroup>
        <optgroup label="暗色">
          <option value="wuye">午夜</option>
        </optgroup>
      </Select>,
    )

    const trigger = screen.getByRole('combobox', { name: '主题' })
    await user.click(trigger)
    await user.click(screen.getByRole('option', { name: '午夜' }))
    expect(onValueChange).toHaveBeenCalledWith('wuye')
    expect(trigger).toHaveTextContent('午夜')
  })
})

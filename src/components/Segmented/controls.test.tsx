import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Segmented } from './Segmented'
import { Switch } from '../Switch/Switch'
import { Checkbox, RadioGroup } from '../Selection/Selection'
import { Tabs } from '../Tabs/Tabs'

describe('Segmented, Switch, Selection, Tabs', () => {
  it('navigates Segmented via click and arrow keys', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <Segmented
        aria-label="视图"
        defaultValue="a"
        onChange={onChange}
        options={[
          { value: 'a', label: '概览' },
          { value: 'b', label: '明细' },
          { value: 'c', label: '日志' },
        ]}
      />,
    )

    const first = screen.getByRole('radio', { name: '概览' })
    first.focus()
    await user.keyboard('{ArrowRight}')
    expect(onChange).toHaveBeenCalledWith('b')
    expect(screen.getByRole('radio', { name: '明细' })).toHaveAttribute('aria-checked', 'true')
  })

  it('toggles Switch and Checkbox/RadioGroup cleanly', async () => {
    const user = userEvent.setup()
    const onSwitch = vi.fn()
    const onCheck = vi.fn()
    const onRadio = vi.fn()
    render(
      <div>
        <Switch aria-label="自动保存" onCheckedChange={onSwitch} />
        <Checkbox label="记住选择" onCheckedChange={onCheck} />
        <RadioGroup
          aria-label="引擎"
          defaultValue="fast"
          onValueChange={onRadio}
          options={[
            { value: 'fast', label: '快速模式' },
            { value: 'deep', label: '深度模式' },
          ]}
        />
      </div>,
    )

    await user.click(screen.getByRole('switch', { name: '自动保存' }))
    expect(onSwitch).toHaveBeenCalledWith(true)

    await user.click(screen.getByLabelText('记住选择'))
    expect(onCheck).toHaveBeenCalledWith(true)

    await user.click(screen.getByLabelText('深度模式'))
    expect(onRadio).toHaveBeenCalledWith('deep')
  })

  it('switches Tabs panels', async () => {
    const user = userEvent.setup()
    render(
      <Tabs
        defaultValue="one"
        items={[
          { value: 'one', label: '基础', content: <p>基础内容</p> },
          { value: 'two', label: '高级', content: <p>高级内容</p> },
        ]}
      />,
    )

    expect(screen.getByText('基础内容')).toBeInTheDocument()
    await user.click(screen.getByRole('tab', { name: '高级' }))
    expect(screen.getByText('高级内容')).toBeInTheDocument()
  })
})

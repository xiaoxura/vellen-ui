import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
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

  it('supports clearable, error state, leading slot, and option description', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <Select
        aria-label="部署区域"
        defaultValue="hk"
        clearable
        error
        leading={<span>🌏</span>}
        placeholder="选择区域"
        onValueChange={onValueChange}
        options={[
          { value: 'hk', label: '香港可用区', description: '低延迟 BGP 边缘节点' },
          { value: 'sg', label: '新加坡可用区', description: '东南亚主干节点' },
        ]}
      />,
    )

    const trigger = screen.getByRole('combobox', { name: '部署区域' })
    expect(trigger).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByText('🌏')).toBeInTheDocument()

    await user.click(trigger)
    expect(screen.getByText('低延迟 BGP 边缘节点')).toBeInTheDocument()
    await user.keyboard('{Escape}')

    await user.click(screen.getByRole('button', { name: '清空' }))
    expect(onValueChange).toHaveBeenCalledWith('')
    expect(trigger).toHaveTextContent('选择区域')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('renders a synchronized hidden input for FormData when name is provided and omits it when name is empty', async () => {
    const user = userEvent.setup()

    function FormHarness({ disabled = false }: { disabled?: boolean }) {
      const [controlledEnv, setControlledEnv] = useState('prod')
      return (
        <form data-testid="select-form">
          <Select
            aria-label="无名称"
            defaultValue="x"
            options={[{ value: 'x', label: 'X' }]}
          />
          <Select
            aria-label="所属大区"
            name="region"
            defaultValue="cn"
            clearable
            disabled={disabled}
            options={[
              { value: 'cn', label: 'China' },
              { value: 'us', label: 'United States' },
            ]}
          />
          <Select
            aria-label="运行环境"
            name="env"
            value={controlledEnv}
            onValueChange={setControlledEnv}
            options={[
              { value: 'prod', label: '生产' },
              { value: 'stage', label: '预发' },
            ]}
          />
        </form>
      )
    }

    const { rerender } = render(<FormHarness />)
    const form = screen.getByTestId('select-form') as HTMLFormElement

    // Only the 2 named Selects emit hidden inputs (the unnamed Select emits 0 inputs)
    expect(form.querySelectorAll('input[type="hidden"]')).toHaveLength(2)
    expect(screen.getByRole('combobox', { name: '所属大区' })).toHaveTextContent('China')
    expect(new FormData(form).get('region')).toBe('cn')
    expect(new FormData(form).get('env')).toBe('prod')

    // Uncontrolled update + Controlled update
    await user.click(screen.getByRole('combobox', { name: '所属大区' }))
    await user.click(screen.getByRole('option', { name: 'United States' }))
    await user.click(screen.getByRole('combobox', { name: '运行环境' }))
    await user.click(screen.getByRole('option', { name: '预发' }))
    expect(new FormData(form).get('region')).toBe('us')
    expect(new FormData(form).get('env')).toBe('stage')

    // Clearable resets FormData value to empty string
    const regionTrigger = screen.getByRole('combobox', { name: '所属大区' })
    regionTrigger.focus()
    await user.keyboard('{Backspace}')
    expect(new FormData(form).get('region')).toBe('')

    // Disabled Select disables hidden input so FormData excludes it per HTML form spec
    rerender(<FormHarness disabled />)
    expect(new FormData(form).has('region')).toBe(false)
    expect(new FormData(form).get('env')).toBe('stage')
  })
})

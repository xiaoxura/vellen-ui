import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Checkbox, RadioGroup } from './Selection'

describe('Checkbox & RadioGroup', () => {
  it('syncs native indeterminate property and aria-checked="mixed" on Checkbox', async () => {
    const user = userEvent.setup()
    const onCheckedChange = vi.fn()
    const { rerender } = render(
      <Checkbox label="部分选中" indeterminate checked={false} onCheckedChange={onCheckedChange} />,
    )

    const checkbox = screen.getByRole('checkbox', { name: '部分选中' }) as HTMLInputElement
    expect(checkbox.indeterminate).toBe(true)
    expect(checkbox).toHaveAttribute('aria-checked', 'mixed')

    await user.click(checkbox)
    expect(onCheckedChange).toHaveBeenCalledWith(true)

    rerender(<Checkbox label="部分选中" indeterminate={false} checked />)
    expect(checkbox.indeterminate).toBe(false)
    expect(checkbox.checked).toBe(true)
  })

  it('supports RadioGroup card variant and group-level disabled state', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    const { rerender } = render(
      <RadioGroup
        aria-label="密度档位"
        variant="card"
        defaultValue="compact"
        onValueChange={onValueChange}
        options={[
          { value: 'compact', label: '紧凑', description: '36px 基准高度' },
          { value: 'comfortable', label: '舒展', description: '42px 基准高度' },
        ]}
      />,
    )

    const group = screen.getByRole('radiogroup', { name: '密度档位' })
    expect(group).toHaveClass('vl-radio-group--card')

    await user.click(screen.getByRole('radio', { name: /舒展/ }))
    expect(onValueChange).toHaveBeenCalledWith('comfortable')

    rerender(
      <RadioGroup
        aria-label="密度档位"
        variant="card"
        disabled
        value="comfortable"
        onValueChange={onValueChange}
        options={[
          { value: 'compact', label: '紧凑' },
          { value: 'comfortable', label: '舒展' },
        ]}
      />,
    )
    expect(screen.getByRole('radio', { name: '紧凑' })).toBeDisabled()
  })
})

import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Field } from '../Field/Field'
import { Combobox } from './Combobox'

describe('Combobox', () => {
  it('links id with Field label, renders grouped options with descriptions, and supports maxTagCount & clearable', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <Field label="关联话题" htmlFor="topic-combo" error="至少保留一项">
        <Combobox
          id="topic-combo"
          multiple
          clearable
          error
          maxTagCount={2}
          defaultValue={['tokens', 'layer', 'spring']}
          onValueChange={onValueChange}
          options={[
            { value: 'tokens', label: '语义令牌', group: '样式', description: 'color-mix 派生' },
            { value: 'layer', label: '@layer 级联', group: '样式', description: '零冲突覆盖' },
            { value: 'spring', label: '物理弹簧', group: '动效', description: 'CSS linear()' },
          ]}
        />
      </Field>,
    )

    // maxTagCount=2 collapses 3 selected values into 2 chips + "+1"
    expect(screen.getByText('+1')).toBeInTheDocument()

    const input = screen.getByRole('combobox')
    expect(input).toHaveAttribute('aria-invalid', 'true')

    // Clicking Field label focuses input and opens grouped listbox
    await user.click(screen.getByText('关联话题'))
    expect(screen.getByRole('group', { name: '样式' })).toBeInTheDocument()
    expect(screen.getByText('color-mix 派生')).toBeInTheDocument()

    // Clear all tags
    await user.click(screen.getByRole('button', { name: '清空' }))
    expect(onValueChange).toHaveBeenLastCalledWith([])
  })
})

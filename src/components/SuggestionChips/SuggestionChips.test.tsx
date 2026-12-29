import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef } from 'react'
import { SuggestionChips } from './SuggestionChips'

describe('SuggestionChips', () => {
  it('renders string and object suggestions, invokes onSelect with resolved prompt, and respects disabled', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    const ref = createRef<HTMLDivElement>()

    render(
      <SuggestionChips
        ref={ref}
        aria-label="快捷提问"
        layout="grid"
        items={[
          '对比浅色与深色对比度',
          {
            id: 'theme',
            label: '生成一套暖纸主题',
            description: '只覆盖 6 个核心 CSS 变量',
            prompt: '请帮我基于暖纸色板生成 6 个 --vl-* 变量',
          },
          { label: '已禁用建议', disabled: true },
        ]}
        onSelect={onSelect}
      />,
    )

    const group = screen.getByRole('group', { name: '快捷提问' })
    expect(group).toBe(ref.current)
    expect(group).toHaveClass('vl-suggestions--grid')

    await user.click(screen.getByRole('button', { name: '对比浅色与深色对比度' }))
    expect(onSelect).toHaveBeenLastCalledWith('对比浅色与深色对比度', {
      label: '对比浅色与深色对比度',
    })

    await user.click(screen.getByRole('button', { name: /生成一套暖纸主题/ }))
    expect(onSelect).toHaveBeenLastCalledWith(
      '请帮我基于暖纸色板生成 6 个 --vl-* 变量',
      expect.objectContaining({ id: 'theme', label: '生成一套暖纸主题' }),
    )

    const disabledBtn = screen.getByRole('button', { name: '已禁用建议' })
    expect(disabledBtn).toBeDisabled()
    await user.click(disabledBtn)
    expect(onSelect).toHaveBeenCalledTimes(2)
  })
})

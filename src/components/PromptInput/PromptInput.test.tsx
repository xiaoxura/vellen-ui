import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef } from 'react'
import { PromptInput } from './PromptInput'

describe('PromptInput', () => {
  it('supports uncontrolled typing, Enter submit, Shift+Enter newline, and forwards textarea ref', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    const ref = createRef<HTMLTextAreaElement>()

    render(<PromptInput ref={ref} onSubmit={onSubmit} maxLength={120} />)

    const textarea = screen.getByRole('textbox', { name: '提示词输入' })
    expect(textarea).toBe(ref.current)

    const sendBtn = screen.getByRole('button', { name: '发送' })
    expect(sendBtn).toBeDisabled()

    await user.type(textarea, '帮我总结规范')
    expect(sendBtn).toBeEnabled()
    expect(screen.getByText('6/120')).toBeInTheDocument()

    await user.keyboard('{Shift>}{Enter}{/Shift}补充一行')
    expect(onSubmit).not.toHaveBeenCalled()
    expect((textarea as HTMLTextAreaElement).value).toContain('\n补充一行')

    await user.keyboard('{Enter}')
    expect(onSubmit).toHaveBeenCalledWith('帮我总结规范\n补充一行')
    expect((textarea as HTMLTextAreaElement).value).toBe('')
  })

  it('supports controlled value, loading stop button, and disabled state', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    const onStop = vi.fn()
    const onSubmit = vi.fn()

    const { rerender } = render(
      <PromptInput
        value="分析组件架构"
        onValueChange={onValueChange}
        onSubmit={onSubmit}
        loading
        onStop={onStop}
      />,
    )

    const stopBtn = screen.getByRole('button', { name: '停止生成' })
    await user.click(stopBtn)
    expect(onStop).toHaveBeenCalledTimes(1)

    // Controlled update
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '新内容' } })
    expect(onValueChange).toHaveBeenCalledWith('新内容')

    rerender(<PromptInput value="禁用中" disabled onSubmit={onSubmit} />)
    expect(screen.getByRole('textbox')).toBeDisabled()
    expect(screen.getByRole('button', { name: '发送' })).toBeDisabled()
  })
})

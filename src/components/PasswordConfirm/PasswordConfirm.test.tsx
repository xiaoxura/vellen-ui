import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef } from 'react'
import { PasswordConfirm, type PasswordConfirmState } from './PasswordConfirm'

describe('PasswordConfirm', () => {
  it('pinpoints exact mismatching character column, toggles Compare/Hide, and auto-hides on match', async () => {
    const user = userEvent.setup()
    const states: PasswordConfirmState[] = []
    const { container } = render(
      <PasswordConfirm
        minLength={8}
        onValueChange={(_pw, _cf, st) => states.push(st)}
      />,
    )

    const pwInput = screen.getByLabelText('密码') as HTMLInputElement
    const cfInput = screen.getByLabelText('确认密码') as HTMLInputElement

    expect(screen.getByRole('status')).toHaveTextContent('再输入一次以确认一致')

    // Too short while typing password < minLength
    await user.type(pwInput, 'vell')
    expect(screen.getByRole('status')).toHaveTextContent('至少需要 8 位字符')

    await user.type(pwInput, 'en-studio-42')
    expect(screen.getByRole('status')).toHaveTextContent('再输入一次以确认一致')

    // Type confirm with a typo at character 10 (0-based index 9: 'u' -> 'o')
    await user.type(cfInput, 'vellen-stodio-42')
    expect(screen.getByRole('status')).toHaveTextContent('第 10 位字符不一致')
    expect(pwInput).toHaveAttribute('aria-invalid', 'true')
    expect(cfInput).toHaveAttribute('aria-invalid', 'true')

    const beam = container.querySelector('.vl-pwc__beam') as HTMLElement
    expect(beam).toHaveAttribute('data-visible', 'true')
    expect(beam.style.getPropertyValue('--vl-pwc-beam-col')).toBe('9')

    // Click Compare -> reveals both inputs simultaneously
    const compareBtn = screen.getByRole('button', { name: '对比' })
    await user.click(compareBtn)
    expect(pwInput.type).toBe('text')
    expect(cfInput.type).toBe('text')
    expect(screen.getByRole('button', { name: '隐藏' })).toHaveAttribute('aria-pressed', 'true')

    // Fix character 10 -> matches, triggers green wave, and auto-hides plaintext
    fireEvent.change(cfInput, { target: { value: 'vellen-studio-42' } })
    expect(screen.getByRole('status')).toHaveTextContent('密码一致')
    expect(beam).not.toHaveAttribute('data-visible')
    expect(pwInput.type).toBe('password')
    expect(cfInput.type).toBe('password')
    expect(states.at(-1)?.valid).toBe(true)
    expect(states.at(-1)?.status).toBe('match')
  })

  it('reports missing or extra character positions on blur and handles controlled mode', async () => {
    const user = userEvent.setup()
    const { rerender } = render(
      <PasswordConfirm value="alpha-beta-12" confirmValue="alpha-beta" />,
    )

    const cfInput = screen.getByLabelText('确认密码')
    fireEvent.focus(cfInput)
    fireEvent.blur(cfInput)
    expect(screen.getByRole('status')).toHaveTextContent('第 11 位起缺少字符')

    rerender(<PasswordConfirm value="alpha-beta" confirmValue="alpha-beta-99" />)
    expect(screen.getByRole('status')).toHaveTextContent('第 11 位多出字符')

    // Individual eye toggles work independently
    const showPw = screen.getByRole('button', { name: '显示密码' })
    await user.click(showPw)
    expect((screen.getByLabelText('密码') as HTMLInputElement).type).toBe('text')
    expect((screen.getByLabelText('确认密码') as HTMLInputElement).type).toBe('password')
  })

  it('forwards ref, respects disabled state, and supports custom status formatter', () => {
    const ref = createRef<HTMLDivElement>()
    render(
      <PasswordConfirm
        ref={ref}
        disabled
        defaultValue="secret-1234"
        defaultConfirmValue="secret-1235"
        formatStatus={(st) => `CUSTOM:${st.status}:${st.mismatchIndex}`}
      />,
    )

    expect(ref.current).toBeInstanceOf(HTMLDivElement)
    expect(screen.getByLabelText('密码')).toBeDisabled()
    expect(screen.getByLabelText('确认密码')).toBeDisabled()
    expect(screen.getByRole('button', { name: '显示密码' })).toBeDisabled()
    expect(screen.getByRole('status')).toHaveTextContent('CUSTOM:mismatch:10')
  })

  it('places caret at clicked character index when track has real layout width', () => {
    const { container } = render(
      <PasswordConfirm
        defaultValue="vellen-studio-42"
        defaultConfirmValue="vellen-stodio-42"
      />,
    )

    const confirmSlot = container.querySelector('.vl-pwc__slot--bottom') as HTMLElement
    const confirmTrack = confirmSlot.querySelector('.vl-pwc__track') as HTMLElement
    const confirmInput = screen.getByLabelText('确认密码') as HTMLInputElement

    vi.spyOn(confirmTrack, 'getBoundingClientRect').mockReturnValue({
      left: 100,
      top: 50,
      width: 280,
      height: 26,
      right: 380,
      bottom: 76,
      x: 100,
      y: 50,
      toJSON: () => ({}),
    })

    // Click around column 10 (10 * 18px = 180px from left = 280px clientX)
    fireEvent(
      confirmSlot,
      new MouseEvent('pointerdown', {
        bubbles: true,
        cancelable: true,
        clientX: 100 + 10 * 18,
        clientY: 60,
      }),
    )
    expect(confirmInput.selectionStart).toBe(10)
    expect(confirmInput.selectionEnd).toBe(10)
  })
})

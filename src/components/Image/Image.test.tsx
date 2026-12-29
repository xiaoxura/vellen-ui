import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef } from 'react'
import { Image } from './Image'

describe('Image', () => {
  it('opens Lightbox on preview click, toggles zoom, closes on Escape, and handles error fallback', async () => {
    const user = userEvent.setup()
    const ref = createRef<HTMLImageElement>()

    const { rerender } = render(
      <Image
        ref={ref}
        src="https://example.com/photo.png"
        alt="窗边台灯"
        preview
        caption="清晨自然光拍摄"
      />,
    )

    const img = screen.getByRole('img', { name: '窗边台灯' })
    expect(img).toBe(ref.current)

    await user.click(screen.getByRole('button', { name: '放大查看 窗边台灯' }))
    const dialog = screen.getByRole('dialog', { name: '窗边台灯' })
    expect(dialog).toBeInTheDocument()
    expect(screen.getByText('清晨自然光拍摄')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '放大查看' }))
    expect(screen.getByRole('button', { name: '还原 100%' })).toBeInTheDocument()

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).toBeNull()

    rerender(<Image src="https://example.com/broken.png" alt="损坏图片" preview />)
    fireEvent.error(screen.getByRole('img', { name: '损坏图片' }))
    expect(screen.getByText('图片加载失败')).toBeInTheDocument()
  })
})

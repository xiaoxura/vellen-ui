import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef } from 'react'
import { Tree, type TreeNode } from './Tree'

const NODES: TreeNode[] = [
  {
    id: 'src',
    label: 'src',
    children: [
      { id: 'tokens', label: 'tokens.css' },
      { id: 'locked', label: 'locked.css', disabled: true },
    ],
  },
  { id: 'readme', label: 'README.md' },
]

describe('Tree', () => {
  it('expands/collapses branches, selects items, and supports keyboard arrow navigation', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    const ref = createRef<HTMLDivElement>()

    render(<Tree ref={ref} nodes={NODES} aria-label="文件树" onSelect={onSelect} />)

    const tree = screen.getByRole('tree', { name: '文件树' })
    expect(tree).toBe(ref.current)

    const srcItem = screen.getByRole('treeitem', { name: 'src' })
    expect(srcItem).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('treeitem', { name: 'tokens.css' })).toBeNull()

    await user.click(srcItem)
    expect(srcItem).toHaveAttribute('aria-expanded', 'true')
    expect(onSelect).toHaveBeenLastCalledWith('src', expect.objectContaining({ id: 'src' }))

    const tokensItem = screen.getByRole('treeitem', { name: 'tokens.css' })
    fireEvent.keyDown(srcItem, { key: 'ArrowDown' })
    expect(tokensItem).toHaveFocus()
    fireEvent.keyDown(tokensItem, { key: 'Enter' })
    expect(onSelect).toHaveBeenLastCalledWith('tokens', expect.objectContaining({ id: 'tokens' }))

    // Disabled node does not select
    await user.click(screen.getByRole('treeitem', { name: 'locked.css' }))
    expect(onSelect).toHaveBeenCalledTimes(2)

    // ArrowLeft moves back to parent and collapses it
    fireEvent.keyDown(tokensItem, { key: 'ArrowLeft' })
    expect(srcItem).toHaveFocus()
    fireEvent.keyDown(srcItem, { key: 'ArrowLeft' })
    expect(srcItem).toHaveAttribute('aria-expanded', 'false')
  })
})

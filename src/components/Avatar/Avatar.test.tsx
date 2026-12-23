import { render, screen } from '@testing-library/react'
import { Avatar, getAvatarInitials } from './Avatar'

describe('Avatar', () => {
  it('derives crisp initials for CJK, Latin, and counter labels without wrapping', () => {
    expect(getAvatarInitials('林知微')).toBe('林')
    expect(getAvatarInitials('Alice Chen')).toBe('AC')
    expect(getAvatarInitials('+9')).toBe('+9')

    render(<Avatar name="林知微" size="sm" />)
    expect(screen.getByRole('img', { name: '林知微' })).toHaveTextContent('林')
  })
})

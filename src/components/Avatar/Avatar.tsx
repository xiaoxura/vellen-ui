import React, { useEffect, useState } from 'react'
import { cx } from '../../core/cx'

export type AvatarSize = 'sm' | 'md' | 'lg' | 'xl'

export interface AvatarProps extends React.HTMLAttributes<HTMLSpanElement> {
  name: string
  src?: string
  size?: AvatarSize
}

const CJK_RE = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af]/

export function getAvatarInitials(name: string): string {
  const clean = name.trim()
  if (!clean) return '?'
  if (/^[+-]?\d+$/.test(clean)) return clean.slice(0, 4)
  if (CJK_RE.test(clean)) {
    const chars = Array.from(clean.replace(/\s+/g, ''))
    return chars[0] ?? '?'
  }
  const parts = clean.split(/\s+/)
  if (parts.length >= 2) {
    return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase()
  }
  return clean.slice(0, 2).toUpperCase()
}

export const Avatar = React.forwardRef<HTMLSpanElement, AvatarProps>(
  ({ name, src, size = 'md', className, ...props }, ref) => {
    const [imgFailed, setImgFailed] = useState(false)

    useEffect(() => {
      setImgFailed(false)
    }, [src])

    const showImg = Boolean(src && !imgFailed)

    return (
      <span
        ref={ref}
        role="img"
        aria-label={name}
        className={cx('vl-avatar', `vl-avatar--${size}`, className)}
        {...props}
      >
      {showImg ? (
        <img
          src={src}
          alt={name}
          className="vl-avatar__img"
          onError={() => setImgFailed(true)}
        />
      ) : (
        <span className="vl-avatar__initials">{getAvatarInitials(name)}</span>
      )}
    </span>
  )
  },
)
Avatar.displayName = 'Avatar'

export interface AvatarGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  /** 超出数量时自动截断并在末尾追加 +N 计数头像 */
  max?: number
  /** 统一设置组内未显式指定尺寸的 Avatar 大小 */
  size?: AvatarSize
}

export const AvatarGroup = React.forwardRef<HTMLDivElement, AvatarGroupProps>(
  ({ max, size, className, children, ...props }, ref) => {
  const items = React.Children.toArray(children).filter(Boolean)
  const cap = max !== undefined && max > 0 ? max : items.length
  const visible = items.slice(0, cap)
  const overflowCount = items.length - visible.length

  const sizedVisible = size
    ? visible.map((child) => {
        if (React.isValidElement<AvatarProps>(child) && child.props.size === undefined) {
          return React.cloneElement(child, { size })
        }
        return child
      })
    : visible

  return (
    <div ref={ref} className={cx('vl-avatar-group', className)} {...props}>
      {sizedVisible}
      {overflowCount > 0 && (
        <Avatar
          name={`+${overflowCount}`}
          size={size ?? 'md'}
          aria-label={`其余 ${overflowCount} 位成员`}
          className="vl-avatar--overflow"
        />
      )}
    </div>
  )
  },
)
AvatarGroup.displayName = 'AvatarGroup'

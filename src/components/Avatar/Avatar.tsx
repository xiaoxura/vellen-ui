import React from 'react'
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
  if (/^[+-]?\d+$/.test(clean)) return clean.slice(0, 3)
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

export function Avatar({ name, src, size = 'md', className, ...props }: AvatarProps) {
  return (
    <span
      role="img"
      aria-label={name}
      className={cx('vl-avatar', `vl-avatar--${size}`, className)}
      {...props}
    >
      {src ? (
        <img src={src} alt={name} className="vl-avatar__img" />
      ) : (
        <span className="vl-avatar__initials">{getAvatarInitials(name)}</span>
      )}
    </span>
  )
}

export function AvatarGroup({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cx('vl-avatar-group', className)} {...props} />
}

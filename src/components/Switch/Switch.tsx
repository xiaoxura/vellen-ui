import React, { useState } from 'react'
import { cx } from '../../core/cx'

export type SwitchSize = 'sm' | 'md' | 'lg'

export interface SwitchProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> {
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
  size?: SwitchSize
}

export const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(
  (
    {
      checked,
      defaultChecked = false,
      onCheckedChange,
      size = 'md',
      disabled = false,
      className,
      onClick,
      ...props
    },
    ref,
  ) => {
    const isControlled = checked !== undefined
    const [internal, setInternal] = useState(defaultChecked)
    const isChecked = isControlled ? checked : internal

    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(e)
      if (e.defaultPrevented || disabled) return
      const next = !isChecked
      if (!isControlled) setInternal(next)
      onCheckedChange?.(next)
    }

    return (
      <button
        {...props}
        ref={ref}
        type="button"
        role="switch"
        aria-checked={isChecked}
        disabled={disabled}
        className={cx('vl-switch vl-focusable', size !== 'md' && `vl-switch--${size}`, className)}
        onClick={handleClick}
      >
        <span className="vl-switch__thumb" aria-hidden="true" />
      </button>
    )
  },
)
Switch.displayName = 'Switch'

import React from 'react'
import { cx } from '../../core/cx'
import { MoonIcon, SunIcon } from '../../core/icons'
import { useVellen } from '../../core/VellenProvider'

export interface ThemeToggleProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  lightLabel?: string
  darkLabel?: string
}

/**
 * Day/Night circular View-Transition toggle button connected to VellenProvider.
 */
export const ThemeToggle = React.forwardRef<HTMLButtonElement, ThemeToggleProps>(
  (
    {
      lightLabel = '切换至浅色模式',
      darkLabel = '切换至深色模式',
      className,
      onClick,
      ...props
    },
    ref,
  ) => {
    const { colorMode, toggleColorMode } = useVellen()
    const isDark = colorMode === 'dark'
    const label = isDark ? lightLabel : darkLabel

    return (
      <button
        {...props}
        ref={ref}
        type="button"
        aria-label={props['aria-label'] ?? label}
        title={props.title ?? label}
        className={cx('vl-theme-toggle vl-focusable', className)}
        onClick={(e) => {
          onClick?.(e)
          if (!e.defaultPrevented) toggleColorMode()
        }}
      >
        {isDark ? <SunIcon size={15} /> : <MoonIcon size={15} />}
      </button>
    )
  },
)
ThemeToggle.displayName = 'ThemeToggle'

import React from 'react'
import { cx } from '../../core/cx'
import { CloseIcon, SpinnerIcon } from '../../core/icons'

export type ButtonVariant =
  | 'primary'
  | 'accent'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'subtle'
  | 'danger'
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'icon'
export type ButtonStatus = 'idle' | 'loading' | 'success' | 'error'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  /** Force capsule corners (9999px) even when --vl-radius-field is overridden to a fixed length. Default: false. */
  pill?: boolean
  /** Shorthand for loading state (sets aria-busy and prevents clicks). */
  loading?: boolean
  /** Explicit state-morph transition: idle label slides up while status enters. */
  status?: ButtonStatus
  /** Optional text shown beside the status glyph during loading/success/error. */
  statusText?: string
  leading?: React.ReactNode
  trailing?: React.ReactNode
  block?: boolean
  /** Render as an anchor link when href is provided. */
  href?: string
  target?: string
  rel?: string
}

export const Button = React.forwardRef<HTMLButtonElement | HTMLAnchorElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      pill = false,
      type = 'button',
      loading = false,
      status,
      statusText,
      leading,
      trailing,
      block = false,
      disabled,
      href,
      target,
      rel,
      children,
      onClick,
      ...props
    },
    ref,
  ) => {
    const resolvedStatus: ButtonStatus = status ?? (loading ? 'loading' : 'idle')
    const isLoading = resolvedStatus === 'loading'
    const isSuccess = resolvedStatus === 'success'
    const isError = resolvedStatus === 'error'
    const isDisabled = Boolean(disabled) || isLoading
    const iconSize = size === 'xs' ? 12 : 14

    const classes = cx(
      'vl-btn vl-focusable',
      `vl-btn--${variant}`,
      `vl-btn--${size}`,
      pill && 'vl-btn--pill',
      block && 'vl-btn--block',
      className,
    )

    const inner = (
      <>
        <span className="vl-btn__content">
          {leading && <span className="vl-btn__icon">{leading}</span>}
          {children}
          {trailing && <span className="vl-btn__icon">{trailing}</span>}
        </span>

        {resolvedStatus !== 'idle' && (
          <span className="vl-btn__overlay" aria-hidden="true">
            {isLoading && <SpinnerIcon size={iconSize} />}
            {isSuccess && (
              <svg
                width={iconSize + 1}
                height={iconSize + 1}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path className="vl-btn__check-path" d="M20 6 9 17l-5-5" />
              </svg>
            )}
            {isError && <CloseIcon size={iconSize} />}
            {statusText && <span>{statusText}</span>}
          </span>
        )}
      </>
    )

    if (href) {
      return (
        <a
          ref={ref as React.Ref<HTMLAnchorElement>}
          href={isDisabled ? undefined : href}
          target={target}
          rel={target === '_blank' && !rel ? 'noopener noreferrer' : rel}
          aria-disabled={isDisabled || undefined}
          data-status={resolvedStatus}
          className={classes}
          onClick={
            isDisabled
              ? (e) => {
                  e.preventDefault()
                }
              : (onClick as unknown as React.MouseEventHandler<HTMLAnchorElement>)
          }
          {...(props as unknown as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
        >
          {inner}
        </a>
      )
    }

    return (
      <button
        ref={ref as React.Ref<HTMLButtonElement>}
        type={type}
        disabled={isDisabled}
        aria-busy={isLoading || undefined}
        data-status={resolvedStatus}
        className={classes}
        onClick={onClick}
        {...props}
      >
        {inner}
      </button>
    )
  },
)

Button.displayName = 'Button'

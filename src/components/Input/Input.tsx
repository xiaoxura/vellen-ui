import React from 'react'
import { cx } from '../../core/cx'
export { NO_AUTOFILL_INPUT_PROPS } from './secretInputUtils'

export type InputSize = 'sm' | 'md' | 'lg'

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  size?: InputSize
  error?: boolean | string
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, size = 'md', error, 'aria-invalid': ariaInvalid, ...props }, ref) => {
    const hasError = Boolean(error)
    return (
      <input
        ref={ref}
        aria-invalid={hasError ? true : ariaInvalid}
        className={cx(
          'vl-input',
          size !== 'md' && `vl-input--${size}`,
          hasError && 'vl-input--error',
          className,
        )}
        {...props}
      />
    )
  },
)
Input.displayName = 'Input'

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean | string
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, error, 'aria-invalid': ariaInvalid, ...props }, ref) => {
    const hasError = Boolean(error)
    return (
      <textarea
        ref={ref}
        aria-invalid={hasError ? true : ariaInvalid}
        className={cx('vl-textarea', hasError && 'vl-textarea--error', className)}
        {...props}
      />
    )
  },
)
Textarea.displayName = 'Textarea'

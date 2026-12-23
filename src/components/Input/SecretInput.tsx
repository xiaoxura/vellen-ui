import React, { useMemo, useState } from 'react'
import { cx } from '../../core/cx'
import { EyeIcon, EyeOffIcon } from '../../core/icons'
import { Input, type InputProps } from './Input'
import {
  NO_AUTOFILL_INPUT_PROPS,
  resolveSecretInputAttrs,
  supportsWebkitTextSecurity,
} from './secretInputUtils'

export { resolveSecretInputAttrs, supportsWebkitTextSecurity }

export interface SecretInputProps extends Omit<InputProps, 'type'> {
  showToggle?: boolean
  wrapperClassName?: string
  visible?: boolean
  onVisibleChange?: (visible: boolean) => void
  showLabel?: string
  hideLabel?: string
}

export const SecretInput = React.forwardRef<HTMLInputElement, SecretInputProps>(
  (
    {
      showToggle = true,
      error,
      wrapperClassName,
      visible: controlledVisible,
      onVisibleChange,
      showLabel = '显示密钥',
      hideLabel = '隐藏密钥',
      className,
      style,
      disabled,
      autoComplete,
      ...props
    },
    ref,
  ) => {
    const [uncontrolledVisible, setUncontrolledVisible] = useState(false)
    const isControlled = controlledVisible !== undefined
    const isVisible = isControlled ? controlledVisible : uncontrolledVisible

    const supportsTextSecurity = useMemo(() => supportsWebkitTextSecurity(), [])
    const resolved = resolveSecretInputAttrs({
      visible: isVisible,
      supportsTextSecurity,
      autoComplete,
      style,
    })

    const handleToggle = () => {
      if (disabled) return
      const next = !isVisible
      if (!isControlled) setUncontrolledVisible(next)
      onVisibleChange?.(next)
    }

    const inputElement = (
      <Input
        ref={ref}
        {...NO_AUTOFILL_INPUT_PROPS}
        {...props}
        type={resolved.type}
        autoComplete={resolved.autoComplete}
        disabled={disabled}
        error={error}
        style={resolved.style}
        className={cx(
          resolved.isCssMasked && 'vl-secret-input--masked',
          showToggle && 'vl-secret-input',
          className,
        )}
      />
    )

    if (!showToggle) return inputElement

    return (
      <div className={cx('vl-secret-wrap', wrapperClassName)}>
        {inputElement}
        <button
          type="button"
          disabled={disabled}
          onClick={handleToggle}
          aria-label={isVisible ? hideLabel : showLabel}
          aria-pressed={isVisible}
          title={isVisible ? hideLabel : showLabel}
          className="vl-secret-toggle vl-focusable"
        >
          {isVisible ? <EyeOffIcon size={15} /> : <EyeIcon size={15} />}
        </button>
      </div>
    )
  },
)
SecretInput.displayName = 'SecretInput'

import React, { useId, useState } from 'react'
import { cx } from '../../core/cx'
import { CheckIcon } from '../../core/icons'

export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange'> {
  label?: React.ReactNode
  description?: React.ReactNode
  onCheckedChange?: (checked: boolean) => void
  onChange?: React.ChangeEventHandler<HTMLInputElement>
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, description, onCheckedChange, onChange, disabled, className, ...props }, ref) => (
    <label className={cx('vl-check-field', disabled && 'vl-check-field--disabled', className)}>
      <span className="vl-check-control">
        <input
          ref={ref}
          type="checkbox"
          disabled={disabled}
          className="vl-check-native"
          onChange={(e) => {
            onCheckedChange?.(e.target.checked)
            onChange?.(e)
          }}
          {...props}
        />
        <span className="vl-checkbox-box" aria-hidden="true">
          <CheckIcon size={12} strokeWidth={2.8} className="vl-checkbox-mark" />
        </span>
      </span>
      {(label || description) && (
        <span className="vl-check-text">
          {label && <span className="vl-check-label">{label}</span>}
          {description && <span className="vl-check-desc">{description}</span>}
        </span>
      )}
    </label>
  ),
)
Checkbox.displayName = 'Checkbox'

export interface RadioOption<T extends string = string> {
  value: T
  label: React.ReactNode
  description?: React.ReactNode
  disabled?: boolean
}

export interface RadioGroupProps<T extends string = string> {
  options: ReadonlyArray<RadioOption<T>>
  value?: T
  defaultValue?: T
  onValueChange?: (value: T) => void
  name?: string
  orientation?: 'column' | 'row'
  className?: string
  'aria-label'?: string
}

export function RadioGroup<T extends string = string>({
  options,
  value,
  defaultValue,
  onValueChange,
  name,
  orientation = 'column',
  className,
  'aria-label': ariaLabel,
}: RadioGroupProps<T>) {
  const autoName = useId()
  const groupName = name ?? autoName
  const isControlled = value !== undefined
  const [internal, setInternal] = useState<T>(
    () => defaultValue ?? options.find((o) => !o.disabled)?.value ?? (options[0]?.value as T),
  )
  const current = isControlled ? value : internal

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={cx('vl-radio-group', orientation === 'row' && 'vl-radio-group--row', className)}
    >
      {options.map((opt) => {
        const checked = opt.value === current
        return (
          <label
            key={opt.value}
            className={cx('vl-check-field', opt.disabled && 'vl-check-field--disabled')}
          >
            <span className="vl-check-control">
              <input
                type="radio"
                name={groupName}
                value={opt.value}
                checked={checked}
                disabled={opt.disabled}
                className="vl-check-native"
                onChange={() => {
                  if (!isControlled) setInternal(opt.value)
                  onValueChange?.(opt.value)
                }}
              />
              <span className="vl-radio-circle" aria-hidden="true">
                <span className="vl-radio-dot" />
              </span>
            </span>
            <span className="vl-check-text">
              <span className="vl-check-label">{opt.label}</span>
              {opt.description && <span className="vl-check-desc">{opt.description}</span>}
            </span>
          </label>
        )
      })}
    </div>
  )
}

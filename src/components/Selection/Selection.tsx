import React, { useCallback, useEffect, useId, useRef, useState } from 'react'
import { cx } from '../../core/cx'
import { CheckIcon, MinusIcon } from '../../core/icons'

export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange'> {
  label?: React.ReactNode
  description?: React.ReactNode
  /** 半选态（同步原生 input.indeterminate 与 aria-checked="mixed"） */
  indeterminate?: boolean
  onCheckedChange?: (checked: boolean) => void
  onChange?: React.ChangeEventHandler<HTMLInputElement>
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  (
    {
      label,
      description,
      indeterminate = false,
      onCheckedChange,
      onChange,
      disabled,
      className,
      'aria-checked': ariaChecked,
      ...props
    },
    forwardedRef,
  ) => {
    const innerRef = useRef<HTMLInputElement | null>(null)

    const setMergedRef = useCallback(
      (node: HTMLInputElement | null) => {
        innerRef.current = node
        if (node) {
          node.indeterminate = Boolean(indeterminate)
        }
        if (typeof forwardedRef === 'function') {
          forwardedRef(node)
        } else if (forwardedRef) {
          forwardedRef.current = node
        }
      },
      [forwardedRef, indeterminate],
    )

    useEffect(() => {
      if (innerRef.current) {
        innerRef.current.indeterminate = Boolean(indeterminate)
      }
    }, [indeterminate, props.checked])

    return (
      <label className={cx('vl-check-field', disabled && 'vl-check-field--disabled', className)}>
        <span className="vl-check-control">
          <input
            {...props}
            ref={setMergedRef}
            type="checkbox"
            disabled={disabled}
            aria-checked={indeterminate ? 'mixed' : ariaChecked}
            className="vl-check-native"
            onChange={(e) => {
              onChange?.(e)
              if (!e.defaultPrevented) {
                onCheckedChange?.(e.target.checked)
              }
            }}
          />
          <span
            className="vl-checkbox-box"
            data-indeterminate={indeterminate ? 'true' : undefined}
            aria-hidden="true"
          >
            {indeterminate ? (
              <MinusIcon size={12} strokeWidth={2.8} className="vl-checkbox-mark" />
            ) : (
              <CheckIcon size={12} strokeWidth={2.8} className="vl-checkbox-mark" />
            )}
          </span>
        </span>
        {(label || description) && (
          <span className="vl-check-text">
            {label && <span className="vl-check-label">{label}</span>}
            {description && <span className="vl-check-desc">{description}</span>}
          </span>
        )}
      </label>
    )
  },
)
Checkbox.displayName = 'Checkbox'

export interface RadioOption<T extends string = string> {
  value: T
  label: React.ReactNode
  description?: React.ReactNode
  disabled?: boolean
}

export type RadioGroupVariant = 'default' | 'card'

export interface RadioGroupProps<T extends string = string>
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange'> {
  options: ReadonlyArray<RadioOption<T>>
  value?: T
  defaultValue?: T
  onValueChange?: (value: T) => void
  name?: string
  orientation?: 'column' | 'row'
  variant?: RadioGroupVariant
  disabled?: boolean
}

function RadioGroupInner<T extends string = string>(
  {
    options,
    value,
    defaultValue,
    onValueChange,
    name,
    orientation = 'column',
    variant = 'default',
    disabled = false,
    className,
    ...rest
  }: RadioGroupProps<T>,
  forwardedRef: React.ForwardedRef<HTMLDivElement>,
) {
  const autoName = useId()
  const groupName = name ?? autoName
  const isControlled = value !== undefined
  const [internal, setInternal] = useState<T>(
    () => defaultValue ?? options.find((o) => !o.disabled)?.value ?? (options[0]?.value as T),
  )
  const current = isControlled ? value : internal

  return (
    <div
      {...rest}
      ref={forwardedRef}
      role="radiogroup"
      aria-disabled={disabled || undefined}
      className={cx(
        'vl-radio-group',
        orientation === 'row' && 'vl-radio-group--row',
        variant === 'card' && 'vl-radio-group--card',
        className,
      )}
    >
      {options.map((opt) => {
        const checked = opt.value === current
        const itemDisabled = Boolean(disabled || opt.disabled)
        return (
          <label
            key={opt.value}
            data-checked={checked ? 'true' : undefined}
            className={cx(
              'vl-check-field',
              variant === 'card' && 'vl-radio-card',
              itemDisabled && 'vl-check-field--disabled',
            )}
          >
            <span className="vl-check-control">
              <input
                type="radio"
                name={groupName}
                value={opt.value}
                checked={checked}
                disabled={itemDisabled}
                className="vl-check-native"
                onChange={() => {
                  if (itemDisabled) return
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

export const RadioGroup = React.forwardRef(RadioGroupInner) as (<T extends string = string>(
  props: RadioGroupProps<T> & React.RefAttributes<HTMLDivElement>,
) => React.ReactElement | null) & { displayName?: string }

RadioGroup.displayName = 'RadioGroup'

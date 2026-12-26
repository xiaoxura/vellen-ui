import React from 'react'
import { cx } from '../../core/cx'

export type FieldOrientation = 'vertical' | 'horizontal'

export interface FieldProps {
  label?: React.ReactNode
  htmlFor?: string
  required?: boolean
  hint?: React.ReactNode
  description?: React.ReactNode
  error?: React.ReactNode
  orientation?: FieldOrientation
  children: React.ReactNode
  className?: string
}

export function Field({
  label,
  htmlFor,
  required = false,
  hint,
  description,
  error,
  orientation = 'vertical',
  children,
  className,
}: FieldProps) {
  const labelNode = label ? (
    <label htmlFor={htmlFor} className="vl-field__label">
      {label}
      {required && (
        <span className="vl-field__req" aria-hidden="true">
          *
        </span>
      )}
    </label>
  ) : null

  if (orientation === 'horizontal') {
    return (
      <div className={cx('vl-field', 'vl-field--horizontal', className)}>
        <div className="vl-field__meta">
          <div className="vl-field__head">
            {labelNode}
            {hint && <span className="vl-field__hint">{hint}</span>}
          </div>
          {description && <p className="vl-field__desc">{description}</p>}
        </div>
        <div className="vl-field__control">
          {children}
          {error ? (
            <p role="alert" className="vl-field__error">
              {error}
            </p>
          ) : null}
        </div>
      </div>
    )
  }

  return (
    <div className={cx('vl-field', className)}>
      {(labelNode || hint) && (
        <div className="vl-field__head">
          {labelNode}
          {hint && <span className="vl-field__hint">{hint}</span>}
        </div>
      )}
      {children}
      {error ? (
        <p role="alert" className="vl-field__error">
          {error}
        </p>
      ) : description ? (
        <p className="vl-field__desc">{description}</p>
      ) : null}
    </div>
  )
}

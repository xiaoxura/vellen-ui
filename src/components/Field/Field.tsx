import React from 'react'
import { cx } from '../../core/cx'

export interface FieldProps {
  label?: React.ReactNode
  htmlFor?: string
  required?: boolean
  hint?: React.ReactNode
  description?: React.ReactNode
  error?: React.ReactNode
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
  children,
  className,
}: FieldProps) {
  return (
    <div className={cx('vl-field', className)}>
      {(label || hint) && (
        <div className="vl-field__head">
          {label && (
            <label htmlFor={htmlFor} className="vl-field__label">
              {label}
              {required && (
                <span className="vl-field__req" aria-hidden="true">
                  *
                </span>
              )}
            </label>
          )}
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

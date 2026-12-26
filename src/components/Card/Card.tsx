import React from 'react'
import { cx } from '../../core/cx'

export type CardVariant = 'default' | 'surface' | 'elevated'
export type CardPadding = 'default' | 'sm' | 'none'

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean
  variant?: CardVariant
  padding?: CardPadding
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, interactive = false, variant = 'default', padding = 'default', ...props }, ref) => (
    <div
      ref={ref}
      className={cx(
        'vl-card',
        variant !== 'default' && `vl-card--${variant}`,
        padding !== 'default' && `vl-card--pad-${padding}`,
        interactive && 'vl-card--interactive',
        className,
      )}
      {...props}
    />
  ),
)
Card.displayName = 'Card'

export const CardHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cx('vl-card__header', className)} {...props} />
  ),
)
CardHeader.displayName = 'CardHeader'

export const CardContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cx('vl-card__content', className)} {...props} />
  ),
)
CardContent.displayName = 'CardContent'

export const CardFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cx('vl-card__footer', className)} {...props} />
  ),
)
CardFooter.displayName = 'CardFooter'

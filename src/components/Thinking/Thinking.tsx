import React, { useId, useState } from 'react'
import { cx } from '../../core/cx'
import { AlertCircleIcon, CheckCircleIcon, ChevronDownIcon, SparklesIcon } from '../../core/icons'

export type ThinkingStatus = 'thinking' | 'done' | 'error'
export type ThinkingVariant = 'card' | 'subtle'

export interface ThinkingProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Current reasoning state. Default: 'done'. */
  status?: ThinkingStatus
  /** Header title; defaults to a status-appropriate Chinese label. */
  title?: React.ReactNode
  /** Optional elapsed time (number renders in seconds, e.g. 4.2 -> "4.2s"). */
  duration?: number | string
  /** Optional ordered reasoning steps displayed inside the collapsible body. */
  steps?: ReadonlyArray<React.ReactNode>
  /** Controlled expanded state. */
  open?: boolean
  /** Initial expanded state in uncontrolled mode. */
  defaultOpen?: boolean
  /** Fired when the user toggles the reasoning body. */
  onOpenChange?: (open: boolean) => void
  /** Visual surface style: bordered hairline card or quiet inline strip. */
  variant?: ThinkingVariant
  /** Custom leading glyph replacing the status icon. */
  icon?: React.ReactNode
}

function formatDuration(duration?: number | string): string | null {
  if (duration === undefined || duration === '') return null
  if (typeof duration === 'number') {
    const formatted = Number.isInteger(duration) ? String(duration) : duration.toFixed(1)
    return `${formatted}s`
  }
  return duration
}

const DEFAULT_TITLES: Record<ThinkingStatus, string> = {
  thinking: '思考中…',
  done: '已深度思考',
  error: '思考已中断',
}

export const Thinking = React.forwardRef<HTMLDivElement, ThinkingProps>(
  (
    {
      status = 'done',
      title,
      duration,
      steps,
      open,
      defaultOpen = false,
      onOpenChange,
      variant = 'card',
      icon,
      children,
      className,
      ...props
    },
    ref,
  ) => {
    const isControlled = open !== undefined
    const [internalOpen, setInternalOpen] = useState(defaultOpen)
    const isOpen = isControlled ? open : internalOpen
    const bodyId = useId()

    const hasSteps = Boolean(steps && steps.length > 0)
    const hasBody = Boolean(children) || hasSteps
    const durationText = formatDuration(duration)
    const resolvedTitle = title ?? DEFAULT_TITLES[status]

    const toggle = () => {
      if (!hasBody) return
      const next = !isOpen
      if (!isControlled) setInternalOpen(next)
      onOpenChange?.(next)
    }

    const leadingGlyph =
      icon ??
      (status === 'thinking' ? (
        <SparklesIcon size={15} />
      ) : status === 'error' ? (
        <AlertCircleIcon size={15} />
      ) : (
        <CheckCircleIcon size={15} />
      ))

    return (
      <div
        ref={ref}
        data-status={status}
        data-open={hasBody && isOpen ? 'true' : 'false'}
        className={cx(
          'vl-thinking',
          `vl-thinking--${variant}`,
          `vl-thinking--${status}`,
          className,
        )}
        {...props}
      >
        {hasBody ? (
          <button
            type="button"
            className="vl-thinking__trigger vl-focusable"
            aria-expanded={isOpen}
            aria-controls={bodyId}
            onClick={toggle}
          >
            <span className="vl-thinking__icon" aria-hidden="true">
              {leadingGlyph}
            </span>
            <span className="vl-thinking__title">{resolvedTitle}</span>
            {durationText && <span className="vl-thinking__duration">{durationText}</span>}
            <ChevronDownIcon size={14} className="vl-thinking__chevron" />
          </button>
        ) : (
          <div
            className="vl-thinking__trigger vl-thinking__trigger--static"
            role={status === 'thinking' ? 'status' : undefined}
          >
            <span className="vl-thinking__icon" aria-hidden="true">
              {leadingGlyph}
            </span>
            <span className="vl-thinking__title">{resolvedTitle}</span>
            {durationText && <span className="vl-thinking__duration">{durationText}</span>}
          </div>
        )}

        {hasBody && (
          <div
            id={bodyId}
            className="vl-thinking__collapse"
            aria-hidden={!isOpen}
          >
            <div className="vl-thinking__collapse-inner">
              <div className="vl-thinking__body">
                {children && <div className="vl-thinking__prose">{children}</div>}
                {hasSteps && (
                  <ol className="vl-thinking__steps">
                    {steps!.map((step, index) => (
                      <li key={index} className="vl-thinking__step">
                        <span className="vl-thinking__step-dot" aria-hidden="true" />
                        <span className="vl-thinking__step-text">{step}</span>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    )
  },
)
Thinking.displayName = 'Thinking'

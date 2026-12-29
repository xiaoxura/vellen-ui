import React, { useId, useState } from 'react'
import { cx } from '../../core/cx'
import {
  AlertCircleIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  SpinnerIcon,
  TerminalIcon,
} from '../../core/icons'

export type ToolCallStatus = 'pending' | 'running' | 'success' | 'error'

export interface ToolCallProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Tool display name or identifier (e.g. '搜索网页' or 'web_search'). */
  name: string
  /** Concise inline summary of arguments or result. */
  summary?: React.ReactNode
  /** Execution status. Default: 'running'. */
  status?: ToolCallStatus
  /** Optional execution duration (number renders in ms, or s when >= 1000). */
  duration?: number | string
  /** Custom leading icon replacing the default terminal glyph. */
  icon?: React.ReactNode
  /** Collapsible input payload (strings render in a mono block). */
  input?: React.ReactNode
  /** Collapsible output payload (strings render in a mono block). */
  output?: React.ReactNode
  /** Controlled expanded state. */
  open?: boolean
  /** Initial expanded state in uncontrolled mode. */
  defaultOpen?: boolean
  /** Fired when the user toggles the detail drawer. */
  onOpenChange?: (open: boolean) => void
}

function formatToolDuration(duration?: number | string): string | null {
  if (duration === undefined || duration === '') return null
  if (typeof duration === 'number') {
    if (duration >= 1000) return `${(Math.round(duration / 100) / 10).toFixed(1)}s`
    return `${Math.round(duration)}ms`
  }
  return duration
}

const STATUS_LABEL: Record<ToolCallStatus, string> = {
  pending: '等待执行',
  running: '执行中',
  success: '已完成',
  error: '执行失败',
}

export const ToolCall = React.forwardRef<HTMLDivElement, ToolCallProps>(
  (
    {
      name,
      summary,
      status = 'running',
      duration,
      icon,
      input,
      output,
      open,
      defaultOpen = false,
      onOpenChange,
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

    const hasDetails = input !== undefined || output !== undefined || Boolean(children)
    const durationText = formatToolDuration(duration)

    const toggle = () => {
      if (!hasDetails) return
      const next = !isOpen
      if (!isControlled) setInternalOpen(next)
      onOpenChange?.(next)
    }

    const statusGlyph =
      status === 'running' ? (
        <SpinnerIcon size={13} className="vl-spin" />
      ) : status === 'success' ? (
        <CheckCircleIcon size={14} />
      ) : status === 'error' ? (
        <AlertCircleIcon size={14} />
      ) : (
        <span className="vl-toolcall__dot" />
      )

    const headerContent = (
      <>
        <span className="vl-toolcall__icon" aria-hidden="true">
          {icon ?? <TerminalIcon size={14} />}
        </span>
        <span className="vl-toolcall__name">{name}</span>
        {summary && <span className="vl-toolcall__summary">{summary}</span>}
        <span className="vl-toolcall__meta">
          {durationText && <span className="vl-toolcall__duration">{durationText}</span>}
          <span
            className="vl-toolcall__status"
            aria-label={STATUS_LABEL[status]}
            title={STATUS_LABEL[status]}
          >
            {statusGlyph}
          </span>
          {hasDetails && <ChevronDownIcon size={14} className="vl-toolcall__chevron" />}
        </span>
      </>
    )

    return (
      <div
        ref={ref}
        data-status={status}
        data-open={hasDetails && isOpen ? 'true' : 'false'}
        className={cx('vl-toolcall', `vl-toolcall--${status}`, className)}
        {...props}
      >
        {hasDetails ? (
          <button
            type="button"
            className="vl-toolcall__trigger vl-focusable"
            aria-expanded={isOpen}
            aria-controls={bodyId}
            onClick={toggle}
          >
            {headerContent}
          </button>
        ) : (
          <div className="vl-toolcall__trigger vl-toolcall__trigger--static">
            {headerContent}
          </div>
        )}

        {hasDetails && (
          <div id={bodyId} className="vl-toolcall__collapse" aria-hidden={!isOpen}>
            <div className="vl-toolcall__collapse-inner">
              <div className="vl-toolcall__body">
                {input !== undefined && (
                  <div className="vl-toolcall__section">
                    <div className="vl-toolcall__section-label">输入参数</div>
                    {typeof input === 'string' ? (
                      <pre className="vl-toolcall__pre">{input}</pre>
                    ) : (
                      <div className="vl-toolcall__slot">{input}</div>
                    )}
                  </div>
                )}
                {output !== undefined && (
                  <div className="vl-toolcall__section">
                    <div className="vl-toolcall__section-label">返回结果</div>
                    {typeof output === 'string' ? (
                      <pre className="vl-toolcall__pre">{output}</pre>
                    ) : (
                      <div className="vl-toolcall__slot">{output}</div>
                    )}
                  </div>
                )}
                {children && <div className="vl-toolcall__slot">{children}</div>}
              </div>
            </div>
          </div>
        )}
      </div>
    )
  },
)
ToolCall.displayName = 'ToolCall'

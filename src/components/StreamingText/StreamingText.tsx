import React from 'react'
import { cx } from '../../core/cx'

export type StreamingTextCursor = 'dot' | 'bar' | 'block' | 'none'

export interface StreamingTextProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Text content currently received from the stream. */
  text: string
  /** Marks the text as actively streaming and shows the trailing cursor. */
  streaming?: boolean
  /** Trailing cursor glyph style while streaming. */
  cursor?: StreamingTextCursor
  /** Preserve line breaks and spaces via white-space: pre-wrap. */
  preserveLines?: boolean
}

export const StreamingText = React.forwardRef<HTMLDivElement, StreamingTextProps>(
  (
    {
      text,
      streaming = false,
      cursor = 'dot',
      preserveLines = true,
      className,
      ...props
    },
    ref,
  ) => {
    return (
      <div
        ref={ref}
        data-streaming={streaming ? 'true' : undefined}
        aria-busy={streaming || undefined}
        aria-live={streaming ? 'polite' : undefined}
        className={cx(
          'vl-streaming',
          preserveLines && 'vl-streaming--prewrap',
          streaming && 'vl-streaming--active',
          className,
        )}
        {...props}
      >
        <span className="vl-streaming__content">{text}</span>
        {streaming && cursor !== 'none' && (
          <span
            className={cx('vl-streaming__cursor', `vl-streaming__cursor--${cursor}`)}
            aria-hidden="true"
          />
        )}
      </div>
    )
  },
)
StreamingText.displayName = 'StreamingText'

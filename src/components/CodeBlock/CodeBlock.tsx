import React, { useMemo, useState } from 'react'
import { cx } from '../../core/cx'
import { CheckIcon, CopyIcon } from '../../core/icons'

export interface CodeBlockProps extends React.HTMLAttributes<HTMLDivElement> {
  code: string
  language?: string
  filename?: string
  showLineNumbers?: boolean
  /** 1-indexed 行号高亮列表 */
  highlightLines?: readonly number[]
  maxHeight?: number | string
}

export const CodeBlock = React.forwardRef<HTMLDivElement, CodeBlockProps>(
  (
    {
      code,
      language = 'tsx',
      filename,
      showLineNumbers = false,
      highlightLines,
      maxHeight,
      className,
      ...rest
    },
    ref,
  ) => {
  const [copied, setCopied] = useState(false)

  const normalized = useMemo(() => code.replace(/^\r?\n/, '').trimEnd(), [code])
  const lines = useMemo(() => normalized.split('\n'), [normalized])
  const highlightSet = useMemo(() => new Set(highlightLines ?? []), [highlightLines])
  const useStructuredLines = showLineNumbers || highlightSet.size > 0

  const handleCopy = async () => {
    const text = normalized
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text)
      } else {
        const ta = document.createElement('textarea')
        ta.value = text
        ta.style.position = 'fixed'
        ta.style.opacity = '0'
        document.body.appendChild(ta)
        ta.select()
        document.execCommand('copy')
        document.body.removeChild(ta)
      }
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      // Ignore clipboard permission errors
    }
  }

  const preStyle: React.CSSProperties | undefined =
    maxHeight !== undefined ? { maxHeight, overflowY: 'auto' } : undefined

  return (
    <div ref={ref} className={cx('vl-codeblock', className)} {...rest}>
      <div className="vl-codeblock__bar">
        <span className="vl-codeblock__meta">{filename ?? language}</span>
        <button
          type="button"
          className="vl-codeblock__copy vl-focusable"
          data-copied={copied ? 'true' : undefined}
          onClick={handleCopy}
        >
          {copied ? (
            <>
              <CheckIcon size={12} />
              已复制
            </>
          ) : (
            <>
              <CopyIcon size={12} />
              复制
            </>
          )}
        </button>
      </div>
      <pre
        style={preStyle}
        className={cx('vl-codeblock__pre', useStructuredLines && 'vl-codeblock__pre--lines')}
      >
        {useStructuredLines ? (
          <code>
            {lines.map((line, idx) => {
              const lineNo = idx + 1
              const highlighted = highlightSet.has(lineNo)
              return (
                <span
                  key={lineNo}
                  data-highlighted={highlighted ? 'true' : undefined}
                  className="vl-codeblock__line"
                >
                  {showLineNumbers && (
                    <span className="vl-codeblock__ln" aria-hidden="true">
                      {lineNo}
                    </span>
                  )}
                  <span className="vl-codeblock__text">{line || ' '}</span>
                </span>
              )
            })}
          </code>
        ) : (
          <code>{normalized}</code>
        )}
      </pre>
    </div>
  )
  },
)
CodeBlock.displayName = 'CodeBlock'

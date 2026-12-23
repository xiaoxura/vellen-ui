import { useState } from 'react'
import { cx } from '../../core/cx'
import { CheckIcon } from '../../core/icons'

export interface CodeBlockProps {
  code: string
  language?: string
  filename?: string
  className?: string
}

export function CodeBlock({ code, language = 'tsx', filename, className }: CodeBlockProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    const text = code.trim()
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

  return (
    <div className={cx('vl-codeblock', className)}>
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
            '复制'
          )}
        </button>
      </div>
      <pre className="vl-codeblock__pre">
        <code>{code.trim()}</code>
      </pre>
    </div>
  )
}

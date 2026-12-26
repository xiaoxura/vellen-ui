import React, { useRef, useState } from 'react'
import { cx } from '../../core/cx'
import { CloseIcon, UploadCloudIcon } from '../../core/icons'

export type FileDropRejectReason = 'file-too-large' | 'too-many-files' | 'invalid-type'

export interface FileDropRejection {
  file: File
  reason: FileDropRejectReason
}

export interface FileDropProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  accept?: string
  multiple?: boolean
  /** 单文件最大字节数（超出时触发 onReject 并拦截） */
  maxSize?: number
  /** 最多允许保留的文件总数（超出时触发 onReject 并拦截） */
  maxFiles?: number
  onReject?: (rejected: FileDropRejection[]) => void
  compact?: boolean
  error?: boolean | string
  disabled?: boolean
  files?: File[]
  onFilesChange?: (files: File[]) => void
  title?: React.ReactNode
  hint?: React.ReactNode
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function matchesAccept(file: File, accept?: string): boolean {
  if (!accept || !accept.trim() || accept.trim() === '*' || accept.trim() === '*/*') return true
  const tokens = accept
    .split(',')
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean)
  if (tokens.length === 0) return true
  const name = file.name.toLowerCase()
  const mime = (file.type || '').toLowerCase()

  return tokens.some((token) => {
    if (token === '*' || token === '*/*') return true
    if (token.startsWith('.')) return name.endsWith(token)
    if (token.endsWith('/*')) {
      const prefix = token.slice(0, -1)
      return mime.startsWith(prefix)
    }
    return mime === token
  })
}

export const FileDrop = React.forwardRef<HTMLDivElement, FileDropProps>(
  (
    {
      accept,
      multiple = true,
      maxSize,
      maxFiles,
      onReject,
      compact = false,
      error,
      disabled = false,
      files: controlledFiles,
      onFilesChange,
      title = '拖拽文件到此处，或点击选择',
      hint = '支持本地文件上传',
      className,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledBy,
      'aria-describedby': ariaDescribedBy,
      ...rest
    },
    forwardedRef,
  ) => {
    const hasError = Boolean(error)
    const isControlled = controlledFiles !== undefined
    const [internal, setInternal] = useState<File[]>([])
    const [dragging, setDragging] = useState(false)
    const inputRef = useRef<HTMLInputElement | null>(null)
    const files = isControlled ? controlledFiles : internal

    const emitFiles = (incoming: FileList | File[] | null) => {
      if (!incoming || incoming.length === 0) return
      const list = Array.from(incoming)
      const rejected: FileDropRejection[] = []
      const valid: File[] = []

      const effectiveCap = !multiple ? 1 : maxFiles
      const existingCount = multiple ? files.length : 0

      for (const file of list) {
        if (!matchesAccept(file, accept)) {
          rejected.push({ file, reason: 'invalid-type' })
          continue
        }
        if (maxSize !== undefined && file.size > maxSize) {
          rejected.push({ file, reason: 'file-too-large' })
          continue
        }
        if (effectiveCap !== undefined && existingCount + valid.length >= effectiveCap) {
          rejected.push({ file, reason: 'too-many-files' })
          continue
        }
        valid.push(file)
      }

      if (rejected.length > 0) {
        onReject?.(rejected)
      }
      if (valid.length === 0) return

      const next = multiple ? [...files, ...valid] : valid.slice(0, 1)
      if (!isControlled) setInternal(next)
      onFilesChange?.(next)
    }

    const removeAt = (idx: number) => {
      const next = files.filter((_, i) => i !== idx)
      if (!isControlled) setInternal(next)
      onFilesChange?.(next)
    }

    return (
      <div
        {...rest}
        ref={forwardedRef}
        className={cx('vl-filedrop', compact && 'vl-filedrop--compact', className)}
      >
        <div
          role="button"
          tabIndex={disabled ? -1 : 0}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          aria-describedby={ariaDescribedBy}
          aria-disabled={disabled || undefined}
          aria-invalid={hasError || undefined}
          data-dragging={dragging ? 'true' : undefined}
          className={cx(
            'vl-filedrop__zone',
            'vl-focusable',
            hasError && 'vl-filedrop__zone--error',
          )}
          onClick={() => !disabled && inputRef.current?.click()}
          onKeyDown={(e) => {
            if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault()
              inputRef.current?.click()
            }
          }}
          onDragOver={(e) => {
            e.preventDefault()
            if (!disabled) setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault()
            setDragging(false)
            if (!disabled) emitFiles(e.dataTransfer.files)
          }}
        >
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            multiple={multiple}
            disabled={disabled}
            style={{ display: 'none' }}
            onChange={(e) => {
              emitFiles(e.target.files)
              e.target.value = ''
            }}
          />
          <span className="vl-filedrop__icon" aria-hidden="true">
            <UploadCloudIcon size={compact ? 18 : 22} />
          </span>
          <div className="vl-filedrop__copy">
            <span className="vl-filedrop__title">{title}</span>
            {hint && <span className="vl-filedrop__hint">{hint}</span>}
          </div>
        </div>

        {files.length > 0 && (
          <div className="vl-filedrop__list">
            {files.map((f, idx) => (
              <div key={`${f.name}-${idx}`} className="vl-filedrop__item">
                <span className="vl-filedrop__name">{f.name}</span>
                <div className="vl-filedrop__meta">
                  <span className="vl-filedrop__size">{formatBytes(f.size)}</span>
                  <button
                    type="button"
                    disabled={disabled}
                    aria-label={`移除 ${f.name}`}
                    className="vl-filedrop__remove vl-focusable"
                    onClick={() => removeAt(idx)}
                  >
                    <CloseIcon size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    )
  },
)
FileDrop.displayName = 'FileDrop'

import React, { useRef, useState } from 'react'
import { cx } from '../../core/cx'
import { CloseIcon } from '../../core/icons'

export interface FileDropProps {
  accept?: string
  multiple?: boolean
  disabled?: boolean
  files?: File[]
  onFilesChange?: (files: File[]) => void
  title?: React.ReactNode
  hint?: React.ReactNode
  className?: string
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export function FileDrop({
  accept,
  multiple = true,
  disabled = false,
  files: controlledFiles,
  onFilesChange,
  title = '拖拽文件到此处，或点击选择',
  hint = '支持本地文件上传',
  className,
}: FileDropProps) {
  const isControlled = controlledFiles !== undefined
  const [internal, setInternal] = useState<File[]>([])
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const files = isControlled ? controlledFiles : internal

  const emitFiles = (incoming: FileList | null) => {
    if (!incoming || incoming.length === 0) return
    const list = Array.from(incoming)
    const next = multiple ? [...files, ...list] : list.slice(0, 1)
    if (!isControlled) setInternal(next)
    onFilesChange?.(next)
  }

  const removeAt = (idx: number) => {
    const next = files.filter((_, i) => i !== idx)
    if (!isControlled) setInternal(next)
    onFilesChange?.(next)
  }

  return (
    <div className={cx('vl-filedrop', className)}>
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled || undefined}
        data-dragging={dragging ? 'true' : undefined}
        className="vl-filedrop__zone vl-focusable"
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
        <span className="vl-filedrop__title">{title}</span>
        {hint && <span className="vl-filedrop__hint">{hint}</span>}
      </div>

      {files.length > 0 && (
        <div className="vl-filedrop__list">
          {files.map((f, idx) => (
            <div key={`${f.name}-${idx}`} className="vl-filedrop__item">
              <span className="vl-filedrop__name">{f.name}</span>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <span className="vl-filedrop__size">{formatBytes(f.size)}</span>
                <button
                  type="button"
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
}

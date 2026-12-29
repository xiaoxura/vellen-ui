import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { cx } from '../../core/cx'
import { useMenuHighlight } from '../../core/menuHighlight'
import { CloseIcon, SearchIcon } from '../../core/icons'
import { useBodyScrollLock, useFocusTrap, useOverlayEscape } from '../../core/overlayStack'

export interface CommandItem {
  id: string
  label: string
  subtitle?: string
  group?: string
  keywords?: string
  shortcut?: string
  icon?: React.ReactNode
  disabled?: boolean
  onSelect: () => void
}

export interface CommandPaletteProps extends React.HTMLAttributes<HTMLDivElement> {
  open: boolean
  onClose: () => void
  commands: readonly CommandItem[]
  placeholder?: string
  emptyText?: string
}

export const CommandPalette = React.forwardRef<HTMLDivElement, CommandPaletteProps>(
  (
    {
      open,
      onClose,
      commands,
      placeholder = '输入命令或搜索页面…',
      emptyText = '没有找到匹配的命令',
      className,
      'aria-label': ariaLabel = '命令面板',
      onMouseDown,
      ...rest
    },
    forwardedRef,
  ) => {
    const listboxId = useId()
    const [query, setQuery] = useState('')
    const [highlightIdx, setHighlightIdx] = useState(0)

    const panelRef = useRef<HTMLDivElement | null>(null)
    const inputRef = useRef<HTMLInputElement | null>(null)
  const listRef = useRef<HTMLDivElement | null>(null)
    const itemRefs = useRef<Array<HTMLButtonElement | null>>([])

    const setMergedRef = useCallback(
      (node: HTMLDivElement | null) => {
        panelRef.current = node
        if (typeof forwardedRef === 'function') forwardedRef(node)
        else if (forwardedRef) forwardedRef.current = node
      },
      [forwardedRef],
    )

  useOverlayEscape(open, onClose)
  useMenuHighlight(listRef, open, highlightIdx, query)
  useBodyScrollLock(open)
  useFocusTrap(open, panelRef)

  useEffect(() => {
    if (!open) return
    setQuery('')
    setHighlightIdx(0)
    window.requestAnimationFrame(() => inputRef.current?.focus())
  }, [open])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return [...commands]
    return commands.filter((cmd) =>
      `${cmd.label} ${cmd.subtitle ?? ''} ${cmd.group ?? ''} ${cmd.keywords ?? ''}`
        .toLowerCase()
        .includes(q),
    )
  }, [commands, query])

  const grouped = useMemo(() => {
    const map = new Map<string, Array<{ item: CommandItem; flatIdx: number }>>()
    filtered.forEach((item, flatIdx) => {
      const key = item.group ?? ''
      const list = map.get(key) ?? []
      list.push({ item, flatIdx })
      map.set(key, list)
    })
    return Array.from(map.entries())
  }, [filtered])

  useEffect(() => {
    setHighlightIdx(filtered.findIndex((c) => !c.disabled))
  }, [filtered])

  useEffect(() => {
    if (!open || highlightIdx < 0) return
    itemRefs.current[highlightIdx]?.scrollIntoView?.({ block: 'nearest' })
  }, [open, highlightIdx])

  const moveHighlight = (dir: 1 | -1) => {
    const len = filtered.length
    if (len === 0) return
    const start = highlightIdx < 0 ? (dir > 0 ? -1 : 0) : highlightIdx
    for (let step = 1; step <= len; step += 1) {
      const idx = (start + dir * step + len) % len
      if (!filtered[idx]?.disabled) {
        setHighlightIdx(idx)
        return
      }
    }
  }

  const runItem = (item: CommandItem) => {
    if (item.disabled) return
    onClose()
    item.onSelect()
  }

  if (!open || typeof document === 'undefined') return null

  return createPortal(
    <div
      {...rest}
      className="vl-cmd-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      onMouseDown={(e) => {
        onMouseDown?.(e)
        if (!e.defaultPrevented && e.target === e.currentTarget) {
          e.stopPropagation()
          onClose()
        }
      }}
    >
      <div ref={setMergedRef} tabIndex={-1} className={cx('vl-cmd-panel', className)}>
        <div className="vl-cmd__input-bar">
          <SearchIcon size={16} />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls={listboxId}
            aria-activedescendant={
              highlightIdx >= 0 ? `${listboxId}-opt-${highlightIdx}` : undefined
            }
            placeholder={placeholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault()
                moveHighlight(1)
              } else if (e.key === 'ArrowUp') {
                e.preventDefault()
                moveHighlight(-1)
              } else if (e.key === 'Enter' && highlightIdx >= 0 && filtered[highlightIdx]) {
                e.preventDefault()
                runItem(filtered[highlightIdx])
              }
            }}
            className="vl-cmd__input"
          />
          {query && (
            <button
              type="button"
              aria-label="清空搜索"
              className="vl-cmd__clear vl-focusable"
              onClick={() => {
                setQuery('')
                inputRef.current?.focus()
              }}
            >
              <CloseIcon size={14} />
            </button>
          )}
        </div>

        <div ref={listRef} id={listboxId} role="listbox" className="vl-cmd__list vl-mh-list">
          {filtered.length === 0 ? (
            <div className="vl-cmd__empty">{emptyText}</div>
          ) : (
            grouped.map(([groupName, entries]) => (
              <div key={groupName || '__default'}>
                {groupName && <div className="vl-cmd__group-label">{groupName}</div>}
                {entries.map(({ item, flatIdx }) => (
                  <button
                    key={item.id}
                    ref={(el) => {
                      itemRefs.current[flatIdx] = el
                    }}
                    id={`${listboxId}-opt-${flatIdx}`}
                    type="button"
                    role="option"
                    disabled={item.disabled}
                    aria-selected={highlightIdx === flatIdx}
                    data-highlighted={highlightIdx === flatIdx ? 'true' : undefined}
                    className="vl-cmd__item"
                    onMouseEnter={() => !item.disabled && setHighlightIdx(flatIdx)}
                    onClick={() => runItem(item)}
                  >
                    <span className="vl-cmd__item-main">
                      {item.icon}
                      <span className="vl-cmd__item-title">{item.label}</span>
                      {item.subtitle && <span className="vl-cmd__item-sub">{item.subtitle}</span>}
                    </span>
                    {item.shortcut && <span className="vl-cmd__shortcut">{item.shortcut}</span>}
                  </button>
                ))}
              </div>
            ))
          )}
        </div>

        <div className="vl-cmd__footer">
          <span>↑↓ 选择 · ↵ 执行 · ESC 关闭</span>
          <span>{filtered.length} 项</span>
        </div>
      </div>
    </div>,
    document.body,
  )
  },
)
CommandPalette.displayName = 'CommandPalette'

import React, { useCallback, useMemo, useRef, useState } from 'react'
import { cx } from '../../core/cx'
import { ChevronRightIcon } from '../../core/icons'

export interface TreeNode {
  id: string
  label: React.ReactNode
  icon?: React.ReactNode
  badge?: React.ReactNode
  disabled?: boolean
  children?: ReadonlyArray<TreeNode>
}

export interface TreeProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onSelect'> {
  /** Hierarchical tree items. */
  nodes: ReadonlyArray<TreeNode>
  /** Controlled selected node id. */
  selectedId?: string
  /** Uncontrolled initial selected node id. */
  defaultSelectedId?: string
  /** Fired when a node is selected by click or keyboard Enter/Space. */
  onSelect?: (id: string, node: TreeNode) => void
  /** Controlled expanded branch ids. */
  expandedIds?: ReadonlyArray<string>
  /** Uncontrolled initial expanded branch ids. */
  defaultExpandedIds?: ReadonlyArray<string>
  /** Fired when a branch is expanded or collapsed. */
  onExpandedChange?: (ids: string[]) => void
}

interface FlatTreeEntry {
  node: TreeNode
  depth: number
  parentId: string | null
  hasChildren: boolean
}

function flattenVisible(
  nodes: ReadonlyArray<TreeNode>,
  expandedSet: Set<string>,
  depth = 0,
  parentId: string | null = null,
): FlatTreeEntry[] {
  const out: FlatTreeEntry[] = []
  for (const node of nodes) {
    const hasChildren = Boolean(node.children && node.children.length > 0)
    out.push({ node, depth, parentId, hasChildren })
    if (hasChildren && expandedSet.has(node.id)) {
      out.push(...flattenVisible(node.children!, expandedSet, depth + 1, node.id))
    }
  }
  return out
}

export const Tree = React.forwardRef<HTMLDivElement, TreeProps>(
  (
    {
      nodes,
      selectedId: controlledSelected,
      defaultSelectedId,
      onSelect,
      expandedIds: controlledExpanded,
      defaultExpandedIds,
      onExpandedChange,
      className,
      ...props
    },
    forwardedRef,
  ) => {
    const isSelControlled = controlledSelected !== undefined
    const [internalSel, setInternalSel] = useState<string | undefined>(defaultSelectedId)
    const activeSel = isSelControlled ? controlledSelected : internalSel

    const isExpControlled = controlledExpanded !== undefined
    const [internalExp, setInternalExp] = useState<string[]>(() =>
      defaultExpandedIds ? [...defaultExpandedIds] : [],
    )
    const activeExp = isExpControlled ? controlledExpanded : internalExp
    const expandedSet = useMemo(() => new Set(activeExp), [activeExp])

    const visible = useMemo(() => flattenVisible(nodes, expandedSet), [nodes, expandedSet])
    const rowRefs = useRef(new Map<string, HTMLDivElement>())
    const treeElRef = useRef<HTMLDivElement | null>(null)
    const hlActiveRef = useRef(false)
    const hlIdRef = useRef<string | null>(null)

    const setMergedRef = useCallback(
      (node: HTMLDivElement | null) => {
        treeElRef.current = node
        if (typeof forwardedRef === 'function') forwardedRef(node)
        else if (forwardedRef) forwardedRef.current = node
      },
      [forwardedRef],
    )

    const toggleExpand = useCallback(
      (id: string) => {
        const next = expandedSet.has(id)
          ? activeExp.filter((x) => x !== id)
          : [...activeExp, id]
        if (!isExpControlled) setInternalExp(next)
        onExpandedChange?.(next)
      },
      [activeExp, expandedSet, isExpControlled, onExpandedChange],
    )

    const selectNode = useCallback(
      (entry: FlatTreeEntry) => {
        if (entry.node.disabled) return
        if (!isSelControlled) setInternalSel(entry.node.id)
        onSelect?.(entry.node.id, entry.node)
      },
      [isSelControlled, onSelect],
    )

    const hideHover = () => {
      const el = treeElRef.current
      hlActiveRef.current = false
      hlIdRef.current = null
      if (!el) return
      delete el.dataset.hl
      delete el.dataset.hlJump
    }

    const moveHover = (rowEl: HTMLDivElement | null, id: string) => {
      const el = treeElRef.current
      if (!el || !rowEl) {
        hideHover()
        return
      }
      const y = rowEl.offsetTop
      const h = rowEl.offsetHeight
      hlIdRef.current = id
      if (!hlActiveRef.current) {
        el.dataset.hlJump = 'true'
        el.style.setProperty('--vl-tree-hy', `${y}px`)
        el.style.setProperty('--vl-tree-hh', `${h}px`)
        void el.offsetHeight
        delete el.dataset.hlJump
      } else {
        el.style.setProperty('--vl-tree-hy', `${y}px`)
        el.style.setProperty('--vl-tree-hh', `${h}px`)
      }
      el.dataset.hl = 'true'
      hlActiveRef.current = true
    }

    const focusAt = (index: number) => {
      const target = visible[index]
      if (target) rowRefs.current.get(target.node.id)?.focus()
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>, idx: number, entry: FlatTreeEntry) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        focusAt(Math.min(visible.length - 1, idx + 1))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        focusAt(Math.max(0, idx - 1))
      } else if (e.key === 'Home') {
        e.preventDefault()
        focusAt(0)
      } else if (e.key === 'End') {
        e.preventDefault()
        focusAt(visible.length - 1)
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        if (entry.hasChildren) {
          if (!expandedSet.has(entry.node.id)) toggleExpand(entry.node.id)
          else focusAt(Math.min(visible.length - 1, idx + 1))
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        if (entry.hasChildren && expandedSet.has(entry.node.id)) {
          toggleExpand(entry.node.id)
        } else if (entry.parentId) {
          const pIdx = visible.findIndex((v) => v.node.id === entry.parentId)
          if (pIdx >= 0) focusAt(pIdx)
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        if (entry.hasChildren && !entry.node.disabled) toggleExpand(entry.node.id)
        selectNode(entry)
      }
    }

    const tabStopId =
      (activeSel && visible.some((v) => v.node.id === activeSel) ? activeSel : visible[0]?.node.id) ??
      ''

    return (
      <div
        ref={setMergedRef}
        role="tree"
        className={cx('vl-tree', className)}
        onPointerLeave={hideHover}
        {...props}
      >
        {visible.map((entry, idx) => {
          const { node, depth, hasChildren } = entry
          const isExpanded = hasChildren && expandedSet.has(node.id)
          const isSelected = activeSel === node.id

          return (
            <div
              key={node.id}
              ref={(el) => {
                if (el) rowRefs.current.set(node.id, el)
                else rowRefs.current.delete(node.id)
              }}
              role="treeitem"
              aria-level={depth + 1}
              aria-expanded={hasChildren ? isExpanded : undefined}
              aria-selected={isSelected}
              aria-disabled={node.disabled || undefined}
              tabIndex={node.id === tabStopId ? 0 : -1}
              data-selected={isSelected ? 'true' : undefined}
              className={cx('vl-tree__item vl-focusable', node.disabled && 'vl-tree__item--disabled')}
              style={{ paddingLeft: 10 + depth * 18 }}
              onPointerEnter={(e) => {
                if (e.pointerType === 'touch' || node.disabled) return
                if (hlIdRef.current !== node.id) moveHover(e.currentTarget, node.id)
              }}
              onClick={() => {
                if (node.disabled) return
                if (hasChildren) toggleExpand(node.id)
                selectNode(entry)
              }}
              onKeyDown={(e) => handleKeyDown(e, idx, entry)}
            >
              <span
                className={cx(
                  'vl-tree__chevron',
                  !hasChildren && 'vl-tree__chevron--leaf',
                  isExpanded && 'vl-tree__chevron--open',
                )}
                aria-hidden="true"
              >
                {hasChildren && <ChevronRightIcon size={13} />}
              </span>
              {node.icon && (
                <span className="vl-tree__icon" aria-hidden="true">
                  {node.icon}
                </span>
              )}
              <span className="vl-tree__label">{node.label}</span>
              {node.badge !== undefined && node.badge !== null && (
                <span className="vl-tree__badge">{node.badge}</span>
              )}
            </div>
          )
        })}
      </div>
    )
  },
)
Tree.displayName = 'Tree'

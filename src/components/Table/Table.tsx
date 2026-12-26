import React, { useMemo, useState } from 'react'
import { cx } from '../../core/cx'
import { InboxIcon, SortIcon } from '../../core/icons'
import { Checkbox } from '../Selection/Selection'
import {
  buildKeyedTableRows,
  computeKeyedTableSelection,
  cycleTableSortOrder,
  sortKeyedTableRows,
  toggleAllTableKeys,
  toggleSingleTableKey,
  type TableSortOrder,
} from './tableUtils'

export type { TableSortOrder } from './tableUtils'

export interface TableColumn<T> {
  key: string
  header: React.ReactNode
  align?: 'left' | 'center' | 'right'
  width?: number | string
  /** 开启列排序；传入函数时支持非受控本地排序，传 true 时配合受控 onSortChange 或字段默认排序使用 */
  sortable?: boolean | ((a: T, b: T) => number)
  /** 单行截断省略 */
  ellipsis?: boolean
  render: (row: T, index: number) => React.ReactNode
}

export interface TableProps<T>
  extends Omit<React.TableHTMLAttributes<HTMLTableElement>, 'children'> {
  columns: ReadonlyArray<TableColumn<T>>
  data: ReadonlyArray<T>
  rowKey: (row: T, index: number) => string | number
  caption?: string
  /** 空数据展示（支持自定义节点，默认渲染精致内联空态；向后兼容 emptyText） */
  empty?: React.ReactNode
  emptyText?: React.ReactNode
  /** 加载状态：空表时渲染对齐列数的 Skeleton 行，有数据时显示顶部轻量进度指示与柔和遮罩并锁定行交互 */
  loading?: boolean
  loadingRows?: number
  /** 列排序（支持受控 sortKey/sortOrder 或非受控 defaultSortKey/defaultSortOrder） */
  sortKey?: string
  sortOrder?: TableSortOrder
  defaultSortKey?: string
  defaultSortOrder?: Exclude<TableSortOrder, null>
  onSortChange?: (key: string, order: TableSortOrder) => void
  /** 行多选（传入 selectedKeys、defaultSelectedKeys 或 onSelectedKeysChange 后自动在首列渲染全选/行选 Checkbox） */
  selectedKeys?: ReadonlyArray<string | number>
  defaultSelectedKeys?: ReadonlyArray<string | number>
  onSelectedKeysChange?: (keys: Array<string | number>, selectedRows: T[]) => void
  rowSelectable?: (row: T) => boolean
  /** 视觉与交互增强 */
  striped?: boolean
  dense?: boolean
  stickyHeader?: boolean
  maxHeight?: number | string
  onRowClick?: (row: T, index: number) => void
  className?: string
  tableClassName?: string
}

const INTERACTIVE_SELECTOR =
  'button, a, input, select, textarea, label, [role="button"], [role="checkbox"], [role="menuitem"]'

function alignClass(align?: 'left' | 'center' | 'right'): string | undefined {
  if (align === 'right') return 'vl-table__num'
  if (align === 'center') return 'vl-table__align-center'
  return undefined
}

function TableInner<T>(
  {
    columns,
    data,
    rowKey,
    caption,
    empty,
    emptyText = '暂无数据',
    loading = false,
    loadingRows = 4,
    sortKey: controlledSortKey,
    sortOrder: controlledSortOrder,
    defaultSortKey,
    defaultSortOrder = 'asc',
    onSortChange,
    selectedKeys: controlledSelectedKeys,
    defaultSelectedKeys,
    onSelectedKeysChange,
    rowSelectable,
    striped = false,
    dense = false,
    stickyHeader = false,
    maxHeight,
    onRowClick,
    className,
    tableClassName,
    style,
    ...tableProps
  }: TableProps<T>,
  forwardedRef: React.ForwardedRef<HTMLTableElement>,
) {
  const isSortControlled = controlledSortKey !== undefined || controlledSortOrder !== undefined
  const [internalSort, setInternalSort] = useState<{
    key: string | undefined
    order: TableSortOrder
  }>({
    key: defaultSortKey,
    order: defaultSortKey ? defaultSortOrder : null,
  })

  const activeSortKey = isSortControlled ? controlledSortKey : internalSort.key
  const activeSortOrder = isSortControlled ? (controlledSortOrder ?? null) : internalSort.order

  const activeSortColumn = useMemo(
    () => columns.find((c) => c.key === activeSortKey),
    [columns, activeSortKey],
  )

  // Pre-compute row keys BEFORE sorting so row identity never drifts across sort transitions
  const keyedData = useMemo(() => buildKeyedTableRows(data, rowKey), [data, rowKey])

  const displayRows = useMemo(() => {
    if (!activeSortKey || !activeSortOrder || !activeSortColumn?.sortable) return keyedData
    if (isSortControlled && typeof activeSortColumn.sortable !== 'function') return keyedData
    return sortKeyedTableRows(keyedData, activeSortKey, activeSortOrder, activeSortColumn.sortable)
  }, [keyedData, activeSortKey, activeSortOrder, activeSortColumn, isSortControlled])

  const hasSelection =
    controlledSelectedKeys !== undefined ||
    defaultSelectedKeys !== undefined ||
    onSelectedKeysChange !== undefined

  const isSelectionControlled = controlledSelectedKeys !== undefined
  const [internalSelectedKeys, setInternalSelectedKeys] = useState<Array<string | number>>(() =>
    defaultSelectedKeys ? [...defaultSelectedKeys] : [],
  )
  const currentSelectedKeys = isSelectionControlled
    ? controlledSelectedKeys
    : internalSelectedKeys

  const selectedSet = useMemo(() => new Set(currentSelectedKeys), [currentSelectedKeys])

  const selectionSummary = useMemo(
    () =>
      hasSelection
        ? computeKeyedTableSelection(displayRows, selectedSet, rowSelectable)
        : { selectableKeys: [], allSelected: false, indeterminate: false },
    [hasSelection, displayRows, selectedSet, rowSelectable],
  )

  const emitSelection = (nextKeys: Array<string | number>) => {
    if (loading) return
    if (!isSelectionControlled) {
      setInternalSelectedKeys(nextKeys)
    }
    if (onSelectedKeysChange) {
      const nextSet = new Set(nextKeys)
      const selectedRows = keyedData
        .filter((entry) => nextSet.has(entry.key))
        .map((entry) => entry.row)
      onSelectedKeysChange(nextKeys, selectedRows)
    }
  }

  const handleSortClick = (colKey: string) => {
    if (loading) return
    const nextOrder = cycleTableSortOrder(activeSortKey, activeSortOrder, colKey)
    if (!isSortControlled) {
      setInternalSort({ key: nextOrder ? colKey : undefined, order: nextOrder })
    }
    onSortChange?.(colKey, nextOrder)
  }

  const totalCols = columns.length + (hasSelection ? 1 : 0)
  const wrapStyle: React.CSSProperties | undefined =
    maxHeight !== undefined ? { maxHeight, overflowY: 'auto', ...style } : style

  return (
    <div
      data-loading={loading && displayRows.length > 0 ? 'true' : undefined}
      style={wrapStyle}
      className={cx('vl-table-wrap', className)}
    >
      <table
        ref={forwardedRef}
        aria-busy={loading || undefined}
        className={cx(
          'vl-table',
          striped && 'vl-table--striped',
          dense && 'vl-table--dense',
          stickyHeader && 'vl-table--sticky',
          tableClassName,
        )}
        {...tableProps}
      >
        {caption && <caption className="vl-sr-only">{caption}</caption>}
        <thead>
          <tr>
            {hasSelection && (
              <th scope="col" className="vl-table__check-col">
                <Checkbox
                  aria-label="全选"
                  checked={selectionSummary.allSelected}
                  indeterminate={selectionSummary.indeterminate}
                  disabled={loading || selectionSummary.selectableKeys.length === 0}
                  onCheckedChange={() =>
                    emitSelection(
                      toggleAllTableKeys(
                        currentSelectedKeys,
                        selectionSummary.selectableKeys,
                        selectionSummary.allSelected,
                      ),
                    )
                  }
                />
              </th>
            )}
            {columns.map((col) => {
              const isSortable = Boolean(col.sortable)
              const isSorted = isSortable && activeSortKey === col.key && activeSortOrder !== null
              const ariaSort: React.AriaAttributes['aria-sort'] = isSortable
                ? isSorted
                  ? activeSortOrder === 'asc'
                    ? 'ascending'
                    : 'descending'
                  : 'none'
                : undefined

              return (
                <th
                  key={col.key}
                  scope="col"
                  aria-sort={ariaSort}
                  style={col.width !== undefined ? { width: col.width } : undefined}
                  className={cx(alignClass(col.align), isSortable && 'vl-table__th-sortable')}
                >
                  {isSortable ? (
                    <button
                      type="button"
                      disabled={loading}
                      data-sorted={isSorted ? activeSortOrder : undefined}
                      className="vl-table__sort-btn vl-focusable"
                      onClick={() => handleSortClick(col.key)}
                    >
                      <span>{col.header}</span>
                      <SortIcon
                        size={13}
                        order={isSorted ? activeSortOrder : null}
                        className="vl-table__sort-icon"
                      />
                    </button>
                  ) : (
                    col.header
                  )}
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {loading && displayRows.length === 0 ? (
            Array.from({ length: Math.max(1, loadingRows) }, (_, rIdx) => (
              <tr key={`sk-${rIdx}`} className="vl-table__skeleton-row" aria-hidden="true">
                {hasSelection && (
                  <td className="vl-table__check-col">
                    <span className="vl-table__skeleton vl-table__skeleton--box" />
                  </td>
                )}
                {columns.map((col, cIdx) => (
                  <td key={col.key} className={alignClass(col.align)}>
                    <span
                      className="vl-table__skeleton"
                      style={{ width: cIdx === 0 ? '68%' : cIdx % 2 === 1 ? '48%' : '58%' }}
                    />
                  </td>
                ))}
              </tr>
            ))
          ) : displayRows.length === 0 ? (
            <tr>
              <td colSpan={totalCols} className="vl-table__empty">
                {empty !== undefined ? (
                  empty
                ) : (
                  <div className="vl-table__empty-inner">
                    <InboxIcon size={20} className="vl-table__empty-icon" />
                    <span>{emptyText}</span>
                  </div>
                )}
              </td>
            </tr>
          ) : (
            displayRows.map((entry, idx) => {
              const { row, key } = entry
              const isSelected = hasSelection && selectedSet.has(key)
              const canSelect = !rowSelectable || rowSelectable(row)
              const rowInteractive = Boolean(onRowClick && !loading)
              return (
                <tr
                  key={key}
                  data-selected={isSelected ? 'true' : undefined}
                  aria-selected={hasSelection ? isSelected : undefined}
                  aria-disabled={onRowClick && loading ? true : undefined}
                  tabIndex={rowInteractive ? 0 : undefined}
                  className={cx(rowInteractive && 'vl-table__row--clickable vl-focusable')}
                  onClick={
                    onRowClick
                      ? (e) => {
                          if (loading) return
                          const target = e.target as HTMLElement | null
                          const interactive = target?.closest(INTERACTIVE_SELECTOR)
                          if (interactive && interactive !== e.currentTarget) return
                          onRowClick(row, idx)
                        }
                      : undefined
                  }
                  onKeyDown={
                    onRowClick
                      ? (e) => {
                          if (loading) return
                          if (e.target !== e.currentTarget) return
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            onRowClick(row, idx)
                          }
                        }
                      : undefined
                  }
                >
                  {hasSelection && (
                    <td
                      className="vl-table__check-col"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Checkbox
                        aria-label={`选择第 ${idx + 1} 行`}
                        checked={isSelected}
                        disabled={loading || !canSelect}
                        onCheckedChange={() =>
                          emitSelection(toggleSingleTableKey(currentSelectedKeys, key))
                        }
                      />
                    </td>
                  )}
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      style={col.width !== undefined ? { width: col.width } : undefined}
                      className={cx(
                        alignClass(col.align),
                        col.ellipsis && 'vl-table__cell-ellipsis',
                      )}
                    >
                      {col.ellipsis ? (
                        <div className="vl-table__ellipsis">{col.render(row, idx)}</div>
                      ) : (
                        col.render(row, idx)
                      )}
                    </td>
                  ))}
                </tr>
              )
            })
          )}
        </tbody>
      </table>
    </div>
  )
}

export const Table = React.forwardRef(TableInner) as (<T>(
  props: TableProps<T> & React.RefAttributes<HTMLTableElement>,
) => React.ReactElement | null) & { displayName?: string }

Table.displayName = 'Table'

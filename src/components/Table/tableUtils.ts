export type TableSortOrder = 'asc' | 'desc' | null

export interface KeyedTableRow<T> {
  row: T
  originalIndex: number
  key: string | number
}

export function buildKeyedTableRows<T>(
  rows: ReadonlyArray<T>,
  rowKey: (row: T, index: number) => string | number,
): Array<KeyedTableRow<T>> {
  return rows.map((row, originalIndex) => ({
    row,
    originalIndex,
    key: rowKey(row, originalIndex),
  }))
}

export function cycleTableSortOrder(
  currentKey: string | undefined,
  currentOrder: TableSortOrder | undefined,
  clickedKey: string,
): TableSortOrder {
  if (currentKey !== clickedKey || !currentOrder) return 'asc'
  if (currentOrder === 'asc') return 'desc'
  return null
}

function compareUnknownValues(a: unknown, b: unknown): number {
  if (a === b) return 0
  if (a === null || a === undefined) return 1
  if (b === null || b === undefined) return -1
  if (typeof a === 'number' && typeof b === 'number') return a - b
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' })
}

export function sortKeyedTableRows<T>(
  rows: ReadonlyArray<KeyedTableRow<T>>,
  sortKey: string | undefined,
  sortOrder: TableSortOrder | undefined,
  sortable: boolean | ((a: T, b: T) => number) | undefined,
): ReadonlyArray<KeyedTableRow<T>> {
  if (!sortKey || !sortOrder || !sortable || rows.length <= 1) return rows

  const compare =
    typeof sortable === 'function'
      ? sortable
      : (a: T, b: T) => {
          const recA = a as Record<string, unknown>
          const recB = b as Record<string, unknown>
          return compareUnknownValues(recA?.[sortKey], recB?.[sortKey])
        }

  const direction = sortOrder === 'desc' ? -1 : 1
  return [...rows].sort((left, right) => {
    const diff = compare(left.row, right.row) * direction
    return diff !== 0 ? diff : left.originalIndex - right.originalIndex
  })
}

export function sortTableRows<T>(
  rows: ReadonlyArray<T>,
  sortKey: string | undefined,
  sortOrder: TableSortOrder | undefined,
  sortable: boolean | ((a: T, b: T) => number) | undefined,
): ReadonlyArray<T> {
  if (!sortKey || !sortOrder || !sortable || rows.length <= 1) return rows
  const keyed = rows.map((row, originalIndex) => ({ row, originalIndex, key: originalIndex }))
  return sortKeyedTableRows(keyed, sortKey, sortOrder, sortable).map((entry) => entry.row)
}

export interface TableSelectionSummary {
  selectableKeys: Array<string | number>
  allSelected: boolean
  indeterminate: boolean
}

export function computeKeyedTableSelection<T>(
  rows: ReadonlyArray<KeyedTableRow<T>>,
  selectedSet: ReadonlySet<string | number>,
  rowSelectable?: (row: T) => boolean,
): TableSelectionSummary {
  const selectableKeys: Array<string | number> = []
  for (const entry of rows) {
    if (!rowSelectable || rowSelectable(entry.row)) {
      selectableKeys.push(entry.key)
    }
  }

  if (selectableKeys.length === 0) {
    return { selectableKeys, allSelected: false, indeterminate: false }
  }

  let selectedCount = 0
  for (const key of selectableKeys) {
    if (selectedSet.has(key)) selectedCount += 1
  }

  const allSelected = selectedCount === selectableKeys.length
  const indeterminate = selectedCount > 0 && !allSelected
  return { selectableKeys, allSelected, indeterminate }
}

export function toggleAllTableKeys(
  currentKeys: ReadonlyArray<string | number>,
  selectableKeys: ReadonlyArray<string | number>,
  allSelected: boolean,
): Array<string | number> {
  if (allSelected) {
    const removeSet = new Set(selectableKeys)
    return currentKeys.filter((k) => !removeSet.has(k))
  }
  const existing = new Set(currentKeys)
  const next = [...currentKeys]
  for (const k of selectableKeys) {
    if (!existing.has(k)) {
      existing.add(k)
      next.push(k)
    }
  }
  return next
}

export function toggleSingleTableKey(
  currentKeys: ReadonlyArray<string | number>,
  targetKey: string | number,
): Array<string | number> {
  return currentKeys.includes(targetKey)
    ? currentKeys.filter((k) => k !== targetKey)
    : [...currentKeys, targetKey]
}

export type TableSortOrder = 'asc' | 'desc' | null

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

export function sortTableRows<T>(
  rows: ReadonlyArray<T>,
  sortKey: string | undefined,
  sortOrder: TableSortOrder | undefined,
  sortable: boolean | ((a: T, b: T) => number) | undefined,
): ReadonlyArray<T> {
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
  return rows
    .map((item, idx) => ({ item, idx }))
    .sort((left, right) => {
      const diff = compare(left.item, right.item) * direction
      return diff !== 0 ? diff : left.idx - right.idx
    })
    .map((entry) => entry.item)
}

export interface TableSelectionSummary {
  selectableKeys: Array<string | number>
  allSelected: boolean
  indeterminate: boolean
}

export function computeTableSelection<T>(
  rows: ReadonlyArray<T>,
  rowKey: (row: T, index: number) => string | number,
  selectedSet: ReadonlySet<string | number>,
  rowSelectable?: (row: T) => boolean,
): TableSelectionSummary {
  const selectableKeys: Array<string | number> = []
  rows.forEach((row, idx) => {
    if (!rowSelectable || rowSelectable(row)) {
      selectableKeys.push(rowKey(row, idx))
    }
  })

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

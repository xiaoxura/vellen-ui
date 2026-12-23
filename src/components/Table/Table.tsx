import React from 'react'
import { cx } from '../../core/cx'

export interface TableColumn<T> {
  key: string
  header: React.ReactNode
  align?: 'left' | 'right'
  render: (row: T, index: number) => React.ReactNode
}

export interface TableProps<T> {
  columns: ReadonlyArray<TableColumn<T>>
  data: ReadonlyArray<T>
  rowKey: (row: T, index: number) => string | number
  caption?: string
  emptyText?: React.ReactNode
  className?: string
}

export function Table<T>({
  columns,
  data,
  rowKey,
  caption,
  emptyText = '暂无数据',
  className,
}: TableProps<T>) {
  return (
    <div className={cx('vl-table-wrap', className)}>
      <table className="vl-table">
        {caption && <caption className="vl-sr-only">{caption}</caption>}
        <thead>
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                className={col.align === 'right' ? 'vl-table__num' : undefined}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="vl-table__empty">
                {emptyText}
              </td>
            </tr>
          ) : (
            data.map((row, idx) => (
              <tr key={rowKey(row, idx)}>
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={col.align === 'right' ? 'vl-table__num' : undefined}
                  >
                    {col.render(row, idx)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}

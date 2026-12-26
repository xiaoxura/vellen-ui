import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { cx } from '../../core/cx'
import { ChevronLeftIcon, ChevronRightIcon } from '../../core/icons'
import { Button } from '../Button/Button'
import { Select } from '../Select/Select'

const DEFAULT_PAGE_SIZE_OPTIONS = [10, 20, 50, 100]

type PageToken = number | 'ellipsis-left' | 'ellipsis-right'

function buildPageTokens(current: number, totalPages: number): PageToken[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1)
  }
  if (current <= 4) {
    return [1, 2, 3, 4, 5, 'ellipsis-right', totalPages]
  }
  if (current >= totalPages - 3) {
    return [
      1,
      'ellipsis-left',
      totalPages - 4,
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ]
  }
  return [1, 'ellipsis-left', current - 1, current, current + 1, 'ellipsis-right', totalPages]
}

export interface PaginationProps extends React.HTMLAttributes<HTMLElement> {
  page: number
  pageSize: number
  total: number
  onPageChange: (nextPage: number) => void
  onPageSizeChange?: (nextSize: number) => void
  pageSizeOptions?: number[]
  compact?: boolean
}

export const Pagination = React.forwardRef<HTMLElement, PaginationProps>(
  (
    {
      page,
      pageSize,
      total,
      onPageChange,
      onPageSizeChange,
      pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
      compact = false,
      className,
      'aria-label': ariaLabel = '分页导航',
      ...rest
    },
    ref,
  ) => {
  const safePageSize = Math.max(1, pageSize)
  const totalPages = Math.max(1, Math.ceil(Math.max(0, total) / safePageSize))
  const isOutOfRange = page > totalPages || page < 1
  const safePage = Math.min(totalPages, Math.max(1, page))
  const [jumpInput, setJumpInput] = useState('')

  useEffect(() => {
    setJumpInput('')
  }, [page, totalPages])

  const normalizedOptions = useMemo(() => {
    const set = new Set<number>(pageSizeOptions.filter((n) => Number.isFinite(n) && n > 0))
    set.add(safePageSize)
    return Array.from(set).sort((a, b) => a - b)
  }, [pageSizeOptions, safePageSize])

  const pageTokens = useMemo(() => buildPageTokens(safePage, totalPages), [safePage, totalPages])

  const commitJump = useCallback(() => {
    const trimmed = jumpInput.trim()
    if (!trimmed) return
    const parsed = Number.parseInt(trimmed, 10)
    setJumpInput('')
    if (Number.isNaN(parsed)) return
    const target = Math.min(totalPages, Math.max(1, parsed))
    if (target !== page) onPageChange(target)
  }, [jumpInput, onPageChange, page, totalPages])

  if (total <= 0) return null

  return (
    <nav
      {...rest}
      ref={ref}
      aria-label={ariaLabel}
      className={cx('vl-pagination', compact && 'vl-pagination--compact', className)}
    >
      <div className="vl-pagination__left">
        <span>
          共 <span className="vl-pagination__total">{total}</span> 条
        </span>
        {onPageSizeChange && (
          <div className="vl-pagination__size">
            <Select
              size="xs"
              aria-label="每页显示条数"
              value={safePageSize}
              onValueChange={(val) => {
                const next = Number(val)
                if (Number.isFinite(next) && next > 0 && next !== safePageSize) {
                  onPageSizeChange(next)
                }
              }}
            >
              {normalizedOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt} 条/页
                </option>
              ))}
            </Select>
          </div>
        )}
      </div>

      <div className="vl-pagination__right">
        <Button
          variant="secondary"
          size="xs"
          aria-label="上一页"
          disabled={page <= 1}
          onClick={() => onPageChange(page > totalPages ? totalPages : Math.max(1, page - 1))}
        >
          <ChevronLeftIcon size={13} />
          <span className="vl-pagination__btn-text">上一页</span>
        </Button>

        <span className="vl-pagination__compact-indicator">
          第 <strong className="vl-pagination__total" style={{ margin: '0 3px' }}>{page}</strong> /{' '}
          {totalPages} 页
        </span>

        <div className="vl-pagination__pages">
          {pageTokens.map((token) =>
            typeof token === 'number' ? (
              <button
                key={token}
                type="button"
                aria-label={`第 ${token} 页`}
                aria-current={!isOutOfRange && token === page ? 'page' : undefined}
                onClick={() => {
                  if (token !== page) onPageChange(token)
                }}
                className="vl-pagination__page vl-focusable"
              >
                {token}
              </button>
            ) : (
              <span key={token} aria-hidden="true" className="vl-pagination__ellipsis">
                …
              </span>
            ),
          )}
        </div>

        <Button
          variant="secondary"
          size="xs"
          aria-label="下一页"
          disabled={page >= totalPages}
          onClick={() => onPageChange(Math.min(totalPages, Math.max(1, page) + 1))}
        >
          <span className="vl-pagination__btn-text">下一页</span>
          <ChevronRightIcon size={13} />
        </Button>

        {!compact && totalPages > 1 && (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              commitJump()
            }}
            className="vl-pagination__jump"
          >
            <span>跳至</span>
            <input
              type="text"
              inputMode="numeric"
              aria-label="跳转页码"
              value={jumpInput}
              onChange={(e) => setJumpInput(e.target.value.replace(/[^\d]/g, ''))}
              onBlur={commitJump}
              placeholder={String(safePage)}
              className="vl-pagination__jump-input"
            />
            <span>页</span>
            <Button type="submit" variant="secondary" size="xs">
              确定
            </Button>
          </form>
        )}
      </div>
    </nav>
  )
  },
)
Pagination.displayName = 'Pagination'

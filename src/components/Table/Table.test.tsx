import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { Table, type TableColumn } from './Table'

interface BuildArtifact {
  id: string
  name: string
  gzipKb: number
  locked?: boolean
}

const SAMPLE_ROWS: BuildArtifact[] = [
  { id: 'b-2', name: 'styles.css', gzipKb: 14.2 },
  { id: 'b-1', name: 'vellen-ui.js', gzipKb: 28.6 },
  { id: 'b-3', name: 'themes.css', gzipKb: 1.9, locked: true },
]

const COLUMNS: Array<TableColumn<BuildArtifact>> = [
  { key: 'name', header: '构件', sortable: true, ellipsis: true, render: (r) => r.name },
  {
    key: 'gzipKb',
    header: 'Gzip 体积',
    align: 'right',
    width: 120,
    sortable: (a, b) => a.gzipKb - b.gzipKb,
    render: (r) => `${r.gzipKb} KB`,
  },
]

describe('Table', () => {
  it('cycles uncontrolled sorting (asc -> desc -> unsorted) and updates aria-sort', async () => {
    const user = userEvent.setup()
    const onSortChange = vi.fn()
    render(
      <Table
        columns={COLUMNS}
        data={SAMPLE_ROWS}
        rowKey={(r) => r.id}
        onSortChange={onSortChange}
      />,
    )

    const sizeHeader = screen.getByRole('columnheader', { name: 'Gzip 体积' })
    expect(sizeHeader).toHaveAttribute('aria-sort', 'none')

    const sortBtn = within(sizeHeader).getByRole('button', { name: 'Gzip 体积' })

    // 1st click: ascending
    await user.click(sortBtn)
    expect(sizeHeader).toHaveAttribute('aria-sort', 'ascending')
    expect(onSortChange).toHaveBeenLastCalledWith('gzipKb', 'asc')
    let rows = screen.getAllByRole('row').slice(1)
    expect(rows[0]).toHaveTextContent('themes.css')
    expect(rows[2]).toHaveTextContent('vellen-ui.js')

    // 2nd click: descending
    await user.click(sortBtn)
    expect(sizeHeader).toHaveAttribute('aria-sort', 'descending')
    expect(onSortChange).toHaveBeenLastCalledWith('gzipKb', 'desc')
    rows = screen.getAllByRole('row').slice(1)
    expect(rows[0]).toHaveTextContent('vellen-ui.js')
    expect(rows[2]).toHaveTextContent('themes.css')

    // 3rd click: back to original order
    await user.click(sortBtn)
    expect(sizeHeader).toHaveAttribute('aria-sort', 'none')
    expect(onSortChange).toHaveBeenLastCalledWith('gzipKb', null)
    rows = screen.getAllByRole('row').slice(1)
    expect(rows[0]).toHaveTextContent('styles.css')
  })

  it('supports select-all, indeterminate half-check, and rowSelectable constraints', async () => {
    const user = userEvent.setup()
    const onSelectedKeysChange = vi.fn()

    function ControlledTable() {
      const [keys, setKeys] = useState<Array<string | number>>([])
      return (
        <Table
          columns={COLUMNS}
          data={SAMPLE_ROWS}
          rowKey={(r) => r.id}
          selectedKeys={keys}
          rowSelectable={(r) => !r.locked}
          onSelectedKeysChange={(nextKeys, rows) => {
            setKeys(nextKeys)
            onSelectedKeysChange(nextKeys, rows)
          }}
        />
      )
    }

    render(<ControlledTable />)

    const selectAll = screen.getByRole('checkbox', { name: '全选' }) as HTMLInputElement
    const row1Check = screen.getByRole('checkbox', { name: '选择第 1 行' })
    const row3Check = screen.getByRole('checkbox', { name: '选择第 3 行' })

    expect(row3Check).toBeDisabled()
    expect(selectAll.checked).toBe(false)
    expect(selectAll.indeterminate).toBe(false)

    // Select one row -> header becomes indeterminate
    await user.click(row1Check)
    expect(selectAll.indeterminate).toBe(true)
    expect(selectAll).toHaveAttribute('aria-checked', 'mixed')
    expect(onSelectedKeysChange).toHaveBeenLastCalledWith(['b-2'], [SAMPLE_ROWS[0]])

    // Click selectAll -> selects all selectable rows (b-2 and b-1, skipping locked b-3)
    await user.click(selectAll)
    expect(selectAll.checked).toBe(true)
    expect(selectAll.indeterminate).toBe(false)
    expect(onSelectedKeysChange).toHaveBeenLastCalledWith(
      ['b-2', 'b-1'],
      [SAMPLE_ROWS[0], SAMPLE_ROWS[1]],
    )

    // Click selectAll again -> clears selectable rows
    await user.click(selectAll)
    expect(selectAll.checked).toBe(false)
    expect(onSelectedKeysChange).toHaveBeenLastCalledWith([], [])
  })

  it('renders loading skeleton rows when empty and loading veil when data exists', () => {
    const { container, rerender } = render(
      <Table columns={COLUMNS} data={[]} rowKey={(r) => r.id} loading loadingRows={3} />,
    )

    expect(screen.getByRole('table')).toHaveAttribute('aria-busy', 'true')
    expect(container.querySelectorAll('.vl-table__skeleton-row')).toHaveLength(3)

    rerender(<Table columns={COLUMNS} data={SAMPLE_ROWS} rowKey={(r) => r.id} loading />)
    expect(container.querySelector('.vl-table-wrap')).toHaveAttribute('data-loading', 'true')
    expect(screen.getByText('vellen-ui.js')).toBeInTheDocument()
  })

  it('renders custom empty node and handles row click without firing on nested controls', async () => {
    const user = userEvent.setup()
    const onRowClick = vi.fn()
    const onAction = vi.fn()

    const { rerender } = render(
      <Table
        columns={COLUMNS}
        data={[]}
        rowKey={(r) => r.id}
        empty={<span>没有符合筛选条件的构件</span>}
      />,
    )
    expect(screen.getByText('没有符合筛选条件的构件')).toBeInTheDocument()

    rerender(
      <Table
        columns={[
          ...COLUMNS,
          {
            key: 'act',
            header: '操作',
            render: (r) => (
              <button type="button" onClick={onAction}>
                检视 {r.name}
              </button>
            ),
          },
        ]}
        data={SAMPLE_ROWS.slice(0, 1)}
        rowKey={(r) => r.id}
        defaultSelectedKeys={[]}
        onRowClick={onRowClick}
      />,
    )

    // Clicking nested button or checkbox does not trigger onRowClick
    await user.click(screen.getByRole('button', { name: '检视 styles.css' }))
    expect(onAction).toHaveBeenCalledTimes(1)
    expect(onRowClick).not.toHaveBeenCalled()

    await user.click(screen.getByRole('checkbox', { name: '选择第 1 行' }))
    expect(onRowClick).not.toHaveBeenCalled()

    // Clicking row cell triggers onRowClick
    await user.click(screen.getByText('styles.css'))
    expect(onRowClick).toHaveBeenCalledWith(SAMPLE_ROWS[0], 0)
  })
})

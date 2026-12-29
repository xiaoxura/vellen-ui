import { fireEvent, render, screen, within } from '@testing-library/react'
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

  it('preserves row identity across sort transitions when rowKey uses original index', async () => {
    const user = userEvent.setup()
    const onSelectedKeysChange = vi.fn()
    const data = [{ n: 2 }, { n: 1 }]

    render(
      <Table
        data={data}
        defaultSortKey="n"
        rowKey={(_, i) => i}
        defaultSelectedKeys={[]}
        onSelectedKeysChange={onSelectedKeysChange}
        columns={[{ key: 'n', header: '数值', sortable: true, render: (r) => r.n }]}
      />,
    )

    // Sorted asc initially: displayed row 1 is { n: 1 } (original index 1), row 2 is { n: 2 } (original index 0)
    let bodyRows = screen.getAllByRole('row').slice(1)
    expect(bodyRows[0]).toHaveTextContent('1')
    expect(bodyRows[1]).toHaveTextContent('2')

    // Checking displayed first row ({ n: 1 }) must report key=1 and selectedRows=[{ n: 1 }]
    await user.click(screen.getByRole('checkbox', { name: '选择第 1 行' }))
    expect(onSelectedKeysChange).toHaveBeenLastCalledWith([1], [{ n: 1 }])

    // Flip sort to descending: { n: 1 } moves to displayed row 2 and stays selected without drifting to { n: 2 }
    const sortBtn = within(screen.getByRole('columnheader', { name: '数值' })).getByRole('button', {
      name: '数值',
    })
    await user.click(sortBtn)

    bodyRows = screen.getAllByRole('row').slice(1)
    expect(bodyRows[0]).toHaveTextContent('2')
    expect(bodyRows[0]).not.toHaveAttribute('data-selected', 'true')
    expect(bodyRows[1]).toHaveTextContent('1')
    expect(bodyRows[1]).toHaveAttribute('data-selected', 'true')
    expect((screen.getByRole('checkbox', { name: '选择第 1 行' }) as HTMLInputElement).checked).toBe(
      false,
    )
    expect((screen.getByRole('checkbox', { name: '选择第 2 行' }) as HTMLInputElement).checked).toBe(
      true,
    )
  })

  it('disables row selection, sort buttons, and keyboard/mouse row activation while loading with data', async () => {
    const user = userEvent.setup()
    const onRowClick = vi.fn()
    const onSelectedKeysChange = vi.fn()

    const { rerender } = render(
      <Table
        columns={COLUMNS}
        data={SAMPLE_ROWS}
        rowKey={(r) => r.id}
        defaultSelectedKeys={[]}
        onSelectedKeysChange={onSelectedKeysChange}
        onRowClick={onRowClick}
      />,
    )

    const firstRow = screen.getAllByRole('row')[1]!
    firstRow.focus()
    expect(firstRow).toHaveAttribute('tabindex', '0')

    // Switch loading on while data is non-empty and row already had focus
    rerender(
      <Table
        columns={COLUMNS}
        data={SAMPLE_ROWS}
        rowKey={(r) => r.id}
        loading
        defaultSelectedKeys={[]}
        onSelectedKeysChange={onSelectedKeysChange}
        onRowClick={onRowClick}
      />,
    )

    expect(screen.getByRole('checkbox', { name: '全选' })).toBeDisabled()
    expect(screen.getByRole('checkbox', { name: '选择第 1 行' })).toBeDisabled()
    expect(
      within(screen.getByRole('columnheader', { name: '构件' })).getByRole('button'),
    ).toBeDisabled()
    expect(firstRow).not.toHaveAttribute('tabindex')

    // Keyboard Enter/Space and click on focused row must not invoke onRowClick during loading
    await user.keyboard('{Enter} ')
    await user.click(screen.getByText('styles.css'))
    expect(onRowClick).not.toHaveBeenCalled()

    // Switch loading off -> row click and keyboard activation recover cleanly
    rerender(
      <Table
        columns={COLUMNS}
        data={SAMPLE_ROWS}
        rowKey={(r) => r.id}
        loading={false}
        defaultSelectedKeys={[]}
        onSelectedKeysChange={onSelectedKeysChange}
        onRowClick={onRowClick}
      />,
    )

    const recoveredRow = screen.getAllByRole('row')[1]!
    expect(screen.getByRole('checkbox', { name: '选择第 1 行' })).not.toBeDisabled()
    recoveredRow.focus()
    await user.keyboard('{Enter}')
    expect(onRowClick).toHaveBeenCalledWith(SAMPLE_ROWS[0], 0)
  })

  it('tracks hovered rows with a sliding highlight backdrop and hides on pointer leave', () => {
    const { container } = render(
      <Table columns={COLUMNS} data={SAMPLE_ROWS} rowKey={(r) => r.id} />,
    )

    const table = container.querySelector('table') as HTMLTableElement
    const tbody = table.querySelector('tbody') as HTMLTableSectionElement
    const rows = Array.from(tbody.querySelectorAll('tr'))

    vi.spyOn(table, 'getBoundingClientRect').mockReturnValue({
      top: 100,
      bottom: 300,
      left: 0,
      right: 500,
      width: 500,
      height: 200,
      x: 0,
      y: 100,
      toJSON: () => ({}),
    })
    rows.forEach((row, index) => {
      vi.spyOn(row, 'getBoundingClientRect').mockReturnValue({
        top: 140 + index * 48,
        bottom: 188 + index * 48,
        left: 0,
        right: 500,
        width: 500,
        height: 48,
        x: 0,
        y: 140 + index * 48,
        toJSON: () => ({}),
      })
    })

    expect(table).toHaveAttribute('data-hl-ready', 'true')
    expect(table).not.toHaveAttribute('data-hl')

    // Touch pointer should not stick hover highlight (define pointerType for jsdom)
    const touchOver = new MouseEvent('pointerover', { bubbles: true })
    Object.defineProperty(touchOver, 'pointerType', { value: 'touch' })
    fireEvent(rows[0], touchOver)
    expect(table).not.toHaveAttribute('data-hl')

    // Mouse hover row 1 -> positions at y=40, h=48
    fireEvent.pointerOver(rows[0], { pointerType: 'mouse' })
    expect(table).toHaveAttribute('data-hl', 'true')
    expect(table.style.getPropertyValue('--vl-hl-y')).toBe('40px')
    expect(table.style.getPropertyValue('--vl-hl-h')).toBe('48px')

    // Move to row 2 -> smoothly updates y=88
    fireEvent.pointerOver(rows[1], { pointerType: 'mouse' })
    expect(table).toHaveAttribute('data-hl', 'true')
    expect(table.style.getPropertyValue('--vl-hl-y')).toBe('88px')
    expect(table.style.getPropertyValue('--vl-hl-h')).toBe('48px')

    // Leave tbody -> clears data-hl
    fireEvent.pointerLeave(tbody)
    expect(table).not.toHaveAttribute('data-hl')
  })
})
